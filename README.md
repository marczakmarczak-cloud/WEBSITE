# michalmarczak.com

Static site published on GitHub Pages at https://www.michalmarczak.com.

## Layout
- `/` (root `index.html`): placeholder. Will become Michal's portfolio landing page later. Don't put content links here.
- `/me/` (`me/index.html`): hub listing Michal's pages in three sections: Trips, Itineraries, Projects.

## Adding a page
- Put it in its own folder with an `index.html`: `me/trips/<slug>/`, `me/itineraries/<slug>/` or `me/projects/<slug>/`.
- Pages must be self-contained (inline CSS/JS, images in the same folder).
- Add a link in `me/index.html` right after the matching `<!-- PAGES:trips -->`, `<!-- PAGES:itineraries -->`
  or `<!-- PAGES:projects -->` marker, and remove that section's "Nothing here yet." line.
- `CNAME` holds the custom domain. Do not delete it.
- Pushing to `main` publishes within about a minute.

## Password-protected pages
- Some pages are encrypted client-side (AES-256-GCM, key from scrypt N=2^15) with a pure-JS unlock script, so
  they work over plain http too (StatiCrypt needs https). Only the encrypted output is committed; never commit the
  plaintext source or the password. The encryption tool (encrypt.mjs + client.js using @noble/ciphers and
  @noble/hashes, bundled with esbuild) is in the `tools/protect/` folder. Usage:
  `PAGE_PASSWORD=... node tools/protect/encrypt.mjs plain.html out.html "Page title"`
- To change a page's password: `OLD_PASSWORD=... PAGE_PASSWORD=... node tools/protect/rekey.mjs page.html`
  (decrypts in memory, re-encrypts with a new salt, never writes the plaintext).
