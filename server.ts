import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  extractReadableErrorMessage,
  isTransientGeminiError,
  parseModelJson,
  validateProductImagePayload,
} from './src/utils/sakaLogic.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '15mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type GeminiContentInput =
  | string
  | {
      parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      >;
    };

async function generateJsonWithFallback<T>(
  ai: GoogleGenAI,
  params: {
    contents: GeminiContentInput;
    responseSchema: Record<string, unknown>;
  }
): Promise<T> {
  const attempts: Array<{ model: string; useLowThinking: boolean; delayBeforeMs: number }> = [
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayBeforeMs: 0 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayBeforeMs: 0 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayBeforeMs: 600 },
  ];

  let lastError: unknown;

  for (const attempt of attempts) {
    if (attempt.delayBeforeMs > 0) {
      await sleep(attempt.delayBeforeMs);
    }
    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents: params.contents,
        config: {
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
          ...(attempt.useLowThinking
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      });
      return parseModelJson<T>(response.text);
    } catch (err) {
      lastError = err;
      if (!isTransientGeminiError(err)) {
        throw err;
      }
    }
  }

  throw lastError;
}

function normalizeProduct(raw: Record<string, unknown>, fallbackId: string): Record<string, unknown> {
  const sugar = String(raw.sugarLevel ?? 'moderate').toLowerCase();
  const sugarLevel = sugar === 'low' || sugar === 'moderate' || sugar === 'high' ? sugar : 'moderate';
  const badge = String(raw.badgeType ?? 'best_overall').toLowerCase();
  const validBadges = new Set(['best_overall', 'low_sugar', 'natural_100', 'best_price', 'high_protein']);
  const badgeType = validBadges.has(badge) ? badge : 'best_overall';

  return {
    ...raw,
    id: String(raw.id || fallbackId),
    estimatedPriceNis: Number(raw.estimatedPriceNis) > 0 ? Number(raw.estimatedPriceNis) : 12.9,
    healthScore: Math.min(100, Math.max(1, Math.round(Number(raw.healthScore) || 75))),
    naturalRating: Math.min(5, Math.max(1, Math.round(Number(raw.naturalRating) || 4))),
    sugarGramsPer100g: Math.max(0, Number(raw.sugarGramsPer100g) || 0),
    caloriesPer100g: Math.max(0, Math.round(Number(raw.caloriesPer100g) || 0)),
    sugarLevel,
    badgeType,
    highlightsHe: Array.isArray(raw.highlightsHe) ? raw.highlightsHe : [],
    highlightsEn: Array.isArray(raw.highlightsEn) ? raw.highlightsEn : [],
  };
}

function mapGeminiError(err: unknown): { status: number; message: string; code: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const readable = extractReadableErrorMessage(raw);
  const lower = raw.toLowerCase();

  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      message: 'AI usage quota reached. Please try again shortly or check your API key quota in Settings > Secrets.',
    };
  }
  if (lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'Gemini API key is invalid or unauthorized. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
    return {
      status: 503,
      code: 'MODEL_UNAVAILABLE',
      message: 'The AI service is temporarily busy. Please try searching again in a few seconds.',
    };
  }
  if (lower.includes('404') || lower.includes('not_found')) {
    return {
      status: 502,
      code: 'MODEL_NOT_FOUND',
      message: 'Requested Gemini model could not be reached right now.',
    };
  }
  return {
    status: 500,
    code: 'AI_ERROR',
    message: readable || 'Unexpected error communicating with Gemini AI.',
  };
}

const groceryProductSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    nameHe: { type: Type.STRING },
    nameEn: { type: Type.STRING },
    shelfNameHe: { type: Type.STRING },
    brand: { type: Type.STRING },
    estimatedPriceNis: { type: Type.NUMBER },
    unitSize: { type: Type.STRING },
    healthScore: { type: Type.INTEGER },
    sugarLevel: { type: Type.STRING },
    sugarGramsPer100g: { type: Type.NUMBER },
    caloriesPer100g: { type: Type.INTEGER },
    naturalRating: { type: Type.INTEGER },
    highlightsHe: { type: Type.ARRAY, items: { type: Type.STRING } },
    highlightsEn: { type: Type.ARRAY, items: { type: Type.STRING } },
    whyChosenHe: { type: Type.STRING },
    whyChosenEn: { type: Type.STRING },
    badgeType: { type: Type.STRING },
  },
  required: [
    'id',
    'nameHe',
    'nameEn',
    'shelfNameHe',
    'brand',
    'estimatedPriceNis',
    'unitSize',
    'healthScore',
    'sugarLevel',
    'sugarGramsPer100g',
    'caloriesPer100g',
    'naturalRating',
    'highlightsHe',
    'highlightsEn',
    'whyChosenHe',
    'whyChosenEn',
    'badgeType',
  ],
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY?.trim()) });
});

