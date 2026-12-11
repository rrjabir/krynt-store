# KRYNT — streetwear store + WhatsApp order bot

**Live:** [www.thekrynt.me](https://www.thekrynt.me)

The online store for **KRYNT**, my streetwear hoodie brand in Dhaka, Bangladesh (since 2024).
It is a real, running business: customers across Bangladesh browse drops on the site and order
through WhatsApp with cash on delivery. I designed, built, deployed and run it myself.

![KRYNT home page on desktop](docs/screenshots/desktop.jpg)

## The problem

Most of my buyers are students shopping on their phones from Facebook and Instagram, often on
mid-range Android phones and slow mobile data. They don't want accounts or card checkout — they
want to see the hoodie, pick a size and message the shop. Before the site, every order was a long
back-and-forth in DMs: "price?", "size chart?", "delivery charge?", then copying details by hand.

## What I built

### 1. A fast, static storefront
- Hand-written **HTML, CSS and vanilla JavaScript** — no framework, so pages load quickly on phones.
- **One settings file** ([`krynt-site/js/config.js`](krynt-site/js/config.js)) holds prices, sizes,
  stock and contact links; every page reads from it, so I can mark a colour sold out without touching HTML.
- **Order form → WhatsApp:** the customer picks a product, size and delivery area, and the site writes a
  ready-to-send WhatsApp message with the full order, so nothing gets lost.
- A **size finder** ([`sizefinder.js`](krynt-site/js/sizefinder.js)) and size guide in English and Bangla.

### 2. A 3D showroom
- [`hero3d.js`](krynt-site/js/hero3d.js) uses **three.js** to show the hoodie colourways on a lit podium
  with reflections — drag to spin, tap a colour to switch.
- It **only loads when the phone can handle it**: it checks WebGL support, data-saver mode, 2G/3G
  connections, device memory and CPU cores, and falls back to a still photo otherwise. On phones it waits
  until the page has finished loading, so the photo appears first.

### 3. A WhatsApp order bot (serverless)
A **Netlify Function** ([`netlify/functions/whatsapp.mjs`](netlify/functions/whatsapp.mjs)) connected to
the **WhatsApp Cloud API**:
- **Understands English, Bangla and Banglish** ("dam koto?", "সাইজ", "delivery kobe") and answers questions
  about price, stock, size, delivery and payment.
- **Turns website orders into tracked orders** with IDs like `KR-1234`, asks for the bKash/Nagad
  transaction ID for the advance, and notifies me.
- **Admin commands from my own WhatsApp:** `orders`, `confirm KR-1234`, `shipped KR-1234`,
  `cancel …`, `reply …` — the bot messages the customer for me.
- **Hands over to a human:** when a customer asks for a person, the bot goes quiet in that chat for two hours.
- **Security:** every incoming webhook is checked with an **HMAC-SHA256 signature** using Meta's app secret,
  and unsigned requests are refused. All keys live in environment variables, never in the code.
- State (orders, conversations) is stored in **Netlify Blobs**.
- The conversation logic is pure and testable without WhatsApp — see [`tools/test-bot.mjs`](tools/test-bot.mjs).

### 4. SEO and analytics
- A small **Node build script** ([`tools/build.cjs`](tools/build.cjs)) generates every page from shared
  parts, filling in each page's title, description, Open Graph / Twitter cards and canonical URL.
- **Structured data (JSON-LD)** for products, prices, delivery rates and breadcrumbs, plus a sitemap with
  product images, so products can show up richly in Google.
- **Content pages** aimed at real searches (hoodie prices in Bangladesh, size guide, custom campus hoodies,
  F1 hoodies, winter streetwear in Dhaka).
- **Conversion tracking** ([`tracking.js`](krynt-site/js/tracking.js)): GA4 (via Google Tag Manager) and the
  Meta Pixel. Since there's no checkout, the WhatsApp order is tracked as the conversion, with product,
  size and value.
- A **Cloudflare Pages middleware** ([`functions/_middleware.js`](functions/_middleware.js)) 301-redirects
  `thekrynt.me` to `www.thekrynt.me`, so Google indexes one copy of each page.

<p align="center"><img src="docs/screenshots/mobile-full.jpg" alt="KRYNT home page on a phone" width="260"></p>

## Tech stack

| Area | Tools |
|---|---|
| Front end | HTML, CSS, JavaScript, three.js, Lenis (smooth scroll) |
| Hosting | Cloudflare Pages (site), Netlify Functions (bot) |
| Back end | Node.js serverless function, WhatsApp Cloud API, Netlify Blobs |
| SEO / analytics | JSON-LD, sitemap, Open Graph, GA4, Google Tag Manager, Meta Pixel, Search Console |

## Project structure

```
krynt-site/          the website that is deployed (HTML pages, css/, js/, images/)
functions/           Cloudflare Pages middleware (www redirect)
netlify/functions/   WhatsApp webhook endpoint
netlify/lib/         bot logic, shop data, WhatsApp API helpers
tools/               page build script, bot tests, banner templates
DESIGN.md            design system: colours, type, spacing, motion
PRODUCT.md           who the store is for and what it sells
SEO-AND-TRACKING.md  what the SEO and tracking setup does
WHATSAPP-BOT-SETUP.md how to connect the bot to Meta and Netlify
```

## Run it locally

Requires [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm run preview      # site at http://localhost:5180
npm run build-pages  # regenerate pages from tools/pages/
npm run test-bot     # run the WhatsApp bot tests
```

To run the bot for real you need a Meta WhatsApp Business app; see
[WHATSAPP-BOT-SETUP.md](WHATSAPP-BOT-SETUP.md).

## What I learned

- Designing for the real customer: slow phones and chat-based ordering shaped almost every decision,
  from no framework to loading the 3D scene only on capable devices.
- Working with webhooks and verifying their signatures, and keeping secrets out of code.
- Technical SEO and measuring what actually brings orders.
- Building with an AI pair programmer (Claude): I used it to speed up development, and I reviewed,
  tested and deployed the result myself.

---

© 2026 KRYNT. Code shared for portfolio purposes; product photos, logo and brand assets are not licensed for reuse.
