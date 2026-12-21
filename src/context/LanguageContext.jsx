'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LOCALE, detectBrowserLocale, getLocaleMeta, isSupportedLocale, normalizeLocale, SUPPORTED_LOCALES } from '@/i18n/config';
import { translate } from '@/i18n';

const STORAGE_KEY = 'em_lang';
const COOKIE_KEY = 'em_lang';

const LanguageContext = createContext(null);

function readCookieLocale() {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)em_lang=([^;]+)/);
  if (!match) return null;
  const decoded = decodeURIComponent(match[1]);
  return isSupportedLocale(decoded) ? decoded.trim().toLowerCase() : null;
}

function writeCookieLocale(code) {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_KEY}=${encodeURIComponent(code)}; path=/; max-age=31536000; SameSite=Lax`;
}

export function LanguageProvider({ children, initialLocale = null }) {
  const [language, setLanguageState] = useState(
    initialLocale && isSupportedLocale(initialLocale) ? normalizeLocale(initialLocale) : DEFAULT_LOCALE
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && isSupportedLocale(saved)) {
        setLanguageState(normalizeLocale(saved));
        return;
      }
      const fromCookie = readCookieLocale();
      if (fromCookie) {
        setLanguageState(fromCookie);
        return;
      }
      const detected = detectBrowserLocale(DEFAULT_LOCALE);
      if (detected !== DEFAULT_LOCALE) {
        setLanguageState(detected);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    const meta = getLocaleMeta(language);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = meta.code;
      document.documentElement.dir = meta.dir;
    }
  }, [language]);

  const setLanguage = useCallback((code) => {
    const next = normalizeLocale(code);
    setLanguageState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
    writeCookieLocale(next);
  }, []);

  const t = useCallback((key, vars = null) => translate(key, language, vars), [language]);

  const value = useMemo(() => {
    const meta = getLocaleMeta(language);
    return {
      language: meta.code,
      locale: meta.code,
      bcp47: meta.bcp47,
      dir: meta.dir,
      languages: SUPPORTED_LOCALES,
      setLanguage,
      t,
    };
  }, [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    const meta = getLocaleMeta(DEFAULT_LOCALE);
    return {
      language: meta.code,
      locale: meta.code,
      bcp47: meta.bcp47,
      dir: meta.dir,
      languages: SUPPORTED_LOCALES,
      setLanguage: () => {},
      t: (key, vars = null) => translate(key, DEFAULT_LOCALE, vars),
    };
  }
  return ctx;
}
