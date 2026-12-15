// Builds the static, encrypted copy of the Perfection research site.
// usage: PAGE_PASSWORD=... [PICTURE_PASSWORD=...] node build.mjs <repo-dir>
// Reads the page source from /home/claude/perfection-timeline and encoded pictures from /home/claude/enc.
// Writes <repo>/perfection/i/*.bin (encrypted pictures) and /home/claude/pf-site/plain.html (plaintext page,
// stays outside the repo; encrypt it with tools/protect/encrypt.mjs afterwards).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const repo = process.argv[2];
const pw = process.env.PAGE_PASSWORD;
if (!repo || !pw) throw new Error('usage: PAGE_PASSWORD=... node build.mjs <repo-dir>');

const SRC = '/home/claude/perfection-timeline';
const ENC = '/home/claude/enc';
const OUT = path.join(repo, 'perfection', 'i');
fs.mkdirSync(OUT, { recursive: true });

// Picture key: derived from the password with a fixed salt, so rebuilds give identical files.
// It is only ever written into the plaintext page, which is itself encrypted.
// PICTURE_PASSWORD keeps the picture key when the page password changes (see README); defaults to PAGE_PASSWORD.
const key = crypto.scryptSync(process.env.PICTURE_PASSWORD || pw, 'perfection-pictures-v1', 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
const hmac = (label, buf) => crypto.createHmac('sha256', key).update(label).update(buf).digest();
const sha = buf => crypto.createHash('sha256').update(buf).digest();

function sealFile(file) {
  const plain = fs.readFileSync(file);
  const h = sha(plain);
  const iv = hmac('iv', h).subarray(0, 12);            // content-derived: same plaintext, same bytes
  const name = hmac('name', h).toString('hex').slice(0, 24) + '.bin';
  const dest = path.join(OUT, name);
  if (!fs.existsSync(dest)) {
    const c = crypto.createCipheriv('aes-256-gcm', key, iv);
    const ct = Buffer.concat([c.update(plain), c.final()]);
    fs.writeFileSync(dest, Buffer.concat([iv, ct, c.getAuthTag()]));
  }
  return name;
}

// manifest: the 3210 site pictures plus the nine 2012 seeds
const man = JSON.parse(fs.readFileSync(path.join(SRC, 'mood/manifest.json'), 'utf8'));
const seeds = JSON.parse(fs.readFileSync('/home/claude/pf-site/seeds.json', 'utf8'));
const all = [...man, ...seeds];
const used = new Set();
const out = all.map(m => {
  const e = { f: m.f, y: m.y, b: m.b, s: m.s || '', tw: m.tw, th: m.th };
  if (m.c) e.c = m.c;
  if (m.n) e.n = m.n;
  e.u = sealFile(path.join(ENC, m.f));
  e.ut = sealFile(path.join(ENC, 't-' + m.f));
  used.add(e.u); used.add(e.ut);
  return e;
});
// drop stale files from earlier builds
for (const f of fs.readdirSync(OUT)) if (!used.has(f)) fs.unlinkSync(path.join(OUT, f));
console.log('pictures', out.length, 'files', used.size);

// assemble the plaintext page
let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
const dataJs = fs.readFileSync(path.join(SRC, 'data.js'), 'utf8');
const safe = s => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const once = (a, b) => {
  const n = html.split(a).length - 1;
  if (n !== 1) throw new Error('expected one match, got ' + n + ' for: ' + a.slice(0, 70));
  html = html.replace(a, () => b);
};
const between = (start, end, repl) => {
  const i = html.indexOf(start), j = html.indexOf(end, i);
  if (i < 0 || j < 0 || html.indexOf(start, i + 1) >= 0) throw new Error('markers not unique: ' + start.slice(0, 50));
  html = html.slice(0, i) + repl + html.slice(j);
};

once('<title>Perfection: Timeline</title>', '<title>Perfection: Timeline / Research Hub</title>\n<meta name="robots" content="noindex">');
once('<script src="data.js"></script>',
  '<script>' + safe(dataJs) + '</script>\n<script>const IK="' + key.toString('hex') + '";const MANIFEST=' + safe(JSON.stringify(out)) + ';</script>');

once('<p class="lede">Tap a picture to see it big: Next and Prev go through the year, Delete removes it and moves on (on a keyboard: arrows, and D or Delete). The × on a tile removes it straight away. Every removal can be undone for a few seconds. To add pictures, drag them onto a year, or click its box and paste, or choose files.</p>',
  '<p class="lede">Tap a picture to see it big: Next and Prev go through the year (on a keyboard: arrow keys), and the source link opens where it came from.</p>');
once('<p class="bstatus" id="bstatus">Connecting to the site\'s storage…</p>', '<p class="bstatus" id="bstatus"></p>');

// manifest: inline instead of fetched
between("fetch('mood/manifest.json')", '/* site images live in one bundle file',
  'const okN=n=>typeof n==="string"&&/^[0-9a-f]{24}\\.bin$/.test(n);\n' +
  'stat=MANIFEST.filter(m=>m&&okF(m.f)&&okN(m.u)&&okN(m.ut)&&[m.tw,m.th].every(Number.isFinite));\n');

// pictures: encrypted files, one per picture, opened with the key from the page
between('const packCache=new Map()', 'const io=',
  'const blobURLs=new Map(),urlP=new Map();\n' +
  'const unhex=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));\n' +
  'let ikey=null;const getKey=()=>ikey||(ikey=crypto.subtle.importKey("raw",unhex(IK),"AES-GCM",false,["decrypt"]));\n' +
  'async function openImg(name){const r=await fetch("i/"+name);if(!r.ok)throw new Error("img");const b=new Uint8Array(await r.arrayBuffer());const k=await getKey();\n' +
  ' const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b.subarray(0,12)},k,b.subarray(12));return URL.createObjectURL(new Blob([pt],{type:"image/jpeg"}));}\n' +
  'const imgURL=(k,name)=>{if(blobURLs.has(k))return Promise.resolve(blobURLs.get(k));if(!urlP.has(k))urlP.set(k,openImg(name).then(u=>{blobURLs.set(k,u);return u;}).catch(e=>{urlP.delete(k);throw e;}));return urlP.get(k);};\n' +
  'const fullURL=it=>imgURL("F"+it.f,it.m.u);\n' +
  'const thumbURL=it=>imgURL("T"+it.f,it.m.ut);\n');

// no storage service here: drop the connection block
between('(async()=>{const C=window.claude;', 'renderYear();setView', '');

fs.writeFileSync('/home/claude/pf-site/plain.html', html);
console.log('plain.html', html.length, 'bytes');
