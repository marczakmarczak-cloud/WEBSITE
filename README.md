# michalmarczak.com

Static site published on GitHub Pages at https://www.michalmarczak.com.

## How pages are organized
- Each page lives in its own folder with an `index.html`: `trips/<slug>/`, `research/<slug>/`, or `<other-section>/<slug>/`.
- Pages must be self-contained (inline CSS/JS, images in the same folder).
- After adding a page, add a link to it in the right section of the root `index.html`
  (right after the `<!-- PAGES:section -->` marker) and remove that section's "Nothing here yet." line.
- `CNAME` holds the custom domain. Do not delete it.
- Pushing to `main` publishes within about a minute.
