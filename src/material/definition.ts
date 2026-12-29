/**
 * The definition of the 0401 calibration: which address holds what, and in what unit.
 *
 * This package carries none. The person fetches the TunerPro definition from its author and hands
 * the file over; it is read and its edition checked by the same code as TUNER's CALIBRATION screen
 * (./tuner, copied unchanged). Nothing here fetches it.
 *
 * No Node API in this file, so a host that is not Node can use it too. Where a computer keeps the
 * file between runs is kept.ts.
 */
import {
    openDefinitionFile, DefinitionFileError, DEFINITION_FILE_NAME, DEFINITION_SOURCE_URL,
} from './tuner/ownFile';
import type { Graph } from '@/lib/calibration-graph/types';
import { InputError } from '../errors';

export { DEFINITION_FILE_NAME, DEFINITION_SOURCE_URL };

/** The made-up definition of the checks (scripts/lib/definition.mjs), by its hash; undefined in dist/. */
declare const __TEST_EDITION__: string | undefined;

export interface Definition { graph: Graph; edition: string; sha256: string }

const WHERE = `Get ${DEFINITION_FILE_NAME} from its author, karter16: ${DEFINITION_SOURCE_URL} (open the file there and use "Download raw file").`;

const PROBLEM: Record<DefinitionFileError['problem'], string> = {
    'web-page': `This is GitHub's page about the file, not the file. ${WHERE}`,
    'other-edition': `This is a different edition of the definition. Only v3.6 is opened, because only its addresses have been checked against this calculation. ${WHERE}`,
    'not-a-definition': `This is not a TunerPro definition (XDF). ${WHERE}`,
};

/** Checks the edition and reads the file. An unknown edition is refused, never opened with a warning. */
export async function openDefinition(bytes: Uint8Array): Promise<Definition> {
    try {
        return await (__TEST_EDITION__ ? openDefinitionFile(bytes, { [__TEST_EDITION__]: 'made up' }) : openDefinitionFile(bytes));
    } catch (e) {
        if (e instanceof DefinitionFileError) throw new InputError(PROBLEM[e.problem]);
        throw e;
    }
}

export class DefinitionNeeded extends InputError {
    constructor() {
        super(`Reading a DME image needs the calibration definition, which is not shipped with this package. ${WHERE} `
            + 'Then set it once — the set_definition tool, or: matrix-tsunagi mapping definition <file.xdf> — and it is kept on this computer. '
            + `/ DME の BIN を読むには較正の定義ファイルが要ります。このパッケージには入っていません。作者 karter16 さんのリポジトリから ${DEFINITION_FILE_NAME} をご自分で取得し、一度だけセットしてください（set_definition、または matrix-tsunagi mapping definition <file.xdf>）。この PC に残ります。`);
    }
}

let hostDefinition: Definition | null = null;

/** For a host that holds the definition itself: used wherever a call brings none of its own. */
export function setDefaultDefinition(definition: Definition | null): void { hostDefinition = definition; }

export function needDefinition(given: Definition | undefined): Definition {
    const found = given ?? hostDefinition;
    if (!found) throw new DefinitionNeeded();
    return found;
}
