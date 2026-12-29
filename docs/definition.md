# The calibration definition: where it comes from on each computer

For whoever changes `src/material/`. What the person who uses it needs is in [README.md](../README.md).

The npm package carries no address, scaling or description of the DME calibration (`npm run verify:distribution`). A tool that reads a DME BIN takes the definition from the first of these it finds:

1. the file named for this one call (`xdf_path`, `--xdf`);
2. the copy from the owner's account, `~/.matrix-tsunagi/mss54hp-0401.account.json`;
3. the XDF the person set, `~/.matrix-tsunagi/mss54hp-0401.xdf`;
4. none: an earlier version of this package already on the computer answers, if there is one (below);
5. none of that either: the answer says which file, where its author has it, and how to set it.

2 and 3 are read from the disk and checked again at each start, so they work with no network. `MATRIX_TSUNAGI_HOME` moves the folder.

## The account's copy

TUNER's ACW build keeps the definition for the accounts named on its server (`OWN_DEVICE_ACCOUNTS`) and for nobody else. `set_definition` with `from_account: true`, or `mapping definition --account`, brings that copy to a computer: the browser opens, the person is signed in there or signs in, presses the one link on the page, and the copy arrives. Once per computer. Nobody else receives it: every other account gets a 404, and holding `owner_preview` is not enough.

The contract with TUNER's `GET /api/definitions/handoff`:

| Leg | Request | Answer |
|---|---|---|
| Browser | `?port=<1024–65535>&challenge=<base64url SHA-256 of the verifier>` | Not signed in: the gate's sign-in, then back here once. Not named: 404. Named: a page with one link, to `http://127.0.0.1:<port>/?code=<code>`, for the person to press |
| Program | headers `x-handoff-code`, `x-handoff-verifier` (43–128 characters of RFC 7636; this package sends 43) | `{ revision, sha256, jsonGz }`: the graph, gzipped, base64; `sha256` is of the JSON. 404 for a code that is wrong, older than two minutes, or without its verifier, and for an account no longer named |

The press is there because any program on the computer can open that address; without it, one could have the copy with nobody asking. For the same reason a code that brings nothing does not end the wait: the program listens until a whole copy arrives, or five minutes pass.

The program keeps the copy and no credential. A corrected definition is a new revision there, and reaches a computer when it is asked for again.

Until TUNER's ACW build answers that address, `from_account` ends in "did not arrive" and nothing else changes.

## The earlier version

The plugin runs the newest published version at every start, so publishing 0.6 changes every computer at once, also one where nothing is set. Versions up to 0.5 carried the definition, and npm keeps each version npx ran in a folder of its own. `src/material/previous.ts` looks for the newest of those on this disk and gives it the same command. It never downloads one, so nobody receives the definition this way who did not have it already. The answer carries a `notice` that names the version. `npm cache clean` or a new computer ends this; then set the definition.
