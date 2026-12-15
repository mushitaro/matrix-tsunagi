#!/usr/bin/env node
// The plugin's README follows TSUNAGI///M's README rules (the tsunagi-m-readme Skill; operator,
// 2026-12-02): two files, plugin/README.md in English and plugin/README.ja.md in Japanese, the
// language switch right under the product name, and the same sections in the same order. The hub's
// `readme.mjs --check` reads only a repository's root README, so plugin/ went on with the old form
// (one English file with a "## 日本語" section at the end) until the operator saw it (2026-12-16).
//
//   node scripts/check-plugin-readme.mjs     → exit 1, naming each problem
//
// The marks under the switch line are the hub's (tsunagi-m-readme §4): `reviewed <version>` in both,
// matched to plugin/.claude-plugin/plugin.json's version, and `english <12 digits>` in the Japanese.
//
// `npm run verify` runs it, and scripts/pack-plugin.mjs refuses to make a ZIP while it fails.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// The Skill's sections, in its order, in both languages. The plugin leaves some out (Development and
// Release belong to the repository's root README), but the ones it has keep these words and this order.
const SECTIONS = [
    ['Use it', '使う'],
    ['With your AI', 'AI と一緒に'],
    ['What it can do', 'できること'],
    ['Safety', '安全'],
    ['How it works', '仕組み'],
    ['Development', '開発'],
    ['Release', 'リリース'],
    ['Privacy', 'プライバシー'],
    ['License and credits', 'ライセンスとクレジット'],
];
const SWITCH = { en: 'English | [日本語](README.ja.md)', ja: '[English](README.md) | 日本語' };
const FILE = { en: 'plugin/README.md', ja: 'plugin/README.ja.md' };
const MAX_LINES = 250;
const MARK = /^<!-- readme: reviewed ([^\s,]+)(?:, english ([0-9a-f]+))? -->\s*$/m;

/**
 * The English the Japanese was matched to, as 12 hex digits: the same fingerprint as the hub's
 * `englishStamp` (tsunagi-m scripts/readme.mjs) — the English without its product name and its mark.
 * The check names the new one when the English has changed, so the Japanese is fixed in the same PR.
 */
export function englishStamp(text) {
    const own = text.replace(/\r\n/g, '\n')
        .replace(/<!-- BEGIN:([\w-]+)[\s\S]*?<!-- END:\1 -->/g, '')
        .replace(MARK, '')
        .replace(/^# .*$/m, '')
        .split('\n').map((l) => l.trimEnd()).join('\n')
        .replace(/\n{3,}/g, '\n\n').trim();
    return crypto.createHash('sha256').update(own).digest('hex').slice(0, 12);
}

/** Every problem with plugin/README.md and plugin/README.ja.md, as sentences naming the file. */
export function checkPluginReadme(root = ROOT) {
    const problems = [];
    const docs = {};
    const version = JSON.parse(fs.readFileSync(path.join(root, 'plugin', '.claude-plugin', 'plugin.json'), 'utf8')).version;
    for (const lang of ['en', 'ja']) {
        const f = FILE[lang];
        const abs = path.join(root, f);
        if (!fs.existsSync(abs)) { problems.push(`${f} is missing`); continue; }
        const lines = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n').split('\n');
        if (lines.length > MAX_LINES) problems.push(`${f} has ${lines.length} lines; at most ${MAX_LINES} (move records to docs/)`);
        const title = lines[0]?.startsWith('# ') ? lines[0] : null;
        if (!title) problems.push(`${f} does not start with the product name as "# …"`);
        const next = lines.slice(1).find(l => l.trim() !== '');
        if (next?.trim() !== SWITCH[lang]) problems.push(`${f}: the line right under the product name must be "${SWITCH[lang]}" (found "${(next ?? '').slice(0, 60)}${(next?.length ?? 0) > 60 ? '…' : ''}")`);
        let fenced = false;
        const h2 = [];
        for (const l of lines) {
            if (/^\s*```/.test(l)) fenced = !fenced;
            else if (!fenced && /^## /.test(l)) h2.push(l.slice(3).trim());
        }
        if (h2.includes('日本語')) problems.push(`${f} has a "## 日本語" section; Japanese goes in ${FILE.ja}`);
        const known = SECTIONS.map(s => s[lang === 'en' ? 0 : 1]);
        const unknown = h2.filter(h => h !== '日本語' && !known.includes(h));
        if (unknown.length) problems.push(`${f}: sections not in the README rules: ${unknown.map(h => `"## ${h}"`).join(', ')} (use ${known.map(h => `"${h}"`).join(', ')}; smaller parts take ###)`);
        const order = h2.map(h => known.indexOf(h)).filter(i => i >= 0);
        if (order.some((i, n) => n > 0 && i <= order[n - 1])) problems.push(`${f}: sections out of the README rules' order: ${h2.join(' → ')}`);
        const mark = MARK.exec(lines.join('\n'));
        if (!mark) problems.push(`${f} has no "<!-- readme: reviewed <version>${lang === 'ja' ? ', english <12 digits>' : ''} -->" under the switch line`);
        else if (mark[1] !== version) problems.push(`${f} was reviewed for ${mark[1]}, and the plugin is ${version}: read the sections again and write the new version`);
        docs[lang] = { title, h2, mark, text: lines.join('\n') };
    }
    if (docs.en && docs.ja) {
        const stamp = englishStamp(docs.en.text);
        if (docs.ja.mark && docs.ja.mark[2] !== stamp) problems.push(`${FILE.ja} was matched to another English (${docs.ja.mark[2] ?? 'none'}); fix the Japanese where ${FILE.en} changed, then write "english ${stamp}"`);
        if (docs.en.title && docs.ja.title && docs.en.title !== docs.ja.title) problems.push(`the product names differ: ${FILE.en} "${docs.en.title}", ${FILE.ja} "${docs.ja.title}"`);
        if (docs.en.h2.length !== docs.ja.h2.length) problems.push(`${FILE.en} has ${docs.en.h2.length} "##" sections and ${FILE.ja} has ${docs.ja.h2.length}; they must be the same`);
        const pairs = docs.en.h2.map((h, i) => [h, docs.ja.h2[i]]);
        const off = pairs.filter(([en, ja]) => ja !== undefined && SECTIONS.find(s => s[0] === en)?.[1] !== ja);
        if (off.length) problems.push(`the two READMEs' sections do not pair up: ${off.map(([en, ja]) => `"${en}" / "${ja}"`).join(', ')}`);
    }
    return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const problems = checkPluginReadme();
    if (problems.length) {
        console.error('[plugin README]');
        for (const p of problems) console.error('  FAIL  ' + p);
        process.exit(1);
    }
    console.log('[plugin README]\n  PASS  plugin/README.md and plugin/README.ja.md: the switch line, the same sections in the same order, reviewed for this version, the Japanese matched to this English');
}
