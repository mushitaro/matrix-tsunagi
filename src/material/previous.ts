/**
 * The earlier version this computer already has, for a computer where no definition is set yet.
 *
 * The plugin runs the newest published version at every start, so an owner who had 0.5 finds this
 * one the next time, with nothing set. Versions up to 0.5 carried their own definition, and npm
 * still has the copy it ran. The calculation goes to that copy, so nothing stops working. Only a
 * copy already here is used: it is looked for on this disk, and never downloaded.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { InputError } from '../errors';

const CARRIED_ITS_OWN = /^0\.([0-5])\.(\d+)$/;

/** npm keeps each version that npx ran in a folder of its own, under one `_npx`. */
function npxFolders(): string[] {
    const here = fileURLToPath(import.meta.url).split(path.sep);
    const at = here.lastIndexOf('_npx');
    return [...new Set([
        at > 0 ? here.slice(0, at + 1).join(path.sep) : '',
        process.env.npm_config_cache ? path.join(process.env.npm_config_cache, '_npx') : '',
        process.platform === 'win32' && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'npm-cache', '_npx') : '',
        path.join(os.homedir(), '.npm', '_npx'),
    ].filter(Boolean))];
}

export function previousCopy(folders = npxFolders()): { version: string; cli: string } | undefined {
    const found: { version: string; cli: string; rank: number }[] = [];
    for (const folder of folders) {
        let runs: string[];
        try { runs = fs.readdirSync(folder); } catch { continue; }
        for (const run of runs) {
            const dir = path.join(folder, run, 'node_modules', 'matrix-tsunagi');
            const cli = path.join(dir, 'dist', 'cli.js');
            try {
                const { version } = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')) as { version: string };
                const m = CARRIED_ITS_OWN.exec(version);
                if (m && fs.existsSync(cli)) found.push({ version, cli, rank: Number(m[1]) * 1e4 + Number(m[2]) });
            } catch { /* not a matrix-tsunagi folder */ }
        }
    }
    return found.sort((a, b) => b.rank - a.rank)[0];
}

/** The same command answered by that copy, or undefined when this computer has none. */
export async function askPrevious(args: string[]): Promise<object | undefined> {
    const copy = previousCopy();
    if (!copy) return undefined;
    const out = await new Promise<string>((resolve, reject) => {
        execFile(process.execPath, [copy.cli, ...args], { maxBuffer: 64 * 1024 * 1024, windowsHide: true }, (e, stdout, stderr) => {
            if (!e) { resolve(stdout); return; }
            let message = e.message;
            try { message = (JSON.parse(stderr) as { error: string }).error; } catch { /* not its own error */ }
            reject(new InputError(message));
        });
    });
    return {
        ...JSON.parse(out) as object,
        notice: `Computed by matrix-tsunagi ${copy.version}, which was already on this computer, because no calibration definition is set here yet. / この PC に較正の定義がまだ無いので、前から入っていた ${copy.version} で計算しました。`,
    };
}
