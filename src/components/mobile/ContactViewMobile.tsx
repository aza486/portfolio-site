import { useLanguage } from "../../i18n/context";
import "./ContactViewMobile.css";

import portrait from "../../assets/profile/banana.webp";

import {
  FaGithub,
  FaLinkedin,
  FaEnvelope,
  FaPhone,
} from "react-icons/fa";

import ContactItemMobile from "./ContactItemMobile";

interface ContactViewMobileProps {
  onBack: () => void;
}

function ContactViewMobile({
  onBack,
}: ContactViewMobileProps) {
  const { t } = useLanguage();

  return (

    <section className="contact-mobile view-animation">

      <button
        className="mobile-close"
        aria-label={t("Kontakt schließen")}
        onClick={onBack}
      >
        ✕
      </button>

      <h2 className="cursor-shine cursor-shine--mint">{t("Kontakt")}</h2>

      <div className="contact-mobile-list">

        <ContactItemMobile
          icon={<FaGithub />}
          title={t("GitHub")}
          subtitle="github.com/aza486"
          href="https://github.com/aza486"
        />

        <ContactItemMobile
          icon={<FaLinkedin />}
          title={t("LinkedIn")}
          subtitle="linkedin.com/in/daniel-podjapolski"
          href="https://www.linkedin.com/in/daniel-podjapolski-615447424/"
        />

        <ContactItemMobile
          icon={<FaEnvelope />}
          title={t("E-Mail")}
          subtitle="hello@dp-studio.dev"
          href="mailto:hello@dp-studio.dev"
        />

        <ContactItemMobile
          icon={<FaPhone />}
          title={t("Telefon")}
          subtitle="+49 1590 5808384"
          href="tel:+4915905808384"
        />

      </div>

      <img
        src={portrait}
        alt={t("Daniel")}
        className="contact-mobile-portrait"
      />

    </section>

  );

}

export default ContactViewMobile;
