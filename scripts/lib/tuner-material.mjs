/**
 * Takes the calibration's addresses and scalings out of TUNER's code as it is bundled, and puts
 * lookups by name in their place (src/material/lookup.ts).
 *
 * An esbuild plugin and not an edit of vendor/tuner, because a bundle has to come from a public
 * commit. Every replacement names the text it expects and how often; when a moved pin changes that
 * text the build stops, rather than shipping an address or missing a new one.
 *
 * TUNER looks its addresses up by name from its PR 17 on (src/lib/material/addresses.ts,
 * setAddresses). When that is merged and the pin moves to it, ADDRESSES and its line in EDITS go:
 * put TUNER's noAddresses.ts in the place of includedAddresses.ts, and fill the table with
 * setAddresses(addressesFromGraph(graph)) where the definition is opened. The scalings in parser.ts
 * and patcher.ts and the item catalogue are still written out there, so those replacements stay
 * until TUNER looks them up too.
 */
import fs from 'node:fs';
import path from 'node:path';
import { transformSync } from 'esbuild';

const HEX = '0x[0-9A-Fa-f]+';

/** property in constants.ts → the lookup that answers it */
const ADDRESSES = {
    ADDRESS_MAP_CONFIG: ['k_rf_cfg'],
    ADDRESS_TEMP_LIMIT: ['K_LAA_TMOT_MIN'],
    ADDRESS_TEMP_LIMIT_MAX: ['K_LAA_TMOT_MAX'],
    ADDRESS_X_AXIS: ['kf_rf_soll', 'x'],
    ADDRESS_Y_AXIS: ['kf_rf_soll', 'y'],
    ADDRESS_DATA: ['kf_rf_soll'],
    ADDRESS_WARMUP_MAP: ['kf_rf_soll_kath'],
    ADDRESS_WOT_MAP: ['KF_TI_N_RF_VL'],
    ADDRESS_WOT_THRESHOLD_MAP: ['KF_BZ_WDK_VL'],
    WOT_THRESHOLD_X: ['KF_BZ_WDK_VL', 'x'],
    WOT_THRESHOLD_Y: ['KF_BZ_WDK_VL', 'y'],
    WOT_THRESHOLD_Z: ['KF_BZ_WDK_VL'],
    LOAD_THRESHOLD_X: ['KL_LA_N', 'x'],
    LOAD_THRESHOLD_Y: ['KL_LA_N'],
    F_MAX: ['K_LA_FMAX'],
    F_MIN: ['K_LA_FMIN'],
    ADDRESS: ['K_TE_TVTE_GA'],
    VALUES_ADDRESS: ['kl_rf_korr_rf_min'],
};
const args = (a) => a.map(s => JSON.stringify(s)).join(', ');
const div = (...a) => `divisorOf(${args(a)})`;
const off = (...a) => `offsetOf(${args(a)})`;

/** file → [text, replacement, how many times it stands there] */
const EDITS = {
    'config/constants.ts': [
        ...Object.entries(ADDRESSES).map(([key, name]) =>
            [new RegExp(`(^|[{\\s])${key}: ${HEX}`, 'gm'), `$1get ${key}() { return addressOf(${args(name)}); }`, 1]),
        [/TEMP_LIMIT_OFFSET_C: 48/g, `get TEMP_LIMIT_OFFSET_C() { return ${off('K_LAA_TMOT_MIN')}; }`, 1],
    ],
    'lib/binary-engine/parser.ts': [
        ['v => v / 10)', `v => v / ${div('KF_BZ_WDK_VL')})`, 1],
        ['v => v / 1000)', `v => v / ${div('KL_LA_N')})`, 1],
        ['F_MAX) / 32768', `F_MAX) / ${div('K_LA_FMAX')}`, 1],
        ['F_MIN) / 32768', `F_MIN) / ${div('K_LA_FMIN')}`, 1],
        ['raw / 1000 !==', `raw / ${div('kf_rf_soll_kath')} !==`, 1],
        ['rowData.push(rawValue / 1000)', `rowData.push(rawValue / ${div('kf_rf_soll')})`, 1],
        ['return val - 48', `return val - ${off('K_LAA_TMOT_MIN')}`, 1],
    ],
    'lib/binary-engine/patcher.ts': [
        ['this.setUint16(offset, Math.round(value * 1000))', `this.setUint16(offset, Math.round(value * ${div('kf_rf_soll')}))`, 1],
        ['(r * map.data[0].length + c) * 2, Math.round(value * 1000))', `(r * map.data[0].length + c) * 2, Math.round(value * ${div('kf_rf_soll_kath')}))`, 1],
        ['Math.round(v * 10)', `Math.round(v * ${div('KF_BZ_WDK_VL')})`, 1],
        ['tempCelsius + 48', `tempCelsius + ${off('K_LAA_TMOT_MIN')}`, 1],
    ],
    // Words shown to the owner that name a table by its definition's name.
    'lib/ve-calculator/cellCoverage.ts': [
        ["en: 'KF_TI_N_RF could not be read from this binary'", "en: 'the injection-time factor table could not be read from this binary'", 1],
        ["ja: 'この BIN から KF_TI_N_RF を読めなかった'", "ja: 'この BIN から噴射時間の係数の表を読めなかった'", 1],
    ],
};

/** Read through findEcuItem, in TUNER's egtTables.ts and chargeTemp.ts. */
export const ITEMS = ['KF_RF_KORR_DRREL', 'kf_rf_tabg_modell', 'kl_rf_korr_rf_min', 'k_rf_korr_hys', 'k_rf_korr_v_min', 'KL_RF_TAN_KORR', 'KL_RF_P_UMG_KORR'];
/** The parameters looked up by name: the only names of the definition this package carries. */
export const LOOKED_UP = [...new Set([...Object.values(ADDRESSES).map(([name]) => name), ...ITEMS])];

export function rewrite(file, source) {
    let out = source.replace(/\r\n/g, '\n');
    for (const [from, to, times] of EDITS[file]) {
        const found = typeof from === 'string' ? out.split(from).length - 1 : [...out.matchAll(from)].length;
        if (found !== times) throw new Error(`${file}: expected ${times} of ${from}, found ${found}. TUNER changed here; look at it before moving the pin.`);
        out = typeof from === 'string' ? out.replace(from, () => to) : out.replace(from, to);
    }
    return out;
}

export function tunerMaterial(root) {
    const src = path.join(root, 'vendor', 'tuner', 'src');
    const at = (...p) => path.join(root, 'src', 'material', ...p);
    const files = new Map(Object.keys(EDITS).map(f => [path.join(src, ...f.split('/')), f]));
    const catalog = path.join(src, 'lib', 'ecu-items', 'catalog', 'index.ts');
    return {
        name: 'tuner-material',
        setup(build) {
            build.onLoad({ filter: /[\\/]vendor[\\/]tuner[\\/]src[\\/].*\.ts$/ }, ({ path: file }) => {
                // Without their comments: TUNER's explain the tables by name and address, and esbuild
                // carries a comment inside a class through to the bundle.
                const load = (contents) => ({
                    contents: transformSync(contents, { loader: 'ts', minifyWhitespace: true, legalComments: 'none' }).code,
                    loader: 'js', resolveDir: path.dirname(file),
                });
                if (file === catalog) return load(`export { findEcuItem } from ${JSON.stringify(at('items.ts'))};`);
                const source = fs.readFileSync(file, 'utf8');
                const name = files.get(file);
                if (!name) return load(source);
                return load(`import { addressOf, divisorOf, offsetOf } from ${JSON.stringify(at('lookup.ts'))};\n`
                    + rewrite(name, source));
            });
        },
    };
}
