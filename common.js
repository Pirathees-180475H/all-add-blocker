// Shared by the background worker and the popup.

// An entry with a dot is a site ("example.com", subdomains included).
// An entry without a dot is a name ("1xbet"), which also catches mirror
// addresses such as 1xbet-in.com or www.1xbet.mobi.
export const DEFAULT_BLOCKED = [
  "1xbet", "1win", "22bet", "4rabet", "bet365", "betway", "betwinner",
  "dafabet", "melbet", "mostbet", "parimatch", "stake.com"
];

export function hostOf(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

// Turns what the user typed into a valid entry, or null.
export function parseEntry(text) {
  const t = text.trim().toLowerCase();
  if (!t) return null;
  if (/^[a-z0-9-]+$/.test(t)) return t.length >= 4 ? t : null;
  const host = hostOf(/^https?:\/\//.test(t) ? t : "http://" + t);
  return host && host.includes(".") && /^[a-z0-9.-]+$/.test(host) ? host : null;
}

export const sameSite = (host, site) => host === site || host.endsWith("." + site);

// Names match at the start of any part of the address, not in the middle of a word.
export const nameRegex = (name) => `^https?://([^/?#]*[.-])?${name}`;

export function isBlocked(url, blocked) {
  const host = hostOf(url);
  if (!host) return false;
  return blocked.some((e) =>
    e.includes(".") ? sameSite(host, e) : new RegExp(nameRegex(e)).test(`http://${host}`)
  );
}

export async function getLists() {
  const { blocked = [], strict = [] } = await chrome.storage.local.get(["blocked", "strict"]);
  return { blocked, strict };
}

async function edit(list, change) {
  const items = (await getLists())[list];
  await chrome.storage.local.set({ [list]: change(items) });
}
export const addTo = (list, entry) => edit(list, (a) => [...new Set([...a, entry])].sort());
export const removeFrom = (list, entry) => edit(list, (a) => a.filter((e) => e !== entry));

// Closes a tab without closing the whole window when it is the last one.
export async function closeTab(tab) {
  const tabs = await chrome.tabs.query({ windowId: tab.windowId });
  if (tabs.length > 1) await chrome.tabs.remove(tab.id);
  else await chrome.tabs.update(tab.id, { url: "chrome://newtab/" });
}
