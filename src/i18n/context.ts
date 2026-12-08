import { createContext, useContext } from 'react';
import type { Language } from './language';
import type { MessageKey } from './messages';

export interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: MessageKey) => string;
  content: (source: string | undefined) => string;
}

export const LanguageContext = createContext<LanguageState | null>(null);
export function useLanguage(): LanguageState {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage requires LanguageProvider');
  return context;
}
