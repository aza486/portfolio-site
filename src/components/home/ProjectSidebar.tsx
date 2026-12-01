import { projects } from "../../data/projects";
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
      <h2 className="cursor-shine cursor-shine--mint">Projekte</h2>

      <DesktopProjectCarousel projects={projects} onProjectClick={onProjectClick} active={visible} />
    </aside>
  );
}

export default ProjectSidebar;
