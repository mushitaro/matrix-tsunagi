/**
 * The line this package keeps, and the words it hands an assistant to repeat.
 *
 *   - Only what the free public app also writes comes out as a file (the VE map). An ACW-only
 *     calculation returns values and evidence, never a file — the ACW build makes that
 *     (operator, 2026-09-30).
 *   - Every experimental result says so, in both languages.
 *   - `apply` appears only on results that would have to be written to the car.
 *   - The relayed words stay true when paraphrased: MOROMI is one-time, and a MILESTONE is a wish on
 *     record, never a promise of a release (terms of service §3).
 *   - Nothing reaches the network but a definition the owner asks their account for, and the CSV parser is the version the app locks.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { underTest } from './lib/definition.mjs';

const root = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
let fails = 0;
const check = (n, c, d) => { console.log('  ' + (c ? 'PASS' : 'FAIL') + '  ' + n + (c ? '' : ' — ' + (d ?? ''))); if (!c) fails++; };

const { dist, xdf, env } = underTest();
const lib = await import(pathToFileURL(path.join(dist, 'index.js')).href);
const { mapping, ABOUT } = lib;
const definition = await mapping.openDefinition(new Uint8Array(fs.readFileSync(xdf)));
const bin = new Uint8Array(fs.readFileSync(path.join(root, 'samples', 'practice.bin')));
const csv = fs.readFileSync(path.join(root, 'samples', 'practice-drive.testo.csv'), 'utf8');

console.log('[files only where the free app makes them]');
const ve = mapping.proposeVe({ bin, csv, definition });
const rf = mapping.proposeRfKorr({ bin, csv, definition });
check('ve (stable) carries the tuned BIN', ve.tunedBin instanceof Uint8Array && ve.tunedBin.byteLength === 65536);
check('rfkorr (ACW-only) carries no file of any kind',
    !JSON.stringify(Object.keys(rf)).includes('Bin') && !Object.values(rf).some(v => v instanceof Uint8Array)
    && !Object.values(rf.result ?? {}).some(v => v instanceof Uint8Array));
const out = path.join(os.tmpdir(), `matrix-tsunagi-line-${process.pid}.bin`);
const r = spawnSync(process.execPath, [path.join(dist, 'cli.js'), 'mapping', 'rfkorr', '--sample', '--out', out], { encoding: 'utf8', env });
check('CLI refuses --out for rfkorr, and writes nothing', r.status === 1 && !fs.existsSync(out), `exit ${r.status}`);
check('... and says where the file is made instead', /ACW build/.test(r.stderr) && /mss54hp-csl-convert-tuner-preview\.pages\.dev/.test(r.stderr));

console.log('\n[stage and apply]');
check('ve: stable, apply = the free public TUNER',
    ve.source.stage === 'stable' && ve.apply?.availability === 'free' && ve.apply.url === 'https://mss54hp-csl-convert-tuner.tsunagi.app/');
check('rfkorr: experimental, with the note in English and Japanese',
    rf.source.stage === 'experimental' && !!rf.source.note?.en && !!rf.source.note?.ja);
check('rfkorr: apply = ACW, pointing at the ACW build itself (anyone may open it)', rf.apply?.availability === 'works' && rf.apply.url === 'https://mss54hp-csl-convert-tuner-preview.pages.dev/');
check('bin and log carry no apply — nothing there is written to a car',
    !('apply' in mapping.readBin({ bin, definition })) && !('apply' in mapping.readLog({ csv, bin, definition })));
for (const [name, env] of [['ve', ve], ['rfkorr', rf]]) {
    check(`${name}: apply.how in both languages`, !!env.apply?.how?.en && !!env.apply?.how?.ja);
}

console.log('\n[words an assistant repeats]');
const smg2 = mapping.smg2Image({ image: new Uint8Array(0x80000) });
const said = [
    ...ABOUT.en, ...ABOUT.ja,
    ve.apply.how.en, ve.apply.how.ja, rf.apply.how.en, rf.apply.how.ja, smg2.apply.how.en, smg2.apply.how.ja,
    ...Object.values(await import(pathToFileURL(path.join(root, 'dist', 'migration.js')).href).then(m => ({
        b: m.bootBackup({ image: m.practiceEcuImage() }).apply.how,
        e: m.m35080Read({ image: new Uint8Array(fs.readFileSync(path.join(root, 'samples', 'practice-m35080.bin'))) }).apply.how,
    }))).flatMap(h => [h.en, h.ja]),
].join('\n');
// SMG2's ACW build never writes to the gearbox ECU (its README, "書き込みが無い理由"), so what it is
// said to do must not include writing to the car.
check('SMG2 is never said to write to the car', !/write|writing|written/i.test(smg2.apply.how.en) && !/書き込/.test(smg2.apply.how.ja), smg2.apply.how.en);
check('SMG2 results point at its ACW build', smg2.apply.availability === 'works' && /E46M3SMG2/.test(smg2.apply.app));
// The apps are anyone's, the ACW builds included; MOROMI brings the AI working with them (operator,
// 2026-12-02, docs/acw/PLAN.md §3.6). So no relayed sentence may say a build is for purchasers or
// installer owners, every ACW apply says anyone can use it, and ABOUT says what MOROMI adds.
const acwHow = [rf.apply.how, smg2.apply.how, ...(await import(pathToFileURL(path.join(root, 'dist', 'migration.js')).href).then(m => [
    m.bootBackup({ image: m.practiceEcuImage() }).apply.how,
    m.m35080Read({ image: new Uint8Array(fs.readFileSync(path.join(root, 'samples', 'practice-m35080.bin'))) }).apply.how,
]))];
// Sentence by sentence: one that names an app or a build and keeps it for those who bought MOROMI
// fails, whatever stands between the two (a list of app names does not hide it). A sentence about the
// Matrix connector or the AI, or about SMG2's MS4X definition, may say "for those with MOROMI": that
// is what MOROMI brings. Installer owners are gone from the sentences altogether.
// Split at 。 and ". " only outside brackets: a list of apps in （…） is part of its sentence.
function splitSentences(text) {
    const out = [];
    let depth = 0, cur = '';
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        cur += c;
        if ('（(「'.includes(c)) depth++;
        else if ('）)」'.includes(c)) depth = Math.max(0, depth - 1);
        else if (c === '\n' || (depth === 0 && (c === '。' || (c === '.' && /\s/.test(text[i + 1] ?? ' '))))) { out.push(cur); cur = ''; depth = 0; }
    }
    return [...out, cur].map(t => t.replace(/https?:\/\/\S+/g, '').trim()).filter(Boolean);
}
const sentences = splitSentences(said);
const NAMES_APP = { en: /\b(?:ACW|builds?|apps?|TUNER|MAPPING|MONITORING|BOOT|MIGRATION)\b/, ja: /ACW|版|アプリ|TUNER|MAPPING|MONITORING|BOOT|MIGRATION/ };
const FOR_BUYERS = { en: /\b(?:bought|purchased|purchasers?)\b|\bbuy\b[^.]*\bMOROMI\b/i, ja: /(?:購入|仕込|お買い)[^。]{0,24}方/ };
const ABOUT_AI = /\bAI\b|Matrix connector|Matrix コネクタ|\bdefinition\b|定義/;
const gated = sentences.filter(t => /施工|installer owner|owners of cars TSUNAGI has worked on/i.test(t)
    || (!ABOUT_AI.test(t) && ((NAMES_APP.en.test(t) && FOR_BUYERS.en.test(t)) || (NAMES_APP.ja.test(t) && FOR_BUYERS.ja.test(t)))));
check('no relayed sentence keeps an app for purchasers or installer owners', gated.length === 0, gated.join(' / '));
// Each ACW apply points at that app's own ACW build, the one anyone may open, never at MESH.
const ACW_URL = {
    tuner: 'https://mss54hp-csl-convert-tuner-preview.pages.dev/',
    smg2: 'https://e46m3smg2-mapping-preview.pages.dev/',
    boot: 'https://mss54hp-csl-convert-boot-preview.pages.dev/',
    m35080: 'https://e46-m35080-migration-preview.pages.dev/',
};
const acwUrls = { tuner: rf.apply.url, smg2: smg2.apply.url, ...(await import(pathToFileURL(path.join(root, 'dist', 'migration.js')).href).then(m => ({
    boot: m.bootBackup({ image: m.practiceEcuImage() }).apply.url,
    m35080: m.m35080Read({ image: new Uint8Array(fs.readFileSync(path.join(root, 'samples', 'practice-m35080.bin'))) }).apply.url,
}))) };
const wrongUrl = Object.entries(ACW_URL).filter(([k, u]) => acwUrls[k] !== u || lib.APPS[k].acw !== u);
check('every ACW apply points at its own app\'s ACW build (TUNER, SMG2, BOOT, M35080)', wrongUrl.length === 0, wrongUrl.map(([k]) => `${k}: ${acwUrls[k]}`).join(', '));
check('every ACW apply says anyone can use it, in both languages', acwHow.length === 4 && acwHow.every(h => /Anyone can use the ACW build/.test(h.en) && /どなたでも/.test(h.ja)));
check('ABOUT says once what MOROMI adds: the AI working with the open app (the Matrix connector)',
    ABOUT.en.filter(l => /Matrix connector/.test(l) && /MOROMI/.test(l)).length === 1 && ABOUT.ja.filter(l => /Matrix コネクタ/.test(l) && /MOROMI/.test(l)).length === 1);
check('MOROMI is described as one-time, in both languages', /one-time payment/.test(ABOUT.en.join(' ')) && /一回限り/.test(ABOUT.ja.join(' ')));
check('the MILESTONE sentence says it is not a promise, in both languages',
    /not a promise of any release or date/.test(ABOUT.en.join(' ')) && /約束するものではありません/.test(ABOUT.ja.join(' ')));
const forbidden = ['when enough', 'once enough', 'will be released', 'will ship', 'guarantee', 'subscribe', 'monthly', '集まれば', '本番公開', '保証', '月額', 'サブスク'];
const hit = forbidden.filter(w => said.toLowerCase().includes(w.toLowerCase()));
check('no phrase that turns a MILESTONE into a promise, or MOROMI into a subscription', hit.length === 0, hit.join(', '));

console.log('\n[nothing leaves the machine]');
const bundles = [path.join(root, 'dist', 'cli.js'), ...fs.readdirSync(path.join(root, 'dist', 'chunks')).filter(f => f.endsWith('.js')).map(f => path.join(root, 'dist', 'chunks', f))];
const netApi = /\bfetch\(|XMLHttpRequest|https?\.request\(|new WebSocket\(|net\.connect\(|dgram\./g;
const stray = [];
const account = new Set();
for (const f of bundles) {
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(netApi)) {
        // papaparse's NetworkStreamer (download: true) is bundled but never reached: TUNER's parser
        // hands it a string, and Node has no XMLHttpRequest to begin with.
        const before = s.slice(Math.max(0, m.index - 1500), m.index);
        if (m[0] === 'XMLHttpRequest' && /function NetworkStreamer\(/.test(before)) continue;
        // The one call out: the account's definition, only when the owner asks for it (account.ts).
        const section = [...s.slice(0, m.index).matchAll(/^\/\/ ((?:src|vendor|node_modules)\/\S+)$/gm)].at(-1)?.[1];
        if (m[0] === 'fetch(' && section === 'src/material/account.ts') { account.add(path.basename(f)); continue; }
        stray.push(`${path.basename(f)}@${m.index}: ${m[0]}`);
    }
}
check('no network call in the bundles, but the account\'s definition', account.size > 0 && stray.length === 0, stray.join('; '));
const parserSrc = fs.readFileSync(path.join(root, 'vendor', 'tuner', 'src', 'lib', 'log-engine', 'parser.ts'), 'utf8');
check('TUNER\'s parser never asks papaparse to download', !/download\s*:\s*true/.test(parserSrc));

console.log('\n[the app\'s parser, not a neighbour of it]');
const lock = JSON.parse(fs.readFileSync(path.join(root, 'vendor', 'tuner', 'package-lock.json'), 'utf8'));
const want = lock.packages['node_modules/papaparse']?.version;
const have = JSON.parse(fs.readFileSync(path.join(root, 'node_modules', 'papaparse', 'package.json'), 'utf8')).version;
check(`papaparse is the version TUNER locks (${want})`, want === have, `bundled ${have}`);

console.log('\n[the registry entry names this package]');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const server = JSON.parse(fs.readFileSync(path.join(root, 'server.json'), 'utf8'));
check('server.json name is package.json mcpName (the registry\'s ownership proof)', server.name === pkg.mcpName);
check('server.json, its npm package entry and package.json carry one version',
    server.version === pkg.version && server.packages?.[0]?.version === pkg.version && server.packages?.[0]?.identifier === pkg.name,
    `${server.version} / ${server.packages?.[0]?.version} / ${pkg.version}`);
check('server.json description fits the registry (100 characters)', server.description.length <= 100, `${server.description.length}`);
const wrap = JSON.parse(fs.readFileSync(path.join(root, 'packages', 'migration', 'package.json'), 'utf8'));
const wrapServer = JSON.parse(fs.readFileSync(path.join(root, 'packages', 'migration', 'server.json'), 'utf8'));
check('MIGRATION: the wrapper package, its registry entry and matrix-tsunagi carry one version, pinned exactly',
    wrap.version === pkg.version && wrap.dependencies?.['matrix-tsunagi'] === pkg.version && wrapServer.version === pkg.version && wrapServer.packages?.[0]?.version === pkg.version,
    `${wrap.version} / dep ${wrap.dependencies?.['matrix-tsunagi']} / ${wrapServer.version} / ${pkg.version}`);
check('MIGRATION: the wrapper\'s mcpName is its registry entry\'s name', wrap.mcpName === wrapServer.name && wrapServer.packages?.[0]?.identifier === wrap.name);
check('MIGRATION: the wrapper imports an export matrix-tsunagi actually has', !!pkg.exports?.['./mcp'] && /from 'matrix-tsunagi\/mcp'/.test(fs.readFileSync(path.join(root, 'packages', 'migration', 'bin.js'), 'utf8')));

console.log(fails ? `\n${fails} FAIL` : '\nall PASS');
process.exit(fails ? 1 : 0);
