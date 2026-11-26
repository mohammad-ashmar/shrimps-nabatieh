/**
 * Shrimps Nabatieh — menu
 * Source: assets/menu.jpeg (the restaurant's own menu), transcribed line by line.
 *
 * Rules applied:
 * - Every item and price on the source menu is listed here. Nothing added.
 * - Prices are in Lebanese pounds (L.L.), exactly as printed. No conversion.
 * - `ar` descriptions are the restaurant's own Arabic text from the menu.
 *   `en` descriptions are faithful translations of that Arabic text.
 * - Arabic product/category names are translations (the menu prints names in
 *   English only). Brand names (Pepsi, 7up, Miranda) are transliterated.
 * - `sourceName` keeps the exact spelling printed on the menu whenever the
 *   display name normalises spelling or capitalisation.
 */

export type Lang = 'en' | 'ar'
export type Localized = Record<Lang, string>

export interface MenuItem {
  id: string
  name: Localized
  /** Exact text from the source menu when it differs from name.en */
  sourceName?: string
  description?: Localized
  /** Price in Lebanese pounds, as printed */
  price: number
  /** Extra note printed beside the price, e.g. "(10 pieces)" */
  note?: Localized
}

export interface MenuCategory {
  id: string
  name: Localized
  sourceName?: string
  items: MenuItem[]
}

const TEN_PIECES: Localized = { en: '10 pieces', ar: '10 قطع' }

export const MENU: MenuCategory[] = [
  {
    id: 'meals',
    name: { en: 'Meals', ar: 'الوجبات' },
    sourceName: 'Meal',
    items: [
      {
        id: 'mix-grilled-fried-fries',
        name: { en: 'Mix Grilled & Fried Shrimps + Fries', ar: 'قريدس مشوي ومقلي + بطاطا' },
        sourceName: 'Mix grilled&fried shrimps+ fries',
        description: {
          en: '5 fried shrimps + 5 grilled shrimps + fries + tartar sauce + special sauce',
          ar: '5 قريدس مقلي + 5 قريدس مشوي + بطاطا + صوص تارتار + صوص خاص',
        },
        price: 1_000_000,
        note: TEN_PIECES,
      },
      {
        id: 'grilled-fries',
        name: { en: 'Grilled Shrimps + Fries', ar: 'قريدس مشوي + بطاطا' },
        sourceName: 'Grilled Shrimps+Fries',
        description: {
          en: '10 grilled shrimps + fries + tartar sauce + special sauce',
          ar: '10 قريدس مشوي + بطاطا + صوص تارتار + صوص خاص',
        },
        price: 1_000_000,
        note: TEN_PIECES,
      },
      {
        id: 'fried-fries',
        name: { en: 'Fried Shrimps + Fries', ar: 'قريدس مقلي + بطاطا' },
        sourceName: 'Fried shrimps+fries',
        description: {
          en: '10 fried shrimps + fries + tartar sauce + special sauce',
          ar: '10 قريدس مقلي + بطاطا + صوص تارتار + صوص خاص',
        },
        price: 1_000_000,
        note: TEN_PIECES,
      },
      {
        id: 'grilled-grilled-potatoes',
        name: { en: 'Grilled Shrimps + Grilled Potatoes', ar: 'قريدس مشوي + بطاطا مشوية' },
        sourceName: 'grilled shrimps + Grilled Potatoes',
        description: {
          en: '10 grilled shrimps + grilled potatoes + tartar sauce + special sauce',
          ar: '10 قريدس مشوي + بطاطا مشوية + صوص تارتار + صوص خاص',
        },
        price: 1_000_000,
      },
      {
        id: 'kilo-grilled',
        name: { en: '1kg Grilled Shrimps', ar: 'كيلو قريدس مشوي' },
        sourceName: '1kg grilled shrimps',
        description: {
          en: '1kg grilled shrimps + fries + sauce',
          ar: 'كيلو قريدس مشوي + بطاطا + صوص',
        },
        price: 2_000_000,
      },
    ],
  },
  {
    id: 'sandwich-box',
    name: { en: 'Sandwich & Box', ar: 'سندويش و بوكس' },
    sourceName: 'Sandwish # Box',
    items: [
      { id: 'shrimps-burger', name: { en: 'Shrimps Burger', ar: 'برغر قريدس' }, price: 600_000 },
      // CONFIRM: "Shrimp fries" — exact composition unclear, Arabic name kept as printed.
      { id: 'shrimp-fries', name: { en: 'Shrimp Fries', ar: 'Shrimp Fries' }, sourceName: 'Shrimp fries', price: 550_000 },
      {
        id: 'shrimp-sandwich',
        name: { en: 'Shrimp Sandwich', ar: 'سندويش قريدس' },
        sourceName: 'Shrimp Sandwish',
        price: 500_000,
      },
    ],
  },
  {
    id: 'appetizers',
    name: { en: 'Appetizers', ar: 'المقبلات' },
    items: [
      { id: 'onion-rings', name: { en: 'Onion Rings', ar: 'حلقات البصل' }, sourceName: 'Onion rings', price: 400_000 },
      { id: 'jalapeno-bites', name: { en: 'Jalapeño Bites', ar: 'قطع الهالبينو' }, sourceName: 'Jalapeno bites', price: 400_000 },
      { id: 'mozzarella-sticks', name: { en: 'Mozzarella Sticks', ar: 'أصابع الموزاريلا' }, sourceName: 'Mozzarella sticks', price: 400_000 },
      { id: 'fries', name: { en: 'Fries', ar: 'بطاطا مقلية' }, price: 300_000 },
    ],
  },
  {
    id: 'sauces',
    name: { en: 'Sauces', ar: 'الصوصات' },
    items: [
      { id: 'honey-mustard', name: { en: 'Honey Mustard', ar: 'هاني ماسترد' }, sourceName: 'Honey mustard', price: 50_000 },
      { id: 'buffalo', name: { en: 'Buffalo', ar: 'بافلو' }, price: 50_000 },
      { id: 'bbq', name: { en: 'BBQ', ar: 'باربكيو' }, sourceName: 'Bbq', price: 50_000 },
      { id: 'tartar', name: { en: 'Tartar', ar: 'تارتار' }, price: 50_000 },
      { id: 'secret-sauce', name: { en: 'Secret Sauce', ar: 'الصوص السري' }, sourceName: 'Secret sauce', price: 50_000 },
    ],
  },
  {
    id: 'drinks',
    name: { en: 'Drinks', ar: 'المشروبات' },
    items: [
      { id: 'pepsi', name: { en: 'Pepsi', ar: 'بيبسي' }, price: 100_000 },
      { id: 'pepsi-diet', name: { en: 'Pepsi Diet', ar: 'بيبسي دايت' }, price: 100_000 },
      { id: '7up', name: { en: '7up', ar: 'سفن أب' }, price: 100_000 },
      { id: '7up-diet', name: { en: '7up Diet', ar: 'سفن أب دايت' }, price: 100_000 },
      { id: 'miranda', name: { en: 'Miranda', ar: 'ميرندا' }, price: 100_000 },
    ],
  },
]

/** Flat lookup used by the cart. */
export const ITEMS_BY_ID: ReadonlyMap<string, MenuItem> = new Map(
  MENU.flatMap((c) => c.items.map((i) => [i.id, i] as const)),
)
