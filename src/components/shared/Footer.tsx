import { useLanguage } from "../../i18n/context";
import "./Footer.css";

interface FooterProps {
    onImpressum: () => void;
    onDatenschutz: () => void;
    mobile?: boolean;
}

function Footer({
    onImpressum,
    onDatenschutz,
    mobile = false,
}: FooterProps) {
  const { t } = useLanguage();

    return (

        <footer className={`footer ${mobile ? "footer-mobile" : ""}`}>

            <button onClick={onImpressum}>
                {t("Impressum")}</button>

            <button onClick={onDatenschutz}>
                {t("Datenschutz")}</button>

        </footer>

    );

}

export default Footer;
