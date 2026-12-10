# Perfection: Timeline / Research Hub

Built output lives in `perfection/` at the site root (https://www.michalmarczak.com/perfection/).
Everything in it is encrypted: `perfection/index.html` holds the page (password gate from `tools/protect`),
and `perfection/i/*.bin` hold the pictures, one encrypted file per picture, thumbnails and full size.

The plaintext page and the encoded pictures are not in this repo. The working copy is the Claude artifact
"Perfection: Timeline" (page, `data.js`, `mood/manifest.json`).

To rebuild, from a workspace that has the page source and the encoded pictures:

1. `cd tools/protect && npm install && npm run build`
2. `PAGE_PASSWORD=... node tools/perfection/build.mjs <repo dir>` writes the encrypted pictures into `perfection/i/` and the plaintext page to a scratch file outside the repo.
3. `PAGE_PASSWORD=... node tools/protect/encrypt.mjs <scratch plain.html> perfection/index.html "Perfection: Timeline / Research Hub"`
4. Commit only `perfection/` (and nothing plaintext). The password is only ever passed through the environment.

The picture key is derived from the password with a fixed salt, so unchanged pictures keep identical file names and bytes.
Rebuilds then add or remove only the files that changed. Keep the published site under 1 GB.
