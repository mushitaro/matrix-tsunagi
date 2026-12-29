/**
 * Refuses to publish from a computer whose own Matrix would stop reading DME images.
 *
 * The plugin runs the newest published version at every start, so publishing changes the
 * publisher's own assistant the same minute. This computer has to keep the definition first:
 *
 *     node dist/cli.js mapping definition <CSL_0401_Karter16_v3_6_publish.xdf>
 */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './lib/definition.mjs';

const { definitionFor, keptPath } = await import(pathToFileURL(path.join(ROOT, 'dist', 'index.js')).href);
const kept = await definitionFor().catch(e => { console.error(e.message); return undefined; });
if (!kept) {
    console.error(`No calibration definition is kept at ${keptPath()}. Set it before publishing: node dist/cli.js mapping definition <file.xdf>`);
    process.exit(1);
}
console.log(`the calibration definition ${kept.edition} is kept at ${keptPath()}`);
