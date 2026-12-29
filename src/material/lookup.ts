/**
 * Addresses and scalings by parameter name, out of the definition in use.
 *
 * TUNER's code reads them from constants while it computes. The build puts these lookups where
 * those constants stand (scripts/lib/tuner-material.mjs), so the calculation itself is still
 * TUNER's, unedited.
 *
 * "In use" is a module variable because the lookups happen deep inside TUNER's synchronous code.
 * Give `withDefinition` no async function: an await in the middle would let another call's definition in.
 */
import type { Axis, Graph, GraphNode } from '@/lib/calibration-graph/types';
import type { Definition } from './definition';

let inUse: Graph | null = null;

export function withDefinition<T>(definition: Definition, compute: () => T): T {
    const before = inUse;
    inUse = definition.graph;
    try { return compute(); } finally { inUse = before; }
}

/** Which run of numbers: a table's own values, or one of its axes. */
export type Run = 'values' | 'x' | 'y';

export interface RunDef { addr: number; bits: 8 | 16; signed: boolean; math: string; n: number; rows?: number; cols?: number; units: string }

const byName = new WeakMap<Graph, Map<string, GraphNode>>();

export function parameter(name: string): GraphNode {
    if (!inUse) throw new Error(`${name} was read with no definition in use`);
    let index = byName.get(inUse);
    if (!index) byName.set(inUse, index = new Map(inUse.nodes.map(n => [n.id, n])));
    const node = index.get(inUse.nameIndex[name] ?? '');
    if (!node) throw new Error(`the definition has no ${name}`);
    return node;
}

/** A missing or odd-sized run throws: a guess here would read as a plausible number. */
export function runOf(name: string, run: Run = 'values'): RunDef {
    const node = parameter(name);
    const source: Axis | GraphNode | undefined = node.kind === 'constant'
        ? (run === 'values' ? node : undefined)
        : node.axes?.[run !== 'values' ? run : node.kind === 'curve' ? 'y' : 'z'];
    if (source?.addr === undefined || (source.bits !== 8 && source.bits !== 16)) {
        throw new Error(`the definition gives ${name} no usable ${run}`);
    }
    const axis = node.kind === 'constant' ? null : source as Axis;
    const n = axis ? (axis.rows && axis.cols && run === 'values' ? axis.rows * axis.cols : axis.n ?? axis.cols ?? 0) : 1;
    return {
        addr: source.addr, bits: source.bits, signed: source.signed ?? false, math: source.math ?? 'X',
        n, rows: axis?.rows, cols: axis?.cols, units: source.units ?? '',
    };
}

export const addressOf = (name: string, run?: Run): number => runOf(name, run).addr;

function term(name: string, run: Run | undefined, form: RegExp, what: string): number {
    const { math } = runOf(name, run);
    const m = form.exec(math.replace(/\s/g, ''));
    if (!m) throw new Error(`${name}: ${math} is not ${what}`);
    return Number(m[1]);
}

/**
 * The n of `x/n`, for code that divides on the way in and multiplies on the way out. The number and
 * not a function, so both directions are the arithmetic TUNER wrote, to the last bit.
 */
export const divisorOf = (name: string, run?: Run): number => term(name, run, /^x\/(\d+)$/i, 'x/n');
/** The n of `x-n`. */
export const offsetOf = (name: string, run?: Run): number => term(name, run, /^x-(\d+)$/i, 'x-n');
