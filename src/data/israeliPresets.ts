import type { GrocerySearchResult } from '../types/saka';

export interface CityOption {
  id: string;
  nameHe: string;
  nameEn: string;
}

export interface ChainOption {
  id: string;
  nameHe: string;
  nameEn: string;
  priceNoteHe: string;
  priceNoteEn: string;
}

export interface QuickStaple {
  id: string;
  queryHe: string;
  queryEn: string;
}

export const ISRAELI_CITIES: CityOption[] = [
  { id: 'tel-aviv', nameHe: 'תל אביב-יפו', nameEn: 'Tel Aviv-Yafo' },
  { id: 'jerusalem', nameHe: 'ירושלים', nameEn: 'Jerusalem' },
  { id: 'haifa', nameHe: 'חיפה', nameEn: 'Haifa' },
  { id: 'rishon', nameHe: 'ראשון לציון', nameEn: 'Rishon LeZion' },
  { id: 'petah-tikva', nameHe: 'פתח תקווה', nameEn: 'Petah Tikva' },
  { id: 'ashdod', nameHe: 'אשדוד', nameEn: 'Ashdod' },
  { id: 'netanya', nameHe: 'נתניה', nameEn: 'Netanya' },
  { id: 'beersheba', nameHe: 'באר שבע', nameEn: 'Beersheba' },
  { id: 'rehovot', nameHe: 'רחובות', nameEn: 'Rehovot' },
  { id: 'raanana', nameHe: 'רעננה', nameEn: "Ra'anana" },
  { id: 'herzliya', nameHe: 'הרצליה', nameEn: 'Herzliya' },
  { id: 'modiin', nameHe: 'מודיעין-מכבים-רעות', nameEn: "Modi'in" },
];

export const ISRAELI_CHAINS: ChainOption[] = [
  {
    id: 'rami-levy',
    nameHe: 'רמי לוי שיווק השקמה',
    nameEn: 'Rami Levy',
    priceNoteHe: 'דיסקאונט ארצי',
    priceNoteEn: 'Discount chain',
  },
  {
    id: 'shufersal',
    nameHe: 'שופרסל (דיל / שלי)',
    nameEn: 'Shufersal (Deal / Sheli)',
    priceNoteHe: 'פריסה רחבה',
    priceNoteEn: 'Nationwide',
  },
  {
    id: 'yochananof',
    nameHe: 'יוחננוף',
    nameEn: 'Yochananof',
    priceNoteHe: 'מחירים תחרותיים',
    priceNoteEn: 'Competitive pricing',
  },
  {
    id: 'victory',
    nameHe: 'ויקטורי',
    nameEn: 'Victory',
    priceNoteHe: 'סניפים עירוניים',
    priceNoteEn: 'Urban & value',
  },
  {
    id: 'carrefour',
    nameHe: 'קרפור (Carrefour)',
    nameEn: 'Carrefour Israel',
    priceNoteHe: 'מותגים פרטיים',
    priceNoteEn: 'Private label options',
  },
  {
    id: 'osher-ad',
    nameHe: 'אושר עד',
    nameEn: 'Osher Ad',
    priceNoteHe: 'אריזות חיסכון',
    priceNoteEn: 'Bulk & family packs',
  },
  {
    id: 'tiv-taam',
    nameHe: 'טיב טעם',
    nameEn: 'Tiv Taam',
    priceNoteHe: 'פתוח גם בשבת',
    priceNoteEn: 'Open 7 days',
  },
];

export const QUICK_STAPLES: QuickStaple[] = [
  { id: 'yogurt', queryHe: 'יוגורט', queryEn: 'Yogurt' },
  { id: 'bread', queryHe: 'לחם מלא', queryEn: 'Whole grain bread' },
  { id: 'cottage', queryHe: 'גבינת קוטג׳', queryEn: 'Cottage cheese' },
  { id: 'tahini', queryHe: 'טחינה גולמית', queryEn: 'Raw tahini' },
  { id: 'olive-oil', queryHe: 'שמן זית', queryEn: 'Olive oil' },
  { id: 'tuna', queryHe: 'טונה במים', queryEn: 'Tuna in water' },
  { id: 'chocolate-spread', queryHe: 'ממרח שוקולד', queryEn: 'Chocolate spread' },
  { id: 'cereal', queryHe: 'דגני בוקר', queryEn: 'Breakfast cereal' },
  { id: 'milk', queryHe: 'חלב / משקה שיבולת שועל', queryEn: 'Milk / Oat drink' },
];

export const GROCERY_BANNER_IMAGE_PATH = '/src/assets/images/saka_grocery_banner_1797322042764.jpg';

