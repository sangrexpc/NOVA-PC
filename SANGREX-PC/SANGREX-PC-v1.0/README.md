# SANGREX PC — Control Station

SANGREX PC is a bilingual Arabic/English web control dashboard built with React, TypeScript and Vite, ready for Cloudflare deployment.

## Version 1.0
- Premium graphite and teal interface with responsive desktop/mobile layouts.
- Arabic RTL and English LTR language switching.
- Language choice is saved in the browser.
- Custom SANGREX emblem and installable web-app manifest.
- Dashboard modules for system, files, downloads, games, network, applications and tools.
- Cloudflare Pages health endpoint at `/api/health`.

## Cloudflare deployment
This repository is configured for a Vite build with output in `dist` and a Wrangler static-assets deployment.

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Build output directory: `dist`
- Wrangler configuration: `wrangler.toml`

If Cloudflare is already connected to the GitHub repository, push the updated files to the connected branch and Cloudflare will build and deploy automatically. Keep the configured project root directory pointed at this folder if it is still nested in the repository.

## Local preview (optional)
```bash
npm install
npm run dev
```

## Platform boundary
A website cannot silently access or control arbitrary Windows files, processes, sensors, installed applications or game performance. Those features require explicit browser permissions or a separately installed local companion application. The current interface does not claim to perform privileged local operations.
