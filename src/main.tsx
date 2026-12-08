import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import LanguageProvider from './i18n/LanguageProvider'
import { readInitialLanguage } from './i18n/language'
import "./styles/global.css";
import "./styles/largeScreen.css";

document.documentElement.lang = readInitialLanguage();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider><App /></LanguageProvider>
  </StrictMode>,
)
