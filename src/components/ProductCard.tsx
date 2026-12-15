import React from 'react';
import { Award, Bookmark, Check, Leaf, Sprout, Tag, TrendingDown } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { GroceryProduct, Language, ProductBadgeType } from '../types/saka';
import { formatNis, getHealthScoreTier } from '../utils/sakaLogic';

interface ProductCardProps {
  product: GroceryProduct;
  lang: Language;
  t: Translations;
  isBestMatch?: boolean;
  isSaved: boolean;
  onToggleSave: (product: GroceryProduct) => void;
}

function getBadgeIcon(badgeType: ProductBadgeType): React.ReactNode {
  switch (badgeType) {
    case 'best_overall':
      return <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'low_sugar':
      return <Leaf className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'natural_100':
      return <Sprout className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'best_price':
      return <TrendingDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'high_protein':
      return <Tag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    default:
      return <Leaf className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  lang,
  t,
  isBestMatch = false,
  isSaved,
  onToggleSave,
}) => {
  const displayName = lang === 'he' ? product.nameHe : product.nameEn;
  const highlights = lang === 'he' ? product.highlightsHe : product.highlightsEn;
  const whyChosen = lang === 'he' ? product.whyChosenHe : product.whyChosenEn;
  const badgeText = t.badges[product.badgeType] || t.badges.best_overall;
  const scoreTier = getHealthScoreTier(product.healthScore);
  const sugarLabel = t.sugarLevels[product.sugarLevel] || t.sugarLevels.moderate;

  const sugarColorClass =
    product.sugarLevel === 'low'
      ? 'text-[#15803D]'
      : product.sugarLevel === 'moderate'
        ? 'text-amber-700'
        : 'text-rose-700';

  return (
    <article
      className={`rounded-2xl bg-white p-5 sm:p-6 flex flex-col justify-between transition-shadow ${
        isBestMatch
          ? 'border-2 border-[#22C55E] shadow-md'
          : 'border border-slate-200 shadow-sm hover:shadow-md'
      }`}
    >
      <div>
        {/* Header Row: Single clear badge + Price */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap ${
              isBestMatch
                ? 'bg-[#15803D] text-white'
                : 'bg-[#DCFCE7] text-[#15803D]'
            }`}
          >
            {getBadgeIcon(product.badgeType)}
            <span>{isBestMatch ? t.bestOverallLabel : badgeText}</span>
          </span>

          <div className="text-end shrink-0">
            <div className="font-num text-xl sm:text-2xl font-bold text-[#15803D] tabular-nums leading-none">
              {formatNis(product.estimatedPriceNis)}
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">{product.unitSize}</div>
          </div>
        </div>

        {/* Brand & Title */}
        <p className="text-xs font-medium text-slate-500 mb-1">{product.brand}</p>
        <h3 className="font-display text-lg font-bold text-[#0F172A] leading-snug mb-3">
          {displayName}
        </h3>

        {/* Hebrew Shelf Name helper for Olim & in-store navigation */}
        <div className="rounded-xl bg-[#F7FBF8] px-3.5 py-2.5 mb-4">
          <div className="text-[11px] font-medium text-slate-500 mb-0.5">{t.shelfNameLabel}</div>
          <div className="text-sm font-semibold text-[#0F172A]">
            <bdi dir="rtl">{product.shelfNameHe}</bdi>
          </div>
        </div>

        {/* Health Score Meter */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs font-medium mb-1.5">
            <span className="text-slate-600">{t.healthScoreLabel}</span>
            <span className="font-num font-bold text-[#15803D] tabular-nums">
              {product.healthScore}/100
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                scoreTier === 'excellent'
                  ? 'bg-[#22C55E]'
                  : scoreTier === 'good'
                    ? 'bg-emerald-400'
                    : 'bg-amber-400'
              }`}
              style={{ width: `${Math.min(100, Math.max(5, product.healthScore))}%` }}
            />
          </div>
        </div>

        {/* Clean Unboxed Nutrition Specs Grid */}
        <dl className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 text-center mb-4">
          <div>
            <dt className="text-[11px] text-slate-500">{t.sugarLabel}</dt>
            <dd className={`text-xs sm:text-sm font-semibold mt-0.5 ${sugarColorClass}`}>
              {sugarLabel}
              <span className="block font-num text-[11px] text-slate-500 font-normal tabular-nums">
                {product.sugarGramsPer100g}g / 100g
              </span>
            </dd>
          </div>
          <div className="border-x border-slate-100 px-1">
            <dt className="text-[11px] text-slate-500">{t.caloriesLabel}</dt>
            <dd className="font-num text-xs sm:text-sm font-semibold text-[#0F172A] mt-0.5 tabular-nums">
              {product.caloriesPer100g} {t.caloriesUnit}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500">{t.naturalLabel}</dt>
            <dd className="font-num text-xs sm:text-sm font-semibold text-[#15803D] mt-0.5 tabular-nums">
              {product.naturalRating}/5
            </dd>
          </div>
        </dl>

        {/* Highlights as clean unboxed typographic line */}
        {highlights.length > 0 && (
          <p className="text-xs font-medium text-[#15803D] mb-2 leading-relaxed">
            {highlights.join(' · ')}
          </p>
        )}

        {/* Why chosen */}
        <p className="text-sm text-slate-600 leading-relaxed mb-5">
          <span className="font-semibold text-[#0F172A]">{t.whyChosenLabel}: </span>
          {whyChosen}
        </p>
      </div>

      {/* Save Action Button */}
      <button
        type="button"
        onClick={() => onToggleSave(product)}
        aria-pressed={isSaved}
        className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
          isSaved
            ? 'bg-[#DCFCE7] text-[#15803D] border border-[#22C55E] hover:bg-emerald-100'
            : 'bg-[#15803D] text-white hover:bg-[#166534]'
        }`}
      >
        {isSaved ? (
          <>
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.savedInList}</span>
          </>
        ) : (
          <>
            <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.saveToList}</span>
          </>
        )}
      </button>
    </article>
  );
};
