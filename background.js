import { DEFAULT_BLOCKED, hostOf, sameSite, nameRegex, isBlocked, getLists, addTo, closeTab } from "./common.js";

const ALL_TYPES = [
  "main_frame", "sub_frame", "script", "image", "stylesheet", "font",
  "xmlhttprequest", "media", "websocket", "ping", "object", "other"
];
const WATCH_MS = 15000; // how long a newly opened tab is watched for redirects
const opened = new Map(); // tabId -> { from, time }

// Runs tasks one after another so overlapping updates don't clash.
function queue() {
  let last = Promise.resolve();
  return (task) => (last = last.then(task).catch(console.error));
}
const syncQueue = queue();
const recentQueue = queue();

// ---- Rules: Chrome itself refuses to load these sites ----
const syncRules = () => syncQueue(async () => {
  const { blocked, strict } = await getLists();
  const sites = blocked.filter((e) => e.includes("."));
  const names = blocked.filter((e) => !e.includes("."));
  const conditions = [];
  if (sites.length) conditions.push({ requestDomains: sites, resourceTypes: ALL_TYPES });
  for (const n of names) conditions.push({ regexFilter: nameRegex(n), resourceTypes: ALL_TYPES });
  // "Strict" sites may not send you to any other site.
  for (const s of strict) {
    conditions.push({ initiatorDomains: [s], excludedRequestDomains: [s], resourceTypes: ["main_frame"] });
  }
  const old = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: old.map((r) => r.id),
    addRules: conditions.map((condition, i) => ({
      id: i + 1, priority: 1, action: { type: "block" }, condition
    }))
  });
});

// ---- Recently opened tabs: kept in memory only, never written to disk ----
const remember = (host, from, closed) => recentQueue(async () => {
  const { recent = [] } = await chrome.storage.session.get("recent");
  const rest = recent.filter((r) => r.host !== host);
  await chrome.storage.session.set({ recent: [{ host, from, closed }, ...rest].slice(0, 15) });
});

async function closePopup(tabId, url, from) {
  opened.delete(tabId);
  const host = hostOf(url);
  if (host) remember(host, from, true);
  try {
    await closeTab(await chrome.tabs.get(tabId));
  } catch {
    // Already closed.
  }
}

async function check(tabId, url) {
  const info = opened.get(tabId);
  if (!info) return;
  if (Date.now() - info.time > WATCH_MS) {
    opened.delete(tabId);
    return;
  }
  const host = hostOf(url);
  if (!host) return; // about:blank: wait for the real address
  const { blocked, strict } = await getLists();
  const leavesStrict = strict.some((s) => info.from && sameSite(info.from, s) && !sameSite(host, s));
  if (leavesStrict || isBlocked(url, blocked)) await closePopup(tabId, url, info.from);
}

// ---- A page opened a new tab ----
chrome.webNavigation.onCreatedNavigationTarget.addListener(async (d) => {
  const info = { from: null, time: Date.now() };
  opened.set(d.tabId, info);
  try {
    info.from = hostOf((await chrome.tabs.get(d.sourceTabId)).url);
  } catch {
    // The page that opened it is gone.
  }
  await check(d.tabId, d.url);
});

chrome.webNavigation.onBeforeNavigate.addListener((d) => {
  if (d.frameId === 0) check(d.tabId, d.url);
});

chrome.webNavigation.onCommitted.addListener(async (d) => {
  if (d.frameId !== 0 || !opened.has(d.tabId)) return;
  const { from } = opened.get(d.tabId);
  await check(d.tabId, d.url);
  const host = hostOf(d.url);
  if (opened.has(d.tabId) && host && host !== from) remember(host, from, false);
});

// A rule stopped the tab (for example after a redirect): close the error page.
chrome.webNavigation.onErrorOccurred.addListener((d) => {
  const info = opened.get(d.tabId);
  if (d.frameId === 0 && info && d.error === "net::ERR_BLOCKED_BY_CLIENT") {
    closePopup(d.tabId, d.url, info.from);
  }
});

chrome.tabs.onRemoved.addListener((id) => opened.delete(id));

// ---- Setup ----
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "page", title: "Block this site", contexts: ["page"] });
    chrome.contextMenus.create({ id: "link", title: "Block the site this link opens", contexts: ["link"] });
  });
  if (reason === "install") await chrome.storage.local.set({ blocked: DEFAULT_BLOCKED, strict: [] });
  syncRules();
});
chrome.runtime.onStartup.addListener(syncRules);
chrome.storage.onChanged.addListener((_, area) => {
  if (area === "local") syncRules();
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const host = hostOf(info.menuItemId === "link" ? info.linkUrl : info.pageUrl);
  if (!host) return;
  await addTo("blocked", host);
  if (info.menuItemId === "page" && tab) await closeTab(tab);
});
