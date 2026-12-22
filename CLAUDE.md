# CLAUDE.md

Click Pop-up Blocker: a Chrome Manifest V3 extension that closes tabs opened by clicks when they lead to blocked (mostly betting) sites. Plain JavaScript, with no build step, dependencies or package manager. The repo root is the extension folder.

## Files

| File | Role |
|---|---|
| `manifest.json` | Permissions and entry points |
| `common.js` | Shared by the worker and popup: default list, entry parsing, host matching, storage edits, `closeTab` |
| `background.js` | Service worker: builds blocking rules, watches new tabs, context menu |
| `popup.html`, `popup.js` | Toolbar panel |
| `docs/images/` | README pictures; retake them when the panel changes |

## How it works

State:
- `chrome.storage.local.blocked`: array of entries. With a dot it is a site (`stake.com`, subdomains included). Without a dot it is a name (`1xbet`), matched at the start of any hostname part, so mirrors like `1xbet-in.com` match. Only the hostname is tested, so a search for "1xbet" still works.
- `chrome.storage.local.strict`: hosts that may not open any other site.
- `chrome.storage.session.recent`: last 15 sites opened by clicks. Memory only on purpose, because it can include Incognito tabs. Never write it to disk.

Two layers block a site:
1. **Rules.** `syncRules` rebuilds all `declarativeNetRequest` dynamic rules from storage. It runs on install, on startup and on any `storage.local` change, so the popup only edits storage and never touches rules.
2. **Closing tabs.** `onCreatedNavigationTarget` records tabs opened by a page in the `opened` map. For 15 seconds (`WATCH_MS`), each navigation in such a tab is checked, and the tab is closed if it is blocked or leaves a strict site. This handles `about:blank` pop-ups and redirects. If a rule stops the load first, `onErrorOccurred` closes the error page.

Strict mode needs both layers: the rule matches on the initiator, which misses pop-ups from embedded iframes, while the tab check uses the opener tab's URL.

## Things to keep

- Go through `syncQueue` and `recentQueue` for those updates; overlapping writes otherwise clash.
- Only tabs in `opened` may be closed automatically, never tabs the user opened. `closeTab` avoids closing a window's last tab.
- Defaults are written only when `onInstalled` has reason `install`, so updates never overwrite a user's list. New defaults therefore do not reach existing users without a migration.
- Render site names with `textContent`; they come from web pages.
- No network requests or analytics. The README promises that no data is sent.
- `incognito` is `spanning`: one worker and one list for both modes.

## Testing

There is no test suite in the repo. By hand: `chrome://extensions` > Developer mode > Load unpacked, then press reload on the card after each change.

Automated: branded Chrome ignores `--load-extension`. Start it with `--headless=new --remote-debugging-pipe --enable-unsafe-extension-debugging` and a temporary profile, then call the CDP method `Extensions.loadUnpacked`. Use `--host-resolver-rules` to point fake hostnames at a local server instead of visiting real betting sites.

Check at least: a normal new tab stays open; a blocked site, a redirect to one, and `about:blank` followed by one all close; strict mode closes other sites (also from an iframe) but allows its own pages; Block and Unblock take effect.

Not yet verified: Incognito, the context menu, real betting sites, and Linux or Mac.

## Status

- Not on the Chrome Web Store. That still needs icons in the manifest, store images and a hosted privacy policy.
- No license file.
- Raise `version` in `manifest.json` for each release.
- `README.md` is for users: keep it about the app, in simple words, with technical notes here.
