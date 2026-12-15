// Changes the password of a page made by encrypt.mjs, without writing the plaintext to disk.
// usage: OLD_PASSWORD=... PAGE_PASSWORD=... node tools/protect/rekey.mjs page.html
// Rewrites only the window.__ENC data in place (new salt and nonce); the rest of the file is kept.
import { gcm } from '@noble/ciphers/aes';
import { scrypt } from '@noble/hashes/scrypt';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';

const file = process.argv[2];
const oldPw = process.env.OLD_PASSWORD, newPw = process.env.PAGE_PASSWORD;
if (!file || !oldPw || !newPw) throw new Error('usage: OLD_PASSWORD=... PAGE_PASSWORD=... node rekey.mjs page.html');

const html = fs.readFileSync(file, 'utf8');
const re = /<script>window\.__ENC=(\{.*?\});<\/script>/s;
const m = html.match(re);
if (!m || html.split('window.__ENC=').length !== 2) throw new Error('expected exactly one window.__ENC block');
const D = JSON.parse(m[1]);
const b64 = s => new Uint8Array(Buffer.from(s, 'base64'));
const b = u => Buffer.from(u).toString('base64');
const kdf = (pw, salt, N) => scrypt(new TextEncoder().encode(pw), salt, { N, r: 8, p: 1, dkLen: 32 });

let pt;
try { pt = gcm(kdf(oldPw, b64(D.s), D.N), b64(D.n)).decrypt(b64(D.c)); }
catch (e) { throw new Error('OLD_PASSWORD does not open this page'); }

const N = 2 ** 15, salt = randomBytes(16), nonce = randomBytes(12);
const ct = gcm(kdf(newPw, salt, N), nonce).encrypt(pt);
const enc = JSON.stringify({ N, s: b(salt), n: b(nonce), c: b(ct) });
const out = html.replace(re, () => `<script>window.__ENC=${enc};</script>`);

// check the new password opens it and gives the same page
const D2 = JSON.parse(out.match(re)[1]);
const back = gcm(kdf(newPw, b64(D2.s), D2.N), b64(D2.n)).decrypt(b64(D2.c));
if (Buffer.compare(Buffer.from(back), Buffer.from(pt)) !== 0) throw new Error('round trip failed');

fs.writeFileSync(file, out);
console.log('rekeyed', file, pt.length, 'plaintext bytes');
