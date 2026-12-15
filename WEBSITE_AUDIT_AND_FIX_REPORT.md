# MOiNA AI Website — Source Audit & Fix Report
Date: 14 December 2026
Target production URL: https://moina-ai-rose.vercel.app
Source archive: Moina-ai-Final.zip

## What was actually inspected
The uploaded ZIP contains 24 entries. The Vite/React project is nested inside `Moina-ai-main/` rather than at the ZIP root. Inspected App.jsx, main.jsx, Admin.jsx, supabase.js, package.json, vite.config.js, index.html, seo.mjs, pages.js, vercel.json, schema.sql, README.md, SEO.md and ACCESS-REPORT.md.

## Findings
1. The archive's nested project folder is a deployment risk. If Vercel's Root Directory is left at the repository root while files remain inside `Moina-ai-main/`, Vercel may build/serve the wrong directory.
2. The supplied ACCESS-REPORT.md explicitly says the live HTTP status, browser rendering, Vercel deployment, logged-out access and production Supabase behavior had not been verified. Therefore the exact live root cause of the blank page cannot honestly be confirmed from this ZIP alone.
3. The React app had no top-level error boundary. An uncaught render-time exception could leave the visitor with a blank page.
4. Public page rendering depended on live Supabase requests. There was an initial pre-rendered snapshot, but the app did not offer a general retry action and its connection warning was only displayed on the home page.
5. SEO generation skipped canonical URLs and sitemap output if SITE_URL was not configured.
6. The project had a web manifest but no service worker/offline shell.

## Changes made
- Added a React error boundary and a readable reload fallback.
- Kept pre-rendered content available when Supabase refresh requests fail; added a retry control and clearer connection status on public pages.
- Filtered public feature, FAQ and screenshot queries to published records.
- Added a small PWA service worker for same-origin app-shell/assets caching and offline navigation fallback.
- Added an install button that appears only when the browser supports the install prompt.
- Made the supplied production URL the SEO default; an explicit SITE_URL environment variable can still override it.
- Added safe response headers in Vercel configuration.
- Rewrote README deployment instructions to explain the nested folder / Vercel Root Directory requirement.
- Updated SEO notes and this report.

## Security preserved
- Admin remains behind authentication, MFA and admin_profiles checks.
- Supabase RLS remains enabled in the supplied schema.
- No service-role key was added to browser code.
- No public policy was added to private admin data or APK storage.

## Verification status
- `node --check` passed for `seo.mjs`, `pages.js`, `sw.js` and `vite.config.js`.
- `npm install --no-audit --no-fund` did not finish within the available execution window. No dependency installation or full Vite build could be completed here.
- Consequently JSX compilation, full production build, browser/mobile testing, live Supabase access, and live Vercel deployment remain unverified.
- The exact production blank-page cause still needs confirmation from Vercel deployment logs and browser Console/Network errors.

## Required deployment steps
1. In GitHub, upload the contents of `Moina-ai-main/` to the repository root OR set Vercel Root Directory to `Moina-ai-main`.
2. Set Framework Preset = Vite, Build Command = `npm run build`, Output Directory = `dist`, Node.js = 20+.
3. Set `SITE_URL=https://moina-ai-rose.vercel.app`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` only if using a different Supabase project. Use only the publishable/anon key.
5. Redeploy and test in a private browser: `/`, `/features`, `/download`, `/faq`, `/versions`, and `/admin`.
6. If it is still blank, inspect Vercel deployment logs and browser Console/Network for the first failed request or uncaught exception.


## 2026-12-15 — Futuristic visual redesign
- Reworked the public website shell, navigation, homepage hero, feature cards, release section and footer into a dark navy/cyan futuristic command-center theme.
- Added responsive layouts and reduced-motion handling.
- Preserved existing Supabase content loading, release/download logic, routes, Premium/Support components, FAQ, version list, admin route and service-worker registration.
- Visual redesign only: no backend schema, payment rules, admin authorization or Supabase policies were changed or verified by this update.
- Build/deployment validation must be run in the target environment before publishing.
