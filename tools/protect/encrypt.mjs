import { gcm } from '@noble/ciphers/aes';
import { scrypt } from '@noble/hashes/scrypt';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
const [,, inFile, outFile, title] = process.argv;
const pw = process.env.PAGE_PASSWORD; if (!pw) throw new Error('PAGE_PASSWORD missing');
const N = 2 ** 15;
const salt = randomBytes(16), nonce = randomBytes(12);
const key = scrypt(new TextEncoder().encode(pw), salt, { N, r: 8, p: 1, dkLen: 32 });
const ct = gcm(key, nonce).encrypt(fs.readFileSync(inFile));
const b = u => Buffer.from(u).toString('base64');
const js = fs.readFileSync(new URL('./client.min.js', import.meta.url), 'utf8').replace(/<\/script/gi, '<\\/script');
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>
html,body{height:100%;margin:0}body{display:flex;align-items:center;justify-content:center;background:#eceef1;color:#171a20;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding:20px;box-sizing:border-box}
form{background:#fff;padding:32px;border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,.08);width:100%;max-width:360px;text-align:center}
h1{font-size:1.25rem;margin:0 0 6px}p{color:#5d6472;margin:0 0 20px;font-size:.95rem}
input[type=password]{width:100%;box-sizing:border-box;padding:12px;font-size:16px;border:1px solid #d3d7df;border-radius:8px;margin-bottom:12px}
label{display:flex;gap:8px;align-items:center;justify-content:center;font-size:.9rem;color:#5d6472;margin-bottom:16px}
button{width:100%;padding:12px;font-size:16px;font-weight:600;border:0;border-radius:8px;background:#a8381f;color:#fff;cursor:pointer}button:disabled{opacity:.6;cursor:wait}
#msg{color:#a8381f;min-height:1.4em;margin:12px 0 0;font-size:.9rem}
</style></head><body>
<form id="f" autocomplete="off">
<h1>${esc(title)}</h1><p>This page is private. Enter the password to open it.</p>
<input id="p" type="password" placeholder="Password" autofocus required>
<label><input id="rm" type="checkbox" checked> Remember me on this device for 30 days</label>
<button id="b" type="submit">Open</button><div id="msg"></div>
</form>
<script>window.__ENC=${JSON.stringify({ N, s: b(salt), n: b(nonce), c: b(ct) })};</script>
<script>${js}</script>
</body></html>
`;
fs.writeFileSync(outFile, html);
console.log('wrote', outFile, html.length);
