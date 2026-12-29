/**
 * The definition an account keeps for its own computers, fetched after a sign-in in the browser.
 *
 * TUNER's ACW build already keeps it for the accounts named on its server, and hands it to their
 * browsers. This is the same store reached from a program: the browser proves who it is, and the
 * program gets one copy. An account that is not named gets nothing (404), so this is not a way for
 * anyone else to receive the file.
 *
 *   1. This program listens on 127.0.0.1 and opens  <origin>/api/definitions/handoff?port&challenge
 *   2. The page signs in when needed, checks the account, and sends the browser to
 *      http://127.0.0.1:<port>/?code=…   A code is good for two minutes.
 *   3. This program asks the same address with the code and the verifier behind `challenge`.
 *      A code seen by anyone else is useless without that.
 *
 * Runs only when asked for by name. Nothing about the person's files is sent, and no credential is
 * kept: the copy stays, the sign-in does not.
 */
import crypto from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { spawn } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { APPS } from '../facts';
import { InputError } from '../errors';

export interface AccountCopy { revision: number; sha256: string; json: string }

const NOT_ARRIVED = 'The definition did not arrive from the account. / アカウントから定義が届きませんでした。';
const WAIT_MS = 5 * 60_000;

function openBrowser(url: string): void {
    const [command, args] = process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]]
        : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
    spawn(command as string, args as string[], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}

export const sha256 = (s: string | Uint8Array) => crypto.createHash('sha256').update(s);

/** `origin` and `show` are parameters for the check only. */
export async function fromAccount(
    origin = new URL(APPS.tuner.acw).origin, show: (url: string) => void = openBrowser, waitMs = WAIT_MS,
): Promise<AccountCopy> {
    const verifier = crypto.randomBytes(32).toString('base64url');
    const handoff = `${origin}/api/definitions/handoff`;
    const code = await new Promise<string>((resolve, reject) => {
        const server = http.createServer((req, res) => {
            const got = new URL(req.url ?? '/', 'http://127.0.0.1').searchParams.get('code');
            res.writeHead(got ? 200 : 404, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', connection: 'close' });
            res.end(got ? '<!doctype html><meta charset="utf-8"><title>TSUNAGI///Matrix</title><p>この PC に届きました。このタブは閉じてかまいません。<p>Received on this computer. You can close this tab.' : '');
            if (got) { done(); resolve(got); }
        });
        const timer = setTimeout(() => { done(); reject(new InputError(`${NOT_ARRIVED} No sign-in was completed in the browser.`)); }, waitMs);
        const done = () => { clearTimeout(timer); server.close(); };
        server.on('error', (e) => { done(); reject(e); });
        server.listen(0, '127.0.0.1', () => {
            const { port } = server.address() as AddressInfo;
            show(`${handoff}?${new URLSearchParams({ port: String(port), challenge: sha256(verifier).digest('base64url') })}`);
        });
    });
    let body: { revision: number; sha256: string; jsonGz: string };
    try {
        const r = await fetch(handoff, { headers: { 'x-handoff-code': code, 'x-handoff-verifier': verifier }, redirect: 'error' });
        if (!r.ok) throw new Error(String(r.status));
        body = await r.json() as typeof body;
    } catch (e) {
        throw new InputError(`${NOT_ARRIVED} (${(e as Error).message})`);
    }
    const json = gunzipSync(Buffer.from(body.jsonGz, 'base64')).toString('utf8');
    if (sha256(json).digest('hex') !== body.sha256) throw new InputError(`${NOT_ARRIVED} The copy was damaged on the way.`);
    return { revision: body.revision, sha256: body.sha256, json };
}
