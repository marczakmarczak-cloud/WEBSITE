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

To change only the password, keep everything else as it is:
`OLD_PASSWORD=... PAGE_PASSWORD=... node tools/protect/rekey.mjs perfection/index.html` (after step 1).
The pictures don't change, because the picture key is stored inside the encrypted page.

The picture key is derived from a password with a fixed salt, so unchanged pictures keep identical file names and bytes.
Rebuilds then add or remove only the files that changed. The page password was changed on 2026-12-15, but the
pictures still use the key from the original password: on a rebuild, pass that original password as
`PICTURE_PASSWORD` (Michal has it) and the new one as `PAGE_PASSWORD`, or every picture file gets rewritten. Keep the published site under 1 GB.
