import { BareMuxConnection } from "/baremux/index.mjs";

const $ = (id) => document.getElementById(id);
const frame = $("frame"), input = $("url"), status = $("status");
const SEARCH = "https://duckduckgo.com/?q=%s";
const SHORTCUTS = [
  ["DuckDuckGo", "https://duckduckgo.com"],
  ["Wikipedia", "https://en.wikipedia.org"],
  ["YouTube", "https://www.youtube.com"],
  ["Poki", "https://poki.com"],
  ["CrazyGames", "https://www.crazygames.com"],
  ["Itch.io games", "https://itch.io/games/html5"],
  ["GeForce NOW", "https://play.geforcenow.com"],
  ["Xbox Cloud", "https://www.xbox.com/play"],
];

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

$("form").addEventListener("submit", (e) => { e.preventDefault(); go(input.value); input.blur(); });
$("home").onclick = () => { frame.hidden = true; frame.src = "about:blank"; $("home-screen").hidden = false; input.value = ""; };
$("back").onclick = () => { try { frame.contentWindow.history.back(); } catch {} };
$("reload").onclick = () => { try { frame.contentWindow.location.reload(); } catch {} };
$("full").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
for (const [name, url] of SHORTCUTS) {
  const b = document.createElement("button"); b.textContent = name; b.onclick = () => go(url); $("shortcuts").appendChild(b);
}
// keep address bar in sync with proxied navigation
setInterval(() => {
  try {
    const p = frame.contentWindow.location.pathname;
    if (p.startsWith(__uv$config.prefix)) input.value = __uv$config.decodeUrl(p.slice(__uv$config.prefix.length)) || input.value;
  } catch {}
}, 1000);
