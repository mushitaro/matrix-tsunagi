/**
 * The definition this computer keeps, so a person sets the file once.
 *
 * The file itself is kept, not what was read out of it: its edition is checked again on every
 * start, by the same rule as when it was set. It is outside the package because every release
 * replaces the package.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { InputError } from '../errors';
import { openDefinition } from './definition';
import { sha256 } from './account';
import type { AccountCopy } from './account';
import type { Definition } from './definition';

// Node 18, which this package supports, has no global `crypto`.
(globalThis as { crypto?: unknown }).crypto ??= webcrypto;

/** MATRIX_TSUNAGI_HOME moves the folder; without it, a folder in the person's own home. */
const home = (): string => process.env.MATRIX_TSUNAGI_HOME || path.join(os.homedir(), '.matrix-tsunagi');
export const keptPath = (): string => path.join(home(), 'mss54hp-0401.xdf');
/** What arrived from the account (account.ts). Its own file, so neither replaces the other. */
export const accountPath = (): string => path.join(home(), 'mss54hp-0401.account.json');

function read(file: string): Uint8Array {
    try { return new Uint8Array(fs.readFileSync(file)); } catch { throw new InputError(`Cannot read the definition at ${file}.`); }
}

/** One server answers many calls; the file is read again only when it changed. */
let last: { key: string; definition: Definition } | null = null;

async function open(file: string): Promise<Definition> {
    const stat = fs.statSync(file, { throwIfNoEntry: false });
    const key = `${path.resolve(file)}|${stat?.mtimeMs}|${stat?.size}`;
    if (last?.key !== key) last = { key, definition: file === accountPath() ? openAccountCopy(read(file)) : await openDefinition(read(file)) };
    return last.definition;
}

/** Checked on every start, as the XDF is: a copy cut short must not be read as a whole one. */
function openAccountCopy(bytes: Uint8Array): Definition {
    let copy: AccountCopy;
    try {
        copy = JSON.parse(new TextDecoder().decode(bytes)) as AccountCopy;
        if (sha256(copy.json).digest('hex') !== copy.sha256) throw new Error('damaged');
        const graph = JSON.parse(copy.json) as Definition['graph'];
        if (!Array.isArray(graph.nodes) || !graph.nameIndex) throw new Error('not a definition');
        return { graph, edition: `(account copy ${copy.revision})`, sha256: copy.sha256 };
    } catch {
        throw new InputError('The definition from the account is damaged on this computer. Set it again. / アカウントから届いた定義が、この PC で壊れています。もう一度セットしてください。');
    }
}

/** The file named for this call, else the account's, else the kept one, else undefined. */
export async function definitionFor(file?: string): Promise<Definition | undefined> {
    if (file) return open(file);
    if (fs.existsSync(accountPath())) {
        try { return await open(accountPath()); } catch (e) { if (!fs.existsSync(keptPath())) throw e; }
    }
    return fs.existsSync(keptPath()) ? open(keptPath()) : undefined;
}

/** Checks the file, then keeps a copy. A file that does not pass leaves the kept one alone. */
export async function keepDefinition(file: string): Promise<{ edition: string; path: string }> {
    const bytes = read(file);
    const { edition } = await openDefinition(bytes);
    return { edition, path: put(keptPath(), bytes) };
}

/** Checks what arrived from the account, then keeps it. */
export function keepAccountCopy(copy: AccountCopy): { edition: string; path: string } {
    const bytes = new TextEncoder().encode(JSON.stringify(copy));
    const { edition } = openAccountCopy(bytes);
    return { edition, path: put(accountPath(), bytes) };
}

/** Whole or not at all: a stop half way leaves what was there. */
function put(target: string, bytes: Uint8Array): string {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const partial = `${target}.${process.pid}.partial`;
    fs.writeFileSync(partial, bytes);
    fs.renameSync(partial, target);
    return target;
}
