/**
 * What an assistant may repeat to a person, word for word.
 *
 * Everything here is relayed: an LLM reads these strings and says them to an owner. So each one has
 * to be true as written and has to stay true when paraphrased. Two rules come from the terms of
 * service (m3.tsunagi.app/terms-of-service §3) and are easy to break by being helpful:
 *
 *   - MOROMI is a one-time purchase with no renewal. Say that; never a subscription.
 *   - A MILESTONE records what a purchaser would like MOROMI spent on. It does NOT promise a release
 *     or a date. Nothing here may say "when enough MOROMI is raised, X ships" — an assistant will
 *     turn that into a promise.
 *
 * Lead with what is offered; who it is for comes after (the site's own copy rule).
 */

export const MATRIX = 'TSUNAGI///Matrix';
export const SITE = 'https://m3.tsunagi.app';

export const MESH_URL = { en: `${SITE}/en/mesh`, ja: `${SITE}/mesh` } as const;

/**
 * Matrix's icon, as an MCP server names it: the ///M mark m3's own M menu button wears
 * (tsunagi-m3 public/m-icon.webp), on white so it reads on a dark client too — not the TSUNAGI
 * logo, which a client falls back to from the domain when a server names none (operator,
 * 2026-10-22). Served by the remote server from remote/icons/.
 *
 * claude.ai does not read these: it draws a connector's icon from Google's favicon service for the
 * REGISTRABLE domain of the connector's URL — `tsunagi.app` for matrix-mcp.tsunagi.app — so it shows
 * the TSUNAGI logo whatever this host serves (measured 2026-10-23: /s2/favicons?domain=tsunagi.app).
 * Only a domain of Matrix's own changes that; the operator moves there when Matrix gets one, and
 * leaves tsunagi.app's own favicon alone.
 */
export const MATRIX_ICONS = [
    { src: 'https://matrix-mcp.tsunagi.app/icon-512.png', mimeType: 'image/png', sizes: ['512x512'] },
    { src: 'https://matrix-mcp.tsunagi.app/icon-192.png', mimeType: 'image/png', sizes: ['192x192'] },
];

export interface AppFact {
    name: string;
    /** The free public build, where there is one. */
    url?: string;
    /** The ACW build (AGENTS Co-WORKS; the identifier stays `preview`). Anyone may open it, free,
     *  without signing in (operator, 2026-12-02); what needs MOROMI is the AI working with it. */
    acw: string;
}

export const APPS = {
    tuner: {
        name: 'MSS54HP CSL CONVERT /// TUNER',
        url: 'https://mss54hp-csl-convert-tuner.tsunagi.app/',
        acw: 'https://mss54hp-csl-convert-tuner-preview.pages.dev/',
    },
    smg2: { name: 'E46M3SMG2 /// MAPPING', acw: 'https://e46m3smg2-mapping-preview.pages.dev/' },
    monitoring: { name: 'E46M3 /// MONITORING', acw: 'https://e46m3-monitoring-preview.pages.dev/' },
    boot: { name: 'MSS54HP CSL CONVERT /// BOOT', acw: 'https://mss54hp-csl-convert-boot-preview.pages.dev/' },
    m35080: { name: 'E46 M35080 /// MIGRATION', acw: 'https://e46-m35080-migration-preview.pages.dev/' },
} satisfies Record<string, AppFact>;

/**
 * The apps are anyone's; what MOROMI brings is the AI working with the app that is open (the Matrix
 * connector, with SYNC and the records). Said once, after what is offered (PLAN §2.1: one line in the
 * free MCP's "to work with the apps"). The English verb follows the published legal documents
 * ("bought"); the Japanese is the site's 仕込む.
 */
