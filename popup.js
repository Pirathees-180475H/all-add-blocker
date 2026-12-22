import { hostOf, parseEntry, sameSite, isBlocked, getLists, addTo, removeFrom, closeTab } from "./common.js";

const $ = (id) => document.getElementById(id);
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const host = hostOf(tab?.url ?? "");

function row(text, detail, buttonText, onClick) {
  const li = document.createElement("li");
  const span = document.createElement("span");
  span.textContent = text;
  if (detail) {
    const small = document.createElement("small");
    small.textContent = detail;
    span.append(small);
  }
  li.append(span);
  if (buttonText) {
    const b = document.createElement("button");
    b.textContent = buttonText;
    b.setAttribute("aria-label", `${buttonText} ${text}`);
    b.onclick = onClick;
    li.append(b);
  }
  return li;
}

async function render() {
  const { blocked, strict } = await getLists();
  const { recent = [] } = await chrome.storage.session.get("recent");

  $("site").textContent = host ?? "No website in this tab";
  $("controls").hidden = !host;
  $("strict").checked = !!host && strict.some((s) => sameSite(host, s));

  $("recent").replaceChildren(
    ...(recent.length
      ? recent.map((r) => {
          const done = isBlocked(`http://${r.host}`, blocked);
          const detail = `${r.closed ? "Closed" : "Opened"}${r.from ? `, from ${r.from}` : ""}`;
          return row(r.host, detail, done ? null : "Block", () => addTo("blocked", r.host));
        })
      : [row("Nothing yet")])
  );
  $("blocked").replaceChildren(
    ...blocked.map((e) => row(e, null, "Unblock", () => removeFrom("blocked", e)))
  );
}

$("block").onclick = async () => {
  await addTo("blocked", host);
  await closeTab(tab);
  window.close();
};

$("strict").onchange = async (ev) => {
  if (ev.target.checked) return addTo("strict", host);
  const { strict } = await getLists();
  for (const s of strict.filter((s) => sameSite(host, s))) await removeFrom("strict", s);
};

$("add").onsubmit = async (ev) => {
  ev.preventDefault();
  const entry = parseEntry($("entry").value);
  $("error").hidden = !!entry;
  if (!entry) return;
  await addTo("blocked", entry);
  $("entry").value = "";
};

chrome.storage.onChanged.addListener(render);
render();
