/**
 * The definition the checks run with. The real one is its author's file and is not in this
 * repository, so:
 *
 *   - where it is at hand (MATERIAL_XDF=<file>, or the copy this computer keeps), the checks use it
 *     and test dist/, the bundle that ships;
 *   - elsewhere (CI), they write a made-up definition with the same names and numbers, taken from the
 *     catalog TUNER publishes at the pinned commit, and test dist-verify/, the same bundle except
 *     that it accepts that file. verify-definition.mjs holds the two bundles to each other.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const lfSha256 = (bytes) => crypto.createHash('sha256').update(bytes.filter(b => b !== 0x0d)).digest('hex');

/** Every parameter of the definition, as TUNER publishes them. */
export const catalog = () => JSON.parse(
    fs.readFileSync(path.join(ROOT, 'vendor', 'tuner', 'public', 'data', 'calibration-graph.json'), 'utf8'),
).nodes.filter(n => n.t === 'param');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function madeUpDefinition() {
    const data = (d) => `<EMBEDDEDDATA${d.signed ? ' mmedtypeflags="0x01"' : ''}${d.addr === undefined ? '' : ` mmedaddress="0x${d.addr.toString(16)}"`}`
        + ` mmedelementsizebits="${d.bits ?? 16}"${d.rows ? ` mmedrowcount="${d.rows}"` : ''}${d.cols ? ` mmedcolcount="${d.cols}"` : ''} />`;
    const math = (d) => `<MATH equation="${esc(d.math ?? 'X')}"><VAR id="X" /></MATH>`;
    const units = (d) => (d.units ? `<units>${esc(d.units)}</units>` : '');
    const TAG = { constant: 'XDFCONSTANT', curve: 'XDFFUNCTION', map: 'XDFTABLE' };
    const items = catalog().map((p, i) => {
        const body = p.kind === 'constant'
            ? data(p) + units(p) + math(p)
            : Object.values(p.axes).map(a => `<XDFAXIS id="${a.id}">${data(a)}${units(a)}${a.n ? `<indexcount>${a.n}</indexcount>` : ''}${math(a)}</XDFAXIS>`).join('');
        return `<${TAG[p.kind]} uniqueid="0x${i.toString(16)}"><title>${esc(p.name)}</title>${body}</${TAG[p.kind]}>`;
    });
    return Buffer.from(`<XDFFORMAT version="1.60"><XDFHEADER><deftitle>made up, for checks</deftitle><BASEOFFSET offset="0" subtract="0" /></XDFHEADER>\n${items.join('\n')}\n</XDFFORMAT>\n`);
}

const keptHere = () => path.join(process.env.MATRIX_TSUNAGI_HOME || path.join(os.homedir(), '.matrix-tsunagi'), 'mss54hp-0401.xdf');

/** The real file at hand, or null. A path given and missing is an error, not a fallback. */
export function realDefinition() {
    const given = process.env.MATERIAL_XDF;
    if (given && !fs.existsSync(given)) throw new Error(`MATERIAL_XDF: no file at ${given}`);
    return given || (fs.existsSync(keptHere()) ? keptHere() : null);
}

/**
 * What to test, and with which definition. Child processes get `env`: a home of their own with the
 * definition kept in it, so a check neither reads nor changes what this computer keeps.
 */
export function underTest() {
    const real = realDefinition();
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'matrix-tsunagi-verify-'));
    process.on('exit', () => fs.rmSync(home, { recursive: true, force: true }));
    const xdf = path.join(home, 'mss54hp-0401.xdf');
    let dist = path.join(ROOT, 'dist');
    if (real) {
        fs.copyFileSync(real, xdf);
    } else {
        const bytes = madeUpDefinition();
        fs.writeFileSync(xdf, bytes);
        dist = path.join(ROOT, 'dist-verify');
        execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs'), '--test-definition', lfSha256(bytes)], { stdio: ['ignore', 'ignore', 'inherit'] });
    }
    console.log(real ? '(the real definition, against dist/)' : '(no real definition here: a made-up one, against dist-verify/)');
    return { dist, xdf, real: !!real, env: { ...process.env, MATRIX_TSUNAGI_HOME: home } };
}
