# SOLO Website

> **بالعربي باختصار:** ده موقع شركة سولو، معمول بـ Astro وبيترفع على GitHub Pages. المحتوى كله (الخدمات، والأعمال، والأرقام، وبيانات التواصل) بيتعدّل من الداشبورد (ريبو `solo-dashboard`). بعد التعديل دوس **"نشر"** في الداشبورد، والموقع هيتبني من جديد أوتوماتيك خلال دقيقة أو اتنين.

Marketing website for **SOLO**, a digital marketing and software agency in Riyadh.
Arabic (RTL, Saudi dialect) is the default language at `/`, and English is at `/en/`.

## Stack
- [Astro](https://astro.build) (static output), Tailwind CSS v4, TypeScript
- Content from **Supabase** at build time (read-only, published rows only), with a local fallback in `src/data/fallback.json`
- Deployed to **GitHub Pages** via GitHub Actions

## Run locally
```bash
npm install
cp .env.example .env    # optional; without Supabase vars the fallback data is used
npm run dev             # http://localhost:4321
npm run build && npm run preview
```

## Project structure
```
src/
  components/        UI components (home/ = home-page sections)
  data/fallback.json Placeholder content used when Supabase isn't configured
  i18n/ui.ts         UI strings (AR/EN) and URL helpers
  layouts/Base.astro HTML shell: SEO tags, hreflang, JSON-LD, header/footer
  lib/content.ts     Supabase data layer (zod-validated)
  pages/             Routes (Arabic at root, English under /en/)
  views/             Page templates shared by both languages
public/              Favicons, OG image, manifest
scripts/generate-assets.mjs   Regenerates PNG icons and OG image (npm run assets)
```

## Editing content
- **Content** (services, projects, FAQ, contact info, section text, SEO): edit it in the dashboard, then click **Publish**.
- **UI text** (buttons, nav, form labels): `src/i18n/ui.ts`.
- **Home sections**: show, hide and reorder them from the dashboard (Content → Sections).

## Deploy to GitHub Pages
1. Push this repo to GitHub as `solo-website`.
2. **Settings → Pages → Source: GitHub Actions**.
3. **Settings → Secrets and variables → Actions**:
   - Variables: `SITE_URL` (e.g. `https://<user>.github.io`) and `BASE_PATH` (`/solo-website`, or `/` with a custom domain)
   - Secrets: `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `PUBLIC_LEAD_ENDPOINT`, `PUBLIC_TURNSTILE_SITE_KEY`
4. Push to `main` and the site deploys. The dashboard's Publish button triggers the same workflow (`workflow_dispatch`).

### Custom domain
Add `public/CNAME` containing your domain (e.g. `solo-agency.sa`), set `SITE_URL=https://solo-agency.sa` and `BASE_PATH=/`, and point your DNS to GitHub Pages.

## SEO features
Per-page title and description (AR/EN), canonical URLs, `hreflang` (ar-SA / en / x-default), Open Graph and Twitter cards, JSON-LD (Organization + ProfessionalService, WebSite, BreadcrumbList, Service, CreativeWork, FAQPage), sitemap with i18n alternates, and robots.txt.
