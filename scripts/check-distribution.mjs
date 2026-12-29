/**
 * Nothing of the calibration definition is in what we hand out.
 *
 *   node scripts/check-distribution.mjs     → exit 1, naming each place
 *
 * The addresses, scalings and names of the 0401 calibration are its author's work (the TunerPro
 * definition a person fetches themselves), so the npm package, its MIGRATION wrapper and the plugin
 * carry none of them, except the names the calculation looks up (LOOKED_UP). What to look for is read out of
 * the catalog TUNER publishes at the pinned commit, so a parameter TUNER starts to use is covered
 * without a change here.
 *
 *   - names: every parameter's, in every file;
 *   - addresses written 0x…: in every file, from four digits (shorter ones are also telegram bytes);
 *   - addresses as numbers, however written: in the parts of dist/ that are TUNER's code or this
 *     package's own. The other tools' numbers are about other chips or the flash's layout;
 *   - the author's descriptions, and equations of more than one step: in every file.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, catalog } from './lib/definition.mjs';
import { LOOKED_UP } from './lib/tuner-material.mjs';

/** A plain number that happens to equal an address. Reviewed one by one: section, number, why. */
const COINCIDENCE = [
    ['vendor/tuner/src/config/constants.ts', [2700, 2900, 3100], 'rpm breakpoints'],
    ['vendor/tuner/src/config/constants.ts', [450], 'a raw full-load value (DROPPED_MAX_RAW)'],
    ['vendor/tuner/src/lib/ve-calculator/chargeTemp.ts', [1150], 'the highest plausible ambient pressure, mbar'],
    ['src/mapping.ts', [480], 'the number of cells in the VE map'],
    ['src/mcp.ts', [510], "the gearbox ECU's name again"],
    ['vendor/smg2/packages/ds2-smg2/src/checksum.ts', [0x0C02A], "an address in the gearbox ECU's flash"],
    ['vendor/boot/packages/dme-flash/src/fastEntry.ts', [0xF500], 'the value of an identity record entry'],
];
/** Whole 4 KiB steps are sizes and sector limits; SMALLEST and below are counts and percentages. */
const SECTOR = 4096;
const SMALLEST = 256;

const params = catalog();
const plain = (name) => name.split(' (')[0].trim();
const names = new Set(params.map(p => plain(p.name).toLowerCase()));
for (const n of LOOKED_UP) names.delete(n.toLowerCase());
const runs = params.flatMap(p => [p, ...Object.values(p.axes ?? {})]);
const addresses = new Set(runs.map(r => r.addr).filter(a => a >= SMALLEST && a % SECTOR !== 0));
const squash = (s) => s.replace(/\s+/g, ' ').toLowerCase();
const descriptions = params.map(p => [plain(p.name), squash(p.desc?.en ?? '').slice(0, 48)]).filter(([, d]) => d.length >= 40);
const steps = (math) => math.replace(/\s/g, '').toLowerCase();
const equations = new Set(runs.map(r => steps(r.math ?? '')).filter(m => m.length >= 8 && (m.match(/[-+*/]/g) ?? []).length >= 2));
const COMMENT = /^\s*\/\/ ((?:src|vendor|node_modules)\/\S+)$/;

