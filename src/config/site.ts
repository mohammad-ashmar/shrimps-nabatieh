/**
 * Confirmed restaurant details. Anything not confirmed is `null` and the UI
 * simply omits it — never fill these with guesses.
 */
export const SITE = {
  name: 'Shrimps Nabatieh',
  tagline: 'Shrimps, Served Right.', // from the logo
  whatsappNumber: '96178959175',
  whatsappDisplay: '+961 78 959 175',
  whatsappUrl: 'https://wa.me/96178959175',
  instagramUrl: 'https://www.instagram.com/shrimps.nabatieh/',
  instagramHandle: '@shrimps.nabatieh',
  devCreditUrl: 'https://www.instagram.com/mash_.dev/',

  /**
   * PLACEHOLDER — Google Maps link not provided yet.
   * Paste the restaurant's "Share → Copy link" URL here (e.g. https://maps.app.goo.gl/…)
   * and a "Get directions" link appears in the Contact section automatically.
   */
  mapsUrl: null as string | null,

  /**
   * PLACEHOLDER — optional Google Maps embed (<iframe src>). From Google Maps:
   * Share → Embed a map → copy only the src="…" value. Leave null to show no map.
   */
  mapsEmbedUrl: null as string | null,

  /** PLACEHOLDER — opening hours not confirmed. Leave null; nothing is displayed. */
  openingHours: null as string | null,
} as const
