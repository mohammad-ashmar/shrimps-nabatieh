# Shrimps Nabatieh — website

Single-page bilingual (English / Arabic) restaurant site with a client-side cart and WhatsApp ordering.

**Stack:** React 19 · Vite · TypeScript · Tailwind CSS v4 · Motion (`motion/react`, formerly Framer Motion) · Lucide icons. No backend, no payments.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build → dist/
npm run preview    # serve the production build
npm run images     # regenerate optimised images from /assets (only needed if originals change)
```

Requires Node 20+.

## Deploy — Cloudflare Pages

| Setting | Value |
|---|---|
| Framework preset | Vite (or None) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | set env var `NODE_VERSION=20` (or newer) |

No environment variables or secrets are needed. It is a single page with anchor navigation, so no routing rules are required. Pages' default SPA fallback serves `index.html` for unknown paths.

After the domain is known, add `<link rel="canonical">` and `og:url` to `index.html`, and a `Sitemap:` line to `public/robots.txt`.

## Project structure

```
assets/                 Original brand images — never modified
public/images/          Generated AVIF/WebP crops (npm run images)
public/fonts/           Self-hosted Bebas Neue (preloaded; SIL OFL)
scripts/optimize-images.mjs   Art-directed crops that remove the posters' baked-in text
src/
  config/site.ts        Contact details + PLACEHOLDERS (maps, hours)
  data/menu.ts          The menu — single source of truth
  i18n/                 EN/AR strings + language context (persists, sets lang/dir)
  cart/CartContext.tsx  Cart state (persists to localStorage)
  lib/whatsapp.ts       Order message builder + wa.me link
  lib/format.ts         Price formatting (L.L. / ل.ل.)
  components/           Navbar, Hero, About, Menu, QuantityControl, CartDrawer (incl. checkout),
                        FloatingCart, Contact, Footer, MaskedHeading, Picture, Logo
```

## Editing content

- **Menu / prices:** `src/data/menu.ts`. Prices are in Lebanese pounds, exactly as printed on the menu.
- **Google Maps:** set `mapsUrl` (a "Get directions" link appears) and/or `mapsEmbedUrl` (an embedded map appears) in `src/config/site.ts`.
- **Opening hours:** not displayed anywhere. Nothing was invented.
- **Text / translations:** `src/i18n/strings.ts`.

## Menu extraction notes (from `assets/menu.jpeg`)

All 22 items in 5 categories were transcribed. Nothing was added or omitted.

Items to confirm with the restaurant:

1. **Currency:** all prices are in Lebanese pounds and shown as **L.L.** (Arabic: **ل.ل.**) on the menu, cart, checkout and WhatsApp message. No USD, no conversion. The label is defined once in `src/i18n/strings.ts` (`currency`).
2. **Spelling normalised:** the menu prints "Sandwish # Box" and "Shrimp Sandwish". The site shows "Sandwich & Box" and "Shrimp Sandwich". Casing was also tidied (e.g. "Bbq" → "BBQ", "Jalapeno" → "Jalapeño"). The original strings are kept in `sourceName`.
3. **"Shrimp Fries" (550,000):** it's unclear what this item is, so its Arabic name was left in English rather than guessed.
4. **"Grilled Shrimps + Grilled Potatoes":** unlike the three meals above it, the menu shows no "(10 pieces)" tag beside the price, but its Arabic description says 10 shrimps. The site shows the description as printed, with no tag.
5. **Translations:** Arabic meal descriptions are the restaurant's own text. English descriptions and all Arabic product and category names are translations.
6. "Before the roundabout / قبل الدوّار" comes from the location line on the menu.
