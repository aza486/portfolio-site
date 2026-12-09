import { useSwiperAccessibility } from "../../i18n/useSwiperAccessibility";
import { useLanguage } from "../../i18n/context";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Pagination } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import { useEffect, useState } from "react";

import "swiper/css";
import "swiper/css/pagination";
import "./ProjectsCarousel.css";

import { projects } from "../../data/projects";
import type { Project } from "../../types/project";

const FEATURED_ADVANCE_DELAY = 7000;
const FEATURED_VISIBILITY = .6;
const lastFeaturedIndex = projects.reduce((last, project, index) => project.featured ? index : last, -1);

interface ProjectsCarouselProps {
  onProjectClick: (project: Project) => void;
}

function ProjectsCarousel({ onProjectClick }: ProjectsCarouselProps) {
  const { content } = useLanguage();
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const a11y = useSwiperAccessibility(swiper, "project");

  useEffect(() => {
    if (!swiper || swiper.destroyed || lastFeaturedIndex < 0 || typeof IntersectionObserver === "undefined") return;

    const instance = swiper;
    const carousel = instance.el;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let initial = true;
    let manual = false;
    let automaticIndex = -1;
    let timer: number;
    let highlighted: HTMLElement | null = null;

    const eligible = () => visible && !manual && !motion.matches && !document.hidden && !swiper.destroyed;
    const clearHighlight = () => {
      highlighted?.removeAttribute("data-featured-highlight");
      highlighted = null;
    };
    const highlight = (index: number) => {
      clearHighlight();
      if (!projects[index]?.featured) return;
      highlighted = swiper.slides[index]?.querySelector(".mobile-project-image") ?? null;
      highlighted?.setAttribute("data-featured-highlight", "");
    };
    const schedule = () => {
      window.clearTimeout(timer);
      if (eligible() && swiper.activeIndex < lastFeaturedIndex) {
        timer = window.setTimeout(advance, FEATURED_ADVANCE_DELAY);
      }
    };
    function advance() {
      if (!eligible()) return;
      clearHighlight();
      automaticIndex = instance.activeIndex + 1;
      if (!instance.slideTo(automaticIndex)) {
        automaticIndex = -1;
        schedule();
      }
    }
    const onSettled = () => {
      if (eligible() && swiper.activeIndex === automaticIndex) highlight(automaticIndex);
      automaticIndex = -1;
      schedule();
    };
    const sync = () => {
      if (!eligible()) {
        automaticIndex = -1;
        clearHighlight();
      } else if (initial) {
        initial = false;
        highlight(swiper.activeIndex);
      }
      schedule();
    };
    const onManual = () => {
      manual = true;
      sync();
    };
    const onShineEnd = (event: AnimationEvent) => {
      if (event.animationName === "mobileFeaturedFrame" && event.target === highlighted) clearHighlight();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= FEATURED_VISIBILITY;
      sync();
    }, { threshold: FEATURED_VISIBILITY });

    observer.observe(carousel);
    carousel.addEventListener("pointerdown", onManual, true);
    carousel.addEventListener("click", onManual, true);
    carousel.addEventListener("focusin", onManual);
    carousel.addEventListener("animationend", onShineEnd);
    swiper.on("slideChangeTransitionEnd", onSettled);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      clearHighlight();
      carousel.removeEventListener("pointerdown", onManual, true);
      carousel.removeEventListener("click", onManual, true);
      carousel.removeEventListener("focusin", onManual);
      carousel.removeEventListener("animationend", onShineEnd);
      if (!swiper.destroyed) swiper.off("slideChangeTransitionEnd", onSettled);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [swiper]);

  return (
    <Swiper
      modules={[A11y, Pagination]}
      className="projects-carousel"
      slidesPerView={1}
      spaceBetween={20}
      pagination={{ clickable: true }}
      a11y={a11y}
      onSwiper={setSwiper}
    >
      {projects.map(project => (
        <SwiperSlide key={project.id}>
          <button
            className="projects-carousel-card"
            data-project-id={project.id}
            aria-label={content(project.title)}
            onClick={() => onProjectClick(project)}
          >
            <h3>{content(project.title)}</h3>
            <span className="mobile-project-image">
              <img src={project.images[0].src} alt="" />
              {project.featured && <span className="mobile-project-shine" aria-hidden="true" />}
            </span>
          </button>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}

export default ProjectsCarousel;
