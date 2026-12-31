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
- Chat, device diagnostics, and Modbus live-data requests are attempted only while the site is opened on localhost. GitHub Pages serves the recorded Modbus demo without a backend.

## PowerShell Diagnostics

On page 06, **Open diagnostics** shows two fictional examples. Both examples and their console output work offline. The browser never executes PowerShell. The public build contains only the script source and synthetic examples.

On localhost, **Live SQL** reads the latest saved report via the [local gateway](./local-backend.cjs). Start it with the portfolio launcher below, not the legacy server directly. If an old backend is already using port 3000, stop it first. The gateway exposes only four categories (`ok`, `review`, `unknown`) and does not forward the original device inventory endpoint. **Refresh** reads the last saved check; it does not start a system scan.

Run the [Windows script](./public/assets/code/IT-diagnostiikka.ps1) separately to generate a report. Use `-Target Preview` for a check without SQL or file writes. For local storage, run this from the portfolio directory with the existing private configuration outside the public directory:

```powershell
.\public\assets\code\IT-diagnostiikka.ps1 -Target Local -EnvPath ..\matiasgrahn.github.io\backend\.env
```

Local and Azure modes retain the private inventory in SQL. The additional local export is under `%LOCALAPPDATA%\MatiasPortfolio\status.json`. Never place credentials or exports in `public`. The report checks for at least 20 GB free, pending software updates, a ping reply and required software entries. It is not a security rating. Older rows may show zero updates after an unsuccessful scan; run the updated script for a fresh result.

## Modbus Monitor

On page 05, select **Open monitor**. Choose one of eight registers to chart. **Play** advances one sample every 1.25 seconds; dragging the slider pauses playback. The horizontal axis counts samples, since the Python logger may be stopped between sessions. The timestamp shows the selected reading's recording time.

The static demo uses a snapshot of the Python logger's [CSV output](./src/data/modbus_combined_data.csv), bundled by Vite. To refresh it, replace the snapshot with the same header and register order and rebuild.

### Optional local SQL stream

**Windows shortcut:** With SQL Server Express running and the existing Python and Node environments configured, open PowerShell in this repository and run:

```powershell
.\Start-Portfolio.ps1 -CheckOnly
.\Start-Portfolio.ps1
```

The first command only checks the local setup. The second starts the missing backend, Vite, simulator and logger processes. It selects local SQL (option 1) and the simulator on 127.0.0.1:5020. The logger appends simulated readings to the local SQL database and its CSV while running. Open the printed address and select **05 → Open monitor → Live SQL**. Press Enter in the launcher to stop the processes it started. Previously running services stay open.

The defaults match the local sibling repositories. On another machine, pass `-PythonDir` (folder containing the logger, simulator and venv) and `-BackendDir` (folder containing the Node server). The launcher is optional and is not included in the published site.

**Manual startup:**

1. Start the Python project's Modbus TCP simulator on the local machine (port 5020). Use only the simulator as the logger target: the logger writes to registers 0–7 before reading them.
2. With the Python environment activated, run `python logger.py` and choose **1** for local SQL Server. The logger appends simulated samples to its CSV and the local ModbusLog table. Stop with Ctrl+C.
3. In the existing backend directory, run `node ../../matias-book-portfolio/local-backend.cjs` with its local SQL settings pointing to the same database. Keep credentials outside this repository.
4. Open this portfolio on localhost or 127.0.0.1. Select **Open monitor → Live SQL**. The browser requests the latest 30 readings from `http://127.0.0.1:3000/api/modbus` every five seconds while live mode is open. The status changes to **Receiving data** only when a new reading arrives. If no new row arrives for 15 seconds, the last measurements stay visible with **Waiting for new data**.

No API keys or backend environment files are included in this project.
