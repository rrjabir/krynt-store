/* =========================================================
   KRYNT — SHOP SETTINGS
   Edit this file to change prices, colours, sizes, delivery
   charges and contact links. Every page reads from here.
   ========================================================= */
window.KRYNT = {
  // WhatsApp number: country code + number, digits only (no +, spaces or dashes).
  // Example for 01712-345678  →  "8801712345678"
  whatsapp: "8801410693161",

  facebook: "https://www.facebook.com/thekrynt",
  messenger: "https://m.me/thekrynt",
  instagram: "https://www.instagram.com/thekrynt/",
  instagramDM: "https://ig.me/m/thekrynt",

  location: "Khilkhet, Dhaka",
  currency: "৳",

  product: {
    name: "Signature Piped Hoodie",
    tagline: "Premium piping for a sharper look.",
    price: 790,       // offer price
    regular: 1090,    // regular price (shown crossed out)
    sizes: ["M", "L", "XL", "XXL"],
    // inStock: true = can be ordered, false = shows "Sold out"
    colors: [
      { id: "black",  name: "Black",  inStock: true,  hex: "#0d0d0d", img: "images/hoodie-black.webp",  bg: "bg-black" },
      { id: "maroon", name: "Maroon", inStock: false, hex: "#6e1a26", img: "images/hoodie-maroon.webp", bg: "bg-maroon" },
      { id: "cream",  name: "Cream",  inStock: false, hex: "#e3d7c2", img: "images/hoodie-cream.webp",  bg: "bg-cream" }
    ]
  },

  // Advance (BDT) a customer pays by bKash/Nagad to confirm a PRE-ORDER (AIUB VI and SMC)
  preorderAdvance: 300,

  // DOOM Edition — ordered on its own page (doom.html). Also stands in the 3D showroom (front + back).
  doom: {
    name: "DOOM Edition Hoodie",
    short: "DOOM Hoodie",
    page: "/doom",
    price: 990,
    freeDelivery: true,   // true = no delivery charge and no advance; customer pays the price on delivery
    sizes: ["M", "L", "XL", "2XL"],
    // set inStock to false to show "Sold out"
    colors: [
      { id: "black", name: "Black", inStock: true, hex: "#1f6b3f", img: "images/doom-back.webp", back: "images/doom-back.webp", front: "images/doom-front.webp" }
    ]
  },

  // #3 Race Edition (Verstappen) Hoodie — own page (verstappen-hoodie.html). 3D showroom: front + back.
  f1: {
    name: "#3 Race Edition Hoodie",
    short: "#3 Race Edition Hoodie",
    page: "/verstappen-hoodie",
    price: 990,
    sizes: ["M", "L", "XL", "2XL"],
    // set inStock to false to show "Sold out"
    colors: [
      { id: "black", name: "Black", inStock: true, hex: "#1e3ad1", img: "images/f1-front.webp", back: "images/f1-back.webp", front: "images/f1-front.webp" }
    ]
  },

  // NYC Web Edition Hoodie — own page (web.html). In the 3D showroom with front + back.
  web: {
    name: "NYC Web Edition Hoodie",
    short: "Web Edition Hoodie",
    page: "/web",
    price: 770,
    sizes: ["M", "L", "XL", "2XL"],
    // set inStock to false to show "Sold out"
    colors: [
      { id: "black", name: "Black", inStock: true, hex: "#c8102e", img: "images/web-front.webp", back: "images/web-back.webp", front: "images/web-front.webp" }
    ]
  },

  // DOOM Green Flame Sweatshirt — crewneck, own page (doomsweat.html)
  doomsweat: {
    name: "DOOM Green Flame Sweatshirt",
    short: "DOOM Flame Sweatshirt",
    page: "/doomsweat",
    price: 690,
    sizes: ["L", "XL", "2XL"],
    // set inStock to false to show "Sold out"
    colors: [
      { id: "green", name: "Bottle Green", inStock: false, hex: "#0f4a2c", img: "images/doomsweat-front.webp", back: "images/doomsweat-back.webp", front: "images/doomsweat-front.webp" }
    ]
  },

  // AIUB VI Edition — Drop 01. Pre-order on its own page (aiub.html). ৳970.
  aiub: {
    name: "AIUB VI Edition Hoodie",
    short: "AIUB VI Hoodie",
    page: "/aiub",
    price: 970,
    preorder: true,
    sizes: ["M", "L", "XL", "XXL"],
    // set inStock to false to show "Sold out"
    colors: [
      { id: "black", name: "Black", inStock: true, hex: "#0d0d0d", img: "images/aiub-card.webp" }
    ]
  },

  // SMC (Satkhira Medical College) Official Hoodie — pre-order through Google Form
  // open: true = "Pre-order now" buttons work, false = shows "Pre-orders closed"
  smc: {
    open: false,   // sold out (Dec 2026)
    formUrl: "https://forms.gle/aA9zdPG1ZyC9wfTG6"
  },

  // Advance delivery charge — customers pay the delivery charge in advance
  // by bKash or Nagad to confirm the order, and the rest in cash on delivery.
  // The WhatsApp bot sends these numbers to customers.
  advance: {
    bkash: "01704693161",    // your bKash number
    nagad: "01704693161",    // your Nagad number
    method: "Send Money"     // "Send Money" for personal accounts, "Payment" for merchant
  },

  // Delivery charges (BDT) and delivery times. Change to your real rates.
  delivery: [
    { id: "inside",  label: "Inside Dhaka",  fee: 70,  days: "1–3 days" },
    { id: "outside", label: "Outside Dhaka", fee: 130, days: "3–5 days" }
  ],

  // Size chart (inches) — used by the WhatsApp bot
  sizeChart: {
    M:   { chest: 42, length: 27 },
    L:   { chest: 44, length: 28 },
    XL:  { chest: 46, length: 29 },
    XXL: { chest: 48, length: 30 }
  },
  replyHours: "10:00 AM – 10:00 PM",

  // Tracking. Google Analytics (G-C7HM4J35JS) and Tag Manager (GTM-NNF2ZDBD) are in the page <head>.
  // Meta Pixel: paste your Pixel ID (digits only, from Meta Events Manager) to switch it on.
  tracking: {
    metaPixelId: "1170257392120934"
  },

  // 3D hoodie showroom on the home page, on phones:
  //   "auto" = only on phones that can handle it (4 GB+ memory, no data saver, not on 2G/3G);
  //            loads after the page has finished, so it never slows the first view
  //   false  = phones always get the still photo (lightest)
  //   true   = every phone with WebGL gets the 3D showroom
  hero3dOnPhones: "auto"
};
