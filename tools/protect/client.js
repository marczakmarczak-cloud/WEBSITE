import { gcm } from '@noble/ciphers/aes';
import { scryptAsync } from '@noble/hashes/scrypt';
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const hex = u => Array.from(u, b => b.toString(16).padStart(2, '0')).join('');
const unhex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
const D = window.__ENC;
const KEY = 'pp:' + location.pathname;
function open(key) {
  const pt = gcm(key, b64(D.n)).decrypt(b64(D.c));
  const html = new TextDecoder().decode(pt);
  document.open(); document.write(html); document.close();
}
try {
  const r = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (r && r.exp > Date.now()) { open(unhex(r.k)); }
} catch (e) { try { localStorage.removeItem(KEY); } catch (_) {} }
const f = document.getElementById('f'), msg = document.getElementById('msg'), btn = document.getElementById('b');
f.addEventListener('submit', async ev => {
  ev.preventDefault();
  btn.disabled = true; btn.textContent = 'Unlocking…'; msg.textContent = '';
  try {
    const key = await scryptAsync(new TextEncoder().encode(document.getElementById('p').value), b64(D.s), { N: D.N, r: 8, p: 1, dkLen: 32 });
    let ok = true;
    try { gcm(key, b64(D.n)).decrypt(b64(D.c)); } catch (e) { ok = false; }
    if (!ok) { msg.textContent = 'Wrong password.'; btn.disabled = false; btn.textContent = 'Open'; return; }
    if (document.getElementById('rm').checked) {
      try { localStorage.setItem(KEY, JSON.stringify({ k: hex(key), exp: Date.now() + 30 * 864e5 })); } catch (e) {}
    }
    open(key);
  } catch (e) {
    msg.textContent = 'Could not unlock: ' + e.message; btn.disabled = false; btn.textContent = 'Open';
  }
});
