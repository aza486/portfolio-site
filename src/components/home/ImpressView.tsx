import { useLanguage } from "../../i18n/context";
import "./ImpressView.css";

function ImpressumView() {
  const { t, language } = useLanguage();
    return (
        <div className="legal-view">
            {language === "en" && <p className="legal-translation-note">{t("Englische Übersetzung. Maßgeblich ist die deutsche Originalfassung.")}</p>}

            <h1>{t("Impressum")}</h1>

            <h2>{t("Angaben gemäß § 5 TMG")}</h2>

            <p>
                {t("Daniel Podjapolski")}<br />
                {t("Birkenstraße 8")}<br />
                {t("01169 Dresden")}<br />
                {t("Deutschland")}</p>

            <h2>{t("Kontakt")}</h2>

            <p>
                {t("Telefon: +49 15905808384")}<br />
                {t("E-Mail: hello@dp-studio.dev")}</p>

            <h2>{t("Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV")}</h2>

            <p>
                {t("Daniel Podjapolski")}<br />
                {t("Birkenstraße 8")}<br />
                {t("01169 Dresden")}<br />
                {t("Deutschland")}</p>

            <h2>{t("Haftung für Inhalte")}</h2>

            <p>
                {t("Die Inhalte dieser Website wurden mit größtmöglicher Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann jedoch keine Gewähr übernommen werden.")}</p>

            <h2>{t("Haftung für Links")}</h2>

            <p>
                {t("Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte kein Einfluss besteht. Deshalb kann für diese fremden Inhalte keine Gewähr übernommen werden.")}</p>

            <h2>{t("Urheberrecht")}</h2>

            <p>
                {t("Die durch den Seitenbetreiber erstellten Inhalte und Werke auf dieser Website unterliegen dem deutschen Urheberrecht. Jede Art der Verwertung außerhalb der Grenzen des Urheberrechts bedarf der schriftlichen Zustimmung des jeweiligen Urhebers.")}</p>

        </div>
    );
}

export default ImpressumView;
