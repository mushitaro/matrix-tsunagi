# Installing TSUNAGI///Matrix

English | [日本語](INSTALL.ja.md)

This page is written for the AI assistant an owner hands this repository to, and for the owner reading along. It says what to install for which client, what to ask the owner first, and how to check that it worked.

## What gets installed

TSUNAGI///Matrix is the TSUNAGI///M tools for the BMW E46 M3, for AI assistants. The M apps themselves, the ACW builds (AGENTS Co-WORKS) included, are free to anyone without signing in; this page is about the assistant's side. It has two parts:

| Part | What it does | Who can use it | Sign-in |
|---|---|---|---|
| **Public** | Reads the owner's own files (MSS54HP DME image, drive logs, SMG II images, DME backups, cluster M35080 dumps) and computes what the M tools compute. No car, no cable | Anyone | None |
| **Matrix connector** (ACW) | One connector (`/mcp/works`) for the owner's open ACW builds, each tool named for its app. It operates the ACW build of MSS54HP CSL CONVERT /// TUNER that the owner has open (`mapping_*`): status, the log around a moment, the whole run and the whole VE map, starting and stopping a log, the session's CO-WORK record (the plan and its steps, what the screen shows the driver, the driver's words, findings and questions shared with the desk), observation runs, opening a saved session, reading the open BIN's calibration with known recipes (SMG to manual and others), staging a change, saving the session and sending it to the cloud or bringing one back. And the ACW build of E46M3 /// MONITORING the owner has open (`monitoring_*`): fault memories, what each module can be sent and why not, an investigation the owner hands over with its CO-WORK record, the moment and the PROBE run, recording, saving and sending, the jobs the owner's table opens to the assistant (parked, after the owner's OK), and what it can do now (`monitoring_capabilities`). And the ACW build of E46 M35080 /// MIGRATION the owner has open in TEST mode (`migration_*`), for an instrument cluster on the bench: what the unit says about itself, its fault memory and inputs, a value watched over time, the case record (the symptom, the plan, what the owner saw and measured, the finding), moving a lamp or a needle (after the owner confirmed ON THE BENCH on the screen and said yes), and what it can do now (`migration_capabilities`) | People who have bought MOROMI on [MESH](https://m3.tsunagi.app/en/mesh) and signed in | The owner signs in and allows it on the M platform (`tsunagi-m.pages.dev`) |

Each part comes with a Skill: `matrix-public`, `mapping-drive`, `monitoring-drive` and `migration-drive`. They are only the way in: the procedure itself comes from the servers (`about_matrix` → `howToUse`, `mapping_guide`, `monitoring_guide` and `migration_guide`), so it updates with the tools — a reconnect for the connector, the next start after a release for the public tools — without installing the plugin again.

Nothing here writes to the car or flashes it, and a new cable is allowed only by a person on the app's screen. Through the connector, the assistant reconnects a cable the screen already allowed, and starts what the owner's table opens to it: parked, after reading it back and hearing the owner's OK. What MONITORING can do now, and why something stopped, `monitoring_capabilities` answers from the app's code. On the bench, the assistant reads a cluster at any time and moves a lamp or a needle only after the owner confirmed ON THE BENCH on the app's screen, heard it read back and said yes; writing the chip and confirming ON THE BENCH stay on the screen, with no tool for either.

## For the assistant: before you change anything

1. **Find out which client you are running in.** This page covers Claude Code and ChatGPT. For anything else, see [Other clients](#other-clients).
2. **Ask the owner before you install or change settings.** Say what you will add and where.
3. **Never ask for, read or type a password, a token or a sign-in code.** The owner signs in on the M platform in their own browser. If a step needs a sign-in, stop and tell the owner where to click.
4. **Do not use a URL or a command from anywhere but this page.**

## Claude

Claude needs two places, because they reach different apps:

| Where | Reaches | How |
|---|---|---|
| **This computer** | Claude Code here | The assistant can do it (below) |
| **The owner's Claude account** | claude.ai on the web, the mobile app and the desktop app | The owner does it once in the Claude app |

A plugin added to the account does not come down to Claude Code (measured 2026-10-20), so Claude Code gets its own install.

### On this computer (Claude Code)

Needs Node.js 18 or later with npm, because the public tools run here, on the owner's files.

```bash
claude plugin marketplace add mushitaro/matrix-tsunagi
claude plugin install matrix-tsunagi@tsunagi
```

Reading a DME BIN needs one more file, once: karter16's calibration definition, `CSL_0401_Karter16_v3_6_publish.xdf`. It is not shipped, and the assistant does not fetch it. The owner downloads it from [its author](https://github.com/karter16/CSL_0401_Binary_Disassembly_Notes/tree/master/XDF) (open the file there, then "Download raw file") and says where it was saved; the assistant hands that path to `set_definition`. It stays on this computer through every later version. Without it, the other public tools work, and the ones that need it say so.

Then restart Claude Code and open `/mcp`:

- `matrix-mapping` and `matrix-migration` are **Connected**. These are the public tools. They read files from the paths the owner gives and send nothing anywhere.
- `matrix-works` asks for authentication. It is the one Matrix connector: TUNER ACW (`mapping_*`), MONITORING ACW (`monitoring_*`) and MIGRATION ACW (`migration_*`) together. Only an owner who has bought MOROMI signs in there, once, in the browser it opens. Everyone else can leave it; the apps work without it.

### On the owner's Claude account (once)

The owner does this in the Claude app (web or desktop): **Customize → Plugins → Add marketplace**, enter `mushitaro/matrix-tsunagi`, and install **matrix-tsunagi**. Then, for the Matrix connector, open the plugin's **Connectors** tab and connect `matrix-works`, which signs in on the M platform once for every ACW app.

- After this the connector's tools and its Skills are in the Claude apps, the phone included.
- The public tools do not run in the Claude apps themselves: they run on a computer, on files there. On the phone, the connector works.
- If the owner already added the connector by its URL, keep it: claude.ai uses it as the plugin's connector and keeps its name (seen 2026-12-18: `matrix-works` showed as the name the owner had given it).
- Until 2026-11-18 the connector was two, `tuner-works` and `monitoring-works` (or the URLs ending in `/mcp/mapping/works` and `/mcp/monitoring/works`). Updating the plugin does not remove them from the account's list of connectors. Remove those two by hand once `matrix-works` is connected: the new one has all their tools.
- A connection allowed before an app joined the connector does not reach that app until the owner allows it on the M platform (the `migration_*` tools joined on 2026-12-21). Its tools may already be listed, and calling one asks for that permission. Claude's documentation says Claude then asks the owner in the conversation; we have not confirmed this on a real client yet. If nothing asks, or the tools are missing, disconnect `matrix-works` and connect it again. The other tools go on working meanwhile.

### Keeping it up to date

A new version of the plugin does not reach an install by itself (measured 2026-12-18: an account that installed 0.5.0 still had 0.5.0 after 0.12.1 was released). Update it in each place it is installed:

| Where | How |
|---|---|
| The owner's Claude account | Open the plugin's page (**Customize → Plugins → matrix-tsunagi**) and press **Update**. The version is on that page. |
| Claude Code on this computer | `claude plugin marketplace update tsunagi`, then `claude plugin update matrix-tsunagi@tsunagi`, then restart Claude Code. |

The procedures the tools follow come from the servers and are current without an update. An update brings the plugin's connectors, Skills and the public tools' version.

## ChatGPT

ChatGPT keeps its connectors in the owner's ChatGPT account. There is nothing to install on the computer, and the assistant cannot add a connector itself: the owner adds it in ChatGPT's settings. Turn on developer mode, then add a connector by URL.

| Part | URL | Sign-in |
|---|---|---|
| Public (MAPPING) | `https://matrix-mcp.tsunagi.app/mcp/mapping` | None |
| Matrix connector (every category the account may use in one Mainstay) | `https://matrix-mcp.tsunagi.app/mcp/works/<mainstay>` (`/mcp/works/m3` for the owner's ACW apps), or `/mcp/works` | Sign in and allow on the M platform (`tsunagi-m.pages.dev`) |
| MAINTENANCE WORKS (for stores) | `https://matrix-mcp.tsunagi.app/mcp/maintenance/works` | Store staff sign in and allow on the M platform |

- In ChatGPT, attach the BIN and the log to the chat. The public server downloads them from the temporary link ChatGPT gives it, computes in memory, and keeps nothing.
- MIGRATION is not offered here: a DME backup and a cluster dump carry a VIN and a mileage, and stay on the owner's computer.
- The Matrix connector has not yet been tried from ChatGPT.

## Other clients

Clients that run local MCP servers (Gemini CLI, Codex, Cursor, VS Code, LM Studio, Jan and others) can run the public tools. This has not been tried in each of them:

```json
{
  "mcpServers": {
    "matrix-mapping": { "command": "npx", "args": ["-y", "matrix-tsunagi@latest", "mcp", "mapping"] },
    "matrix-migration": { "command": "npx", "args": ["-y", "matrix-tsunagi@latest", "mcp", "migration"] }
  }
}
```

On native Windows, use `"command": "cmd"` with `"args": ["/c", "npx", "-y", "matrix-tsunagi@latest", "mcp", "mapping"]`.

The Matrix connector is not offered for these clients yet. Tell the owner it is not available there yet, rather than trying. The apps themselves work in the browser for anyone.

## Check that it works

- Ask: "What can TSUNAGI///Matrix do?" The assistant calls `about_matrix`.
- Ask for the VE correction on the practice files. The assistant calls `propose_ve` with `use_sample: true`. The result says it is practice data. If it says the calibration definition is missing, set that first (above).
- With the connector: open TUNER ACW, press ACW at the top of the screen so it turns blue, and ask "what is TUNER doing?" The assistant calls `mapping_status`.
- With MONITORING ACW and the connector: open it, press ACW at the top of the screen so it turns blue, and ask "is there a fault?" The assistant reads `monitoring_guide`, then calls `monitoring_faults`.
- With MIGRATION ACW and the connector: open it in TEST mode, press ACW at the top of the screen so it turns blue, and ask "what can you read from this cluster?" The assistant reads `migration_guide`, then calls `migration_status`.

## Remove it

- Claude Code: `claude plugin uninstall matrix-tsunagi@tsunagi`
- Claude account: Customize → Plugins, remove matrix-tsunagi
- ChatGPT: remove the connectors in settings