export function buildSampleGroceryResult(city: string, chain: string): GrocerySearchResult {
  return {
    query: 'יוגורט / Yogurt',
    city,
    chain,
    priceDisclaimerHe: 'תצוגה לדוגמה · המחירים ב-₪ הם הערכת שוק ממוצעת ועשויים להשתנות בין סניפים.',
    priceDisclaimerEn: 'Sample Preview · Prices in ₪ are typical Israeli retail estimates and may vary by branch.',
    isSample: true,
    bestMatch: {
      id: 'sample-yogurt-best',
      nameHe: 'יוגורט ביו טבעי 1.5% שומן (גביע גדול)',
      nameEn: 'Natural Bio Yogurt 1.5% Fat (Family Tub)',
      shelfNameHe: 'תנובה יוגורט ביו טבעי 1.5% 850 גרם',
      brand: 'Tnuva (תנובה)',
      estimatedPriceNis: 14.9,
      unitSize: '850g',
      healthScore: 93,
      sugarLevel: 'low',
      sugarGramsPer100g: 4.1,
      caloriesPer100g: 51,
      naturalRating: 5,
      highlightsHe: ['ללא תוספת סוכר', 'רכיבים טבעיים בלבד', 'חיסכון פר 100 גרם'],
      highlightsEn: ['No added sugar', '100% natural ingredients', 'Best cost per 100g'],
      whyChosenHe: 'מכיל חלב ובקטריות פרוביוטיות בלבד ללא סוכר מוסף או מייצבים, ובאריזת 850 גרם שמוזילה משמעותית את המחיר למנה.',
      whyChosenEn: 'Contains only pasteurized milk and live cultures with zero added sugar, and the 850g tub keeps the cost per serving remarkably low.',
      badgeType: 'best_overall',
    },
    alternatives: [
      {
        id: 'sample-yogurt-alt-1',
        nameHe: 'יוגורט יווני PRO עשיר בחלבון 0% טבעי',
        nameEn: 'High-Protein Natural Greek Yogurt 0%',
        shelfNameHe: 'דנונה PRO טבעי 20 גרם חלבון',
        brand: 'Strauss Danone (שטראוס)',
        estimatedPriceNis: 6.5,
        unitSize: '200g',
        healthScore: 90,
        sugarLevel: 'low',
        sugarGramsPer100g: 3.6,
        caloriesPer100g: 58,
        naturalRating: 5,
        highlightsHe: ['20 גרם חלבון לגביע', 'דל שומן', 'מנה אישית נוחה'],
        highlightsEn: ['20g protein per cup', '0% fat', 'Single-serve convenience'],
        whyChosenHe: 'בחירה מעולה למי שמחפש תוספת חלבון גבוהה לארוחת בוקר או אחרי אימון בלי סוכר מוסף.',
        whyChosenEn: 'Top single-cup choice for high protein after training or breakfast without added sugars or artificial sweeteners.',
        badgeType: 'high_protein',
      },
      {
        id: 'sample-yogurt-alt-2',
        nameHe: 'יוגורט סויה טבעי ללא סוכר מוסף',
        nameEn: 'Plain Unsweetened Soy Yogurt',
        shelfNameHe: 'אלפרו יוגורט סויה טבעי ללא סוכר',
        brand: 'Alpro (אלפרו)',
        estimatedPriceNis: 17.9,
        unitSize: '500g',
        healthScore: 86,
        sugarLevel: 'low',
        sugarGramsPer100g: 0.4,
        caloriesPer100g: 43,
        naturalRating: 4,
        highlightsHe: ['צמחי / טבעוני', 'כמעט אפס סוכר', 'ללא לקטוז'],
        highlightsEn: ['Plant-based', '0.4g sugar / 100g', 'Lactose-free'],
        whyChosenHe: 'אפשרות צמחית נקייה עם פחות מחצי גרם סוכר ל-100 גרם ובתוספת סידן.',
        whyChosenEn: 'Clean dairy-free alternative fortified with calcium and less than 0.5g sugar per 100g.',
        badgeType: 'low_sugar',
      },
      {
        id: 'sample-yogurt-alt-3',
        nameHe: 'יוגורט לבן טבעי 3% פשוט ונקי',
        nameEn: 'Classic Plain Natural Yogurt 3%',
        shelfNameHe: 'מולר סימפלי טבעי 3% 450 גרם',
        brand: 'Müller (מולר)',
        estimatedPriceNis: 10.9,
        unitSize: '450g',
        healthScore: 88,
        sugarLevel: 'low',
        sugarGramsPer100g: 4.3,
        caloriesPer100g: 62,
        naturalRating: 5,
        highlightsHe: ['מרקם קרמי טבעי', 'מחיר נגיש', 'ללא חומרים משמרים'],
        highlightsEn: ['Creamy natural texture', 'Budget friendly', 'No preservatives'],
        whyChosenHe: 'איזון מצוין בין מחיר נגיש למרקם עשיר יותר שמתאים גם לבישול או לרוטב טחינה-יוגורט.',
        whyChosenEn: 'Great mid-size budget pick with a creamy texture ideal for savory bowls or yogurt-tahini dressings.',
        badgeType: 'best_price',
      },
    ],
  };
}
