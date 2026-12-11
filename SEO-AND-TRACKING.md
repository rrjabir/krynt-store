# KRYNT: SEO and tracking update (5 Dec 2026)

Nothing has been deployed. Everything below is in this folder, ready for you to check and publish.
Your original files are saved in `backup-before-seo-2026-12-05/`.

## What changed

**Already in place (no change needed)**
- Google Tag Manager (`GTM-NNF2ZDBD`) is on every page and loads Google Analytics 4 (`G-C7HM4J35JS`).
- `robots.txt` and the www redirect (`functions/_middleware.js`) were already correct.
- Every product photo already had good alt text. The only empty alt is the decorative footer logo, which is correct.

**Tracking**
- New `js/tracking.js`, loaded on every page. It sends these events to GA4, and to the Meta Pixel once you add its ID:
  - Product page viewed: GA4 `view_item`, Meta `ViewContent`
  - Order form sent to WhatsApp: GA4 `generate_lead`, Meta `Lead` (with product, size and value in ৳)
  - WhatsApp, Messenger or Instagram DM tap: GA4 `contact`, Meta `Contact`
  - SMC Google Form tap: GA4 `generate_lead`, Meta `Lead`
- The Meta Pixel only switches on once you paste its ID into `js/config.js`.

**SEO**
- Twitter/X card tags, `og:locale` and a `robots` tag on every page (the build script fills them in per page).
- A commented-out placeholder for Meta domain verification in `index.html` (optional).
- Structured data:
  - Product pages (Signature, DOOM, DOOM Sweatshirt, #3 Race, Web): added SKU, colour, sizes, category, "new" condition and delivery rates (৳70 Dhaka 1–3 days, ৳130 outside 3–5 days).
  - Breadcrumbs on every product page, plus Shop, About and Contact.
  - Product list on Shop.
  - AIUB: full product data (৳970, pre-order). SMC: breadcrumbs only (sold out, no price).
- `sitemap.xml`: new dates and product images added, so the photos can show in Google Images.
- New `404.html`: on-brand "Lost the fit?" page with links to the shop and WhatsApp. It's set to noindex, and Cloudflare Pages and Netlify both use it automatically.

**Lighter on phones**
- The 3D showroom (three.js, the heaviest part of the site) now loads only after the page has finished on phones. Low-end phones, data-saver users and 2G/3G connections get the still photo. You can change this with `hero3dOnPhones` in `js/config.js`: `"auto"` (the default), `false` (photo on every phone, lightest) or `true`.
- The smooth-scroll script (Lenis) is no longer downloaded on phones. Phones never used it anyway.
- On phones, the hero uses one still smoke layer instead of three animated ones, and the background blur effects are off. Both are hard on mid-range Android phones.

## What I need from you

1. **Meta Pixel ID**: done (1170257392120934 is set in `js/config.js`).
2. **Google Search Console**: already set up by you, no change needed.
3. **Meta domain verification** (optional, helps with ads): use the same method with the `facebook-domain-verification` line, or a DNS TXT record.
4. **AIUB and SMC**: done. AIUB now shows ৳970 on its page and card, with full product data marked as pre-order. SMC is set to sold out (`smc.open: false` in config.js), so its buttons show "Pre-orders closed". It keeps breadcrumbs only, since it has no price.
5. **GTM check**: done. Your Tag Manager container already loads GA4 (G-C7HM4J35JS), so the separate direct GA4 tag was removed to stop double counting. GA4 now comes only through Tag Manager.

## How to edit and deploy

The shared header and footer come from `krynt-site/index.html`. Pages other than the home page are built from `tools/pages/`. After editing the head of index.html or any file in tools/pages, run this in the website folder:

```
npm run build-pages
```

**Preview locally:** `npm run preview`, then open http://localhost:5180

**Check before going live**
- https://search.google.com/test/rich-results: paste a product page URL after deploying, or paste its HTML before.
- Meta Pixel Helper (Chrome extension): open the site, tap Order, and check that `Lead` fires.
- GA4 → Admin → DebugView, or Realtime.

**Deploy**: the site folder is `krynt-site/`. The `functions/` folder and `_redirects` show the site runs on **Cloudflare Pages**.
- If the Cloudflare project is connected to Git: commit and push, and Cloudflare publishes automatically.
- If you upload directly: `npx wrangler pages deploy krynt-site --project-name <your-project-name>`, run from the website folder. You can also go to the Cloudflare dashboard → Workers & Pages → your project → Create deployment, and upload the `krynt-site` folder.
- If the site is on Netlify instead, `netlify.toml` already publishes `krynt-site`: `npx netlify deploy --prod`.

**After deploying**
1. Search Console → Sitemaps → submit `https://www.thekrynt.me/sitemap.xml`.
2. Search Console → URL Inspection → request indexing for `/`, `/shop` and your top product pages.
3. Open a made-up link such as `https://www.thekrynt.me/xyz` and check that the new 404 page appears.
