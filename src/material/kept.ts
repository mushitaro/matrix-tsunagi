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
import type { Definition } from './definition';

// Node 18, which this package supports, has no global `crypto`.
(globalThis as { crypto?: unknown }).crypto ??= webcrypto;

/** MATRIX_TSUNAGI_HOME moves the folder; without it, a folder in the person's own home. */
export const keptPath = (): string =>
    path.join(process.env.MATRIX_TSUNAGI_HOME || path.join(os.homedir(), '.matrix-tsunagi'), 'mss54hp-0401.xdf');

function read(file: string): Uint8Array {
    try { return new Uint8Array(fs.readFileSync(file)); } catch { throw new InputError(`Cannot read the definition at ${file}.`); }
}

/** One server answers many calls; the file is read again only when it changed. */
let last: { key: string; definition: Definition } | null = null;

async function open(file: string): Promise<Definition> {
    const stat = fs.statSync(file, { throwIfNoEntry: false });
    const key = `${path.resolve(file)}|${stat?.mtimeMs}|${stat?.size}`;
    if (last?.key !== key) last = { key, definition: await openDefinition(read(file)) };
    return last.definition;
}

/** The file named for this call, else the kept one, else undefined. */
export async function definitionFor(file?: string): Promise<Definition | undefined> {
    if (file) return open(file);
    return fs.existsSync(keptPath()) ? open(keptPath()) : undefined;
}

/** Checks the file, then keeps a copy. A file that does not pass leaves the kept one alone. */
export async function keepDefinition(file: string): Promise<{ edition: string; path: string }> {
    const bytes = read(file);
    const { edition } = await openDefinition(bytes);
    const target = keptPath();
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const partial = `${target}.${process.pid}.partial`;
    fs.writeFileSync(partial, bytes);
    fs.renameSync(partial, target);
    return { edition, path: target };
}
