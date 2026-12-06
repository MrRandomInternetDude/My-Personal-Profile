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

## AWS hosting security checklist

- Deploy only `dist/` to a private S3 bucket with Block Public Access enabled. Use the S3 REST origin, CloudFront Origin Access Control (OAC), and a bucket policy scoped to the specific distribution. Do not enable the S3 website endpoint or public ACLs.
- Redirect cleartext requests to HTTPS on the viewer side and attach a certificate for the portfolio hostname. Serve this as a static site only: no API, cloud credentials, or private documents belong in the artifact.
- Attach a CloudFront response headers policy with the following headers. The production HTML already carries the content policy (without the header-only framing rule) and referrer policy as a fallback. Confirm the real public response includes both before sharing the site.

  ```http
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  ```

- Use `npm run build` followed by `npm run preview -- --host 127.0.0.1 --port 4317` to test the production policy locally. Vite’s development server omits the CSP so hot reload works; never expose the dev server publicly.