/** Everything in one file that comes from the definition. `counted` takes each number's section. */
function found(file, text, counted) {
    const out = [];
    let section = '';
    text.split('\n').forEach((line, i) => {
        section = COMMENT.exec(line)?.[1] ?? section;
        const say = (what) => out.push(`${file}:${i + 1}${section ? ` (${section})` : ''}: ${what}`);
        for (const [word] of line.matchAll(/[A-Za-z_][\w.]*/g)) {
            if (names.has(word.toLowerCase()) || word.split('.').some(w => names.has(w.toLowerCase()))) say(`the name ${word}`);
        }
        const ours = /^(vendor\/tuner|src)\//.test(section);
        // The gearbox ECU's own name has a number in it.
        for (const [n] of line.replaceAll('SMG II 510', 'SMG II').matchAll(/(?<![\w.])(?:0x[0-9a-f]+|\d+(?:e\d+)?)(?![\w.])/gi)) {
            const value = Number(n);
            if (!addresses.has(value)) continue;
            if (!ours && !/^0x[0-9a-f]{4,}$/i.test(n)) continue;
            if (COINCIDENCE.some(([s, values]) => s === section && values.includes(value))) counted?.add(`${section} ${value}`);
            else say(`${n}, which is an address`);
        }
        for (const [, , quoted] of line.matchAll(/(["'`])([^"'`]{8,60})\1/g)) {
            if (equations.has(steps(quoted))) say(`the equation ${quoted}`);
        }
    });
    const all = squash(text);
    for (const [name, words] of descriptions) if (all.includes(words)) out.push(`${file}: the description of ${name}`);
    return out;
}

/** What `npm pack` would put in a package: asked of npm, not listed here. */
function packed(dir) {
    const out = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: path.join(ROOT, dir), encoding: 'utf8', shell: process.platform === 'win32' });
    return JSON.parse(out)[0].files.map(f => path.posix.join(dir, f.path));
}
const plugin = fs.readdirSync(path.join(ROOT, 'plugin'), { recursive: true, withFileTypes: true })
    .filter(e => e.isFile()).map(e => path.relative(ROOT, path.join(e.parentPath ?? e.path, e.name)).replaceAll('\\', '/'));
const files = [...packed(''), ...packed('packages/migration'), ...plugin];

let fails = 0;
const check = (n, c, d) => { console.log('  ' + (c ? 'PASS' : 'FAIL') + '  ' + n + (c ? '' : ' — ' + (d ?? ''))); if (!c) fails++; };
console.log(`[${files.length} files, against ${params.length} parameters: ${names.size} names, ${addresses.size} addresses, ${equations.size} equations, ${descriptions.length} descriptions]`);

const definitions = files.filter(f => /\.(xdf|a2l|gar)$/i.test(f) || /calibration-graph/i.test(f));
check('no definition file', definitions.length === 0, definitions.join(', '));

// samples/: the practice files are data, held byte for byte to TUNER's by verify:golden.
const texts = files.filter(f => !f.startsWith('samples/')).map(f => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]);
const xdf = texts.filter(([, t]) => /<XDF(CONSTANT|TABLE|FUNCTION)\s+uniqueid=/.test(t)).map(([f]) => f);
check('no definition inside another file', xdf.length === 0, xdf.join(', '));

const used = new Set();
const hits = texts.flatMap(([f, t]) => found(f, t, used));
check('no name, address, equation or description of it', hits.length === 0, `${hits.length}\n${hits.slice(0, 40).map(h => '          ' + h).join('\n')}`);

const stale = COINCIDENCE.flatMap(([s, values]) => values.map(v => `${s} ${v}`)).filter(k => !used.has(k));
check('every reviewed coincidence is still there', stale.length === 0, `take out: ${stale.join(', ')}`);

console.log('\n[the check can fail]');
const bundle = texts.find(([f]) => f === 'dist/cli.js')[1];
const sections = new Set(bundle.split('\n').map(l => COMMENT.exec(l)?.[1]).filter(Boolean));
check('dist/cli.js still says which file each part came from',
    ['vendor/tuner/src/config/constants.ts', 'src/mapping.ts', 'src/material/lookup.ts'].every(s => sections.has(s)));
check("TUNER's own catalog is not among them", ![...sections].some(s => /ecu-items\/catalog|calibration-graph/.test(s)));
const table = params.find(p => p.kind === 'map' && !LOOKED_UP.includes(plain(p.name)));
const z = table.axes.z.addr;
const at = 'vendor/tuner/src/config/constants.ts';
const described = params.find(p => squash(p.desc?.en ?? '').length >= 60);
const equation = runs.find(r => equations.has(steps(r.math ?? ''))).math;
for (const [what, line] of [
    ['a name', `const t = "${plain(table.name)}";`],
    ['a name in a comment', `/* ${plain(table.name)} */`],
    ['an address in hex', `const a = 0x${z.toString(16).toUpperCase()};`],
    ['an address as a number', `const a = { ADDRESS: ${z} };`],
    ['an equation', `const m = "${equation}";`],
    ['a description', `const d = "${described.desc.en}";`],
]) check(`control: ${what} put into the bundle is found`, found('control', `// ${at}\n${line}`).length > 0, line);

console.log(fails ? `\n${fails} FAIL` : '\nall PASS');
process.exit(fails ? 1 : 0);
