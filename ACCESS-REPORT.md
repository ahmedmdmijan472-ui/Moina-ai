# Public access o SEO report (14 Dec 2026)

## Lok keno dhukte pare na: ekhono PROMAN hoyni
Live website address jana nei, tai 403/404/500, DNS, SSL, firewall check kora jayni.

Shombhabbo karon:
1. Vercel Deployment Protection: lomba deployment link-e Vercel login chay. Production domain share korun. Settings > Deployment Protection > "Standard Protection" hole production domain khola thake; "All Deployments" hole bondho.
2. Supabase (*.supabase.co) kono deshe/ISP-te block hote pare (India, 24 Feb - 3 Mar 2026 e hoyechilo). Ekhon lekha build-er copy theke dekhabe; APK download o admin-er jonno Supabase lagbei.
3. GitHub-e file "Moina-ai-main" folder-er bhitore gele 404 hote pare. File repo-r root-e rakhun, ba Root Directory set korun.
4. Ager version-e /download er moto shorasori link chhilo na (#/ link chhilo).

Code-e public page-er jonno kono login nei.

## Database
Website-er Supabase project (hzrlheynaxjzenxkqfth) connected Supabase account-e NEI. Tai live RLS check hoyni, kichu bodlano hoyni.
schema.sql pore: shob table-e RLS on; admin-er jonno MFA lage; frontend-e shudhu publishable key.
Jhuki: contact_messages o download_statistics-e je keu insert korte pare (spam hote pare, pora jay na).

## SEO test
Holo (nokol index.html diye, database chhara): page toiri, sitemap o JSON-LD parse, public page-e noindex nei, robots.txt block kore na.
Hoyni: npm run build, browser/mobile, logged-out access, admin login, HTTP status, live Supabase.

## Search Console
Dhap SEO.md file-e. Ek-i address SITE_URL-e din je address verify korben.
