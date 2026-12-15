# MOiNA AI – SEO upgrade

## Ja kora hoyeche
- Clean URL (/download, /faq ...), purono #/ link-o kaj korbe
- Protiti page-er nijer HTML, title, description, canonical, Open Graph, Twitter card (build-er somoy seo.mjs banay)
- sitemap.xml, robots.txt, 404.html, JSON-LD (Organization, WebSite, SoftwareApplication; kono fake rating nei)
- Admin > Content & settings-e SEO field; icon o share image; Admin code alada load hoy

## Test
Holo: seo.mjs (nokol index.html diye), sitemap o JSON-LD parse, syntax check.
Hoyni: npm install, npm run build, browser/mobile test, Vercel/Netlify deploy, speed test (internet chilo na).

## Files
Notun: pages.js, seo.mjs, vercel.json, site.webmanifest, SEO.md, 5 ta PNG
Bodlano: App.jsx, Admin.jsx, index.html, package.json

## Deploy
1. Shob file GitHub repo-te upload korun (purono gulo replace).
2. Vercel/Netlify > Environment variables > SITE_URL = https://apnar-domain
3. Redeploy. Admin-e kono lekha bodlale abar Redeploy korben, noyto Google purono lekha dekhbe.

## Google Search Console
1. search.google.com/search-console > Add property > URL prefix > site address
2. "HTML tag" method > content="..." er vitorer code copy
3. Site-er /admin > Google verification code-e paste > Save > Redeploy > Verify
4. Sitemaps > sitemap.xml > Submit
5. URL Inspection-e home, /download, /features dia "Request indexing"
6. Performance o Pages report majhe majhe dekhun

## Bing
bing.com/webmasters > "Import from Google Search Console" (shob theke shohoj), tarpor sitemap.xml submit.
IndexNow (optional): INDEXNOW_KEY (8+ okkhor) env variable din. Eta shudhu key file banay; URL submit alada korte hoy.

## Baki kaj
- Admin-e About, Privacy, Terms, Contact, features, FAQ likhun (faka thakle page dubol thake)
- Voice assistant page-er lekha app-er sathe mile kina dekhun (pages.js)
- Google ranking-er guarantee keu dite pare na; indexing-e koyek din theke koyek soptaho lage


## Blank-page reliability improvements
- React render failures now show a reload screen instead of leaving a silent blank page.
- Public pages keep their generated snapshot when Supabase is unreachable; a retry button attempts to refresh live content.
- PWA service worker caches the app shell and successfully loaded same-origin assets for limited offline access.
- Install button appears only when the browser reports that the website can be installed.
- Canonical/sitemap default to https://moina-ai-rose.vercel.app when SITE_URL is not supplied. Set SITE_URL explicitly if the production domain changes.

## Vercel project root
The source files are inside `Moina-ai-main/` in the ZIP. Set Vercel Root Directory to `Moina-ai-main`, or upload the folder contents to the GitHub repository root. A wrong Root Directory can make deployment build or serve the wrong files.
