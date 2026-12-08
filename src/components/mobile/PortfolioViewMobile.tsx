import { useSwiperAccessibility } from "../../i18n/useSwiperAccessibility";
import { useLanguage } from "../../i18n/context";
import "./PortfolioViewMobile.css";

import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Pagination, Autoplay } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import "swiper/css/pagination";

import { useEffect, useState } from "react";

import TechStack from "../home/profile/TechStack";

import type { Project } from "../../types/project";

interface PortfolioViewMobileProps {
  project: Project;
  onBack: () => void;
}

function PortfolioViewMobile({
  project,
  onBack,
}: PortfolioViewMobileProps) {
  const { t, content } = useLanguage();

  const [activeIndex, setActiveIndex] = useState(0);
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const a11y = useSwiperAccessibility(swiper, "image");
  const multipleImages = project.images.length > 1;

  useEffect(() => {
    if (!swiper || swiper.destroyed || !multipleImages) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = typeof IntersectionObserver === "undefined";
    const sync = () => {
      if (swiper.destroyed) return;
      if (visible && !motion.matches && !document.hidden) {
        if (!swiper.autoplay.running) swiper.autoplay.start();
      } else if (swiper.autoplay.running) {
        swiper.autoplay.stop();
      }
    };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .4;
      sync();
    }, { threshold: .4 });
    observer?.observe(swiper.el);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      if (!swiper.destroyed && swiper.autoplay.running) swiper.autoplay.stop();
    };
  }, [swiper, multipleImages]);

  return (

    <section className="portfolio-mobile view-animation">

      <button
        className="mobile-close"
        aria-label={t("Projektdetail schließen")}
        onClick={onBack}
      >
        ✕
      </button>

      <h2 className="cursor-shine cursor-shine--copper">{content(project.title)}</h2>

      <Swiper
        modules={[A11y, Pagination, Autoplay]}
        className="portfolio-mobile-swiper"
        onSwiper={setSwiper}
        a11y={a11y}
        pagination={{
          clickable: true,
        }}
        autoplay={{
          enabled: false,
          delay: 7000,
          disableOnInteraction: false,
        }}
        loop={multipleImages}
        spaceBetween={20}
        onSlideChange={(swiper) =>
        setActiveIndex(swiper.realIndex)
        }
      >

        {project.images.map((image, index) => (

          <SwiperSlide key={index}>

            <div className="mobile-project-image">
              <img src={image.src} alt={content(image.title)} />
            </div>

          </SwiperSlide>

        ))}

      </Swiper>

      <div className="portfolio-mobile-caption">
        {content(project.images[activeIndex].title)}
      </div>

      <p className="portfolio-mobile-description">
        {content(project.shortDescription)}
      </p>

      <section className="portfolio-mobile-section">

        <h3 className="cursor-shine cursor-shine--mint">{t("Meine Aufgaben")}</h3>

        <ul>

          {project.responsibilities.map((item) => (

            <li key={item}>
              {content(item)}
            </li>

          ))}

        </ul>

      </section>

      <section className="portfolio-mobile-section">

        <h3 className="cursor-shine cursor-shine--mint">{t("Features")}</h3>

        <ul>

          {project.features.map((item) => (

            <li key={item}>
              {content(item)}
            </li>

          ))}

        </ul>

      </section>

      <section className="portfolio-mobile-techstack">

        <h3 className="cursor-shine cursor-shine--mint">{t("Techstack")}</h3>

        <TechStack
          compact
          showTitle={false}
          items={project.techIcons}
        />

      </section>

      {project.ctaUrl && (

        <a
          className="project-button"
          href={project.ctaUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {content(project.ctaLabel)}
        </a>

      )}

    </section>

  );

}

export default PortfolioViewMobile;
