import { useLanguage } from "../../i18n/context";
import "./ContactView.css";
import ContactItem from "./ContactItem";
import bananaPortrait from "../../assets/profile/banana.webp";

import {
  FaGithub,
  FaLinkedin,
} from "react-icons/fa";

import { MdEmail } from "react-icons/md";
import { IoCall } from "react-icons/io5";

function ContactView() {
  const { t } = useLanguage();
  return (
    <section className="contact-view">

      <div className="contact-content">

        <div className="contact-left">

          <h2>{t("Kontakt")}</h2>

          <div className="contact-list">

            <ContactItem
              icon={<FaGithub />}
              title={t("GitHub")}
              value="github.com/aza486"
              href="https://github.com/aza486"
            />

            <ContactItem
              icon={<FaLinkedin />}
              title={t("LinkedIn")}
              value="linkedin.com/in/daniel-podjapolski"
              href="https://www.linkedin.com/in/daniel-podjapolski-615447424/"
            />

            <ContactItem
              icon={<MdEmail />}
              title={t("E-Mail")}
              value="hello@dp-studio.dev"
              href="mailto:hello@dp-studio.dev"
            />

            <ContactItem
              icon={<IoCall />}
              title={t("Telefon")}
              value="+49 1590 5808384"
              href="tel:+4915905808384"
            />

          </div>

        </div>

        <div className="contact-right" />

      </div>

      <img
        src={bananaPortrait}
        alt={t("Daniel mit Banane")}
        className="contact-portrait"
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />

    </section>
  );
}

export default ContactView;
