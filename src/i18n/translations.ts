export interface Translations {
  brandName: string;
  tagline: string;
  switchLangLabel: string;
  tabFinder: string;
  tabFinderShort: string;
  tabSaved: string;
  tabSavedShort: string;
  heroTitle: string;
  heroSubtitle: string;
  cityLabel: string;
  chainLabel: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchButton: string;
  searchingButton: string;
  takePhotoButton: string;
  uploadPhotoButton: string;
  searchingPhotoButton: string;
  photoHintLabel: string;
  identifiedFromPhotoLabel: string;
  clearPhotoButton: string;
  invalidImageError: string;
  quickPicksLabel: string;
  trySampleSearch: string;
  validationEmptyQuery: string;
  validationEmptyLocation: string;
  priceEstimateNote: string;
  bestOverallLabel: string;
  alternativesTitle: string;
  shelfNameLabel: string;
  estimatedPriceLabel: string;
  healthScoreLabel: string;
  sugarLabel: string;
  caloriesLabel: string;
  naturalLabel: string;
  whyChosenLabel: string;
  saveToList: string;
  savedInList: string;
  caloriesUnit: string;
  sugarLevels: {
    low: string;
    moderate: string;
    high: string;
  };
  badges: {
    best_overall: string;
    low_sugar: string;
    natural_100: string;
    best_price: string;
    high_protein: string;
  };
  savedTitle: string;
  savedSubtitle: string;
  shoppingBasketTitle: string;
  totalBasketLabel: string;
  remainingToBuyLabel: string;
  itemsBoughtLabel: string;
  clearShoppingList: string;
  emptyShoppingTitle: string;
  emptyShoppingDesc: string;
  goToFinderBtn: string;
  markBoughtAria: string;
  removeItemAria: string;
  emptyFinderTitle: string;
  emptyFinderDesc: string;
  errorTitle: string;
  dismissError: string;
  footerNote: string;
}

