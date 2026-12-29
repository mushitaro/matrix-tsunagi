/**
 * What is looked up in the definition is what TUNER itself holds.
 *
 * TUNER's code is bundled twice for this: as it is, with its own constants and catalog, and as it
 * ships here, with the lookups in their place. Both are asked for every constant and every item.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';
import { ROOT, lfSha256, madeUpDefinition, underTest } from './lib/definition.mjs';
import { ITEMS, LOOKED_UP, rewrite, tunerMaterial } from './lib/tuner-material.mjs';

let fails = 0;
const check = (n, c, d) => { console.log('  ' + (c ? 'PASS' : 'FAIL') + '  ' + n + (c ? '' : ' — ' + (d ?? ''))); if (!c) fails++; };
const { dist, xdf, real } = underTest();
const bytes = new Uint8Array(fs.readFileSync(xdf));

console.log('\n[the reader is TUNER\'s]');
const copied = path.join(ROOT, 'src', 'material', 'tuner');
const vendor = JSON.parse(fs.readFileSync(path.join(copied, 'vendor.json'), 'utf8'));
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(copied, f), 'utf8').replace(/\r\n/g, '\n')).digest('hex');
const edited = Object.entries(vendor.sha256).filter(([f, want]) => sha(f) !== want).map(([f]) => f);
check(`src/material/tuner is TUNER's ${vendor.commit.slice(0, 7)}, unedited`, edited.length === 0, `${edited.join(', ')}: change it in TUNER and copy it again`);

console.log('\n[same numbers]');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'matrix-tsunagi-definition-'));
process.on('exit', () => fs.rmSync(work, { recursive: true, force: true }));
async function tuner(name, plugins) {
    const outfile = path.join(work, `${name}.mjs`);
    await esbuild.build({
        stdin: {
            contents: `export * as constants from './vendor/tuner/src/config/constants';
                export { findEcuItem } from './vendor/tuner/src/lib/ecu-items/catalog';
                export { withDefinition } from './src/material/lookup';
                export { openDefinition } from './src/material/definition';`,
            resolveDir: ROOT, loader: 'ts',
        },
        outfile, bundle: true, platform: 'node', format: 'esm', absWorkingDir: ROOT, plugins, logLevel: 'error',
        define: { __TEST_EDITION__: real ? 'undefined' : JSON.stringify(lfSha256(bytes)) },
    });
    return import(pathToFileURL(outfile).href);
}
const own = await tuner('own', []);
const shipped = await tuner('shipped', [tunerMaterial(ROOT)]);
const definition = await shipped.openDefinition(bytes);
const looked = (f) => shipped.withDefinition(definition, f);

const constants = Object.keys(own.constants).filter(k => typeof own.constants[k] !== 'function');
const differ = constants.filter(k => JSON.stringify(own.constants[k]) !== looked(() => JSON.stringify(shipped.constants[k])));
check(`every constant of TUNER's constants.ts (${constants.length})`, constants.length > 0 && differ.length === 0, differ.join(', '));

/** What the calculation uses of an item: where, how many, and the value of every raw number. */
function facts(item) {
    const run = (d) => {
        const raws = d.bits === 8 ? 256 : 65536;
        const h = crypto.createHash('sha256');
        for (let i = 0; i < raws; i++) {
            const raw = d.signed && i >= raws / 2 ? i - raws : i;
            const value = d.scaling.toPhysical(raw);
            h.update(`${value},${Math.round(d.scaling.toRaw(value))};`);
        }
        return { address: d.address, bits: d.bits, signed: !!d.signed, n: d.n, rows: d.rows, cols: d.cols, values: h.digest('hex').slice(0, 12) };
    };
    if (item.kind === 'constant') return { kind: item.kind, bank: item.bank, v: run(item) };
    return { kind: item.kind, bank: item.bank, x: run(item.x), ...(item.y ? { y: run(item.y) } : {}), v: run(item.values) };
}
for (const name of ITEMS) {
    const a = JSON.stringify(facts(own.findEcuItem(name))), b = JSON.stringify(looked(() => facts(shipped.findEcuItem(name))));
    check(`${name}: place, size, and every raw value`, a === b, `\n        TUNER ${a}\n        here  ${b}`);
}
const moved = { ...definition, graph: { ...definition.graph, nodes: definition.graph.nodes.map(n => (n.name === 'k_rf_korr_hys' ? { ...n, addr: n.addr + 2 } : n)) } };
check('control: a parameter moved by two bytes is seen',
    JSON.stringify(facts(own.findEcuItem('k_rf_korr_hys'))) !== JSON.stringify(shipped.withDefinition(moved, () => facts(shipped.findEcuItem('k_rf_korr_hys')))));
let stopped = false;
try { rewrite('config/constants.ts', 'export const NOTHING = 1;'); } catch { stopped = true; }
check('control: the build stops when TUNER no longer reads the way the lookups replace', stopped);
check('the definition has every name looked up', LOOKED_UP.every(n => definition.graph.nameIndex[n]), LOOKED_UP.filter(n => !definition.graph.nameIndex[n]).join(', '));

console.log('\n[what is accepted]');
const at = (d) => import(pathToFileURL(path.join(d, 'index.js')).href);
const under = await at(dist);
const ships = await at(path.join(ROOT, 'dist'));
const refusal = async (lib, b) => { try { await lib.mapping.openDefinition(b); return ''; } catch (e) { return e instanceof lib.mapping.InputError ? e.message : `not an InputError: ${e}`; } };
const text = (s) => new TextEncoder().encode(s);
check('the same file with Windows line ends is the same edition',
    await refusal(under, text(new TextDecoder().decode(bytes).replace(/\r?\n/g, '\r\n'))) === '');
check('one changed byte is another edition, and refused', /different edition/.test(await refusal(under, text(new TextDecoder().decode(bytes) + ' '))));
check("GitHub's page about the file is named as that", /GitHub's page/.test(await refusal(under, text('<!DOCTYPE html><html></html>'))));
check('anything else is not a definition', /not a TunerPro definition/.test(await refusal(under, text('hello'))));
check('dist/, the bundle that ships, refuses the made-up definition of the checks', /different edition/.test(await refusal(ships, new Uint8Array(madeUpDefinition()))));

if (!real) {
    console.log('\n[dist-verify/ stands for dist/]');
    // Chunk names carry a hash of their content, so they are compared in order with the hashes out.
    const all = (d) => ['cli.js', 'index.js', 'mapping.js', 'mcp.js', 'migration.js', ...fs.readdirSync(path.join(d, 'chunks')).map(f => `chunks/${f}`)]
        .map(f => fs.readFileSync(path.join(d, f), 'utf8').replace(/chunk-[A-Z0-9]{8}/g, 'chunk')
            .replace(/await \((?:void 0|"[0-9a-f]{64}") \? openDefinitionFile\(bytes, \{ \[(?:void 0|"[0-9a-f]{64}")\]/g, 'await (EDITION'));
    const a = all(path.join(ROOT, 'dist')).sort(), b = all(dist).sort();
    const off = a.filter((s, i) => s !== b[i]).length;
    check('the two bundles differ only in the edition they accept', a.length === b.length && off === 0, `${off} of ${a.length} files differ elsewhere`);
}

console.log(fails ? `\n${fails} FAIL` : '\nall PASS');
process.exit(fails ? 1 : 0);