app.post('/api/grocery/search', async (req, res) => {
  const { query, city, chain } = req.body as {
    query?: string;
    city?: string;
    chain?: string;
  };

  if (!query?.trim() || !city?.trim() || !chain?.trim()) {
    return res.status(400).json({
      error: 'Missing required fields: query, city, and chain are required.',
      code: 'VALIDATION_ERROR',
    });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to run live AI searches, or use the Sample button to explore.',
      code: 'MISSING_API_KEY',
    });
  }

  try {
    const prompt = `
You are SAKA, an expert Israeli nutritionist and smart grocery shopper helping youth/adults aged 16+ and new immigrants (Olim) in Israel.
The user is shopping at "${chain}" in "${city}", Israel, and searching for: "${query.trim()}".

Recommend:
1) bestMatch: The single best overall healthy + affordable real product typically sold on Israeli supermarket shelves at "${chain}" (balancing lowest estimated price in NIS ₪ and highest nutritional quality: low sugar, natural ingredients, sensible calories).
2) alternatives: 3 runner-up real Israeli products (e.g., high protein, ultra-low sugar, plant-based, or budget-value pick).

Important rules:
- Use authentic Israeli brands and private labels sold in Israel (such as תנובה/Tnuva, שטראוס/Strauss, טרה/Tara, יטבתה/Yotvata, אסם/Osem, אנג׳ל/Angel, ברמן/Berman, אחלה/Achla, שופרסל/Shufersal, רמי לוי/Rami Levy, יד מרדכי, מולר, אלפרו, etc.).
- shelfNameHe MUST be the realistic Hebrew product label as printed on an Israeli supermarket shelf so an Oleh can recognize it in-store.
- Provide BOTH natural Hebrew (He) and clear English (En) fields for names, highlights (2-3 short items), and whyChosen.
- estimatedPriceNis must be a realistic Israeli retail price in ₪ (NIS) matching "${chain}" pricing style.
- healthScore is an integer 1-100; naturalRating is an integer 1-5; sugarLevel is strictly one of "low", "moderate", "high"; badgeType is strictly one of "best_overall", "low_sugar", "natural_100", "best_price", "high_protein".
- Make priceDisclaimerHe and priceDisclaimerEn clearly state that prices in ₪ are AI estimates based on typical chain pricing.
`;

    const parsed = await generateJsonWithFallback<{
      bestMatch: Record<string, unknown>;
      alternatives?: Array<Record<string, unknown>>;
      priceDisclaimerHe?: string;
      priceDisclaimerEn?: string;
    }>(ai, {
      contents: prompt,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          query: { type: Type.STRING },
          city: { type: Type.STRING },
          chain: { type: Type.STRING },
          priceDisclaimerHe: { type: Type.STRING },
          priceDisclaimerEn: { type: Type.STRING },
          bestMatch: groceryProductSchema,
          alternatives: {
            type: Type.ARRAY,
            items: groceryProductSchema,
          },
        },
        required: [
          'query',
          'city',
          'chain',
          'priceDisclaimerHe',
          'priceDisclaimerEn',
          'bestMatch',
          'alternatives',
        ],
      },
    });

    return res.json({
      ...parsed,
      bestMatch: normalizeProduct(parsed.bestMatch ?? {}, `best-${Date.now()}`),
      alternatives: Array.isArray(parsed.alternatives)
        ? parsed.alternatives.map((alt, idx) => normalizeProduct(alt, `alt-${Date.now()}-${idx}`))
        : [],
      query: query.trim(),
      city: city.trim(),
      chain: chain.trim(),
      searchMode: 'text',
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    return res.status(mapped.status).json({ error: mapped.message, code: mapped.code });
  }
});

