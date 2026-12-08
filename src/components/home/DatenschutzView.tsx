import { useLanguage } from "../../i18n/context";
import "./DatenschutzView.css";

function DatenschutzView() {
  const { t, language } = useLanguage();
    return (
        <div className="legal-view">
            {language === "en" && <p className="legal-translation-note">{t("Englische Übersetzung. Maßgeblich ist die deutsche Originalfassung.")}</p>}

            <h1>{t("Datenschutzerklärung")}</h1>

            <h2>{t("1. Datenschutz auf einen Blick")}</h2>

            <p>
                {t("Der Schutz Ihrer personenbezogenen Daten ist mir ein wichtiges Anliegen. Nachfolgend erhalten Sie einen Überblick darüber, welche Daten beim Besuch dieser Website verarbeitet werden und welche Rechte Ihnen nach der Datenschutz-Grundverordnung (DSGVO) zustehen.")}</p>

            <h2>{t("2. Verantwortlicher")}</h2>

            <p>
                {t("Daniel Podjapolski")}<br />
                {t("Birkenstraße 8")}<br />
                {t("01169 Dresden")}<br />
                {t("Deutschland")}<br />
                {t("E-Mail: hello@dp-studio.dev")}</p>

            <h2>{t("3. Hosting")}</h2>

            <p>
                {t("Diese Website wird über")}{" "}<strong>{t("Cloudflare Pages")}</strong>{language === "de" ? " " : ""}{t("gehostet. Beim Aufruf der Website werden technisch notwendige Daten wie IP-Adresse, Browsertyp, Betriebssystem, Datum und Uhrzeit sowie weitere Verbindungsdaten verarbeitet, um den sicheren und fehlerfreien Betrieb der Website sicherzustellen.")}</p>

            <p>
                {t("Hosting-Anbieter:")}<br /><br />

                {t("Cloudflare, Inc.")}<br />
                {t("101 Townsend St.")}<br />
                {t("San Francisco, CA 94107")}<br />
                {t("USA")}<br /><br />

                {t("Cloudflare Germany GmbH")}<br />
                {t("Rosental 7, c/o Mindspace")}<br />
                {t("80331 München")}<br />
                {t("Deutschland")}</p>

            <p>
                {t("Mit dem Hosting-Anbieter besteht ein Vertrag zur Auftragsverarbeitung (AVV) gemäß Art. 28 DSGVO.")}</p>

            <h2>{t("4. Server-Log-Dateien")}</h2>

            <p>
                {t("Der Hosting-Anbieter erhebt und speichert automatisch Informationen in sogenannten Server-Log-Dateien. Hierzu gehören unter anderem:")}</p>

            <ul>
                <li>{t("IP-Adresse")}</li>
                <li>{t("Browsertyp und Browserversion")}</li>
                <li>{t("Betriebssystem")}</li>
                <li>{t("Datum und Uhrzeit des Zugriffs")}</li>
                <li>{t("Referrer-URL")}</li>
                <li>{t("Aufgerufene Seiten")}</li>
            </ul>

            <p>
                {t("Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO zur Sicherstellung eines störungsfreien und sicheren Betriebs der Website.")}</p>

            <h2>{t("5. Kontaktaufnahme")}</h2>

            <p>
                {t("Wenn Sie mich per E-Mail kontaktieren, werden die von Ihnen übermittelten personenbezogenen Daten ausschließlich zur Bearbeitung Ihrer Anfrage verarbeitet. Eine Weitergabe an Dritte erfolgt nicht, sofern keine gesetzliche Verpflichtung besteht.")}</p>

            <h2>{t("6. Ihre Rechte")}</h2>

            <p>
                {t("Ihnen stehen nach der DSGVO insbesondere folgende Rechte zu:")}</p>

            <ul>
                <li>{t("Auskunft über gespeicherte personenbezogene Daten")}</li>
                <li>{t("Berichtigung unrichtiger Daten")}</li>
                <li>{t("Löschung personenbezogener Daten")}</li>
                <li>{t("Einschränkung der Verarbeitung")}</li>
                <li>{t("Datenübertragbarkeit")}</li>
                <li>{t("Widerruf einer erteilten Einwilligung")}</li>
                <li>{t("Beschwerde bei einer zuständigen Datenschutzaufsichtsbehörde")}</li>
            </ul>

            <p>
                {t("Bei Fragen zum Datenschutz können Sie sich jederzeit über die oben genannte E-Mail-Adresse an mich wenden.")}</p>

            <h2>{t("7. SSL-/TLS-Verschlüsselung")}</h2>

            <p>
                {t("Diese Website nutzt aus Sicherheitsgründen eine SSL-/TLS-Verschlüsselung. Dadurch können Daten, die Sie an diese Website übermitteln, nicht von Dritten mitgelesen werden.")}</p>

            <h2>{t("8. Änderungen dieser Datenschutzerklärung")}</h2>

            <p>
                {t("Ich behalte mir vor, diese Datenschutzerklärung anzupassen, wenn dies aufgrund rechtlicher oder technischer Änderungen erforderlich wird. Es gilt jeweils die auf dieser Website veröffentlichte aktuelle Version.")}</p>

        </div>
    );
}

export default DatenschutzView;
