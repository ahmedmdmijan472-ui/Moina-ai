# MOiNA AI Official Website

## Deploy to Vercel (important)
This ZIP contains a parent folder named `Moina-ai-main`. In GitHub, either:
- upload the **contents** of `Moina-ai-main` to the repository root, OR
- set Vercel **Root Directory** to `Moina-ai-main`.

Do not deploy the parent ZIP folder as if its parent directory were the Vite project.

Vercel project settings:
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`
- Node.js: 20 or newer

Set these environment variables if you use a different Supabase project:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SITE_URL=https://moina-ai-rose.vercel.app`

Only use the Supabase publishable/anon key in frontend variables. Never put a service-role key in the website.

## Features
- Public, crawlable page output and sitemap generation
- Graceful fallback to pre-rendered content if Supabase cannot be reached
- Retry control for live content
- Friendly React error screen instead of a silent blank page
- PWA install support where the browser allows installation
- Basic offline shell caching for previously visited pages and assets
- Protected Admin route; database RLS and MFA remain required

## Deploy checklist
1. Confirm the project root contains `package.json`, `index.html`, `main.jsx`, and `vite.config.js`.
2. Run `npm install`.
3. Run `npm run build`.
4. Confirm `dist/index.html`, `dist/sitemap.xml`, `dist/robots.txt`, and `dist/sw.js` exist.
5. Deploy the `dist` output.
6. Open the production domain in a private/incognito browser and test `/`, `/features`, `/download`, `/faq`, and `/admin`.
7. Test with network disconnected after visiting the site once.

The website's Supabase schema is documented in `schema.sql`. Review the SQL before applying it to any database; do not run it blindly on a production project.
