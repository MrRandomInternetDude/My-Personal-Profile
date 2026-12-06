# Nightshift Circuit

Joseph Rivera’s portfolio as a 3D night-driving mini-game. It lives in this folder so the repository’s original portfolio is untouched. All buildings, signs, and the car are drawn locally. The résumé highlights and verified GitHub achievement are also available without driving or WebGL.

## Run on your computer

Requires Node.js 22.12 or later (including Node 24).

```sh
cd drift
npm ci
npm run dev -- --host 127.0.0.1 --port 4317
```

Open **http://127.0.0.1:4317/** in Chrome.

## Controls

- **WASD** or **arrow keys**: accelerate, reverse, and steer.
- **Space** while steering: handbrake drift for points.
- **E** next to a neon checkpoint: open its career card.
- **R**: reset the car without losing points.
- **Touch**: use the on-screen steering, pedals, and drift button.
- **Career stops**: choose any entry to read it without driving. **Escape** closes a card.

`npm test` checks core driving behavior. `npm run build` writes the production site to `dist/`. Serve that directory with a static HTTP server; its asset links are relative so it can also run under a subpath.
