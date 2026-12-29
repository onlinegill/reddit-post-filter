# Reddit Post Filter

<p align="center">
  <img src="icons/icon128.png" width="80" height="80" alt="Reddit Post Filter icon" />
</p>

A lightweight Chrome/Chromium (Manifest V3) extension that hides Reddit posts matching phrases, words, or names you don't want to see—starting with `"i built"` and `"i made"`—with a live session counter right on the toolbar icon.

## Why it's made

Reddit feeds can quickly get cluttered with repetitive self-promo posts (`"I built…"`, `"I made…"`) or specific topics, names, and buzzwords you're tired of scrolling past. This extension gives you a fast, zero-bloat way to filter out the things you don't like on Reddit—no accounts, no external servers, no tracking—just a cleaner feed and a live count of how much noise it kept out of your session.

## Features

- **Custom Filters:** Add or remove any word, phrase, or name directly from the extension popup (defaults to `i built` and `i made`). Changes are saved locally and applied live without refreshing.
- **Smart Matching:** Case-insensitive with word-boundary matching so custom names and phrases work cleanly (including special characters).
- **Live Session Counter:** Displays how many posts have been blocked directly as a badge on the extension logo, plus **Live Session** and **This Tab** totals in the popup.
- **Recently Blocked Log:** Preview the last 15 hidden post titles in the popup and reset the session counter anytime.
- **Private & Lightweight:** Runs purely in your browser using Manifest V3 and `chrome.storage`.

## Installation (Chrome, Arc, Brave, Edge)

1. Clone this repository (or download and unzip it).
2. Open `chrome://extensions` (or your browser's equivalent extensions page).
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `reddit-post-filter` folder.
5. Open [reddit.com](https://www.reddit.com) and click the extension icon to manage your filters and watch the live block count.

## Customization

- Open the extension popup to add words, phrases, or names (e.g., `john doe`, `i just built`) or click `×` on any chip to remove a filter.
- Removing a filter immediately unhides matching posts on the current page.
- Click **Reset Session Counter** anytime to clear the live count and recent log.

## Files

- `manifest.json` — Extension configuration (Manifest V3)
- `content.js` — Filters `shreddit-post` elements and reacts live to filter changes
- `background.js` — Tracks live session / per-tab counts and updates the toolbar badge
- `popup.html` & `popup.js` — Popup UI for custom filters, stats, and recent blocked titles
- `icons/` — Extension icons (`16px`, `48px`, `128px`)
