import { useLanguage } from "../../i18n/context";
import type { Project } from "../../types/project";

import "./ProjectCard.css";

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}

function ProjectCard({
  project,
  onClick,
}: ProjectCardProps) {
  const { t, content } = useLanguage();
  return (
    <button
      type="button"
      className="project-card"
      data-project-id={project.id}
      onClick={onClick}
      aria-label={`${t("Projekt öffnen")}: ${content(project.title)}`}
    >
      <div className="project-card-image">
        <img
          src={project.images[0].src}
          alt={content(project.images[0].title)}
        />

        <div className="project-card-overlay">
          <h3>{content(project.title)}</h3>
        </div>
      </div>
    </button>
  );
}

export default ProjectCard;
