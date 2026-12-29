/**
 * A computer with no definition goes on working, and the account's copy reaches only its owner.
 *
 *   - an earlier version already here answers in the meantime, and nothing is downloaded for it;
 *   - the browser hand-over: what is asked for, what is refused, what is kept, and that it is
 *     read again with the network gone.
 *
 * The server here is a stand-in for TUNER's /api/definitions/handoff, with the same contract
 * (docs/definition.md).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';
import { ROOT } from './lib/definition.mjs';

let fails = 0;
const check = (n, c, d) => { console.log('  ' + (c ? 'PASS' : 'FAIL') + '  ' + n + (c ? '' : ' — ' + (d ?? ''))); if (!c) fails++; };
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'matrix-tsunagi-own-'));
process.on('exit', () => fs.rmSync(work, { recursive: true, force: true }));
const home = path.join(work, 'home');
const cache = path.join(work, 'cache');
const env = { ...process.env, MATRIX_TSUNAGI_HOME: home, npm_config_cache: cache, LOCALAPPDATA: work, HOME: work, USERPROFILE: work };
const cli = (...args) => spawnSync(process.execPath, [path.join(ROOT, 'dist', 'cli.js'), ...args], { encoding: 'utf8', env, maxBuffer: 1 << 26 });
/** A stand-in for a version npx ran before: it answers with its version and the arguments it got. */
const ran = (version) => {
    const dir = path.join(cache, '_npx', `run-${version}`, 'node_modules', 'matrix-tsunagi');
    fs.mkdirSync(path.join(dir, 'dist'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'matrix-tsunagi', version, type: 'module' }));
    fs.writeFileSync(path.join(dir, 'dist', 'cli.js'), `if (process.argv.includes('bad.bin')) { process.stderr.write(JSON.stringify({ error: 'its own words' })); process.exit(1); }
        process.stdout.write(JSON.stringify({ by: '${version}', args: process.argv.slice(2) }));`);
};

console.log('[no definition yet]');
ran('0.6.0');
const none = cli('mapping', 'bin', '--sample');
check('with no earlier version here, the answer is how to set the definition', none.status === 1 && /set_definition/.test(none.stderr), none.stderr);
ran('0.4.0'); ran('0.5.0');
const old = cli('mapping', 've', '--sample', '--out', 'x.bin');
const said = old.status === 0 ? JSON.parse(old.stdout) : {};
check('the newest earlier version here gets the same command', said.by === '0.5.0' && said.args?.join(' ') === 'mapping ve --sample --out x.bin', old.stderr);
check('... and the answer says which version computed it, in both languages', /0\.5\.0/.test(said.notice) && /この PC/.test(said.notice));
fs.writeFileSync(path.join(work, 'bad.bin'), '');
const err = spawnSync(process.execPath, [path.join(ROOT, 'dist', 'cli.js'), 'mapping', 'bin', '--bin', 'bad.bin'], { encoding: 'utf8', env, cwd: work });
check('its error comes back as its own words', err.status === 1 && JSON.parse(err.stderr).error === 'its own words', err.stderr);
{
    const { Client } = await import('@modelcontextprotocol/sdk/client/index.js');
    const { StdioClientTransport } = await import('@modelcontextprotocol/sdk/client/stdio.js');
    const client = new Client({ name: 'verify-own', version: '0' });
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [path.join(ROOT, 'dist', 'cli.js'), 'mcp', 'mapping'], env, stderr: 'pipe' }));
    const args = { bin_path: 'a.bin', log_path: 'b.csv' };
    for (const f of Object.values(args)) fs.copyFileSync(path.join(ROOT, 'samples', f === 'a.bin' ? 'practice.bin' : 'practice-drive.testo.csv'), path.join(work, f));
    const abs = { bin_path: path.join(work, 'a.bin'), log_path: path.join(work, 'b.csv') };
    for (const [tool, given, want] of [
        ['read_bin', { bin_path: abs.bin_path }, ['mapping', 'bin', '--bin', abs.bin_path]],
        ['read_log', abs, ['mapping', 'log', '--bin', abs.bin_path, '--log', abs.log_path]],
        ['propose_ve', { ...abs, out_path: 'o.bin' }, ['mapping', 've', '--bin', abs.bin_path, '--log', abs.log_path, '--out', 'o.bin']],
        ['propose_rfkorr', { use_sample: true }, ['mapping', 'rfkorr', '--sample']],
    ]) {
        const r = JSON.parse((await client.callTool({ name: tool, arguments: given })).content[0].text);
        check(`${tool} is answered by it too`, r.by === '0.5.0' && JSON.stringify(r.args) === JSON.stringify(want), JSON.stringify(r).slice(0, 300));
    }
    await client.close();
}

