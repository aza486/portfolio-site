import { useLanguage } from "../../i18n/context";
import { desktopProjects } from "../../data/projects";
import type { Project } from "../../types/project";

import DesktopProjectCarousel from "./DesktopProjectCarousel";

import "./ProjectSidebar.css";

interface ProjectSidebarProps {
  timeline?: number;
  onProjectClick: (project: Project) => void;
}

function ProjectSidebar({
  timeline,
  onProjectClick,
}: ProjectSidebarProps) {
  const { t } = useLanguage();

  const visible =
  timeline === undefined
    ? true
    : timeline >= 7;

  return (
    <aside
      className={`project-sidebar ${
        visible
          ? "project-sidebar-show"
          : "project-sidebar-hidden"
      }`}
    >
      <h2 className="cursor-shine cursor-shine--mint">{t("Projekte")}</h2>

      <DesktopProjectCarousel projects={desktopProjects} onProjectClick={onProjectClick} active={visible} introComplete={timeline === undefined || timeline >= 9} />
    </aside>
  );
}

export default ProjectSidebar;
