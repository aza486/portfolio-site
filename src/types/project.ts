import type { TechStackItem } from "../data/techStack";

export interface ProjectImage {

  src: string;

  title: string;

}

export interface Project {
  id: string;
  featured?: boolean;

  title: string;

  shortDescription: string;

  responsibilities: string[];

  features: string[];

  techIcons: TechStackItem[];

  images: ProjectImage[];

  ctaLabel?: string;

  ctaUrl?: string;
}
