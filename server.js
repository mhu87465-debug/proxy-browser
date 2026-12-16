import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import express from "express";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";
import { uvPath } from "@titaniumnetwork-dev/ultraviolet";
import { baremuxPath } from "@mercuryworkshop/bare-mux/node";

const root = dirname(fileURLToPath(import.meta.url));
const epoxyPath = join(root, "node_modules/@mercuryworkshop/epoxy-transport/dist");
const app = express();
app.disable("x-powered-by");

// --- security: HTTPS only, hardening headers, optional access key ---
const ACCESS_KEY = process.env.ACCESS_KEY || ""; // set this so only people with the key can use your server
const parseCookies = (h = "") => Object.fromEntries(h.split(";").map((c) => c.trim().split("=").map(decodeURIComponent)).filter((a) => a[0]));
const authed = (req) => !ACCESS_KEY || parseCookies(req.headers.cookie).pb_key === ACCESS_KEY;
app.use((req, res, next) => {
  if (process.env.NODE_ENV === "production" && req.headers["x-forwarded-proto"] === "http") return res.redirect(301, "https://" + req.headers.host + req.url);
  res.set({ "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" });
  next();
});
app.use((req, res, next) => {
  if (!ACCESS_KEY || authed(req)) return next();
  if (req.query.key === ACCESS_KEY) {
    res.cookie("pb_key", ACCESS_KEY, { httpOnly: true, secure: req.secure || req.headers["x-forwarded-proto"] === "https", sameSite: "lax", maxAge: 30 * 864e5 });
    return res.redirect("/");
  }
  res.status(401).type("text").send("Access key required. Open the link with ?key=YOUR_KEY once.");
});
app.use(express.static(join(root, "public")));
app.use("/uv/", express.static(uvPath));
app.use("/baremux/", express.static(baremuxPath));
app.use("/epoxy/", express.static(epoxyPath));

const server = createServer(app);
server.on("upgrade", (req, socket, head) => {
  if (req.url.startsWith("/wisp/") && authed(req)) wisp.routeRequest(req, socket, head);
  else socket.end();
});
const port = Number(process.env.PORT) || 8080;
server.listen(port, "0.0.0.0", () => console.log(`Proxy running on http://localhost:${port}`));