export const ABOUT = {
    en: [
        `${MATRIX} is TSUNAGI's family of tools for the BMW E46 M3 (S54, MSS54HP DME, SMG II). ${SITE}`,
        'The calculations are open source (MIT) and free. This package runs them on your own machine and sends nothing anywhere.',
        `Connecting to the car is done in the apps, and every M app is free to use, as it is, without signing in. ${APPS.tuner.name} has a public build: ${APPS.tuner.url}`,
        `The ACW builds (AGENTS Co-WORKS) — TUNER's experimental features, ${APPS.smg2.name}, ${APPS.monitoring.name}, ${APPS.boot.name} and ${APPS.m35080.name} — are open to anyone too.`,
        'To have your own AI work alongside the app you have open (the Matrix connector, with SYNC and records), buy MOROMI on MESH and sign in.',
        `MOROMI is bought on MESH as a one-time payment, with no subscription and no renewal: ${MESH_URL.en}`,
        'A purchaser can allocate MOROMI to a MILESTONE to say what they would like it spent on. That is a wish on record, not a promise of any release or date.',
    ],
    ja: [
        `${MATRIX} は、TSUNAGI が作る BMW E46 M3（S54、MSS54HP DME、SMG II）のツール群です。${SITE}`,
        '計算はオープンソース（MIT）で無料です。このパッケージはお手元の PC で計算し、どこにも送信しません。',
        `車への接続はアプリで行います。M のアプリは、どなたでもそのまま、サインインせずに使えます。${APPS.tuner.name} には公開版があります: ${APPS.tuner.url}`,
        `ACW 版（AGENTS Co-WORKS。TUNER の試験中の機能、${APPS.smg2.name}、${APPS.monitoring.name}、${APPS.boot.name}、${APPS.m35080.name}）も、どなたでも使えます。`,
        'ご自分の AI を、開いているアプリと一緒に働かせるには（Matrix コネクタ。SYNC と記録もここに入ります）、MESH で MOROMI を仕込んでサインインしてください。',
        `MOROMI は MESH で仕込みます。一回限りのお支払いで、自動更新はありません: ${MESH_URL.ja}`,
        '仕込むときに、MOROMI を MILESTONE に置いて使い道のご希望を示せます。これはご希望の表示で、公開や時期を約束するものではありません。',
    ],
} as const;

/** How a result gets onto the car. Attached only to results that would have to be written. */
export interface Apply {
    app: string;
    /** `works` (an identifier, kept): the ACW build. Both are free to anyone. */
    availability: 'free' | 'works';
    url: string;
    how: { en: string; ja: string };
}

export const APPLY_VE: Apply = {
    app: APPS.tuner.name,
    availability: 'free',
    url: APPS.tuner.url,
    how: {
        en: `Write it to the car with ${APPS.tuner.name}, free, in the browser: ${APPS.tuner.url} — UPLOAD BIN and TESTO CSV with these same two files give this same table under the app's default settings, and the app writes it over a K+DCAN cable. The tuned BIN this command can save is byte-for-byte the app's DOWNLOAD TUNED.`,
        ja: `${APPS.tuner.name}（無料・ブラウザで動作）で車に書き込めます: ${APPS.tuner.url} — 同じ 2 つのファイルを UPLOAD BIN と TESTO CSV で読み込むと、アプリの初期設定のままなら同じ表になり、K+DCAN ケーブルで書き込めます。このコマンドで保存できる調整済み BIN は、アプリの DOWNLOAD TUNED と 1 バイトも違いません。`,
    },
};

/** The ACW build is anyone's: this says so where it points at one, and leaves MOROMI to ABOUT. */
const ANYONE = {
    en: 'Anyone can use the ACW build, free of charge, without signing in',
    ja: 'ACW 版は、どなたでも無償で、サインインせずに使えます',
} as const;

export const APPLY_TUNER_WORKS = (what: { en: string; ja: string }): Apply => ({
    app: `${APPS.tuner.name} — ACW`,
    availability: 'works',
    url: APPS.tuner.acw,
    how: {
        en: `${what.en} is made into a file and written to the car by the ACW build of ${APPS.tuner.name}. ${ANYONE.en}: ${APPS.tuner.acw}`,
        ja: `${what.ja}は、${APPS.tuner.name} の ACW 版でファイルにして車に書き込めます。${ANYONE.ja}: ${APPS.tuner.acw}`,
    },
});

