# Proxy Browser

A mobile-friendly browser-in-a-browser. Pages are fetched by the server (Ultraviolet + Epoxy over a Wisp websocket) and shown in a frame, so the site itself is never loaded directly by your device. Includes shortcuts for game sites and cloud-gaming services (GeForce NOW, Xbox Cloud).

## Run
    npm install
    npm start        # http://localhost:8080

## Deploy for free
It needs a host that runs Node and supports WebSockets (Vercel/Netlify/GitHub Pages will NOT work):
Render, Koyeb, Railway or Fly.io. Build command `npm install`, start command `npm start`. Must be served over HTTPS (hosts do this for you).

## Notes
- Cloud gaming (GeForce NOW etc.) needs WebRTC/streaming and may not work through any web proxy; sign in with your own account.
- Free hosts sleep when idle and have bandwidth limits, so video/streaming will be slow.
- Only use it where allowed; respect the rules of your network and the sites you visit.
