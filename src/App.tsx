import React, { useEffect, useState } from 'react';
import { GroceryFinder } from './components/GroceryFinder';
import { Header } from './components/Header';
import { SavedListView } from './components/SavedListView';
import { TRANSLATIONS } from './i18n/translations';
import type { AppTab, GroceryProduct, Language, SavedGroceryItem } from './types/saka';
import {
  STORAGE_KEYS,
  getDirectionForLanguage,
  removeSavedGroceryItem,
  safeLoadFromStorage,
  toggleSavedGroceryProduct,
  toggleSavedItemBought,
} from './utils/sakaLogic';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'he';
    const stored = window.localStorage.getItem(STORAGE_KEYS.language);
    return stored === 'en' || stored === 'he' ? stored : 'he';
  });

  const [activeTab, setActiveTab] = useState<AppTab>('finder');

  const [selectedCity, setSelectedCity] = useState<string>(() => {
    if (typeof window === 'undefined') return 'tel-aviv';
    return window.localStorage.getItem(STORAGE_KEYS.selectedCity) || 'tel-aviv';
  });

  const [selectedChain, setSelectedChain] = useState<string>(() => {
    if (typeof window === 'undefined') return 'rami-levy';
    return window.localStorage.getItem(STORAGE_KEYS.selectedChain) || 'rami-levy';
  });

  const [savedItems, setSavedItems] = useState<SavedGroceryItem[]>(() => {
    if (typeof window === 'undefined') return [];
    return safeLoadFromStorage<SavedGroceryItem[]>(
      window.localStorage.getItem(STORAGE_KEYS.savedItems),
      []
    );
  });

  const t = TRANSLATIONS[lang];
  const dir = getDirectionForLanguage(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    window.localStorage.setItem(STORAGE_KEYS.language, lang);
  }, [lang, dir]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.selectedCity, selectedCity);
  }, [selectedCity]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.selectedChain, selectedChain);
  }, [selectedChain]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.savedItems, JSON.stringify(savedItems));
  }, [savedItems]);

  function handleToggleLanguage() {
    setLang((prev) => (prev === 'he' ? 'en' : 'he'));
  }

  function handleToggleSaveProduct(product: GroceryProduct, chainName: string, cityName: string) {
    setSavedItems((prev) => toggleSavedGroceryProduct(prev, product, chainName, cityName).items);
  }

  return (
    <div dir={dir} className="min-h-screen flex flex-col bg-[#F7FBF8] text-[#0F172A]">
      <Header
        lang={lang}
        t={t}
        activeTab={activeTab}
        savedCount={savedItems.length}
        onChangeTab={setActiveTab}
        onToggleLanguage={handleToggleLanguage}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-12">
        {activeTab === 'finder' && (
          <GroceryFinder
            lang={lang}
            t={t}
            selectedCity={selectedCity}
            selectedChain={selectedChain}
            onChangeCity={setSelectedCity}
            onChangeChain={setSelectedChain}
            savedItems={savedItems}
            onToggleSaveProduct={handleToggleSaveProduct}
          />
        )}

        {activeTab === 'saved' && (
          <SavedListView
            lang={lang}
            t={t}
            savedItems={savedItems}
            onToggleItemBought={(id) => setSavedItems((prev) => toggleSavedItemBought(prev, id))}
            onRemoveItem={(id) => setSavedItems((prev) => removeSavedGroceryItem(prev, id))}
            onClearItems={() => setSavedItems([])}
            onNavigateTab={setActiveTab}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-emerald-100 bg-white py-5">
        <div className="max-w-6xl mx-auto px-6 text-xs text-slate-500 flex items-center justify-between">
          <span>{t.footerNote}</span>
          <span className="font-medium text-[#15803D]">{t.tagline}</span>
        </div>
      </footer>
    </div>
  );
}
