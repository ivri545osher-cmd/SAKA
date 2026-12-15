import type {
  BasketSummary,
  GroceryProduct,
  Language,
  SavedGroceryItem,
} from '../types/saka';

export const STORAGE_KEYS = {
  language: 'saka_language_v1',
  savedItems: 'saka_saved_items_v1',
  selectedCity: 'saka_selected_city_v1',
  selectedChain: 'saka_selected_chain_v1',
} as const;

export function getDirectionForLanguage(lang: Language): 'rtl' | 'ltr' {
  return lang === 'he' ? 'rtl' : 'ltr';
}

export function formatNis(amount: number): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  return `₪${safe.toFixed(2)}`;
}

export function getHealthScoreTier(score: number): 'excellent' | 'good' | 'moderate' {
  if (score >= 80) return 'excellent';
  if (score >= 60) return 'good';
  return 'moderate';
}

export function validateGrocerySearchInput(
  query: string,
  city: string,
  chain: string
): { valid: boolean; reason?: 'empty_query' | 'empty_city' | 'empty_chain' } {
  if (!query.trim()) {
    return { valid: false, reason: 'empty_query' };
  }
  if (!city.trim()) {
    return { valid: false, reason: 'empty_city' };
  }
  if (!chain.trim()) {
    return { valid: false, reason: 'empty_chain' };
  }
  return { valid: true };
}

export function validateProductImagePayload(
  imageBase64: string | undefined,
  mimeType: string | undefined,
  city: string,
  chain: string
): {
  valid: boolean;
  cleanBase64?: string;
  cleanMimeType?: string;
  reason?: 'empty_image' | 'invalid_mime' | 'empty_city' | 'empty_chain';
} {
  if (!city.trim()) {
    return { valid: false, reason: 'empty_city' };
  }
  if (!chain.trim()) {
    return { valid: false, reason: 'empty_chain' };
  }
  const rawBase64 = (imageBase64 ?? '').trim();
  if (!rawBase64) {
    return { valid: false, reason: 'empty_image' };
  }
  const dataPrefixMatch = rawBase64.match(/^data:([^;]+);base64,(.+)$/i);
  const cleanBase64 = (dataPrefixMatch ? dataPrefixMatch[2] : rawBase64).replace(/\s+/g, '');
  const resolvedMime = (mimeType?.trim() || dataPrefixMatch?.[1] || '').toLowerCase();

  if (!cleanBase64 || cleanBase64.length < 16) {
    return { valid: false, reason: 'empty_image' };
  }
  if (!resolvedMime.startsWith('image/')) {
    return { valid: false, reason: 'invalid_mime' };
  }

  return {
    valid: true,
    cleanBase64,
    cleanMimeType: resolvedMime,
  };
}

export function calculateBasketSummary(items: SavedGroceryItem[]): BasketSummary {
  let totalEstimatedNis = 0;
  let remainingEstimatedNis = 0;
  let boughtCount = 0;

  for (const item of items) {
    const price = Number.isFinite(item.estimatedPriceNis) && item.estimatedPriceNis > 0
      ? item.estimatedPriceNis
      : 0;
    totalEstimatedNis += price;
    if (item.bought) {
      boughtCount += 1;
    } else {
      remainingEstimatedNis += price;
    }
  }

  return {
    totalEstimatedNis: Math.round(totalEstimatedNis * 100) / 100,
    remainingEstimatedNis: Math.round(remainingEstimatedNis * 100) / 100,
    totalCount: items.length,
    boughtCount,
    remainingCount: items.length - boughtCount,
  };
}

export function createSavedItemKey(product: Pick<GroceryProduct, 'shelfNameHe' | 'brand'>, chain: string): string {
  return `${product.brand.trim().toLowerCase()}__${product.shelfNameHe.trim()}__${chain.trim().toLowerCase()}`;
}

export function isProductSaved(
  items: SavedGroceryItem[],
  product: Pick<GroceryProduct, 'id' | 'shelfNameHe' | 'brand'>,
  chain: string
): boolean {
  const key = createSavedItemKey(product, chain);
  return items.some(
    (existing) =>
      existing.productId === product.id ||
      createSavedItemKey({ shelfNameHe: existing.shelfNameHe, brand: existing.brand }, existing.chain) === key
  );
}

export function toggleSavedGroceryProduct(
  items: SavedGroceryItem[],
  product: GroceryProduct,
  chain: string,
  city: string,
  now = Date.now()
): { items: SavedGroceryItem[]; added: boolean } {
  const key = createSavedItemKey(product, chain);
  const existingIdx = items.findIndex(
    (existing) =>
      existing.productId === product.id ||
      createSavedItemKey({ shelfNameHe: existing.shelfNameHe, brand: existing.brand }, existing.chain) === key
  );

  if (existingIdx >= 0) {
    return {
      items: items.filter((_, idx) => idx !== existingIdx),
      added: false,
    };
  }

  const nextItem: SavedGroceryItem = {
    id: `item_${now}_${Math.random().toString(36).slice(2, 7)}`,
    productId: product.id,
    nameHe: product.nameHe,
    nameEn: product.nameEn,
    shelfNameHe: product.shelfNameHe,
    brand: product.brand,
    estimatedPriceNis: product.estimatedPriceNis,
    unitSize: product.unitSize,
    chain,
    city,
    healthScore: product.healthScore,
    sugarLevel: product.sugarLevel,
    bought: false,
    addedAt: now,
  };

  return {
    items: [nextItem, ...items],
    added: true,
  };
}

export function toggleSavedItemBought(items: SavedGroceryItem[], id: string): SavedGroceryItem[] {
  return items.map((item) => (item.id === id ? { ...item, bought: !item.bought } : item));
}

export function removeSavedGroceryItem(items: SavedGroceryItem[], id: string): SavedGroceryItem[] {
  return items.filter((item) => item.id !== id);
}

export function safeLoadFromStorage<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function extractReadableErrorMessage(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'Unexpected AI service error.';
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string }; message?: string };
      if (parsed.error?.message) return parsed.error.message;
      if (parsed.message) return parsed.message;
    } catch {
      // fall through to raw text
    }
  }
  return trimmed;
}

export function isTransientGeminiError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  return (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('timeout') ||
    lower.includes('econnreset')
  );
}

export function parseModelJson<T>(rawText: string | undefined): T {
  const text = (rawText ?? '').trim();
  if (!text) {
    throw new Error('Empty response received from AI model.');
  }
  const stripped = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(stripped) as T;
}
