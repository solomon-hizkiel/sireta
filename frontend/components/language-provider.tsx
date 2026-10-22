"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { t } from "@/lib/i18n";
import { isLanguage } from "@/lib/utils";
import type { Language } from "@/types";

const KEY = "sireta.lang";

interface I18nValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(KEY);
    if (isLanguage(stored)) setLanguageState(stored);
  }, []);

  const setLanguage = (next: Language) => {
    setLanguageState(next);
    window.localStorage.setItem(KEY, next);
    document.documentElement.lang = next === "am" ? "am" : next;
  };

  const value = useMemo<I18nValue>(
    () => ({
      language,
      setLanguage,
      t: (key: string) => t(language, key),
    }),
    [language],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within LanguageProvider");
  return ctx;
}
