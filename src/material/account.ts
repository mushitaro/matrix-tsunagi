/**
 * The definition an account keeps for its own computers, fetched after a sign-in in the browser.
 *
 * TUNER's ACW build already keeps it for the accounts named on its server, and hands it to their
 * browsers. This is the same store reached from a program: the browser proves who it is, and the
 * program gets one copy. An account that is not named gets nothing (404), so this is not a way for
 * anyone else to receive the file.
 *
 *   1. This program listens on 127.0.0.1 and opens  <origin>/api/definitions/handoff?port&challenge
 *   2. The page signs in when needed, checks the account, and shows one link, to
 *      http://127.0.0.1:<port>/?code=…   The person presses it: without that, any program on this
 *      computer could have the copy with nobody asking. A code is good for two minutes.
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
/** The shape of a code (base64url, TUNER's longest). Anything else is not sent on. */
const CODE = /^[A-Za-z0-9_-]{1,1024}$/;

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
    const stop = new AbortController();

    async function exchange(code: string): Promise<AccountCopy> {
        const r = await fetch(handoff, { headers: { 'x-handoff-code': code, 'x-handoff-verifier': verifier }, redirect: 'error', signal: stop.signal });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const body = await r.json() as { revision: number; sha256: string; jsonGz: string };
        const json = gunzipSync(Buffer.from(body.jsonGz, 'base64')).toString('utf8');
        if (sha256(json).digest('hex') !== body.sha256) throw new Error('the copy was damaged on the way');
        return { revision: body.revision, sha256: body.sha256, json };
    }

    return new Promise<AccountCopy>((resolve, reject) => {
        // Any program or page on this computer can call this port, so a code that brings nothing
        // does not end the wait: only a copy that arrives whole does, or the time.
        let last = 'The link was not pressed in the browser. / ブラウザで「この PC に渡す」が押されませんでした。';
        const server = http.createServer(async (req, res) => {
            const code = new URL(req.url ?? '/', 'http://127.0.0.1').searchParams.get('code');
            const answer = (status: number, ja: string, en: string) => {
                res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', connection: 'close' });
                res.end(`<!doctype html><meta charset="utf-8"><title>TSUNAGI///Matrix</title><p>${ja}<p>${en}`);
            };
            if (!code || !CODE.test(code)) { res.writeHead(404, { connection: 'close' }).end(); return; }
            try {
                const copy = await exchange(code);
                answer(200, 'この PC に届きました。このタブは閉じてかまいません。', 'Received on this computer. You can close this tab.');
                done();
                resolve(copy);
            } catch (e) {
                last = (e as Error).message;
                answer(502, '届きませんでした。前の画面に戻って読み込み直し、もう一度押してください。', 'It did not arrive. Go back, reload the page and press again.');
            }
        });
        const timer = setTimeout(() => { done(); stop.abort(); reject(new InputError(`${NOT_ARRIVED} (${last})`)); }, waitMs);
        const done = () => { clearTimeout(timer); server.close(); };
        server.on('error', (e) => { done(); reject(e); });
        server.listen(0, '127.0.0.1', () => {
            const { port } = server.address() as AddressInfo;
            show(`${handoff}?${new URLSearchParams({ port: String(port), challenge: sha256(verifier).digest('base64url') })}`);
        });
    });
}
