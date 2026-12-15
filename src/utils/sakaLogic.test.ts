import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBasketSummary,
  extractReadableErrorMessage,
  formatNis,
  getDirectionForLanguage,
  getHealthScoreTier,
  isProductSaved,
  isTransientGeminiError,
  parseModelJson,
  removeSavedGroceryItem,
  safeLoadFromStorage,
  toggleSavedGroceryProduct,
  toggleSavedItemBought,
  validateGrocerySearchInput,
  validateProductImagePayload,
} from './sakaLogic';
import type { GroceryProduct, SavedGroceryItem } from '../types/saka';

const sampleProduct: GroceryProduct = {
  id: 'prod-1',
  nameHe: 'יוגורט ביו טבעי 1.5%',
  nameEn: 'Plain Bio Yogurt 1.5%',
  shelfNameHe: 'תנובה יוגורט ביו טבעי',
  brand: 'Tnuva',
  estimatedPriceNis: 14.9,
  unitSize: '850g',
  healthScore: 92,
  sugarLevel: 'low',
  sugarGramsPer100g: 4.1,
  caloriesPer100g: 52,
  naturalRating: 5,
  highlightsHe: ['ללא תוספת סוכר'],
  highlightsEn: ['No added sugar'],
  whyChosenHe: 'מחיר משתלם לליטר ורכיבים טבעיים בלבד.',
  whyChosenEn: 'Great price per 100g with 100% natural dairy ingredients.',
  badgeType: 'best_overall',
};

test('getDirectionForLanguage maps Hebrew to rtl and English to ltr', () => {
  assert.equal(getDirectionForLanguage('he'), 'rtl');
  assert.equal(getDirectionForLanguage('en'), 'ltr');
});

test('formatNis formats numbers with shekel symbol and 2 decimals', () => {
  assert.equal(formatNis(14.9), '₪14.90');
  assert.equal(formatNis(-5), '₪0.00');
});

test('getHealthScoreTier returns expected tiers', () => {
  assert.equal(getHealthScoreTier(85), 'excellent');
  assert.equal(getHealthScoreTier(65), 'good');
  assert.equal(getHealthScoreTier(45), 'moderate');
});

test('validateGrocerySearchInput catches empty required fields', () => {
  assert.deepEqual(validateGrocerySearchInput('', 'Tel Aviv', 'Shufersal'), {
    valid: false,
    reason: 'empty_query',
  });
  assert.deepEqual(validateGrocerySearchInput('yogurt', '   ', 'Shufersal'), {
    valid: false,
    reason: 'empty_city',
  });
  assert.deepEqual(validateGrocerySearchInput('yogurt', 'Tel Aviv', ''), {
    valid: false,
    reason: 'empty_chain',
  });
  assert.deepEqual(validateGrocerySearchInput('yogurt', 'Tel Aviv', 'Shufersal'), {
    valid: true,
  });
});

test('toggleSavedGroceryProduct adds, detects, and removes item cleanly', () => {
  const initial: SavedGroceryItem[] = [];
  const addedResult = toggleSavedGroceryProduct(initial, sampleProduct, 'Rami Levy', 'Tel Aviv', 1000);
  assert.equal(addedResult.added, true);
  assert.equal(addedResult.items.length, 1);
  assert.equal(isProductSaved(addedResult.items, sampleProduct, 'Rami Levy'), true);

  const removedResult = toggleSavedGroceryProduct(
    addedResult.items,
    sampleProduct,
    'Rami Levy',
    'Tel Aviv',
    2000
  );
  assert.equal(removedResult.added, false);
  assert.equal(removedResult.items.length, 0);
});

test('calculateBasketSummary computes totals, bought counts, and remaining NIS', () => {
  const items: SavedGroceryItem[] = [
    {
      id: '1',
      productId: 'p1',
      nameHe: 'מוצר א',
      nameEn: 'Item A',
      shelfNameHe: 'מוצר א',
      brand: 'BrandA',
      estimatedPriceNis: 12.5,
      unitSize: '500g',
      chain: 'Shufersal',
      city: 'Haifa',
      healthScore: 90,
      sugarLevel: 'low',
      bought: false,
      addedAt: 1,
    },
    {
      id: '2',
      productId: 'p2',
      nameHe: 'מוצר ב',
      nameEn: 'Item B',
      shelfNameHe: 'מוצר ב',
      brand: 'BrandB',
      estimatedPriceNis: 7.4,
      unitSize: '200g',
      chain: 'Shufersal',
      city: 'Haifa',
      healthScore: 80,
      sugarLevel: 'low',
      bought: true,
      addedAt: 2,
    },
  ];

  const summary = calculateBasketSummary(items);
  assert.equal(summary.totalEstimatedNis, 19.9);
  assert.equal(summary.remainingEstimatedNis, 12.5);
  assert.equal(summary.totalCount, 2);
  assert.equal(summary.boughtCount, 1);
  assert.equal(summary.remainingCount, 1);

  const toggled = toggleSavedItemBought(items, '1');
  assert.equal(calculateBasketSummary(toggled).remainingCount, 0);

  const afterRemove = removeSavedGroceryItem(toggled, '2');
  assert.equal(afterRemove.length, 1);
});

test('safeLoadFromStorage handles corrupted JSON gracefully', () => {
  assert.deepEqual(safeLoadFromStorage('{bad json', ['fallback']), ['fallback']);
  assert.deepEqual(safeLoadFromStorage('["ok"]', ['fallback']), ['ok']);
});

test('extractReadableErrorMessage unwraps nested Gemini JSON errors', () => {
  const nested = JSON.stringify({
    error: { code: 503, message: 'This model is currently experiencing high demand.', status: 'UNAVAILABLE' },
  });
  assert.equal(
    extractReadableErrorMessage(nested),
    'This model is currently experiencing high demand.'
  );
  assert.equal(extractReadableErrorMessage('Plain failure'), 'Plain failure');
});

test('isTransientGeminiError detects 503 and high demand errors', () => {
  assert.equal(isTransientGeminiError(new Error('{"error":{"code":503,"status":"UNAVAILABLE"}}')), true);
  assert.equal(isTransientGeminiError(new Error('API_KEY_INVALID')), false);
});

test('parseModelJson strips markdown fences cleanly', () => {
  assert.deepEqual(parseModelJson<{ ok: boolean }>('```json\n{"ok":true}\n```'), { ok: true });
});

test('validateProductImagePayload validates MIME, base64 prefix stripping, and location', () => {
  assert.deepEqual(
    validateProductImagePayload('', 'image/jpeg', 'Tel Aviv', 'Shufersal'),
    { valid: false, reason: 'empty_image' }
  );
  assert.deepEqual(
    validateProductImagePayload('AAAAAAAAAAAAAAAAAAAA', 'application/pdf', 'Tel Aviv', 'Shufersal'),
    { valid: false, reason: 'invalid_mime' }
  );
  assert.deepEqual(
    validateProductImagePayload('data:image/png;base64,QUFBQUFBQUFBQUFBQUFBQQ==', undefined, 'Tel Aviv', 'Shufersal'),
    {
      valid: true,
      cleanBase64: 'QUFBQUFBQUFBQUFBQUFBQQ==',
      cleanMimeType: 'image/png',
    }
  );
});
