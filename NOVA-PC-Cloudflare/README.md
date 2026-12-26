# NOVA PC — Cloudflare Edition (Phase 1)

NOVA PC is being built as a Cloudflare-hosted web platform. This repository intentionally does not require installing .NET or running PowerShell scripts.

## Current Phase 1 scope
- Responsive Arabic RTL web dashboard.
- Navigation shell and design system.
- Initial module landing pages.
- Cloudflare Pages Function health endpoint at `/api/health`.
- Vite + React + TypeScript frontend.

## Important platform boundary
A website hosted on Cloudflare cannot silently inspect or control arbitrary Windows processes, files, hardware sensors, installed applications, or game performance. Browsers deliberately restrict this. Those capabilities require explicit browser permissions, a browser extension, or a separately installed local companion service. This phase does not pretend those privileged capabilities already exist.

## GitHub → Cloudflare Pages
1. Upload the repository contents to a GitHub repository.
2. In Cloudflare Dashboard, open Workers & Pages → Create → Pages → Connect to Git.
3. Select the GitHub repository.
4. Framework preset: Vite.
5. Build command: `npm run build`.
6. Build output directory: `dist`.
7. Deploy.

Cloudflare Pages automatically builds future commits pushed to the connected branch.

## Local preview (optional)
Cloudflare's Git integration can build this project without local .NET. For local preview only, install Node.js 20+ and run `npm install`, `npm run dev`.

## Health check
After deployment, open `/api/health`. It returns JSON confirming the Pages Function is running.
