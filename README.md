# TSUNAGI///Matrix

<!-- BEGIN:readme-switch — tsunagi-m scripts/readme.mjs --write; do not edit by hand -->
English | [日本語](README.ja.md)
<!-- END:readme-switch -->

<!-- readme: reviewed 0.6.0 -->

The calculations behind TSUNAGI's BMW E46 M3 tools, for you and your AI assistant: a library, a command line and MCP servers that read your own DME, SMG II, DME backup and cluster EEPROM files on your own computer, with no car and no cable. TSUNAGI///Matrix is TSUNAGI///M's touchpoint between AI assistants and the tools, and carries two categories: MAPPING and MIGRATION.

## Use it

<!-- BEGIN:readme-open — tsunagi-m scripts/readme.mjs --write; do not edit by hand -->
- Site: <https://matrix-mcp.tsunagi.app>
- npm: [`matrix-tsunagi`](https://www.npmjs.com/package/matrix-tsunagi)
- Anyone can use the calculations and the MCP servers in the package, free of charge, without signing in.
<!-- END:readme-open -->

```bash
npx matrix-tsunagi mapping definition CSL_0401_Karter16_v3_6_publish.xdf
npx matrix-tsunagi mapping ve --sample
```

- Runs on: a computer with Node.js 18 or later. ChatGPT reaches the MAPPING server remotely instead (below).
- Needs: only files. Reading a DME BIN also needs the calibration definition, which is karter16's work and is not in this package: download [`CSL_0401_Karter16_v3_6_publish.xdf`](https://github.com/karter16/CSL_0401_Binary_Disassembly_Notes/tree/master/XDF) yourself (open it there, then "Download raw file") and set it once with the first line above. It stays on your computer. If you used version 0.5 or earlier through the plugin, that copy goes on answering until you set it.
- `--sample` runs on the practice files shipped in the package; replace it with `--bin <file.bin> --log <file.csv>` for your own.
- To install it for an AI assistant (Claude, ChatGPT and others), hand it [INSTALL.md](INSTALL.md): it is written so the assistant installs what fits its client.

## With your AI

<!-- BEGIN:readme-ai — tsunagi-m scripts/readme.mjs --write; do not edit by hand -->
- **Matrix connector**: your own AI works together with the ACW build you have open. For people who have bought MOROMI on [MESH](https://m3.tsunagi.app/en/mesh). How to add it: [INSTALL](https://github.com/mushitaro/matrix-tsunagi/blob/main/INSTALL.md).
- **Free MCP server (MAPPING)**: your AI reads the files you give it and computes from them, on your own computer, with no sign-in: `npx -y matrix-tsunagi mcp mapping`
- **Free MCP server (MIGRATION)**: your AI reads the files you give it and computes from them, on your own computer, with no sign-in: `npx -y matrix-tsunagi mcp migration`
- About MOROMI: [MESH](https://m3.tsunagi.app/en/mesh)
<!-- END:readme-ai -->

### The two MCP servers

The MAPPING server exposes the calculations as tools. For TUNER: `read_bin`, `read_log`, `propose_ve` and `propose_rfkorr`, and `set_definition`, which keeps the calibration definition you downloaded on your computer, once. For SMG2: `smg2_image`, `smg2_read` and `smg2_compare`. And `about_matrix`. The MIGRATION server (`npx -y matrix-tsunagi mcp migration`, or `npx -y matrix-tsunagi-migration`) exposes `boot_backup`, `boot_compare`, `m35080_read`, `m35080_compare` and `about_matrix`, all read-only. Both run locally over stdio.

Claude Code:

```bash
claude mcp add matrix-tsunagi-mapping -- npx -y matrix-tsunagi mcp mapping
```

Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "matrix-tsunagi-mapping": {
      "command": "npx",
      "args": ["-y", "matrix-tsunagi", "mcp", "mapping"]
    }
  }
}
```

On Windows, if `npx` is not found, use `"command": "cmd"` with `"args": ["/c", "npx", "-y", "matrix-tsunagi", "mcp", "mapping"]`.

### Remote (ChatGPT)

For assistants that cannot run npm, the MAPPING server also runs remotely at `https://matrix-mcp.tsunagi.app/mcp/mapping`. In ChatGPT, turn on Developer mode (Settings → Security and login), add it by that URL, attach your BIN and log in the chat and ask. It returns values only, so make the tuned BIN with the free TUNER. It is MAPPING only: MIGRATION's files carry a VIN and a mileage and stay on your computer.

### The Claude plugin

[`plugin/`](plugin/README.md) is one package for both sides. The public side runs the MAPPING and MIGRATION servers on this computer (Claude Code), with the `matrix-public` Skill. The other side is the Matrix connector (`/mcp/works`), for those who have bought MOROMI: your own AI works with the ACW build you have open — TUNER ACW while it logs the car, MONITORING ACW while it reads it, MIGRATION ACW while an instrument cluster is on the bench — from the phone too, with the `mapping-drive`, `monitoring-drive` and `migration-drive` Skills. The Skills are only the way in: the procedures come from the servers (`about_matrix`'s `howToUse`, `mapping_guide`, `monitoring_guide`, `migration_guide`), so they update with the tools.

### For AI assistants

- Run `npx matrix-tsunagi describe` once. Every command prints JSON on stdout; errors come as JSON on stderr with exit code 1.
- Each result has a `summary` to relay, `result` with the numbers, and `source`: which tool, version and commit computed it, and whether the calculation is experimental.
- `apply` appears only when the owner would have to write the result to the car. It names the app (the public build or the ACW build; both are free to anyone) and says how. `apply.how` and `source.note` are in English and Japanese.
- With no files yet, add `--sample` to show the command working on the practice BIN and drive.

## What it can do

- **Correct the VE (alpha-N) map of a CSL-converted MSS54HP from a Testo log**: which cells change and by how much, which need more driving and how to drive them, and, with `--out`, the tuned BIN with its checksums corrected — byte-for-byte what TUNER's DOWNLOAD TUNED gives for the same two files.
- **Read an MSS54HP BIN**: what is in it, whether its checksums hold, which patches are on it.
- **Read a drive log**: every reason a sample was left out (cold engine, transient, full load, overrun…), each with what to change on the next drive.
- **Propose the rf_korr table** (KF_RF_KORR_DRREL, the exhaust-temperature density correction) a drive supports, cell by cell with its evidence. Experimental; values only.
- **Identify an SMG II file** (the 24 KiB window or the 512 KiB flash, the ZB number, the CRCs), **decode its calibration** (shift points, gear ratios, clutch and launch settings) with an XDF you supply, and **compare two**.
- **Read a DME backup** from BOOT: the bootloader on each processor and whether its CRC holds, the program number, what the CSL conversion has left to do; and compare two.
- **Read a cluster M35080 EEPROM backup**: whether it is a real chip read, the mileage in the secure counter, the layout and checksums, whether the VIN copies agree; and compare two.

```bash
npx matrix-tsunagi mapping ve --bin my.bin --log drive.csv --out tuned.bin
npx matrix-tsunagi mapping bin my.bin
npx matrix-tsunagi mapping log drive.csv --bin my.bin
npx matrix-tsunagi mapping rfkorr --bin my.bin --log drive.csv
npx matrix-tsunagi mapping smg2 image smg.bin
npx matrix-tsunagi mapping smg2 read smg.bin --xdf Siemens_SMG_II_510_512K.xdf --item "A1 Speed"
npx matrix-tsunagi mapping smg2 compare before.bin after.bin --xdf Siemens_SMG_II_510_512K.xdf
npx matrix-tsunagi migration boot backup dme-backup.bin
npx matrix-tsunagi migration m35080 read eeprom.bin
npx matrix-tsunagi describe
```

With MOROMI, signed in: the Matrix connector — your own AI reads, logs, records the investigation and saves with the ACW app you have open, each change after you say yes.

### Inputs

- **BIN**: the 65,536-byte MSS54HP calibration partial ("0401 partial BIN"), the file TUNER reads and writes.
- **Log**: a CSV with a header row, Testo's MSS54 export or a CSV TUNER exported. If a required column is missing, the error names the headers that would be accepted.
- **Calibration definition**: karter16's TunerPro definition of the CSL 0401 calibration, v3.6, `CSL_0401_Karter16_v3_6_publish.xdf`. Needed wherever a BIN is read; a log on its own needs none. Set it once (`mapping definition`, or the `set_definition` tool), or name it for one command with `--xdf`. Any other edition is refused rather than read at the wrong place.
- **SMG II file**: the 24,576-byte calibration window or the 524,288-byte full flash of the SMG II 510, as E46M3SMG2 /// MAPPING reads and saves them.
- **DME backup**: the 1,048,576-byte full MSS54HP file (master and slave), as BOOT backs it up.
- **M35080 file**: the 1,024-byte cluster EEPROM, as E46 M35080 /// MIGRATION backs it up.
- **XDF for SMG II**: the MS4X Dev Team's TunerPro definition, `Siemens_SMG_II_510_24K.xdf` for a window or `_512K.xdf` for a full read. The other variant is refused rather than read at the wrong offset. It is not shipped here; the ACW build of E46M3SMG2 /// MAPPING carries it, for those who have bought MOROMI and signed in.

## Safety

- Writes to the car: nothing. This package computes and reads; writing a result to the car is done in the apps, by a person on the screen.
- Cannot be undone: nothing here changes a file you give it. MIGRATION only reads: the functions that would change a file are not in the package, and `npm run verify` checks the bundle for them.
- **The VIN and the DME's identity record are never printed**, because what a command prints goes into the conversation with the assistant.
- Through the Matrix connector, the AI never writes or flashes an ECU and never allows a new cable. A job on a parked car goes only after the person's yes, and anyone may stop it.

| Result | Written to the car by |
|---|---|
| VE map (`ve`) | [MSS54HP CSL CONVERT /// TUNER](https://mss54hp-csl-convert-tuner.tsunagi.app/), free, in the browser, over a K+DCAN cable. `--out` also saves the same file here. |
| rf_korr table (`rfkorr`) | The ACW build of TUNER, which makes the file and writes it. This package returns the values only. |
| DME backup (`migration boot`) | Backing a DME up over OBD, verifying it and planning its CSL conversion are done in the ACW build of MSS54HP CSL CONVERT /// BOOT. |
| Cluster EEPROM (`migration m35080`) | Reading, backing up and repairing the M35080, and carrying a car's true mileage and coding to a replacement cluster, are done in the ACW build of E46 M35080 /// MIGRATION. The counter only goes up; the tool carries the true reading. |
| SMG II calibration (`smg2`) | Reading it from the car and saving it are done in the ACW build of E46M3SMG2 /// MAPPING; decoding and editing there with its MS4X definition come with MOROMI. This package reads, decodes and compares only. |

The ACW builds (AGENTS Co-WORKS) are free to anyone, without signing in. MOROMI, bought on [MESH](https://m3.tsunagi.app/en/mesh) as a one-time payment with no subscription and no renewal, brings your own AI working with them. A purchaser can allocate MOROMI to a MILESTONE to say what they would like it spent on; that is a wish on record, not a promise of any release or date.

## How it works

**TSUNAGI///M** is TSUNAGI's family of tools for the E46 M3 (S54 engine, MSS54HP DME, SMG II). Owners meet the tools on [m3.tsunagi.app](https://m3.tsunagi.app); AI assistants meet them here. Matrix computes nothing of its own: it carries each tool's own code to the assistant, one category at a time. MAPPING: [MSS54HP CSL CONVERT /// TUNER](https://mss54hp-csl-convert-tuner.tsunagi.app/) and E46M3SMG2 /// MAPPING. MIGRATION: it reads the backups of MSS54HP CSL CONVERT /// BOOT and E46 M35080 /// MIGRATION.

### Where the numbers come from

This package does not re-implement anything. It bundles each tool's own code from its public repository, at the commit its submodule is pinned to:
[mushitaro/mss54hp-csl-convert-tuner](https://github.com/mushitaro/mss54hp-csl-convert-tuner) (`vendor/tuner`),
[mushitaro/e46m3smg2-mapping](https://github.com/mushitaro/e46m3smg2-mapping) (`vendor/smg2`),
[mushitaro/mss54hp-csl-convert-boot](https://github.com/mushitaro/mss54hp-csl-convert-boot) (`vendor/boot`) and
[mushitaro/e46-m35080-migration](https://github.com/mushitaro/e46-m35080-migration) (`vendor/m35080`).
Every result names the tool, version and commit in `source`.

One thing is changed on the way in: where TUNER's code holds an address or a scaling of the DME calibration, the build puts a lookup by name in the definition you set. None of those addresses is in the package, and `npm run verify` stops when one is.

`npm run verify` holds the tuned BIN to a SHA-256 measured from TUNER's own DOWNLOAD TUNED, read out of that same commit, and SMG2's decoding to the app's own `loadDefinition`, item by item. Each has a control that shows the comparison can fail.

### Library

```js
import { mapping } from 'matrix-tsunagi';
import fs from 'node:fs';

const definition = await mapping.openDefinition(new Uint8Array(fs.readFileSync('CSL_0401_Karter16_v3_6_publish.xdf')));
const ve = mapping.proposeVe({
  bin: new Uint8Array(fs.readFileSync('my.bin')),
  csv: fs.readFileSync('drive.csv', 'utf8'),
  definition,
});
console.log(ve.summary);
fs.writeFileSync('tuned.bin', ve.tunedBin);
```

`mapping.readBin`, `mapping.readLog` and `mapping.proposeRfKorr` take the same inputs. `mapping.setDefaultDefinition(definition)` sets it for every call, and `definitionFor()` returns the one kept on this computer. For SMG2 there are `mapping.smg2Image({ image })`, `mapping.smg2Read({ image, xdf, item })` and `mapping.smg2Compare({ image, other, xdf })`, where `xdf` is the definition's text.

## Development

```bash
git clone --recursive https://github.com/mushitaro/matrix-tsunagi
cd matrix-tsunagi && npm install && npm run verify
```

- `npm run verify` builds, type-checks, and runs every check; `npm run plugin:pack` makes the plugin's ZIP for claude.ai.
- Not in this repository: the calibration definition. Without it the checks use a made-up one with the same numbers; with it (`MATERIAL_XDF=<file>`, or the one kept on this computer) they use the real one.
- Also not here: the MS4X definitions and a car's SMG II file, which are not public. Without them the SMG2 decoding check reports SKIP, which is not a pass (`SMG2_PRIVATE` points at a working copy that has them).

## Release

<!-- BEGIN:readme-release — tsunagi-m scripts/readme.mjs --write; do not edit by hand -->
| Environment | Address | What it is |
|---|---|---|
| npm | [`matrix-tsunagi`](https://www.npmjs.com/package/matrix-tsunagi) | The package |
| production | <https://matrix-mcp.tsunagi.app> | The site |

Releases follow TSUNAGI///M's `tsunagi-m-release`.
<!-- END:readme-release -->

The npm package also carries the MIGRATION server's own name for the MCP Registry ([`packages/migration`](packages/migration/README.md)). `prepublishOnly` runs `npm run verify`. Where each computer gets the calibration definition, and what happens on one that has none yet: [docs/definition.md](docs/definition.md).

## Privacy

Run on your computer, nothing of yours is sent anywhere: files are read from the paths you give, and the only one kept is the calibration definition you set, in `.matrix-tsunagi` in your home folder. The remote MAPPING server downloads a file from the temporary link the assistant gives it, computes in memory, returns the result and keeps nothing. Through the Matrix connector, calls and answers pass through the relay's memory to your own open tab, and nothing of them is stored. [Privacy policy, section 11 (Matrix)](https://m3.tsunagi.app/en/privacy-policy#matrix)

## License and credits

MIT, © TSUNAGI. What is bundled, including the practice BIN, and whose it is: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). The XDF definitions are karter16's (the DME) and the MS4X Dev Team's (the SMG II); they are not in this package.
