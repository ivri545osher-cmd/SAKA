import React from 'react';
import { Search, ShoppingBasket, Trash2 } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { AppTab, Language, SavedGroceryItem } from '../types/saka';
import { calculateBasketSummary, formatNis } from '../utils/sakaLogic';

interface SavedListViewProps {
  lang: Language;
  t: Translations;
  savedItems: SavedGroceryItem[];
  onToggleItemBought: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onClearItems: () => void;
  onNavigateTab: (tab: AppTab) => void;
}

export const SavedListView: React.FC<SavedListViewProps> = ({
  lang,
  t,
  savedItems,
  onToggleItemBought,
  onRemoveItem,
  onClearItems,
  onNavigateTab,
}) => {
  const summary = calculateBasketSummary(savedItems);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <header>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mb-1.5">
          {t.savedTitle}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">{t.savedSubtitle}</p>
      </header>

      <section className="rounded-2xl bg-white border border-emerald-100 shadow-sm p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBasket className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              {t.shoppingBasketTitle}
            </h2>
          </div>

          {savedItems.length > 0 && (
            <button
              type="button"
              onClick={onClearItems}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.clearShoppingList}</span>
            </button>
          )}
        </div>

        {savedItems.length > 0 ? (
          <>
            <dl className="grid grid-cols-3 gap-3 py-3.5 px-4 rounded-xl bg-[#F7FBF8] mb-5">
              <div>
                <dt className="text-xs text-slate-600">{t.totalBasketLabel}</dt>
                <dd className="font-num text-lg sm:text-xl font-bold text-[#15803D] tabular-nums mt-0.5">
                  {formatNis(summary.totalEstimatedNis)}
                </dd>
              </div>
              <div className="border-x border-emerald-200/70 px-3">
                <dt className="text-xs text-slate-600">{t.remainingToBuyLabel}</dt>
                <dd className="font-num text-lg sm:text-xl font-bold text-[#0F172A] tabular-nums mt-0.5">
                  {formatNis(summary.remainingEstimatedNis)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-600">{t.itemsBoughtLabel}</dt>
                <dd className="font-num text-lg sm:text-xl font-bold text-[#0F172A] tabular-nums mt-0.5">
                  {summary.boughtCount}/{summary.totalCount}
                </dd>
              </div>
            </dl>

            <ul className="divide-y divide-slate-100">
              {savedItems.map((item) => {
                const displayName = lang === 'he' ? item.nameHe : item.nameEn;
                return (
                  <li key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="min-w-[44px] min-h-[44px] flex items-center justify-center -m-2">
                        <input
                          type="checkbox"
                          checked={item.bought}
                          onChange={() => onToggleItemBought(item.id)}
                          aria-label={`${t.markBoughtAria}: ${displayName}`}
                          className="w-5 h-5 rounded accent-[#15803D] cursor-pointer"
                        />
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold leading-snug ${
                            item.bought ? 'line-through text-slate-400' : 'text-[#0F172A]'
                          }`}
                        >
                          {displayName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          <bdi dir="rtl">{item.shelfNameHe}</bdi>
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {item.chain} · {item.city} · {item.unitSize}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-num text-sm font-bold tabular-nums ${
                          item.bought ? 'text-slate-400' : 'text-[#15803D]'
                        }`}
                      >
                        {formatNis(item.estimatedPriceNis)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`${t.removeItemAria}: ${displayName}`}
                        className="min-w-[40px] min-h-[40px] rounded-xl text-slate-400 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <div className="py-10 text-center">
            <h3 className="text-base font-bold text-[#0F172A] mb-1.5">{t.emptyShoppingTitle}</h3>
            <p className="text-sm text-slate-600 max-w-sm mx-auto mb-5">{t.emptyShoppingDesc}</p>
            <button
              type="button"
              onClick={() => onNavigateTab('finder')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>{t.goToFinderBtn}</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