export const TRANSLATIONS: Record<'he' | 'en', Translations> = {
  he: {
    brandName: 'SAKA',
    tagline: 'אוכלים בריא, קונים חכם',
    switchLangLabel: 'English',
    tabFinder: 'חיפוש מוצר בריא וזול',
    tabFinderShort: 'חיפוש חכם',
    tabSaved: 'רשימת הקניות שלי',
    tabSavedShort: 'הרשימה שלי',
    heroTitle: 'מצאו את המוצר הבריא והמשתלם ביותר בסופר בישראל',
    heroSubtitle:
      'השוואת רכיבים, רמות סוכר ומחירים משוערים ב-₪ מותאמת לרשתות המזון בישראל — בעברית ובאנגלית לעולים חדשים ולכל צרכן חכם.',
    cityLabel: 'עיר בישראל',
    chainLabel: 'רשת שיווק / סניף',
    searchLabel: 'איזה מוצר אתם מחפשים?',
    searchPlaceholder: 'לדוגמה: יוגורט, לחם מלא, ממרח שוקולד, דגני בוקר...',
    searchButton: 'חפש מוצר בריא ומשתלם',
    searchingButton: 'מנתח מוצרים ומחירים...',
    takePhotoButton: 'צלם מוצר',
    uploadPhotoButton: 'העלה תמונת מוצר',
    searchingPhotoButton: 'מזהה מוצר ומחפש חלופה בריאה...',
    photoHintLabel: 'או צלמו / העלו תמונה של מוצר כדי למצוא חלופה דומה, בריאה ומשתלמת:',
    identifiedFromPhotoLabel: 'זוהה מהתמונה:',
    clearPhotoButton: 'נקה תמונה',
    invalidImageError: 'לא ניתן לקרוא את הקובץ. אנא בחרו תמונת JPG, PNG או WebP תקינה.',
    quickPicksLabel: 'חיפושים נפוצים:',
    trySampleSearch: 'צפו בדוגמה: יוגורט',
    validationEmptyQuery: 'אנא הזינו שם מוצר לחיפוש (למשל יוגורט או לחם).',
    validationEmptyLocation: 'אנא בחרו עיר ורשת שיווק.',
    priceEstimateNote: 'המחירים המוצגים ב-₪ הם הערכת בינה מלאכותית לפי תמחור רשתות אופייני בישראל.',
    bestOverallLabel: 'הבחירה המשתלמת והבריאה ביותר',
    alternativesTitle: 'חלופות בריאות ומשתלמות נוספות',
    shelfNameLabel: 'שם המוצר על המדף בסופר',
    estimatedPriceLabel: 'מחיר משוער',
    healthScoreLabel: 'ציון בריאות',
    sugarLabel: 'רמת סוכר',
    caloriesLabel: 'קלוריות ל-100 גרם',
    naturalLabel: 'טבעיות הרכיבים',
    whyChosenLabel: 'למה המוצר נבחר',
    saveToList: 'שמור לרשימת הקניות',
    savedInList: 'נשמר ברשימה',
    caloriesUnit: 'קק״ל',
    sugarLevels: {
      low: 'סוכר נמוך',
      moderate: 'סוכר בינוני',
      high: 'סוכר גבוה',
    },
    badges: {
      best_overall: 'התאמה מיטבית',
      low_sugar: 'דל סוכר',
      natural_100: 'רכיבים טבעיים',
      best_price: 'המחיר המשתלם',
      high_protein: 'עשיר בחלבון',
    },
    savedTitle: 'רשימת הקניות שלי',
    savedSubtitle: 'כל המוצרים ששמרתם נשמרים מקומית בדפדפן וזמינים תמיד לקנייה הבאה.',
    shoppingBasketTitle: 'סל הקניות הבריא שלי',
    totalBasketLabel: 'סה״כ משוער לסל',
    remainingToBuyLabel: 'נותר לקנייה',
    itemsBoughtLabel: 'נקנו',
    clearShoppingList: 'נקה רשימת קניות',
    emptyShoppingTitle: 'רשימת הקניות ריקה',
    emptyShoppingDesc: 'חפשו מוצרים בריאים בלשונית החיפוש החכם ושמרו אותם כאן כדי לעקוב אחרי התקציב.',
    goToFinderBtn: 'מעבר לחיפוש מוצרים',
    markBoughtAria: 'סמן מוצר כנקנה',
    removeItemAria: 'הסר מוצר מהרשימה',
    emptyFinderTitle: 'התחילו בחיפוש מוצר בסופר',
    emptyFinderDesc:
      'בחרו עיר ורשת שיווק, הקלידו מוצר יומיומי וקבלו השוואת בריאות ומחיר מותאמת למדפים בישראל.',
    errorTitle: 'לא ניתן להשלים את הבקשה כרגע',
    dismissError: 'סגור',
    footerNote: 'SAKA · המלצות מותאמות למוצרים בישראל · הנתונים נשמרים מקומית בדפדפן בלבד.',
  },
  en: {
    brandName: 'SAKA',
    tagline: 'Eat Healthy, Spend Smart',
    switchLangLabel: 'עברית',
    tabFinder: 'Smart Grocery Finder',
    tabFinderShort: 'Grocery Finder',
    tabSaved: 'My Saved List',
    tabSavedShort: 'Saved List',
    heroTitle: 'Find the healthiest, best-value groceries in Israel',
    heroSubtitle:
      'Compare sugar levels, natural ingredients, and estimated NIS prices across Israeli supermarket chains — with Hebrew shelf names so Olim and locals can shop with confidence.',
    cityLabel: 'City in Israel',
    chainLabel: 'Supermarket Chain',
    searchLabel: 'What grocery item are you looking for?',
    searchPlaceholder: 'e.g., yogurt, whole grain bread, chocolate spread, cereal...',
    searchButton: 'Find Healthy & Affordable Picks',
    searchingButton: 'Analyzing Israeli shelves & prices...',
    takePhotoButton: 'Take Photo',
    uploadPhotoButton: 'Upload Photo',
    searchingPhotoButton: 'Identifying product & finding similar healthy picks...',
    photoHintLabel: 'Or snap / upload a product photo to find similar healthier alternatives:',
    identifiedFromPhotoLabel: 'Identified from photo:',
    clearPhotoButton: 'Clear photo',
    invalidImageError: 'Could not read image file. Please choose a valid JPG, PNG, or WebP photo.',
    quickPicksLabel: 'Popular searches:',
    trySampleSearch: 'View Sample: Yogurt',
    validationEmptyQuery: 'Please enter a grocery item to search (e.g., yogurt or bread).',
    validationEmptyLocation: 'Please select a city and supermarket chain.',
    priceEstimateNote: 'Prices in ₪ are AI estimates based on typical Israeli supermarket chain pricing.',
    bestOverallLabel: 'Best Overall Match',
    alternativesTitle: 'Healthy & Affordable Runner-Ups',
    shelfNameLabel: 'Hebrew shelf name (for in-store navigation)',
    estimatedPriceLabel: 'Est. Price',
    healthScoreLabel: 'Health Score',
    sugarLabel: 'Sugar Level',
    caloriesLabel: 'Calories / 100g',
    naturalLabel: 'Natural Score',
    whyChosenLabel: 'Why SAKA recommends this',
    saveToList: 'Save to Shopping List',
    savedInList: 'Saved to List',
    caloriesUnit: 'kcal',
    sugarLevels: {
      low: 'Low Sugar',
      moderate: 'Moderate Sugar',
      high: 'High Sugar',
    },
    badges: {
      best_overall: 'Best Overall',
      low_sugar: 'Low Sugar',
      natural_100: '100% Natural',
      best_price: 'Best Price',
      high_protein: 'High Protein',
    },
    savedTitle: 'My Saved Shopping List',
    savedSubtitle: 'Your saved grocery picks stay stored locally in your browser.',
    shoppingBasketTitle: 'Saved Grocery Picks',
    totalBasketLabel: 'Estimated Basket Total',
    remainingToBuyLabel: 'Remaining',
    itemsBoughtLabel: 'Bought',
    clearShoppingList: 'Clear Shopping List',
    emptyShoppingTitle: 'Your shopping list is empty',
    emptyShoppingDesc: 'Search for healthy Israeli products in the Grocery Finder tab and save them here.',
    goToFinderBtn: 'Go to Grocery Finder',
    markBoughtAria: 'Mark item as bought',
    removeItemAria: 'Remove item from list',
    emptyFinderTitle: 'Ready to find healthier, smarter picks',
    emptyFinderDesc:
      'Pick your city and supermarket chain in Israel, type an everyday item, and compare nutrition and estimated ₪ prices.',
    errorTitle: 'Could not complete request',
    dismissError: 'Dismiss',
    footerNote: 'SAKA · Tailored for Israeli supermarkets · Saved locally in your browser.',
  },
};
