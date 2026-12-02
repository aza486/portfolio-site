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

  return (

    <section className="about-mobile view-animation">

      <button
        className="mobile-close"
        aria-label="Über mich schließen"
        onClick={() => onNavigate("home")}
      >
        ✕
      </button>

      <h2 className="cursor-shine cursor-shine--mint">Über mich</h2>

      <AboutChat mobile />

      <section className="mobile-techstack">

        <div className="mobile-techstack-heading">
          <h2 className="cursor-shine cursor-shine--mint">Techstack</h2>
          <InteractionHint variant="techstack" />
        </div>

        <TechStack
          showTitle={false}
        />

      </section>

      <section className="mobile-projects">

        <h2 className="cursor-shine cursor-shine--mint">Projekte</h2>

        <ProjectsCarousel
          onProjectClick={() => onNavigate("projects")}
        />

      </section>

      <button
          className="contact-button-mobile"
          onClick={onContact}
      >
          Kontakt →
      </button>

    </section>



  );

}

export default AboutViewMobile;