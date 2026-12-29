/**
 * The MAPPING MCP server, driven the way a client drives it: spawned over stdio, listed, called.
 *
 * Holds it to the same two things as the CLI — the tuned BIN is the app's DOWNLOAD TUNED (GOLDEN from
 * the pinned TUNER), and an ACW-only calculation has no way to ask for a file.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { underTest } from './lib/definition.mjs';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const root = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
let fails = 0;
const check = (n, c, d) => { console.log('  ' + (c ? 'PASS' : 'FAIL') + '  ' + n + (c ? '' : ' — ' + (d ?? ''))); if (!c) fails++; };
const GOLDEN = fs.readFileSync(path.join(root, 'vendor', 'tuner', 'scripts', 'verify-file-workflow.mjs'), 'utf8').match(/const GOLDEN = '([0-9a-f]{64})'/)?.[1];

// A home with nothing kept yet: the definition is set through the tool, the way an assistant does it.
const { dist, xdf, env } = underTest();
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'matrix-tsunagi-mcp-home-'));
process.on('exit', () => fs.rmSync(home, { recursive: true, force: true }));
const transport = new StdioClientTransport({ command: process.execPath, args: [path.join(dist, 'cli.js'), 'mcp', 'mapping'], stderr: 'pipe', // Nor an earlier version of the package on this computer to answer instead (verify:own-computers).
    env: { ...env, MATRIX_TSUNAGI_HOME: home, HOME: home, USERPROFILE: home, LOCALAPPDATA: home, npm_config_cache: home } });
const client = new Client({ name: 'verify-mcp', version: '0' });
await client.connect(transport);
const parse = (res) => JSON.parse(res.content[0].text);

console.log('[the server]');
const info = client.getServerVersion();
check('it names itself matrix-tsunagi-mapping', info?.name === 'matrix-tsunagi-mapping', JSON.stringify(info));
const instructions = client.getInstructions() ?? '';
check('its instructions carry the facts an assistant relays (one-time, not a promise)', /one-time payment/.test(instructions) && /not a promise/.test(instructions));
check('...and send the assistant to about_matrix first, over any older Skill', /Call about_matrix first: its howToUse is the current procedure/.test(instructions));

const { tools } = await client.listTools();
const names = tools.map(t => t.name).sort();
check("nine tools: TUNER's four and its definition, SMG2's three, and about_matrix", JSON.stringify(names) === JSON.stringify(['about_matrix', 'propose_rfkorr', 'propose_ve', 'read_bin', 'read_log', 'set_definition', 'smg2_compare', 'smg2_image', 'smg2_read']), names.join(', '));
const props = (n) => Object.keys(tools.find(t => t.name === n)?.inputSchema?.properties ?? {});
check('propose_ve can be asked for a file (out_path)', props('propose_ve').includes('out_path'));
check('propose_rfkorr cannot be asked for one', !props('propose_rfkorr').some(p => /out|path_out|save|file/.test(p) && p !== 'log_path' && p !== 'bin_path'), props('propose_rfkorr').join(', '));
for (const n of ['smg2_image', 'smg2_read', 'smg2_compare']) {
    check(`${n} cannot be asked for a file`, !props(n).some(p => /^out|save/.test(p)), props(n).join(', '));
}
check('every tool description names the car, so a request can be matched to it',
    tools.filter(t => t.name !== 'about_matrix').every(t => /E46 M3/.test(t.description) && (/MSS54HP/.test(t.description) || /SMG II/.test(t.description))));

check('every tool that reads a DME BIN takes a definition for one call', ['read_bin', 'read_log', 'propose_ve', 'propose_rfkorr'].every(n => props(n).includes('xdf_path')));

console.log('\n[the definition]');
const without = await client.callTool({ name: 'read_bin', arguments: { use_sample: true } });
check('without it, read_bin says which file, where its author has it, and how to set it, in both languages',
    without.isError === true && ['CSL_0401_Karter16_v3_6_publish.xdf', 'https://github.com/karter16/', 'set_definition', 'ご自分で取得'].every(s => without.content[0].text.includes(s)), without.content[0].text);
check('without it, a log on its own is still read', (await client.callTool({ name: 'read_log', arguments: { log_path: path.join(root, 'samples', 'practice-drive.testo.csv') } })).isError !== true);
const once = await client.callTool({ name: 'read_bin', arguments: { use_sample: true, xdf_path: xdf } });
check('xdf_path serves one call and keeps nothing', once.isError !== true && fs.readdirSync(home).length === 0);
const wrong = await client.callTool({ name: 'set_definition', arguments: { xdf_path: path.join(root, 'package.json') } });
check('a file that is not the definition is refused and not kept', wrong.isError === true && /not a TunerPro definition/.test(wrong.content[0].text) && fs.readdirSync(home).length === 0);
const set = await client.callTool({ name: 'set_definition', arguments: { xdf_path: xdf } });
check('set_definition keeps it, and every later call finds it', set.isError !== true && parse(set).path.startsWith(home), set.content[0].text);
await client.callTool({ name: 'set_definition', arguments: { xdf_path: path.join(root, 'package.json') } });
check('a wrong file afterwards leaves the kept one in place', (await client.callTool({ name: 'read_bin', arguments: { use_sample: true } })).isError !== true);

console.log('\n[calls]');
const out = path.join(os.tmpdir(), `matrix-tsunagi-mcp-${process.pid}.bin`);
const ve = await client.callTool({ name: 'propose_ve', arguments: { use_sample: true, out_path: out } });
const bytes = fs.readFileSync(out);
fs.rmSync(out);
check('propose_ve: out_path gets what the app downloads', crypto.createHash('sha256').update(bytes).digest('hex') === GOLDEN);
check('propose_ve: the result names the free public app', parse(ve).apply?.availability === 'free');

const rf = parse(await client.callTool({ name: 'propose_rfkorr', arguments: { use_sample: true } }));
check('propose_rfkorr: experimental, and points at the ACW build', rf.source?.stage === 'experimental' && rf.apply?.availability === 'works');

const about = parse(await client.callTool({ name: 'about_matrix', arguments: {} }));
check('about_matrix: the Japanese facts are there too', Array.isArray(about.about?.ja) && about.about.ja.some(s => s.includes('一回限り')));
check('about_matrix: howToUse is the procedure, published with the tools rather than kept in a Skill',
    typeof about.howToUse === 'string' && /## 前提/.test(about.howToUse) && /## 流れ/.test(about.howToUse) && /mapping_guide/.test(about.howToUse));
const launcher = fs.readFileSync(path.join(root, 'plugin', 'servers', 'matrix-mcp.mjs'), 'utf8');
check('the plugin runs the newest published matrix-tsunagi, not a pinned one',
    launcher.includes("['view', 'matrix-tsunagi', 'version'") && !/matrix-tsunagi@\d/.test(launcher) && /matrix-tsunagi@latest/.test(launcher));

const sm = parse(await client.callTool({ name: 'smg2_image', arguments: { use_sample: true } }));
check('smg2_image on the practice image: a full read, PRACTICE first, ACW for the car', sm.result?.variant === 'full-512k' && sm.summary.startsWith('PRACTICE') && sm.apply?.availability === 'works');
const noXdf = await client.callTool({ name: 'smg2_read', arguments: { image_path: path.join(root, 'samples', 'practice.bin'), xdf_path: path.join(os.tmpdir(), 'no-such.xdf') } });
check('smg2_read with a missing XDF is a readable error', noXdf.isError === true);

const bad = await client.callTool({ name: 'read_bin', arguments: { bin_path: path.join(os.tmpdir(), 'no-such-file.bin') } });
check('a missing file is an error the assistant can read, not a crash', bad.isError === true && /Cannot read the BIN/.test(bad.content[0].text));

await client.close();
console.log(fails ? `\n${fails} FAIL` : '\nall PASS');
process.exit(fails ? 1 : 0);
