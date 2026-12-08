import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { LanguageContext } from './context';
import { LANGUAGE_STORAGE_KEY, readInitialLanguage } from './language';
import type { Language } from './language';
import { catalogs } from './messages';
import type { MessageKey } from './messages';

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState(readInitialLanguage);
  const setLanguage = useCallback((next: Language) => {
    try { window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next); } catch { /* Keep in-memory selection usable. */ }
    updateLanguage(next);
  }, []);
  const value = useMemo(() => {
    const t = (key: MessageKey) => catalogs[language][key];
    // Data retains its German source copy and stable references. Coverage is tested.
    const content = (source = '') => Object.hasOwn(catalogs[language], source) ? t(source as MessageKey) : source;
    return { language, setLanguage, t, content };
  }, [language, setLanguage]);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.title = 'Daniel Podjapolski - Designer & Developer | DP Studio';
    const metadata: Record<string, string> = {
      'name="description"': value.t('Designer & Developer aus Deutschland mit Fokus auf UI/UX, Frontend-Entwicklung und Automatisierung. Entdecke Projekte, Erfahrungen und Technologien von Daniel Podjapolski.'),
      'property="og:description"': value.t('Design trifft Entwicklung. Portfolio von Daniel Podjapolski mit Projekten aus Frontend, UI/UX und Automatisierung.'),
      'name="twitter:description"': value.t('Portfolio von Daniel Podjapolski.'),
      'property="og:locale"': language === 'de' ? 'de_DE' : 'en_GB',
    };
    for (const [selector, text] of Object.entries(metadata)) document.querySelector(`meta[${selector}]`)?.setAttribute('content', text);
  }, [language, value]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
