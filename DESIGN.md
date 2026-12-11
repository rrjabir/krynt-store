# KRYNT — Brand & Design System

> Source of truth for how KRYNT looks, moves and speaks. Values below are the live tokens in
> `krynt-site/css/style.css` (latest `:root` wins: v2 → v4 layers). Product facts live in `PRODUCT.md`.

---

## 1. Brand

**Essence:** *Define your edge.* Streetwear from Dhaka that feels premium without the premium price.

**Personality:** confident · sharp · a little swagger · never loud for its own sake.

**Voice**
| Do | Don't |
|---|---|
| Short, declarative lines. *"Hell answers to him."* | Hype stacks: "🔥 INSANE NEW DROP 🔥" |
| Name the product, the price, the next step. | Vague promises ("best quality ever") |
| One emoji, only when it carries the line (💚 on DOOM). | Emoji as decoration or bullets |
| Commas, colons, full stops. | A dash in every sentence |
| Plain English that reads fine to Banglish customers. | Jargon ("GSM-optimised heavyweight luxury") unless it's a fact |

**Logo:** gold italic KRYNT wordmark (`images/logo-mark.png`) on black. Minimum height 21px (mobile header).
Never recolour, outline, stretch or place on a busy photo. Favicon: the gold **K** (`images/favicon.png`).

---

## 2. Tokens — three layers

### 2.1 Primitive (raw values)
| Token | Value | Notes |
|---|---|---|
| `black-950` | `#0b0b0b` | page ground |
| `black-900` | `#101010` | alt ground |
| `black-850` | `#141414` | surface |
| `black-800` | `#1b1b1b` | raised surface |
| `ivory-50` | `#f4f2ee` | text |
| `stone-400` | `#a6a29b` | secondary text |
| `stone-500` | `#918c84` | tertiary text (AA on black-950) |
| `gold-500` | `#c9a55c` | brand gold |
| `gold-300` | `#dcbd7c` | gold hover / light |
| `gold-700` | `#a4843f` | gold shade |
| `studio-200` | `#d8d6d0` | product photo ground |
| `green-doom` | `#5cc48a` | DOOM Edition accent only |
| `wa-green` | `#12783f` | WhatsApp buttons (AA with white) |
| `red-400` | `#e2735f` | errors, sold out |
| `font-archivo` | Archivo (wdth 100–125, wght 400–800) | Google Fonts, single family |

### 2.2 Semantic (purpose)
| Token (CSS var) | → Primitive | Used for |
|---|---|---|
| `--bg` | black-950 | page background |
| `--bg-2` | black-900 | footer, alt bands |
| `--surface` / `--surface-2` | black-850 / black-800 | panels, forms, dialogs |
| `--text` | ivory-50 | body + headings |
| `--muted` | stone-400 | supporting copy |
| `--dim` | stone-500 | meta, struck prices |
| `--gold` / `--gold-light` / `--gold-dark` | gold-500 / 300 / 700 | the one accent: primary CTA, prices on pre-order, active states |
| `--studio` | studio-200 | ground under every product cut-out (`mix-blend-mode: multiply`) |
| `--line` / `--line-strong` | white 9% / 20% | hairlines, borders |
| `--danger` | red-400 | errors, sold out |
| `--doom` | green-doom | DOOM page/section only |
| `--shadow-1` | `0 1px 2px rgba(0,0,0,.4), 0 8px 24px -12px rgba(0,0,0,.6)` | buttons, small tiles |
| `--shadow-2` | `0 2px 4px rgba(0,0,0,.35), 0 30px 60px -30px rgba(0,0,0,.85)` | cards on hover, panels, galleries |
| `--radius` / `--radius-sm` | 6px / 4px | panels / buttons, inputs |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | every UI transition |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | on-screen movement |
| `--container` / `--gutter` | 1240px / clamp(16px, 4vw, 40px) | layout |

### 2.3 Component
| Component | Spec |
|---|---|
| **Button — gold** (`.btn-gold`) | bg gold bevel gradient (#dcbd78 → #c9a55c → #b8944d) · text #14110a · 50px tall · radius 4px · 13px/600 uppercase, tracking .1em |
| **Button — ghost** (`.btn-ghost`) | transparent · 1px `--line-strong` · text `--text` |
| **Button — WhatsApp** (`.btn-wa`) | bg wa-green · white text |
| **Product card** (`.card`) | photo on `--studio`, 4:5, radius 6 · title 17px/700 wdth 112 uppercase · price 20px tabular · text CTA "Order →" with drawn underline |
| **Badge** (`.badge`) | gold bg, #14110a text, 11px/700 uppercase, radius 2 (on photos: black bg, ivory text) |
| **Order form** (`.order-box`) | `--surface`, 1px `--line`, inputs 16px (no iOS zoom), focus ring gold |
| **Hero showroom** (`.hero-3d`) | three.js scene, radius 10, `--shadow-2`; still photo fallback |
| **Spec list** (`.spec-list`) | hairline rows, term 15px/700 uppercase, description `--muted` |

**Button states**
| Property | Default | Hover (mouse only) | Active | Disabled |
|---|---|---|---|---|
| Transform | none | translateY(-1px) | scale(.97) | none |
| Gold bg | bevel gold | lighter bevel | same | 55% opacity |
| Shadow | `--shadow-1` | `--shadow-1` | `--shadow-1` | none |
| Timing | — | 160ms `--ease-out` | 160ms `--ease-out` | — |

---

## 3. Typography
One family: **Archivo**. Headlines use the wide axis (`font-stretch: 112%`), uppercase, tight tracking.

| Role | Size | Weight | Notes |
|---|---|---|---|
| Hero H1 | clamp(52px, 8.4vw, 118px) | 700 | line-height .92 |
| Feature H2 (DOOM) | clamp(40px, 5.6vw, 80px) | 700 | |
| Section H2 | clamp(34px, 4.6vw, 60px) | 700 | no label above it, ever |
| Card / spec title | 15–17px | 700 | uppercase |
| Body | 16–18px | 400 | measure ≤ 56ch |
| Small / meta | 12–14px | 500–600 | floor 11px |

Prices and tables use `font-variant-numeric: tabular-nums`.

## 4. Colour rules
- Black carries the page; **gold is the only accent** (CTA, price highlights, active states). Never gradient text.
- Product photos always sit on `--studio` so every garment shares one light.
- DOOM green appears only on DOOM surfaces.
- Shadows are neutral and offset. No coloured glows.

## 5. Motion (Emil Kowalski principles)
- **One authored moment per page:** the hero headline rises in on load (900ms, `--ease-out`, 90ms stagger). Nothing fades in on scroll.
- **Feedback:** buttons press to 97% in 160ms. Hovers are gated to `(hover: hover) and (pointer: fine)`.
- **Depth:** product cards tilt ≤7° toward the cursor, with a soft light sheen; DOOM/AIUB cards swap front ↔ back on hover.
- **3D showroom:** auto-advance every 4s, DOOM turns to show its back print, time-based easing (same speed at any frame rate), pauses off-screen.
- **Pages:** 180/260ms cross-fade via View Transitions.
- **Reduced motion:** movement off, gentle fades stay.

## 6. Imagery
- Product cut-outs: transparent WebP, 760px wide, garment filling ~85% of the frame.
- Close-ups for prints; front + back for every printed drop.
- No captions under images. No stock people presented as customers.

## 7. Layout
Container 1240px · 3-up product grid on desktop, 2-up on tablet **and phone** · sections 56–104px vertical rhythm · every page checked at 1440, 1024, 768, 390 and 320px with no sideways scroll.
