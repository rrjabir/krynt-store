// Builds shop/product/about/contact pages using index.html's head, header and footer.
const fs = require('fs');
const path = require('path');
const SITE = process.argv[2];
const PARTS = path.join(__dirname, 'pages');
const index = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
const top = index.split('<main id="main">')[0];
const bottom = index.split('</main>')[1];

const pages = {
  'shop.html':    { nav: '/shop',    title: 'Shop Hoodies — KRYNT', desc: 'Shop KRYNT Signature Piped Hoodies in Black, Maroon and Cream. Sizes M–XXL. Offer price ৳790, cash on delivery.' },
  'product.html': { nav: '/shop',    title: 'Signature Piped Hoodie — KRYNT', desc: 'KRYNT Signature Piped Hoodie — choose colour and size, then order on WhatsApp, Messenger or Instagram. Cash on delivery.' },
  'about.html':   { nav: '/about',   title: 'About — KRYNT', desc: 'KRYNT is a Dhaka streetwear label, since 2024. Define your edge.' },
  'contact.html': { nav: '/contact', title: 'Contact & Delivery — KRYNT', desc: 'Contact KRYNT on WhatsApp, Facebook or Instagram. Based in Khilkhet, Dhaka. Delivery and FAQ.' },
  'doom.html':    { nav: '/shop', img: 'images/doom-og.jpg', title: 'DOOM Edition Hoodie — ৳990 | KRYNT', desc: 'Hell answers to him. Your fit answers to you. KRYNT DOOM Edition — black hoodie, contrast piping, DTF printed front and back in green and gold. ৳990 with free delivery across Bangladesh, sizes M–2XL. Limited run.' },
  'doomsweat.html': { nav: '/shop', img: 'images/doomsweat-og.jpg', title: 'DOOM Green Flame Sweatshirt — ৳690 | KRYNT', desc: 'Forged in Doom, wrapped in green fire. KRYNT bottle green crewneck with an all-over cream flame graphic and DOOM chest print. ৳690, sizes L–2XL, cash on delivery.' },
  'verstappen-hoodie.html': { nav: '/shop', img: 'images/f1-og.jpg', title: 'Max Verstappen #3 Hoodie in Bangladesh — F1 Race Edition ৳990 | KRYNT', desc: 'F1 fan hoodie in Bangladesh: KRYNT #3 Race Edition, a black piped Max Verstappen hoodie with a full #3 back print. ৳990, sizes M–2XL, cash on delivery across Bangladesh.' },
  'web.html':     { nav: '/shop', img: 'images/web-og.jpg', title: 'NYC Web Edition Hoodie — ৳770 | KRYNT', desc: 'Swing by night. Own the city. KRYNT black oversized hoodie with a red chest emblem and a full back panel print. ৳770, sizes M–2XL, cash on delivery.' },
  'aiub.html':    { nav: '/shop', img: 'images/aiub-og.jpg', title: 'AIUB VI Edition Hoodie — Pre-order | KRYNT', desc: 'Welcome to AIUB VI — KRYNT Drop 01. Black oversized hoodie, DTF-printed AIUB chest logo and a neon-sunset campus collage on the back. Pre-order now with a ৳300 advance.' },
  'smc.html':     { nav: '/shop', img: 'images/smc-og.jpg',    title: 'SMC Official Hoodie — Pre-order | KRYNT', desc: 'Satkhira Medical College Official Hoodie by KRYNT — zip-up or pullover, gold chest crest and campus skyline back print, 350+ GSM. Pre-order now.' },
  'hoodie-size-guide.html': { nav: '', title: 'Hoodie Size Guide Bangladesh — Size Chart in Inches | KRYNT', desc: 'Which hoodie size fits you? KRYNT size chart in inches (M to 2XL), how to measure at home, oversized fit tips, and a size guide in Bangla.' },
  'custom-hoodie-bangladesh.html': { nav: '', img: 'images/smc-og.jpg', title: 'Custom Campus Hoodies in Dhaka — University & Batch Hoodies | KRYNT', desc: 'Custom hoodies for universities, medical colleges, batches and clubs in Bangladesh. DTF printed front and back, designed with you, delivered across Bangladesh.' },
  'hoodie-price-bangladesh.html': { nav: '', title: 'Hoodie Price in Bangladesh 2026 — From ৳770, Cash on Delivery | KRYNT', desc: 'Hoodie prices in Bangladesh explained: what makes a hoodie worth it, plus KRYNT prices from ৳770 with cash on delivery across Bangladesh.' },
  'winter-streetwear-dhaka.html': { nav: '', title: 'Winter Streetwear in Dhaka — Hoodie Outfits & Layering Guide | KRYNT', desc: 'How to dress for a Dhaka winter: hoodie and sweatshirt outfits for campus and evenings, layering and sizing tips, and care advice. In English and Bangla.' },
  'f1-hoodie-bangladesh.html': { nav: '', img: 'images/f1-og.jpg', title: 'F1 Hoodie in Bangladesh — Formula 1 Fan Hoodie Guide | KRYNT', desc: 'Formula 1 fan hoodies in Bangladesh: what to look for, how to wear one, and the KRYNT #3 Race Edition hoodie at ৳990 with cash on delivery.' },
  '404.html':     { nav: '', noindex: true, title: 'Page not found — KRYNT', desc: 'This page has moved or no longer exists. Shop KRYNT hoodies or message us on WhatsApp.' },
  'privacy.html': { nav: '', title: 'Privacy Policy — KRYNT', desc: 'How KRYNT collects, uses and deletes the information you share when you order or message us.' },
};

for (const [file, p] of Object.entries(pages)) {
  let head = top
    .replace(/<title>[^<]*<\/title>/, `<title>${p.title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${p.desc}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${p.title}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1https://www.thekrynt.me/${file.replace(/\.html$/, '')}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1https://www.thekrynt.me/${file.replace(/\.html$/, '')}`)
    .replace(/(<meta property="og:image" content=")[^"]*/, `$1https://www.thekrynt.me/${p.img || 'images/og-home.jpg'}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${p.desc}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${p.title}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${p.desc}`)
    .replace(/(<meta name="twitter:image" content=")[^"]*/, `$1https://www.thekrynt.me/${p.img || 'images/og-home.jpg'}`)
    .replace(' aria-current="page"', '')
    .replace(`<a href="${p.nav}">`, `<a href="${p.nav}" aria-current="page">`);
  let foot = bottom;
  if (p.noindex) {
    // 404: keep it out of Google, drop the canonical, and use root-relative asset paths
    // so it still looks right at any depth (e.g. /old/link).
    head = head
      .replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex, follow">')
      .replace(/\s*<link rel="canonical"[^>]*>/, '')
      .replace(/\s*<meta property="og:url"[^>]*>/, '');
    const abs = (h) => h.replace(/(src|href)="(images|css|js)\//g, '$1="/$2/');
    head = abs(head); foot = abs(foot);
  }
  let body = fs.readFileSync(path.join(PARTS, file), 'utf8');
  if (p.noindex) body = body.replace(/(src|href)="(images|css|js)\//g, '$1="/$2/');
  fs.writeFileSync(path.join(SITE, file), head + '<main id="main">\n' + body + '\n  </main>' + foot);
  console.log('built', file);
}
