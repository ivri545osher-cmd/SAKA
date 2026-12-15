import React from 'react';
import { Languages, Search, ShoppingBag } from 'lucide-react';
import type { AppTab, Language } from '../types/saka';
import type { Translations } from '../i18n/translations';

interface HeaderProps {
  lang: Language;
  t: Translations;
  activeTab: AppTab;
  savedCount: number;
  onChangeTab: (tab: AppTab) => void;
  onToggleLanguage: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  t,
  activeTab,
  savedCount,
  onChangeTab,
  onToggleLanguage,
}) => {
  const navItems: Array<{ id: AppTab; label: string; shortLabel: string; icon: React.ReactNode }> = [
    {
      id: 'finder',
      label: t.tabFinder,
      shortLabel: t.tabFinderShort,
      icon: <Search className="w-5 h-5" aria-hidden="true" />,
    },
    {
      id: 'saved',
      label: t.tabSaved,
      shortLabel: t.tabSavedShort,
      icon: <ShoppingBag className="w-5 h-5" aria-hidden="true" />,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-emerald-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand mark & tagline */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="w-9 h-9 rounded-xl bg-[#15803D] flex items-center justify-center text-white shadow-sm shrink-0"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 10h14l-1.3 8.5a2 2 0 0 1-2 1.7H8.3a2 2 0 0 1-2-1.7L5 10Z"
                />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 10V7a3 3 0 0 1 6 0v3" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 13.5c1.6 0 2.5 1 2.5 2.5-1.6 0-2.5-1-2.5-2.5Z" />
              </svg>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#15803D] whitespace-nowrap">
                {t.brandName}
              </span>
              <span className="text-[11px] text-slate-600 font-medium whitespace-nowrap hidden sm:block mt-0.5">
                {t.tagline}
              </span>
            </div>
          </div>

          {/* Zone 2: Desktop tabs */}
          <nav
            aria-label={lang === 'he' ? 'ניווט ראשי' : 'Primary navigation'}
            className="hidden md:flex items-center gap-6"
            role="tablist"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeTab(item.id)}
                  className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-md px-1 ${
                    active ? 'text-[#15803D] font-semibold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'saved' && savedCount > 0 && (
                    <span className="font-num text-xs font-semibold text-[#15803D] tabular-nums">
                      ({savedCount})
                    </span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-0 h-0.5 bg-[#15803D] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Prominent Hebrew / English Toggle */}
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={lang === 'he' ? 'Switch language to English' : 'החלף שפה לעברית'}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-emerald-200 bg-[#F7FBF8] hover:bg-[#DCFCE7] text-[#15803D] text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
          >
            <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.switchLangLabel}</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label={lang === 'he' ? 'ניווט תחתון' : 'Mobile navigation'}
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-emerald-100 grid grid-cols-2 items-center px-2"
        role="tablist"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                active ? 'text-[#15803D] font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.id === 'saved' && savedCount > 0 && (
                  <span className="font-num absolute -top-1.5 -end-3 min-w-[18px] h-[18px] px-1 rounded-full bg-[#15803D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {savedCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-tight truncate max-w-[100px]">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
