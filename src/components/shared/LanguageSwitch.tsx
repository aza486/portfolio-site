import { useLanguage } from '../../i18n/context';
import './LanguageSwitch.css';

export default function LanguageSwitch({ desktop = false }: { desktop?: boolean }) {
  const { language, setLanguage, t } = useLanguage();
  return <div className={`language-switch${desktop ? ' language-switch--desktop' : ''}`} role="group" aria-label={t('Sprache wählen')} data-language={language}>
    <span className="language-switch-active" aria-hidden="true" />
    <button type="button" lang="de" aria-label={t('Deutsch auswählen')} aria-pressed={language === 'de'} onClick={() => setLanguage('de')}><span>DE</span></button>
    <button type="button" lang="en" aria-label={t('Englisch auswählen')} aria-pressed={language === 'en'} onClick={() => setLanguage('en')}><span>EN</span></button>
  </div>;
}

