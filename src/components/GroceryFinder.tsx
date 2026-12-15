import React, { useRef, useState } from 'react';
import { AlertCircle, Camera, ImagePlus, Leaf, MapPin, Search, Store, X } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type {
  GroceryProduct,
  GrocerySearchResult,
  Language,
  SavedGroceryItem,
} from '../types/saka';
import {
  GROCERY_BANNER_IMAGE_PATH,
  ISRAELI_CHAINS,
  ISRAELI_CITIES,
  QUICK_STAPLES,
  buildSampleGroceryResult,
} from '../data/israeliPresets';
import { compressImageFileToBase64 } from '../utils/imageUtils';
import { isProductSaved, validateGrocerySearchInput } from '../utils/sakaLogic';
import { ProductCard } from './ProductCard';

interface GroceryFinderProps {
  lang: Language;
  t: Translations;
  selectedCity: string;
  selectedChain: string;
  onChangeCity: (cityId: string) => void;
  onChangeChain: (chainId: string) => void;
  savedItems: SavedGroceryItem[];
  onToggleSaveProduct: (product: GroceryProduct, chainName: string, cityName: string) => void;
}

export const GroceryFinder: React.FC<GroceryFinderProps> = ({
  lang,
  t,
  selectedCity,
  selectedChain,
  onChangeCity,
  onChangeChain,
  savedItems,
  onToggleSaveProduct,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMode, setLoadingMode] = useState<'text' | 'image' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<GrocerySearchResult | null>(null);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);
  const [scannedImagePreview, setScannedImagePreview] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const cityObj = ISRAELI_CITIES.find((c) => c.id === selectedCity) ?? ISRAELI_CITIES[0];
  const chainObj = ISRAELI_CHAINS.find((c) => c.id === selectedChain) ?? ISRAELI_CHAINS[0];

  const activeCityName = lang === 'he' ? cityObj.nameHe : cityObj.nameEn;
  const activeChainName = lang === 'he' ? chainObj.nameHe : chainObj.nameEn;

  async function runSearch(searchTerm: string) {
    const check = validateGrocerySearchInput(searchTerm, cityObj.nameEn, chainObj.nameEn);
    if (!check.valid) {
      setValidationError(
        check.reason === 'empty_query' ? t.validationEmptyQuery : t.validationEmptyLocation
      );
      return;
    }

    setValidationError(null);
    setErrorMsg(null);
    setScannedImagePreview(null);
    setLoading(true);
    setLoadingMode('text');

    try {
      const res = await fetch('/api/grocery/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchTerm.trim(),
          city: `${cityObj.nameEn} (${cityObj.nameHe})`,
          chain: `${chainObj.nameEn} (${chainObj.nameHe})`,
        }),
      });

      const data = (await res.json()) as GrocerySearchResult & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || t.errorTitle);
        return;
      }

      setResult(data);
    } catch {
      setErrorMsg(
        lang === 'he'
          ? 'שגיאת תקשורת מול השרת. נסו שוב בעוד רגע.'
          : 'Network error while reaching the server. Please try again.'
      );
    } finally {
      setLoading(false);
      setLoadingMode(null);
    }
  }

  async function runImageSearch(base64: string, mimeType: string) {
    setValidationError(null);
    setErrorMsg(null);
    setLoading(true);
    setLoadingMode('image');

    try {
      const res = await fetch('/api/grocery/search-by-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          city: `${cityObj.nameEn} (${cityObj.nameHe})`,
          chain: `${chainObj.nameEn} (${chainObj.nameHe})`,
        }),
      });

      const data = (await res.json()) as GrocerySearchResult & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || t.errorTitle);
        return;
      }

      setResult(data);
    } catch {
      setErrorMsg(
        lang === 'he'
          ? 'שגיאת תקשורת מול השרת. נסו שוב בעוד רגע.'
          : 'Network error while reaching the server. Please try again.'
      );
    } finally {
      setLoading(false);
      setLoadingMode(null);
    }
  }

  async function handleProductFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setValidationError(null);
    setErrorMsg(null);
    setLoading(true);
    setLoadingMode('image');

    try {
      const compressed = await compressImageFileToBase64(file);
      setScannedImagePreview(compressed.previewUrl);
      await runImageSearch(compressed.base64, compressed.mimeType);
    } catch {
      setLoading(false);
      setLoadingMode(null);
      setErrorMsg(t.invalidImageError);
    }
  }

  function handleClearPhoto() {
    setScannedImagePreview(null);
    if (result?.searchMode === 'image') {
      setResult(null);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runSearch(query);
  }

  function handleLoadSample() {
    setValidationError(null);
    setErrorMsg(null);
    setScannedImagePreview(null);
    setQuery(lang === 'he' ? 'יוגורט' : 'Yogurt');
    setResult(buildSampleGroceryResult(activeCityName, activeChainName));
  }

  return (
    <div className="space-y-8">
      {/* Hero + Search Form Container */}
      <section className="rounded-3xl bg-white border border-emerald-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
            <h1
              className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] leading-tight mb-3 ${
                lang === 'en' ? 'text-balance' : ''
              }`}
            >
              {t.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 max-w-2xl">
              {t.heroSubtitle}
            </p>

            {/* Search & Location Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="saka-city-select"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                    <span>{t.cityLabel}</span>
                  </label>
                  <select
                    id="saka-city-select"
                    value={selectedCity}
                    onChange={(e) => onChangeCity(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F7FBF8] px-3.5 py-2 text-sm font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#15803D] focus:border-[#15803D]"
                  >
                    {ISRAELI_CITIES.map((city) => (
                      <option key={city.id} value={city.id}>
                        {lang === 'he' ? city.nameHe : city.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="saka-chain-select"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    <Store className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                    <span>{t.chainLabel}</span>
                  </label>
                  <select
                    id="saka-chain-select"
                    value={selectedChain}
                    onChange={(e) => onChangeChain(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F7FBF8] px-3.5 py-2 text-sm font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#15803D] focus:border-[#15803D]"
                  >
                    {ISRAELI_CHAINS.map((chain) => (
                      <option key={chain.id} value={chain.id}>
                        {lang === 'he'
                          ? `${chain.nameHe} · ${chain.priceNoteHe}`
                          : `${chain.nameEn} · ${chain.priceNoteEn}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="saka-product-search"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.searchLabel}
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="saka-product-search"
                      type="search"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      placeholder={t.searchPlaceholder}
                      className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-white ps-10 pe-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#15803D] focus:border-[#15803D]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  >
                    <Leaf className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{loading && loadingMode === 'text' ? t.searchingButton : t.searchButton}</span>
                  </button>
                </div>
              </div>

              {/* Camera & Photo Upload Product Match */}
              <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="text-xs font-medium text-slate-600">{t.photoHintLabel}</span>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleProductFileSelected}
                    className="hidden"
                    tabIndex={-1}
                    aria-hidden="true"
                    data-testid="product-camera-input"
                  />
                  <input
                    ref={uploadInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProductFileSelected}
                    className="hidden"
                    tabIndex={-1}
                    aria-hidden="true"
                    data-testid="product-upload-input"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => cameraInputRef.current?.click()}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F7FBF8] hover:bg-[#DCFCE7] disabled:opacity-60 border border-emerald-200 text-xs sm:text-sm font-semibold text-[#15803D] transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  >
                    <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.takePhotoButton}</span>
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => uploadInputRef.current?.click()}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#F7FBF8] disabled:opacity-60 border border-slate-200 text-xs sm:text-sm font-semibold text-[#0F172A] transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  >
                    <ImagePlus className="w-4 h-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                    <span>{t.uploadPhotoButton}</span>
                  </button>
                </div>
              </div>

              {validationError && (
                <p role="alert" className="text-xs font-medium text-rose-700 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{validationError}</span>
                </p>
              )}
            </form>

            {/* Quick Staples & Sample Preview */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">{t.quickPicksLabel}</span>
              {QUICK_STAPLES.map((staple) => {
                const label = lang === 'he' ? staple.queryHe : staple.queryEn;
                return (
                  <button
                    key={staple.id}
                    type="button"
                    onClick={() => {
                      setQuery(label);
                      runSearch(label);
                    }}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-[#F7FBF8] hover:bg-[#DCFCE7] border border-emerald-100 text-xs font-medium text-[#15803D] transition-colors whitespace-nowrap"
                  >
                    {label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleLoadSample}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap underline-offset-2 hover:underline"
              >
                {t.trySampleSearch}
              </button>
            </div>
          </div>

          {/* Visual Showcase Panel */}
          <div className="lg:col-span-5 bg-[#F7FBF8] relative min-h-[200px] lg:min-h-full border-t lg:border-t-0 lg:border-s border-emerald-100">
            {!bannerImgFailed ? (
              <img
                src={GROCERY_BANNER_IMAGE_PATH}
                alt={
                  lang === 'he'
                    ? 'ירקות טריים, יוגורט ולחם מחיטה מלאה'
                    : 'Fresh Mediterranean produce, plain yogurt, and whole grain bread'
                }
                referrerPolicy="no-referrer"
                onError={() => setBannerImgFailed(true)}
                className="w-full h-full object-cover min-h-[220px]"
              />
            ) : (
              <div className="w-full h-full min-h-[220px] bg-gradient-to-br from-[#DCFCE7] to-[#F7FBF8] flex items-center justify-center p-6 text-center">
                <div>
                  <p className="font-display text-lg font-bold text-[#15803D]">{t.brandName}</p>
                  <p className="text-sm text-slate-600 mt-1">{t.tagline}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* API Error Alert */}
      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 border border-rose-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-rose-900">{t.errorTitle}</h2>
              <p className="text-sm text-rose-800 mt-0.5">{errorMsg}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLoadSample}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-rose-200 text-xs font-semibold text-rose-900 hover:bg-rose-100 transition-colors whitespace-nowrap"
            >
              {t.trySampleSearch}
            </button>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-rose-700 hover:text-rose-900"
            >
              {t.dismissError}
            </button>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div aria-live="polite" className="space-y-4">
          {loadingMode === 'image' && (
            <div className="flex items-center gap-3 rounded-2xl bg-[#F7FBF8] border border-emerald-200 px-4 py-3 text-sm font-semibold text-[#15803D]">
              {scannedImagePreview && (
                <img
                  src={scannedImagePreview}
                  alt=""
                  className="w-11 h-11 rounded-xl object-cover shrink-0 bg-white"
                />
              )}
              <span>{t.searchingPhotoButton}</span>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-2xl bg-white border border-emerald-100 p-6 space-y-4 animate-pulse"
              >
                <div className="h-5 w-28 bg-emerald-100 rounded-lg" />
                <div className="h-6 w-3/4 bg-slate-100 rounded-lg" />
                <div className="h-14 w-full bg-[#F7FBF8] rounded-xl" />
                <div className="h-2 w-full bg-slate-100 rounded-full" />
                <div className="h-20 w-full bg-slate-50 rounded-xl" />
                <div className="h-11 w-full bg-emerald-100 rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results View */}
      {!loading && result && (
        <section aria-live="polite" className="space-y-6">
          {result.searchMode === 'image' && (scannedImagePreview || result.detectedProductHe) && (
            <div className="rounded-2xl bg-[#F7FBF8] border border-emerald-200 p-3.5 sm:p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {scannedImagePreview && (
                  <img
                    src={scannedImagePreview}
                    alt={lang === 'he' ? result.detectedProductHe : result.detectedProductEn}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 bg-white"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#15803D]">{t.identifiedFromPhotoLabel}</p>
                  <p className="text-sm sm:text-base font-bold text-[#0F172A] truncate">
                    {lang === 'he' ? result.detectedProductHe : result.detectedProductEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearPhoto}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-200 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.clearPhotoButton}</span>
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-100">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                {result.searchMode === 'image'
                  ? `${lang === 'he' ? result.detectedProductHe || result.query : result.detectedProductEn || result.query} — ${activeChainName} (${activeCityName})`
                  : `${result.query} — ${activeChainName} (${activeCityName})`}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {lang === 'he' ? result.priceDisclaimerHe : result.priceDisclaimerEn}
              </p>
            </div>
          </div>

          {/* Best Overall Match (Featured) */}
          <div>
            <ProductCard
              product={result.bestMatch}
              lang={lang}
              t={t}
              isBestMatch
              isSaved={isProductSaved(savedItems, result.bestMatch, activeChainName)}
              onToggleSave={(prod) => onToggleSaveProduct(prod, activeChainName, activeCityName)}
            />
          </div>

          {/* Alternatives Grid */}
          {result.alternatives.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                {t.alternativesTitle}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {result.alternatives.map((alt) => (
                  <ProductCard
                    key={alt.id}
                    product={alt}
                    lang={lang}
                    t={t}
                    isSaved={isProductSaved(savedItems, alt, activeChainName)}
                    onToggleSave={(prod) => onToggleSaveProduct(prod, activeChainName, activeCityName)}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Empty State before first search */}
      {!loading && !result && !errorMsg && (
        <section className="rounded-2xl bg-white border border-emerald-100 p-8 text-center">
          <h2 className="font-display text-lg font-bold text-[#0F172A] mb-1.5">
            {t.emptyFinderTitle}
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto mb-4">{t.emptyFinderDesc}</p>
          <p className="text-xs text-slate-500">{t.priceEstimateNote}</p>
        </section>
      )}
    </div>
  );
};
