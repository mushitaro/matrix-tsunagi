/**
 * TUNER's `findEcuItem`, answered from the definition instead of from TUNER's own catalog.
 *
 * The build puts this file in the place of `src/lib/ecu-items/catalog`, so none of that catalog
 * reaches the bundle.
 */
import type { EcuAxisDef, EcuItemDef, EcuNumericDef } from '@/lib/ecu-items/types';
import { buildScaling, rawDomain } from '@/lib/calibration/xdfMath';
import { parameter, runOf } from './lookup';
import type { Run } from './lookup';

/**
 * Where TUNER reads a run differently from the definition. One entry: TUNER derived the ambient
 * pressure axis from the DME's own conversion of that byte (ecu-items/catalog/density.ts says how).
 * verify:definition compares every item used here with TUNER's.
 */
const TUNER_READS: Readonly<Record<string, string>> = { 'KL_RF_P_UMG_KORR.x': 'x*3+498.5' };

function numeric(name: string, run: Run): EcuNumericDef {
    const r = runOf(name, run);
    const math = TUNER_READS[`${name}.${run}`] ?? r.math;
    const scaling = buildScaling(math, rawDomain(r.bits, r.signed));
    if (!scaling) throw new Error(`${name}: cannot compute ${math}`);
    return { address: r.addr, bits: r.bits, signed: r.signed, units: r.units, scaling };
}

const axis = (name: string, run: 'x' | 'y'): EcuAxisDef => ({ ...numeric(name, run), n: runOf(name, run).n, label: run.toUpperCase() });

export function findEcuItem(symbol: string): EcuItemDef {
    const node = parameter(symbol);
    const values = numeric(symbol, 'values');
    const base = {
        symbol, address: node.addr!, bank: node.bank!, category: 'load' as const, label: symbol,
        description: { en: '', ja: '' },
    };
    if (node.kind === 'constant') return { ...base, ...values, kind: 'constant' };
    if (node.kind === 'curve') return { ...base, kind: 'curve', x: axis(symbol, 'x'), values: { ...values, n: runOf(symbol).n } };
    const { rows, cols } = runOf(symbol);
    if (!rows || !cols) throw new Error(`the definition gives ${symbol} no size`);
    return {
        ...base, kind: 'map', x: axis(symbol, 'x'), y: axis(symbol, 'y'),
        values: { ...values, rows, cols },
    };
}
