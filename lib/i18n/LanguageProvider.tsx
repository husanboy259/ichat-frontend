'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { translations, type LanguageCode, type TranslationKey } from './translations';

const STORAGE_KEY = 'ichat_lang';

interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Server har doim 'uz' bilan chizadi. Brauzer ochilgach saqlangan til qo'yiladi —
  // shuning uchun useState emas, useEffect ichida o'qiymiz (hydration xatosi bo'lmasin).
  const [lang, setLangState] = useState<LanguageCode>('uz');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && saved in translations) {
        setLangState(saved as LanguageCode);
        document.documentElement.lang = saved;
      }
    } catch {
      // Maxfiy rejimda localStorage o'qib bo'lmasligi mumkin — 'uz' bilan davom etamiz
    }
  }, []);

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // saqlay olmasak ham, joriy sahifada til o'zgaradi
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translations[lang][key] ?? translations.uz[key] ?? key,
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useT() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useT() faqat <LanguageProvider> ichida ishlaydi');
  }
  return ctx;
}
