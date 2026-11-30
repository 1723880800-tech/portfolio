# Yan Xinyu — Portfolio

Single-page portfolio site for **Yan Xinyu (严鑫雨)**, built from the *HKU MACC* presentation deck.

**Live site:** https://1723880800-tech.github.io/portfolio/

Static, build-free site — deployed from this repository by GitHub Pages (branch `main`,
root) and mirrored to Cloudflare Pages.

---

## Stack

- Static HTML + CSS + vanilla JavaScript — no build step, no dependencies, no server side
- All asset paths are relative, so the site runs from a domain root or a sub-path

## Cloudflare Pages configuration

| Setting | Value |
| ------- | ----- |
| Framework preset | None |
| Build command | *(leave empty)* |
| Build output directory | `/` |
| Production branch | `main` |
| Root directory | *(leave empty)* |

Because there is no bundler, the repository root **is** the published directory.

## Updating the site

```bash
git add -A && git commit -m "update site" && git push origin main
```

The push triggers a new deploy on both GitHub Pages and Cloudflare Pages.
Editing `index.html`, `styles.css` or `script.js` never touches `assets/`; the
`Publish Portfolio` workflow only syncs the image folder, so hand edits to the
markup are safe.

## Structure

```
index.html        single-page layout
styles.css        complete design system (warm paper, ink black, ochre accent)
script.js         preloader counter, custom cursor, scroll reveal, parallax,
                  marquee, lightbox, sticky nav, mobile fullscreen menu
assets/           43 project images (JPEG, original aspect ratio, never cropped)
.nojekyll         disables Jekyll processing so Pages serves the files as-is
bundle-url.txt    temporary download URL consumed by the publish workflow
```

## Sections

| No. | Section | Content |
| --- | ------- | ------- |
| 00 | Hero | Yan Xinyu, portfolio statement |
| 01 | Projects | Branding, packaging and campaign work |
| 02 | It Is Said | Film / motion work |
| 03 | Photography | Selected photography series |
| 04 | Operations | Community operations and app products |
| 05 | Contact | Email and availability |

All copy is in English. Text baked into the imagery is left untouched, and every
image is presented at its original proportion.

## Editing

The site is plain static files — edit `index.html`, `styles.css` or `script.js`
and push to `main`; GitHub Pages rebuilds automatically.

```bash
git add -A && git commit -m "update site" && git push origin main
```

© Yan Xinyu. All project images belong to their respective owners.
