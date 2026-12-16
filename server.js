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
app.use(express.static(join(root, "public")));
app.use("/uv/", express.static(uvPath));
app.use("/baremux/", express.static(baremuxPath));
app.use("/epoxy/", express.static(epoxyPath));

const server = createServer(app);
server.on("upgrade", (req, socket, head) => {
  if (req.url.startsWith("/wisp/")) wisp.routeRequest(req, socket, head);
  else socket.end();
});
const port = Number(process.env.PORT) || 8080;
server.listen(port, "0.0.0.0", () => console.log(`Proxy running on http://localhost:${port}`));
