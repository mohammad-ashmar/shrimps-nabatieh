/**
 * Builds web-ready, art-directed crops from the original brand assets.
 * Originals in /assets are never modified. Output goes to /public/images.
 *
 * The promotional photos contain baked-in logo + slogan text, so each crop
 * isolates the food and avoids duplicating that text on the website.
 *
 * Run: npm run images
 */
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const SRC = 'assets'
const OUT = 'public/images'
await mkdir(OUT, { recursive: true })

/** Write AVIF + WebP at each requested width (never upscales). */
async function emit(pipeline, name, widths) {
  const buf = await pipeline.png().toBuffer()
  const { width: native } = await sharp(buf).metadata()
  for (const w of widths) {
    const target = Math.min(w, native)
    const base = sharp(buf).resize({ width: target, withoutEnlargement: true })
    await base.clone().avif({ quality: 55, effort: 6 }).toFile(`${OUT}/${name}-${w}.avif`)
    await base.clone().webp({ quality: 78 }).toFile(`${OUT}/${name}-${w}.webp`)
  }
  console.log(`${name}: native ${native}px -> ${widths.join(', ')}`)
}

// HERO — the bowl. "Smash the taste" lettering sits on pure black left of the
// rim; paint it out with black before cropping.
const heroMask = Buffer.from(`
<svg width="1170" height="1435" xmlns="http://www.w3.org/2000/svg">
  <polygon fill="#000" points="560,600 620,600 620,838 750,838 756,1100 560,1100"/>
</svg>`)
const heroClean = await sharp(`${SRC}/hero.jpeg`)
  .composite([{ input: heroMask, top: 0, left: 0 }])
  .png()
  .toBuffer()
await emit(sharp(heroClean).extract({ left: 560, top: 0, width: 610, height: 1060 }), 'hero-bowl', [420, 610])

// ABOUT — grilled shrimp under falling salt (no slogan, no logo)
await emit(sharp(`${SRC}/about-1.jpeg`).extract({ left: 440, top: 330, width: 729, height: 630 }), 'grill', [480, 729])

// ABOUT — single shrimp on a fork
await emit(sharp(`${SRC}/about-2.jpeg`).extract({ left: 480, top: 730, width: 689, height: 714 }), 'fork', [360, 689])

// MENU rail — shrimp in mid-air
await emit(sharp(`${SRC}/about-3.jpeg`).extract({ left: 470, top: 0, width: 699, height: 1000 }), 'flight', [420, 699])

// LOGO — tight crop of the wordmark; displayed with mix-blend-mode: screen
const logo = sharp(`${SRC}/logo.jpeg`).extract({ left: 24, top: 112, width: 310, height: 106 })
await logo.clone().png({ compressionLevel: 9 }).toFile(`${OUT}/logo.png`)
await logo.clone().webp({ quality: 90 }).toFile(`${OUT}/logo.webp`)

// FAVICONS — the original logo on its black ground, squared
const square = sharp(`${SRC}/logo.jpeg`).extract({ left: 20, top: 60, width: 330, height: 200 })
  .resize(512, 512, { fit: 'contain', background: '#000000' })
await square.clone().resize(180).png().toFile('public/apple-touch-icon.png')
await square.clone().resize(32).png().toFile('public/favicon-32.png')

// OPEN GRAPH — 1200x630: wordmark left, bowl right, on brand black
const bowl = await sharp(heroClean).extract({ left: 560, top: 0, width: 610, height: 1060 })
  .resize({ height: 630 }).png().toBuffer()
const ogLogo = await logo.clone().resize({ width: 520 }).png().toBuffer()
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#000000' } })
  .composite([
    { input: bowl, left: 1200 - 363, top: 0 },
    { input: ogLogo, left: 90, top: 230 },
  ])
  .jpeg({ quality: 82 })
  .toFile('public/og-image.jpg')

console.log('done')