console.log('\n[the account\'s copy]');
const outfile = path.join(work, 'material.mjs');
await esbuild.build({
    stdin: { contents: `export * from './src/material/account'; export * from './src/material/kept';`, resolveDir: ROOT, loader: 'ts' },
    outfile, bundle: true, platform: 'node', format: 'esm', absWorkingDir: ROOT, logLevel: 'error', define: { __TEST_EDITION__: 'undefined' },
});
Object.assign(process.env, { MATRIX_TSUNAGI_HOME: home });
const m = await import(pathToFileURL(outfile).href);
const json = fs.readFileSync(path.join(ROOT, 'vendor', 'tuner', 'public', 'data', 'calibration-graph.json'), 'utf8');
const digest = (s, as) => crypto.createHash('sha256').update(s).digest(as);
const state = { named: true, damaged: false, challenge: '' };
const server = http.createServer((req, res) => {
    const code = req.headers['x-handoff-code'];
    const good = state.named && code === 'c0de' && digest(req.headers['x-handoff-verifier'] ?? '', 'base64url') === state.challenge;
    if (!good) { res.writeHead(404).end('{}'); return; }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ revision: 1, sha256: digest(state.damaged ? `${json} ` : json, 'hex'), jsonGz: gzipSync(json).toString('base64') }));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
let opened;
const statuses = [];
/** Presses the page's link with each code in turn. */
const browser = (...codes) => async (url) => {
    opened = new URL(url);
    state.challenge = opened.searchParams.get('challenge');
    for (const code of codes) statuses.push((await fetch(`http://127.0.0.1:${opened.searchParams.get('port')}/?code=${code}`)).status);
};
const refusal = async (f) => { try { await f(); return ''; } catch (e) { return e.message; } };

check('an account that is not named gets nothing', /did not arrive/.test(await refusal(() => { state.named = false; return m.fromAccount(origin, browser('c0de'), 500); })));
state.named = true;
check('a wrong code gets nothing', /did not arrive/.test(await refusal(() => m.fromAccount(origin, browser('other'), 500))));
check('a link nobody presses ends by itself', /not pressed/.test(await refusal(() => m.fromAccount(origin, browser(), 50))));
state.damaged = true;
check('a copy damaged on the way is refused', /damaged/.test(await refusal(() => m.fromAccount(origin, browser('c0de'), 1500))));
state.damaged = false;
check('after all of that, nothing is kept', !fs.existsSync(m.accountPath()));
statuses.length = 0;
const copy = await m.fromAccount(origin, browser('other', 'not%20a%20code', 'c0de'));
await new Promise(r => setTimeout(r, 50));
check('codes that bring nothing do not end the wait: the right one after them is taken', statuses.join() === '502,404,200', statuses.join());
check('the browser is given the port and the challenge, and never the verifier', opened.pathname === '/api/definitions/handoff' && [...opened.searchParams.keys()].join() === 'port,challenge');
m.keepAccountCopy(copy);
await new Promise(r => { server.close(r); server.closeAllConnections(); });

const out = path.join(work, 'tuned.bin');
const own = cli('mapping', 've', '--sample', '--out', out);
const GOLDEN = fs.readFileSync(path.join(ROOT, 'vendor', 'tuner', 'scripts', 'verify-file-workflow.mjs'), 'utf8').match(/const GOLDEN = '([0-9a-f]{64})'/)?.[1];
check('with the server gone, dist/ computes from the kept copy, and the tuned BIN is the app\'s',
    own.status === 0 && !JSON.parse(own.stdout).notice && digest(fs.readFileSync(out), 'hex') === GOLDEN, own.stderr);
fs.writeFileSync(m.accountPath(), fs.readFileSync(m.accountPath()).subarray(0, 100_000));
const cut = cli('mapping', 'bin', '--sample');
check('a kept copy cut short is said to be damaged, not read', cut.status === 1 && /damaged/.test(cut.stderr), cut.stderr);

console.log(fails ? `\n${fails} FAIL` : '\nall PASS');
process.exit(fails ? 1 : 0);
