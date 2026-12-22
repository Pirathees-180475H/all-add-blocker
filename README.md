# Click Pop-up Blocker

You click Play, and a betting site opens instead. This Chrome extension closes those tabs for you, and lets you block any other site with one click.

![Without the extension, one click opens a betting site in a new tab. With it, that tab is closed and you stay on your page.](docs/images/how-it-works.png)

## What it does

- **Closes betting pop-ups by itself.** Common betting sites such as 1xbet, 1win, melbet, mostbet, parimatch and bet365 are blocked from the start.
- **Catches copycat addresses.** Blocking the name `1xbet` also blocks addresses like `1xbet-in.com`.
- **Lets you mark any site.** Block the site you are on, or one that a click just opened.
- **Calms down the worst pages.** One tick stops a site from opening any other site.
- **Keeps your data with you.** Your block list stays in your browser, and nothing is sent anywhere.

## Install

1. On this page, click **Code**, then **Download ZIP**, and unzip it.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (1 in the picture).
4. Click **Load unpacked** (2) and choose the unzipped folder that has `manifest.json` in it.
5. Click the puzzle icon in Chrome's toolbar and pin **Click Pop-up Blocker**.

![The Chrome extensions page with Developer mode and Load unpacked marked](docs/images/install.png)

Keep the folder after installing, because Chrome runs the extension from it. You need Chrome 120 or newer, on Windows, Mac or Linux.

### Use it in Incognito

On `chrome://extensions`, click **Details** on the extension and turn on **Allow in Incognito**. Your block list is shared with normal windows.

![The Allow in Incognito switch](docs/images/incognito.png)

## How to use it

Click the extension's icon to open this panel:

![The extension panel with its five parts numbered](docs/images/popup-guide.png)

| I want to... | Do this |
|---|---|
| Block the site I am on | Click **Block this site and close it** (1) |
| Stop a page where every click opens an ad | Open that page and tick **Stop this site opening other sites** (2) |
| Block a site that a click just opened | Find it under **Recently opened by clicks** and press **Block** (3) |
| Block a site I already know | Type its address or name and press **Block** (4) |
| Undo a block | Press **Unblock** next to it (5) |

You can also right-click a page or a link and choose the block option.

## Good to know

- **Stop this site opening other sites** also stops that site's normal outside links, including "Sign in with Google". Use it only on pages that keep opening ads.
- If a blocked site tries to open in the tab you are using, Chrome shows a "blocked" page. Press **Back** to return.
- It stops pop-up tabs and blocked sites. It does not remove banner ads or video ads from pages.
