import { BareMuxConnection } from "/baremux/index.mjs";
import { GAMES, searchGames } from "/games.js";

const $ = (id) => document.getElementById(id);
const frame = $("frame"), input = $("url"), status = $("status");
const SEARCH = "https://duckduckgo.com/?q=%s";

function toUrl(v) {
  v = v.trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (/^[^\s]+\.[^\s]{2,}$/.test(v) && !v.includes(" ")) return "https://" + v;
  return SEARCH.replace("%s", encodeURIComponent(v));
}

let ready;
async function setup() {
  if (!("serviceWorker" in navigator)) throw new Error("Service workers are not supported (need HTTPS or localhost).");
  const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/uv/service/" });
  const sw = reg.installing || reg.waiting || reg.active;
  if (sw && sw.state !== "activated") await new Promise((res) => sw.addEventListener("statechange", () => sw.state === "activated" && res()));
  const wisp = (location.protocol === "https:" ? "wss" : "ws") + "://" + location.host + "/wisp/";
  const conn = new BareMuxConnection("/baremux/worker.js");
  await conn.setTransport("/epoxy/index.mjs", [{ wisp }]);
}

async function go(raw) {
  const url = toUrl(raw);
  if (!url) return;
  status.textContent = "Loading…";
  try { await (ready ||= setup()); } catch (e) { ready = null; status.textContent = "Error: " + e.message; console.error(e); return; }
  input.value = url;
  $("home-screen").hidden = true;
  frame.hidden = false;
  frame.src = __uv$config.prefix + __uv$config.encodeUrl(url);
}

// load UV config (defines __uv$config) before first use
await new Promise((res) => { const s = document.createElement("script"); s.src = "/uv/uv.bundle.js"; s.onload = res; document.head.appendChild(s); });
await new Promise((res) => { const s = document.createElement("script"); s.src = "/uv-config.js"; s.onload = res; document.head.appendChild(s); });

$("form").addEventListener("submit", (e) => {
  e.preventDefault(); $("suggest").hidden = true;
  const q = input.value.trim(), hit = !/[./:]/.test(q) && searchGames(q)[0];
  go(hit ? hit[1] : q); input.blur();
});
$("home").onclick = () => { frame.hidden = true; frame.src = "about:blank"; $("home-screen").hidden = false; input.value = ""; };
$("back").onclick = () => { try { frame.contentWindow.history.back(); } catch {} };
$("reload").onclick = () => { try { frame.contentWindow.location.reload(); } catch {} };
$("full").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
function renderGames(list) {
  const box = $("shortcuts"); box.textContent = "";
  for (const [name, url] of list) {
    const b = document.createElement("button"); b.textContent = name; b.onclick = () => go(url); box.appendChild(b);
  }
  if (!list.length) box.textContent = "No match in the game list. Press Enter in the address bar to search the web.";
}
renderGames(GAMES);
$("gsearch").addEventListener("input", (e) => renderGames(e.target.value.trim() ? searchGames(e.target.value) : GAMES));
// address bar: typing a game name opens the first match; otherwise web search
input.addEventListener("input", () => {
  const q = input.value.trim(), hits = q.length > 1 && !/[./:]/.test(q) ? searchGames(q).slice(0, 6) : [];
  const dd = $("suggest"); dd.textContent = ""; dd.hidden = !hits.length;
  for (const [name, url] of hits) { const b = document.createElement("button"); b.type = "button"; b.textContent = "🎮 " + name; b.onclick = () => { dd.hidden = true; go(url); }; dd.appendChild(b); }
});
// keep address bar in sync with proxied navigation
setInterval(() => {
  try {
    const p = frame.contentWindow.location.pathname;
    if (p.startsWith(__uv$config.prefix)) input.value = __uv$config.decodeUrl(p.slice(__uv$config.prefix.length)) || input.value;
  } catch {}
}, 1000);
