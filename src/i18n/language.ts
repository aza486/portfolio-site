export type Language = 'de' | 'en';
export const LANGUAGE_STORAGE_KEY = 'portfolio-language';

export function resolveLanguage(saved: string | null, browserLanguage: string): Language {
  if (saved === 'de' || saved === 'en') return saved;
  return /^de(?:-|$)/i.test(browserLanguage) ? 'de' : 'en';
}

export function readInitialLanguage(): Language {
  let saved: string | null = null;
  try { saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY); } catch { /* Storage may be disabled. */ }
  return resolveLanguage(saved, window.navigator.languages?.[0] ?? window.navigator.language ?? '');
}
