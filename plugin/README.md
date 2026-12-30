# TSUNAGI///Matrix — Claude plugin

English | [日本語](README.ja.md)

<!-- readme: reviewed 0.14.0 -->

TSUNAGI///M's tools for the BMW E46 M3, in Claude. With this plugin, Claude reads your own files (a DME BIN, a drive log, an SMG II file, a DME backup, a cluster EEPROM) and computes what the M apps compute, on your computer, free and without signing in. If you have bought MOROMI, Claude also works with the ACW app you have open — TUNER ACW while it logs the car, MONITORING ACW while it reads it, MIGRATION ACW while an instrument cluster is on the bench — through one Matrix connector. The apps themselves are free to anyone, without signing in.

## Use it

```bash
claude plugin marketplace add mushitaro/matrix-tsunagi
claude plugin install matrix-tsunagi@tsunagi
```

- **Claude Code:** the two commands above, then restart Claude Code. Needs Node.js 18 or later with npm, because the public tools run on this computer.
- **claude.ai** (web, desktop app, phone): in the Claude app, **Customize → Plugins → Add marketplace**, enter `mushitaro/matrix-tsunagi` and install **matrix-tsunagi**. A plugin added to your account does not come down to Claude Code, so each gets its own install.
- Step by step, for you or for the assistant doing it: [INSTALL.md](https://github.com/mushitaro/matrix-tsunagi/blob/main/INSTALL.md).

| Part | Who can use it | Claude Code | claude.ai |
|---|---|---|---|
| Public tools `matrix-mapping`, `matrix-migration` | Anyone, no sign-in | Yes | No: claude.ai does not run local servers |
| Matrix connector `matrix-works` | Those who have bought MOROMI on MESH and signed in | Yes | Yes, the phone included |
| MAINTENANCE WORKS connector `maintenance-works` | Staff of a store (a Mainstay), invited by its admin | Yes | Yes |
| Skills `matrix-public`, `mapping-drive`, `monitoring-drive`, `migration-drive` | Whoever uses the part they open | Yes | Yes |

Coming from an older version: before 0.9.0 the connector was two (`tuner-works`, `monitoring-works`); before 0.10.0 `mapping-drive` was called `tuner-drive`; before 0.11.0 the plugin also carried the Skills `e46-maintenance` and `maintenance-drive`. A copy left in claude.ai stays until you remove it there, so remove those once `matrix-works` is connected. The `migration_*` tools joined the connector with 0.13.0: if you connected before, disconnect `matrix-works` and connect it again to allow them.

## With your AI

- **Public tools** (`matrix-mapping`, `matrix-migration`): your AI reads the files you give it and computes from them, on this computer, with no sign-in. The procedure comes from the servers (`about_matrix`), so a new release on npm reaches you at the next start, without a new plugin.
- **Matrix connector** (`matrix-works`, `https://matrix-mcp.tsunagi.app/mcp/works`): your own AI works together with the ACW app you have open. For those who have bought MOROMI on [MESH](https://m3.tsunagi.app/en/mesh); you sign in and allow it once on the M platform (`tsunagi-m.pages.dev`). One connector for every ACW app: each tool's name starts with its category (`mapping_*`, `monitoring_*`, `migration_*`).
- **MAINTENANCE WORKS connector** (`maintenance-works`, `https://matrix-mcp.tsunagi.app/mcp/maintenance/works`): for a store, the AI works with the store's E46 /// MAINTENANCE work screen. Staff sign in on the M platform with the account the store invited, and allow it for that store. The store's own Skills come from the connector, not from this plugin.
- **Skills**: only the way in. They send the assistant to the procedure the servers hold (`about_matrix`'s `howToUse`, `mapping_guide`, `monitoring_guide`, `migration_guide`), so it updates with the tools — a reconnect for the connector, the next start for the public tools.
- About MOROMI: [MESH](https://m3.tsunagi.app/en/mesh). It is a one-time payment, with no subscription and no renewal.

## What it can do

### Public tools, on your files

- **MAPPING:** read an MSS54HP BIN (`read_bin`) and a drive log, with every reason a sample was left out (`read_log`); correct the VE map from a Testo log (`propose_ve`); propose the rf_korr table (`propose_rfkorr`, experimental, values only). SMG II: identify a file, decode its calibration with an XDF you supply, and compare two (`smg2_image`, `smg2_read`, `smg2_compare`).
- **MIGRATION, read only:** DME backups (`boot_backup`, `boot_compare`) and cluster M35080 EEPROM backups (`m35080_read`, `m35080_compare`).
- `about_matrix` on both: what the tools can do and how to use them.

### TUNER ACW (`mapping_*`, Matrix connector)

The drive procedure (`mapping_guide`) and status; reconnect or release the cable already chosen on that device, and switch to MONITORING ACW; the log around a moment, the whole run and the whole VE map; start, stop and mark a log; bring a view to the front; the session's CO-WORK record (the plan and its steps, what the screen shows the driver, the driver's words, findings, questions and answers); list, open, start and copy saved sessions, and drop unsaved edits; look RAM up for an observation run; read the open BIN's calibration with the evidence for what a value means, and known recipes compared with it; stage a change on its CALIBRATION tab, SAVE, send to the cloud and bring a session back. A change, SAVE and the cloud happen only when you confirm by voice.

### MONITORING ACW (`monitoring_*`, Matrix connector)

The tools the open tab declares, with `monitoring_guide`: status, fault memories, what each module can be sent and why not, an investigation you hand over and its CO-WORK record (the mandate, plans of reads, findings, questions, your words), the moment and the PROBE run, the verification ledger, the screen and a procedure put on it, recording, SAVE and SYNC. Reads reach the car through the tab's gate.

### MIGRATION ACW (`migration_*`, Matrix connector)

For an instrument cluster on the bench, with E46 M35080 /// MIGRATION in TEST mode. The tools the open tab declares, with `migration_guide`: status, what the unit says about itself, its fault memory, inputs and analog values, a value watched over time, the case record (the symptom, the plan and its steps, what you saw and measured, the finding), moving a lamp or a needle, stopping, and what it can do now (`migration_capabilities`). The VIN is never among the answers. A cluster still in the car is MONITORING's.

### MAINTENANCE WORKS (`maintenance_*`, for stores)

The tools the store's work screen declares: finding the store's cars, the open car, records and plans, proposals, checks and intake findings, reading-rule drafts, the screen, a note for a person, parts context and offers, purchase proposals, the public preview, a job sent to a parked car on the person's words and stopping it. `maintenance_guide` and `maintenance_capabilities` answer even with the screen asleep. Confirming, selling, returning a kept car and listing go only on the person's words.

## Safety

- **Writing to an ECU and flashing it stay with people,** on the app's screen. There is no tool for them, in any part of this plugin.
- **A new cable is allowed only by a person on the screen.** Through the connector, the AI reconnects or releases a cable the screen already allowed, and switches between ACW apps, when you ask by voice.
- **A job on a parked car** (a fault clear, an actuator test, a procedure and the like) goes only after the AI reads it back and you say yes. While you drive, the AI only reads. Anyone may stop a job, any time.
- **A cluster on the bench:** the AI reads at any time. It moves a lamp or a needle only after you confirmed ON THE BENCH on the app's screen, it read back what it will do, and you said yes. Stopping is never refused. Writing the chip, allowing a new cable and confirming ON THE BENCH have no tool.
- **MIGRATION only reads,** and never prints the VIN or the DME's identity record, because what a tool returns goes into your conversation with Claude.
- **MAINTENANCE WORKS:** rights, versions and signatures stay with a person on the screen, nothing is deleted, and the relay refuses a tool named for either.

## How it works

- Matrix computes nothing of its own. The public tools are the M apps' own code, published on npm as [`matrix-tsunagi`](https://www.npmjs.com/package/matrix-tsunagi); the plugin starts the newest version each time. The connectors go to the relay at `matrix-mcp.tsunagi.app`, which passes each call to the app's open tab (or the store's screen).
- The Skills hold only a few rules for when the server cannot be read; the procedure lives on the servers.
- For whoever changes the plugin (how the local servers start, what lives where, the steps of a change): [docs/plugin.md](https://github.com/mushitaro/matrix-tsunagi/blob/main/docs/plugin.md). Developing and releasing the package: the repository's [README](https://github.com/mushitaro/matrix-tsunagi#readme).

## Privacy

- **Public tools:** they read files from the paths you give, compute on this computer, and send nothing of them anywhere. At each start the plugin asks the npm registry for the newest version of `matrix-tsunagi`; your files are not part of that.
- **Matrix connector:** calls and answers pass through the relay's memory to your own open tab, and nothing of them is stored. Sign-in and permission are on the M platform.
- **MAINTENANCE WORKS:** the AI reads what the store lets it see — the VIN, the plate, people's names and contacts and the store's costs included — and never sign-in details or keys.
- What a tool returns goes into your conversation with Claude.
- [Privacy policy, section 11 (Matrix)](https://m3.tsunagi.app/en/privacy-policy#matrix)

## License and credits

MIT, © TSUNAGI. What the npm package bundles, and whose it is: [THIRD-PARTY-NOTICES.md](https://github.com/mushitaro/matrix-tsunagi/blob/main/THIRD-PARTY-NOTICES.md). The XDF definitions are the MS4X Dev Team's; they are not in this plugin.
