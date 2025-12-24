# Notely (Manifest V3)

A minimal Chrome extension built with Vite + React (JavaScript) that offers:
- Popup notes stored in `chrome.storage.local` (persist across restarts).
- A keyboard shortcut to summarize selected page text in a floating on-page box.

## Project Structure Overview

### 1. Note-Taking Feature (Popup)
**Location:** `/src/popup/`

- **`App.jsx`** — Main React component
  - Manages notes state (title, text, saved notes list)
  - Handles save/delete operations using `chrome.storage.local`
  - Toggles between "New Note" and "Past Notes" views
  - Shows "Saved!" animation when a note is saved

- **`main.jsx`** — React entry point
  - Renders the `App` component into the popup DOM

- **`popup.css`** — All styling for the popup UI

**How it works:**
- Opens when you click the extension icon
- Uses `chrome.storage.local` to persist notes across browser restarts
- Completely independent - has no connection to `background.js` or `content.js`

---

### 2. AI Summary Feature
**Location:** `/src/background.js` and `/src/content.js`

**`background.js` (Service Worker):**
- Listens for keyboard shortcut (`Ctrl+Shift+S` / `Cmd+Shift+S`)
- Gets selected text from active tab via `content.js`
- Calls OpenAI API (or returns mock summary if no API key)
- Sends summary back to `content.js` to display

**`content.js` (Content Script):**
- Injected into every webpage
- Listens for messages from `background.js`
- When asked: returns selected text from the page
- When told: displays a floating summary box on the page

**Flow:**
```
User selects text → Presses shortcut → background.js → content.js (get selection) 
→ background.js (summarize) → content.js (show summary box on page)
```

---

### 3. Build Configuration

**`vite.config.js`:**
- Bundles the React popup (`/src/popup/`) using Vite
- Copies `background.js` and `content.js` as-is to `dist/` (they stay unbundled)

**`manifest.json`:**
- Defines the extension structure
- Points popup to `popup.html`
- Registers `background.js` as service worker
- Injects `content.js` into all pages
- Defines keyboard shortcut

---

## How it works
- **Popup (React):** The popup is a small React app that reads/writes notes through `chrome.storage.local`. Notes are listed with titles; clicking a note shows the full content with a delete button. You can toggle between "New Note" and "Past Notes" views.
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

## Key Insight

**The two features are completely independent:**
- **Note-taking:** Lives entirely in `/src/popup/` - it's a standalone feature that uses `chrome.storage.local` to persist notes. It has no connection to the background or content scripts.

- **AI Summary:** Uses `background.js` + `content.js` - this is a separate feature that works on any webpage via keyboard shortcut. It doesn't interact with the note-taking popup at all.

They are two separate features that don't communicate with each other. The popup is self-contained for note-taking, while the summary feature works on any webpage via the shortcut.

## OpenAI integration
- The background script uses a **mock** summary unless you provide an API key.
- To use the real API, set `OPENAI_API_KEY` in `src/background.js` and rebuild.

## Notes on styling
- Styling uses a single lightweight CSS file for the popup and inline styles for the summary box—no heavy theming or extra frameworks.