app.post('/api/grocery/search-by-image', async (req, res) => {
  const { imageBase64, mimeType, city, chain } = req.body as {
    imageBase64?: string;
    mimeType?: string;
    city?: string;
    chain?: string;
  };

  const validation = validateProductImagePayload(imageBase64, mimeType, city ?? '', chain ?? '');
  if (!validation.valid || !validation.cleanBase64 || !validation.cleanMimeType) {
    return res.status(400).json({
      error:
        validation.reason === 'invalid_mime'
          ? 'Unsupported image format. Please upload a JPG, PNG, or WebP photo.'
          : 'Missing required fields: a valid product image, city, and chain are required.',
      code: 'VALIDATION_ERROR',
    });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to run live AI photo searches.',
      code: 'MISSING_API_KEY',
    });
  }

  try {
    const prompt = `
You are SAKA, an expert Israeli nutritionist and smart grocery shopper helping youth/adults aged 16+ and new immigrants (Olim) in Israel.
The user took or uploaded a photo of a grocery product and is shopping at "${chain!.trim()}" in "${city!.trim()}", Israel.

Analyze the product shown in the image and do two things:
1) Identify what product (or food category if packaging is partial/generic) is shown in the photo:
   - detectedProductHe: Short clear product description in Hebrew (e.g., "מעדן שוקולד ממותק" or "יוגורט טבעי" or "דגני בוקר מתוקים").
   - detectedProductEn: Short clear product description in English (e.g., "Sweetened Chocolate Pudding" or "Plain Bio Yogurt").
   - query: Short category/search label (e.g., "מעדן / יוגורט דומה").
2) Recommend SIMILAR products typically sold on Israeli supermarket shelves at "${chain!.trim()}" that are healthier and affordable:
   - bestMatch: The single best healthier + affordable similar Israeli supermarket alternative (balancing lowest estimated price in NIS ₪ and highest nutritional quality: lower sugar, cleaner natural ingredients, sensible calories).
   - alternatives: 3 additional similar real Israeli products in the same food category (e.g., ultra-low sugar, high protein, natural ingredients, or budget-value pick).

Important rules:
- Use authentic Israeli brands and private labels sold in Israel (such as תנובה/Tnuva, שטראוס/Strauss, טרה/Tara, יטבתה/Yotvata, אסם/Osem, אנג׳ל/Angel, ברמן/Berman, אחלה/Achla, שופרסל/Shufersal, רמי לוי/Rami Levy, יד מרדכי, מולר, אלפרו, etc.).
- shelfNameHe MUST be the realistic Hebrew product label as printed on an Israeli supermarket shelf so an Oleh can recognize it in-store.
- Provide BOTH natural Hebrew (He) and clear English (En) fields for names, highlights (2-3 short items), and whyChosen.
- estimatedPriceNis must be a realistic Israeli retail price in ₪ (NIS) matching "${chain!.trim()}" pricing style.
- healthScore is an integer 1-100; naturalRating is an integer 1-5; sugarLevel is strictly one of "low", "moderate", "high"; badgeType is strictly one of "best_overall", "low_sugar", "natural_100", "best_price", "high_protein".
- Make priceDisclaimerHe and priceDisclaimerEn clearly state that prices in ₪ are AI estimates based on typical chain pricing.
`;

    const parsed = await generateJsonWithFallback<{
      query?: string;
      detectedProductHe?: string;
      detectedProductEn?: string;
      bestMatch: Record<string, unknown>;
      alternatives?: Array<Record<string, unknown>>;
      priceDisclaimerHe?: string;
      priceDisclaimerEn?: string;
    }>(ai, {
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: validation.cleanMimeType,
              data: validation.cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          query: { type: Type.STRING },
          detectedProductHe: { type: Type.STRING },
          detectedProductEn: { type: Type.STRING },
          city: { type: Type.STRING },
          chain: { type: Type.STRING },
          priceDisclaimerHe: { type: Type.STRING },
          priceDisclaimerEn: { type: Type.STRING },
          bestMatch: groceryProductSchema,
          alternatives: {
            type: Type.ARRAY,
            items: groceryProductSchema,
          },
        },
        required: [
          'query',
          'detectedProductHe',
          'detectedProductEn',
          'city',
          'chain',
          'priceDisclaimerHe',
          'priceDisclaimerEn',
          'bestMatch',
          'alternatives',
        ],
      },
    });

    return res.json({
      ...parsed,
      bestMatch: normalizeProduct(parsed.bestMatch ?? {}, `img-best-${Date.now()}`),
      alternatives: Array.isArray(parsed.alternatives)
        ? parsed.alternatives.map((alt, idx) => normalizeProduct(alt, `img-alt-${Date.now()}-${idx}`))
        : [],
      query: (parsed.query || parsed.detectedProductHe || 'Similar Healthy Match').trim(),
      detectedProductHe: (parsed.detectedProductHe || 'מוצר שצולם').trim(),
      detectedProductEn: (parsed.detectedProductEn || 'Photographed product').trim(),
      city: city!.trim(),
      chain: chain!.trim(),
      searchMode: 'image',
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    return res.status(mapped.status).json({ error: mapped.message, code: mapped.code });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SAKA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
