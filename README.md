# all-add-blocker

**Click Pop-up Blocker** is a Chrome extension that stops clicks from opening betting and ad sites, and lets you mark any site to block.

## Features

- Closes new tabs that lead to blocked sites, including through redirects.
- Starts with a list of common betting sites. Blocking a name such as `1xbet` also catches mirror addresses like `1xbet-in.com`.
- Block a site from the extension popup, the right-click menu, or the list of recently opened tabs.
- Optional per-site setting that stops a site from opening any other site. This also stops its normal outside links.

## Install

1. Download this repository (**Code > Download ZIP**) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the folder that contains `manifest.json`.
4. To use it in Incognito, open the extension's **Details** and turn on **Allow in Incognito**.

Needs Chrome 120 or newer, or another Chromium-based browser of the same version.

## Privacy

The extension sends no data anywhere. Your block list is stored in your browser. The list of recently opened tabs is kept in memory only and is cleared when the browser closes.

## Permissions

| Permission | Why it is needed |
|---|---|
| `declarativeNetRequest` | Block the sites on your list |
| `webNavigation`, `tabs` | Notice new tabs opened by a page and close unwanted ones |
| `storage` | Save your block list |
| `contextMenus` | Add the right-click block options |
| Access to all sites | Pop-ups can come from any page |