/**
 * SMG2 has no public build, and its ACW build never writes to the gearbox ECU: it reads the
 * calibration from the car and saves it, and decodes, edits and exports the file. So this says
 * reading and exporting, never writing. Reading and saving are anyone's; the MS4X definition it
 * carries is served to signed-in owners only (SMG2's README and THIRD-PARTY-NOTICES §2.2), so
 * decoding and editing there come with MOROMI, and here they need an XDF of the owner's own.
 */
export const APPLY_SMG2: Apply = {
    app: `${APPS.smg2.name} — ACW`,
    availability: 'works',
    url: APPS.smg2.acw,
    how: {
        en: `Reading the calibration from your own car and saving it are done in the ACW build of ${APPS.smg2.name}. ${ANYONE.en}: ${APPS.smg2.acw} Decoding and editing it there with the MS4X definition the app carries are for those who have bought MOROMI on MESH and signed in (${MESH_URL.en}); here, the same decoding runs with an XDF of your own.`,
        ja: `ご自身の車からの較正の読み取りと保存は、${APPS.smg2.name} の ACW 版で行えます。${ANYONE.ja}: ${APPS.smg2.acw} アプリに入っている MS4X の定義での解読と編集は、MESH で MOROMI を仕込んでサインインした方の機能です（${MESH_URL.ja}）。ここでは、お手元の XDF で同じ解読ができます。`,
    },
};

/**
 * BOOT's ACW build backs a DME up over OBD and plans its CSL conversion. Its hardware write lock
 * is off (writeLock.ts, HARDWARE_WRITE_ENABLED = false), so it is never said to write.
 */
export const APPLY_BOOT: Apply = {
    app: `${APPS.boot.name} — ACW`,
    availability: 'works',
    url: APPS.boot.acw,
    how: {
        en: `Backing a DME up over OBD, verifying the backup, and planning its CSL conversion are done in the ACW build of ${APPS.boot.name}. ${ANYONE.en}: ${APPS.boot.acw}`,
        ja: `OBD からの DME のバックアップ、その検証、CSL 化の計画は、${APPS.boot.name} の ACW 版で行えます。${ANYONE.ja}: ${APPS.boot.acw}`,
    },
};

/**
 * M35080's ACW build does write the cluster EEPROM, and what it is for is carrying a car's TRUE
 * mileage and coding to a replacement cluster (its README, "The constraint that shapes
 * everything"). The secure counter can only be raised, and the sentence says so, so nobody reads
 * this as a way to lower a reading.
 */
export const APPLY_M35080: Apply = {
    app: `${APPS.m35080.name} — ACW`,
    availability: 'works',
    url: APPS.m35080.acw,
    how: {
        en: `Reading the M35080 EEPROM from the cluster, backing it up and repairing it, and carrying the car's true mileage and coding over to a replacement cluster, are done in the ACW build of ${APPS.m35080.name}. The mileage counter can only be raised, and the tool exists to carry the true reading, never to lower one. ${ANYONE.en}: ${APPS.m35080.acw}`,
        ja: `メーターからの M35080 EEPROM の読み取り、バックアップと修復、交換するメーターへの本来の走行距離とコーディングの引き継ぎは、${APPS.m35080.name} の ACW 版で行えます。走行距離のカウンタは増やす方向にしか書けず、本来の値を引き継ぐためのもので、減らすためのものではありません。${ANYONE.ja}: ${APPS.m35080.acw}`,
    },
};

export const STAGE_NOTE = {
    experimental: {
        en: 'Experimental (EXP.) in the app: the calculation has not yet been proven on a car. Treat it as a reading of your log, not a table to trust blind.',
        ja: 'アプリでは試験中（EXP.）の計算です。車ではまだ確かめていません。ログの読み取り結果として扱い、そのまま信用しないでください。',
    },
} as const;

/** What set_definition and `mapping definition` answer. */
export const DEFINITION_KEPT = (kept: { edition: string; path: string }) => ({
    summary: `The calibration definition (CSL 0401 ${kept.edition}) is set. It is kept on this computer and used from now on; nothing was sent anywhere. / 較正の定義（CSL 0401 ${kept.edition}）をセットしました。この PC に残り、次からはそのまま使います。どこにも送っていません。`,
    edition: kept.edition,
    path: kept.path,
});
