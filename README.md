# Notely (Manifest V3)

A minimal Chrome extension built with Vite + React (JavaScript) that offers:
- Popup notes stored in `chrome.storage.local` (persist across restarts).
- A keyboard shortcut to summarize selected page text in a floating on-page box.

## How it works
- **Popup (React):** The popup is a small React app that reads/writes notes through `chrome.storage.local`. Notes are listed with previews; clicking shows the full note with a delete button.
- **Background service worker:** Listens for the command `summarize-selection`. It asks the content script for the current selection, optionally calls OpenAI (mock by default), and sends the summary back.
- **Content script:** Returns selected text and injects a bottom-right summary box. Clicking outside the box removes it.

## Keyboard shortcut
- macOS: `Cmd + Shift + S`
- Windows/Linux: `Ctrl + Shift + S`

## Setup
```bash
cd extension
npm install
```

## Development
- `npm run dev` — runs Vite so you can iterate on the popup UI in the browser.

## Build
- `npm run build` — outputs everything to `dist/` (popup bundle + copied scripts + manifest).

## Load in Chrome
1) Build: `npm run build`
2) Open `chrome://extensions`, enable **Developer mode**.
3) Click **Load unpacked** and choose the `dist/` folder.
4) Pin the extension and open the popup or use the shortcut on any page.

## Architecture at a glance
- `public/manifest.json` — Manifest V3 config and permissions.
- `src/popup/` — React popup UI, bundled by Vite.
- `src/background.js` — Service worker: listens for the shortcut and orchestrates summaries.
- `src/content.js` — Runs on pages: returns selection and renders the floating summary box.
- `popup.html` — Entry HTML for the popup.
- `vite.config.js` — Uses a tiny copy plugin to keep background/content as plain scripts while bundling the popup.

## OpenAI integration
- The background script uses a **mock** summary unless you provide an API key.
- To use the real API, set `OPENAI_API_KEY` in `src/background.js` and rebuild.

## Notes on styling
- Styling uses a single lightweight CSS file for the popup and inline styles for the summary box—no heavy theming or extra frameworks.

