import { useLanguage } from "../../i18n/context";
import "./ProjectsViewMobile.css";

import { projects } from "../../data/projects";

import type { MobileViewState } from "../../types/viewState";
import type { Project } from "../../types/project";

interface ProjectsViewMobileProps {
  onNavigate: (view: MobileViewState) => void;
  onProjectSelect: (project: Project) => void;
}

function ProjectsViewMobile({
  onNavigate,
  onProjectSelect,
}: ProjectsViewMobileProps) {
  const { t, content } = useLanguage();

  return (

    <section className="projects-mobile view-animation">

      <button
        className="mobile-close"
        aria-label={t("Projekte schließen")}
        onClick={() => onNavigate("home")}
      >
        ✕
      </button>

      <h2 className="cursor-shine cursor-shine--mint">{t("Projekte")}</h2>

      <div className="projects-mobile-list">

        {projects.map((project) => (

          <button
            key={project.id}
            className="project-mobile-card"
            data-project-id={project.id}
            onClick={() => onProjectSelect(project)}
          >

            <h3 className="cursor-shine cursor-shine--silver">{content(project.title)}</h3>

            <span className="mobile-project-image">
              <img src={project.images[0].src} alt={content(project.images[0].title)} />
            </span>

          </button>

        ))}

      </div>

    </section>

  );

}

export default ProjectsViewMobile;
