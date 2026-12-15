export type Language = 'he' | 'en';

export type AppTab = 'finder' | 'saved';

export type SugarLevel = 'low' | 'moderate' | 'high';

export type ProductBadgeType =
  | 'best_overall'
  | 'low_sugar'
  | 'natural_100'
  | 'best_price'
  | 'high_protein';

export interface GroceryProduct {
  id: string;
  nameHe: string;
  nameEn: string;
  shelfNameHe: string;
  brand: string;
  estimatedPriceNis: number;
  unitSize: string;
  healthScore: number;
  sugarLevel: SugarLevel;
  sugarGramsPer100g: number;
  caloriesPer100g: number;
  naturalRating: number;
  highlightsHe: string[];
  highlightsEn: string[];
  whyChosenHe: string;
  whyChosenEn: string;
  badgeType: ProductBadgeType;
}

export interface GrocerySearchResult {
  query: string;
  city: string;
  chain: string;
  priceDisclaimerHe: string;
  priceDisclaimerEn: string;
  bestMatch: GroceryProduct;
  alternatives: GroceryProduct[];
  isSample?: boolean;
  detectedProductHe?: string;
  detectedProductEn?: string;
  searchMode?: 'text' | 'image';
}

export interface SavedGroceryItem {
  id: string;
  productId: string;
  nameHe: string;
  nameEn: string;
  shelfNameHe: string;
  brand: string;
  estimatedPriceNis: number;
  unitSize: string;
  chain: string;
  city: string;
  healthScore: number;
  sugarLevel: SugarLevel;
  bought: boolean;
  addedAt: number;
}

export interface BasketSummary {
  totalEstimatedNis: number;
  remainingEstimatedNis: number;
  totalCount: number;
  boughtCount: number;
  remainingCount: number;
}
