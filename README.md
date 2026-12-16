# Proxy Browser

A mobile-friendly browser-in-a-browser. Pages are fetched by the server (Ultraviolet + Epoxy over a Wisp websocket) and shown in a frame, so the site itself is never loaded directly by your device. Includes shortcuts for game sites and cloud-gaming services (GeForce NOW, Xbox Cloud).

## Run
    npm install
    npm start        # http://localhost:8080

## Deploy for free
It needs a host that runs Node and supports WebSockets (Vercel/Netlify/GitHub Pages will NOT work):
Render, Koyeb, Railway or Fly.io. Build command `npm install`, start command `npm start`. Must be served over HTTPS (hosts do this for you).

## One-click-ish deploy (Render, free)
1. Render -> New -> Blueprint -> pick this repo (it reads `render.yaml`).
2. Optional: set `ACCESS_KEY` to a long random string. Then open `https://YOUR-APP.onrender.com/?key=THAT_STRING` once per device; others get a 401 and can't use your server.
3. Open the URL on your phone. The service is HTTPS only.

## Privacy / security
- Traffic is HTTPS to your server, no request logging, no referrer sent, loopback/private IPs blocked so it can't reach internal networks.
- It does NOT make you invisible. Your network can still see you connect to your server's address, and the server host can see what you fetch. Use only where allowed.

## Notes
- Cloud gaming (GeForce NOW etc.) needs WebRTC/streaming and may not work through any web proxy; sign in with your own account.
- Free hosts sleep when idle and have bandwidth limits, so video/streaming will be slow.
- Only use it where allowed; respect the rules of your network and the sites you visit.
