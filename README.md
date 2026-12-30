# Matias Grahn — Field Notes Portfolio

An interactive, book-style portfolio built with React, Vite, and `react-pageflip`. The book uses a dark navy technical-leather cover, copper details, textured paper pages, a contents drawer, page previews, keyboard navigation, and responsive single-page mode on narrow screens.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create and preview the production build:

```bash
npm run build
npm run preview
```

## GitHub Pages

Vite's base path is `/matias-book-portfolio/` in [vite.config.js](./vite.config.js), matching `https://matiasgrahn.github.io/matias-book-portfolio/`. Build output is written to `dist/`.

The [Pages workflow](./.github/workflows/deploy-pages.yml) installs the exact dependencies from `package-lock.json` with `npm ci`, builds with Node.js 24, uploads only `dist/`, and deploys through the `github-pages` environment. It runs automatically on pushes to `main` and can also be started manually in the Actions tab. Only `main` may deploy. Actions are pinned to immutable commit hashes; no personal access token or project API keys are required.

Before the first deployment, open the repository's **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**. When the changes are reviewed and committed, a later push to `main` starts the deployment. The local preparation does not change repository settings, commit files, or push anything.

To check the built site locally:

```bash
npm run build
npm run preview
```

Open the printed preview URL with `/matias-book-portfolio/` at the end. Development-only files, `node_modules/`, environment files, private keys, and `dist/` are excluded from Git; the workflow recreates the build on GitHub.

### Bundled assets and fonts

All images, GIF demos, PDFs, the PowerShell script, and font files are inside `public/assets/` and are copied into the production build. Asset URLs follow Vite's configured base path; no files are loaded from the old portfolio directory.

The existing DM Mono, DM Sans, and Libre Baskerville font faces are self-hosted under [public/assets/fonts](./public/assets/fonts), including the same Latin and Latin Extended subsets and weights. Font files were copied from the original Google Fonts CSS response; the page styles and typography are retained. The corresponding SIL Open Font License texts are included alongside the fonts, sourced from the [Google Fonts repository](https://github.com/google/fonts/tree/main/ofl).

Project and social links still point to their external destinations. The contact form still uses Formspree. GitHub Pages serves static files: the live local chat/SQL backend is not part of this deployment, and its existing public-site fallback remains in place.

## Portfolio features

- Sixteen numbered entries with animated page turns, contents navigation, page preview rail, and keyboard arrows. The book starts with a single closed cover on desktop and mobile. Desktop spreads include blank inside covers; mobile readers skip these unnumbered pages.
- Mobile pages use the available screen height with readable text, persistent navigation, and larger touch targets. Swipe horizontally to turn a page and scroll vertically inside the paper to read longer content. Rotating the device preserves the current page; opening the keyboard does not remount the book.
- Copies of the portfolio portrait, thesis illustration, map, GIF demos, PowerShell script, and English/Finnish CVs are stored under `public/assets`.
- PowerShell code viewer and copy button, thesis notes, project links, GIF demos, contact form, and sample AI assistant prompts.
- The contact form uses the same Formspree form endpoint as the original portfolio.
- Chat, device diagnostics, and Modbus live-data requests are attempted only while the site is opened on localhost. GitHub Pages is static, so its public version shows the built-in chat examples and explains when live SQL data requires the local backend.

No API keys or backend environment files are included in this project.
