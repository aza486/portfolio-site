import { useLanguage } from "../../i18n/context";
import "./AboutViewMobile.css";

import AboutChat from "../about/AboutChat";
import TechStack from "../home/profile/TechStack";
import ProjectsCarousel from "./ProjectsCarousel";
import InteractionHint from "./InteractionHint";

import type { MobileViewState } from "../../types/viewState";

interface AboutViewMobileProps {
  onNavigate: (view: MobileViewState) => void;
  onContact: () => void;
}

function AboutViewMobile({
  onNavigate,
  onContact,
}: AboutViewMobileProps) {
  const { t } = useLanguage();

  return (

    <section className="about-mobile view-animation">

      <button
        className="mobile-close"
        aria-label={t("Über mich schließen")}
        onClick={() => onNavigate("home")}
      >
        ✕
      </button>

      <h2 className="cursor-shine cursor-shine--mint">{t("Über mich")}</h2>

      <AboutChat mobile />

      <section className="mobile-techstack">

        <div className="mobile-techstack-heading">
          <h2 className="cursor-shine cursor-shine--mint">{t("Techstack")}</h2>
          <InteractionHint variant="techstack" />
        </div>

        <TechStack
          showTitle={false}
        />

      </section>

      <section className="mobile-projects">

        <h2 className="cursor-shine cursor-shine--mint">{t("Projekte")}</h2>

        <ProjectsCarousel
          onProjectClick={() => onNavigate("projects")}
        />

      </section>

      <button
          className="contact-button-mobile"
          onClick={onContact}
      >
          {t("Kontakt →")}</button>

    </section>



  );

}

export default AboutViewMobile;
