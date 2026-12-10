import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  SUPPORTED_LOCALES,
  TRANSLATIONS,
  type Locale,
  type TranslationKey,
} from './translations';

const LANG_STORAGE_KEY = 'wearview.lang';

function isLocale(value: string | null | undefined): value is Locale {
  return typeof value === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

function normalizeLangTag(tag: string): Locale | null {
  const base = tag.trim().toLowerCase().split(/[-_]/)[0];
  return isLocale(base) ? base : null;
}

export function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';

  try {
    const param = new URLSearchParams(window.location.search).get('lang');
    const fromParam = param ? normalizeLangTag(param) : null;
    if (fromParam) return fromParam;
  } catch {
    // ignore malformed search
  }

  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    // ignore unavailable storage
  }

  if (typeof navigator !== 'undefined') {
    const candidates = Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language
        ? [navigator.language]
        : [];
    for (const tag of candidates) {
      const matched = normalizeLangTag(tag);
      if (matched) return matched;
    }
  }

  return 'en';
}

let activeLocale: Locale = detectInitialLocale();

export function getLocale(): Locale {
  return activeLocale;
}

export function formatTranslation(
  locale: Locale,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  let text = TRANSLATIONS[locale][key] ?? TRANSLATIONS.en[key];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

export function t(key: TranslationKey, vars?: Record<string, string | number>): string {
  return formatTranslation(activeLocale, key, vars);
}

function applyDocumentMeta(locale: Locale): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  document.title = formatTranslation(locale, 'meta.title');
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) {
    descMeta.setAttribute('content', formatTranslation(locale, 'meta.description'));
  }
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: activeLocale,
  setLocale: () => {},
  t,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(activeLocale);

  const setLocale = useCallback((next: Locale) => {
    activeLocale = next;
    setLocaleState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore unavailable storage
    }
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('lang')) {
        if (next === 'en') {
          url.searchParams.delete('lang');
        } else {
          url.searchParams.set('lang', next);
        }
        window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch {
      // ignore malformed URL or restricted history
    }
    applyDocumentMeta(next);
  }, []);

  useEffect(() => {
    activeLocale = locale;
    applyDocumentMeta(locale);
  }, [locale]);

  const translate = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) =>
      formatTranslation(locale, key, vars),
    [locale],
  );

  return React.createElement(
    I18nContext.Provider,
    { value: { locale, setLocale, t: translate } },
    children,
  );
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
