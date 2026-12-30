# The Claude plugin: how it is built

For whoever changes [`plugin/`](../plugin/). What the plugin is for the owner who installs it is in [plugin/README.md](../plugin/README.md) and [plugin/README.ja.md](../plugin/README.ja.md). The three sections below were in the plugin's README until 2026-12-16 and are moved here unchanged. In them, `.mcp.json`, `servers/` and `.claude-plugin/` are in `plugin/`; `src/` and `bridge/` are at the repository's root.

## How the local servers start

`.mcp.json` starts both local servers with `node servers/matrix-mcp.mjs <category>`, which asks npm for the newest matrix-tsunagi and runs `npx --prefix <tmp> -y matrix-tsunagi@<that version> mcp <category>`:

- **`node`, not `npx`, in `.mcp.json`:** one file serves every OS, and Claude Code on native Windows cannot start `npx` itself (it is `npx.cmd`).
- **The newest published version, at every start (2026-10-23):** a release on npm reaches owners without a new plugin. What reaches them is still what the operator publishes. Offline, npm's cache answers with the newest version it holds (`--prefer-offline … @latest`).
- **`--prefix <tmp>`:** inside a checkout of this repository, npm would take the checkout for the package and fail. The server still runs in the owner's working directory, so relative file paths keep their meaning.
- claude.ai ignores local servers, so the public tools run in Claude Code only. On the phone, the ACW part works.

Checked on Windows 11 on 2026-10-20: both servers start, list their tools and answer, and stop when Claude Code closes them. `claude --plugin-dir ./plugin mcp list` shows them Connected and the ACW connector waiting for sign-in. Until plugin 0.9.0 (2026-11-18) the ACW part was two connectors, `tuner-works` (`/mcp/mapping/works`) and `monitoring-works` (`/mcp/monitoring/works`); those paths are kept for the migration and serve the same as `/mcp/works`.

## What lives where

- **The Skills are only the way in,** and should not need to change: read the procedure from the server, and a few rules for when it cannot be read. An uploaded Skill stays as it was until the owner uploads another — 0.7.0 of the relay dropped `tuner_observe` while a 0.3.6 Skill still told the assistant to use it.
- **The procedure changes with the tools, so it is published with them:** `mapping_guide` on the relay (`bridge/src/guide.ts`, new on a reconnect), `monitoring_guide` from the MONITORING ACW tab itself (its `public/guide/`, declared in its hello and kept by the relay), `migration_guide` the same way from the MIGRATION ACW tab, `maintenance_guide` from the store's work screen (its use Skills, in its hello), and `about_matrix`'s `howToUse` on the public servers (`src/guide.ts`, new on the next start after an npm release). The ACW connectors also serve the same text as Skills over MCP's Skills extension (relay 0.23.0), for a client that reads them.
- **Facts change with the tools' code:** what each column means, how to read the knock counters, why samples were left out, what each tool returns. They come from the servers' instructions (`src/mcp.ts`, `bridge/src/mcp.ts`), the tools' descriptions and the answers, never from a copy here. A copy here would go stale with the next release.

## Changing it

1. A procedure changes in `bridge/src/guide.ts` or `src/guide.ts`, not here — it then reaches owners without this plugin. Edit the Skills, `.mcp.json` or `servers/matrix-mcp.mjs` only when the way in itself changes.
2. Before the merge, the operator reads the Skill's text before and after, and says yes. Then bump `version` in `.claude-plugin/plugin.json`.
3. Check with `claude plugin validate ./plugin` and `claude plugin validate .` (the marketplace), and load it once with `claude --plugin-dir ./plugin mcp list`.
4. Run `npm run plugin:pack` for a ZIP. Installing from GitHub needs the change on `main`.

## The plugin's README

Since 2026-12-16 the plugin's README follows TSUNAGI///M's README rules (the hub's `tsunagi-m-readme` Skill): `plugin/README.md` in English and `plugin/README.ja.md` in Japanese, the language switch under the product name, the same sections in the same order, and the marks `reviewed <version>` (both) and `english <12 digits>` (the Japanese). It is written for the owner who installs the plugin; what is for whoever changes it stays here. The hub's `readme.mjs --check` reads only the root README, so `scripts/check-plugin-readme.mjs` checks these two: `npm run verify:plugin` (part of `npm run verify`) and `npm run plugin:pack` stop, naming each problem. Bumping the version in step 2 means reading the README's sections again and writing the new version in both marks.
