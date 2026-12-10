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
- Some pages are encrypted with StatiCrypt (AES, client-side). Only the encrypted output is committed; never commit
  the plaintext source or the password. To update one, get the plaintext from Michal's original artifact,
  re-encrypt with `npx staticrypt@3 index.html -p <password> --short --remember 30`, and replace the file.
