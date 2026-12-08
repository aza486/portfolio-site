import { useSwiperAccessibility } from "../../i18n/useSwiperAccessibility";
import type { Swiper as SwiperInstance } from "swiper";
import { useLanguage } from "../../i18n/context";
import type { Project } from "../../types/project";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Pagination, Autoplay } from "swiper/modules";
import TechStack from "../home/profile/TechStack";
import { useEffect, useId, useRef, useState } from "react";
import { usePortfolioLayout } from "../../hooks/usePortfolioLayout";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "./PortfolioView.css";
interface PortfolioViewProps {
  project: Project;
}

function PortfolioView({ project }: PortfolioViewProps) {
  return <PortfolioContent key={project.id} project={project} />;
}

function PortfolioContent({ project }: PortfolioViewProps) {
  const { t, content } = useLanguage();
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const a11y = useSwiperAccessibility(swiper);
  const root = useRef<HTMLDivElement>(null);
  const footprint = useRef<HTMLDivElement>(null);
  const availableSpace = useRef<HTMLDivElement>(null);
  const paginationId = `portfolio-pagination-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const captionTimer = useRef<number | undefined>(undefined);
  usePortfolioLayout(root, footprint, availableSpace);
  const [activeSlide, setActiveSlide] = useState(0);
  const [animateCaption, setAnimateCaption] = useState(false);
  useEffect(() => {
    const initial = window.setTimeout(() => setAnimateCaption(true), 0);
    return () => {
      window.clearTimeout(initial);
      window.clearTimeout(captionTimer.current);
    };
  }, []);
  return (
    <div className="portfolio-view" ref={root}>

      <div className="portfolio-space-probe" ref={availableSpace} aria-hidden="true" inert />

      {/* Measure chrome at the smallest split gallery width. Keeping this probe
          independent of the actual gallery prevents mode/size oscillation. */}
      <div className="portfolio-gallery-footprint" ref={footprint} aria-hidden="true" inert>
        <div className="portfolio-pagination-footprint">
          {project.images.map((_, index) => <span key={index} />)}
        </div>
        <div className="portfolio-caption-footprint">
          {project.images.map((image, index) => <span key={index}>{content(image.title)}</span>)}
        </div>
      </div>

      {/* ---------- LEFT ---------- */}

      <section className="portfolio-left">

        <div className="portfolio-gallery">

          <Swiper
            modules={[A11y, Pagination, Autoplay]}
            onSwiper={setSwiper}
            a11y={a11y}
            className="portfolio-swiper"

            loop
            spaceBetween={20}
            pagination={{
              el: `#${paginationId}`,
              clickable: true,
            }}

            autoplay={{
              delay: 7000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}

            speed={700}

            onSlideChange={(swiper) => {

              setAnimateCaption(false);

              window.clearTimeout(captionTimer.current);
              captionTimer.current = window.setTimeout(() => {
                setActiveSlide(swiper.realIndex);
                setAnimateCaption(true);
              }, 120);

            }}


          >

            {project.images.map((image, index) => (

              <SwiperSlide key={index}>

                <div className="portfolio-image">

                  <img
                    src={image.src}
                    alt={content(image.title)}
                  />

                </div>

              </SwiperSlide>

            ))}

          </Swiper>

            <div className="portfolio-gallery-footer">

              <div className="portfolio-caption-sizer" aria-hidden="true" inert>
                {project.images.map((image, index) => <span key={index}>{content(image.title)}</span>)}
              </div>

              <div
                className={`portfolio-caption ${animateCaption ? "show" : ""}`}
              >
                {content(project.images[activeSlide]?.title)}
              </div>

            </div>

            <div id={paginationId} className="portfolio-pagination swiper-pagination" />

        </div>

      </section>

      {/* ---------- RIGHT ---------- */}

      <aside className="portfolio-sidebar" tabIndex={0} aria-label={`${t("Informationen zu")} ${content(project.title)}`}>
        <div className="portfolio-sidebar-content">

        <h2 className="portfolio-title">
          {content(project.title)}
        </h2>

        <section className="portfolio-description">
          <p>{content(project.shortDescription)}</p>
        </section>

        <section className="portfolio-section">

          <h3>{t("Meine Aufgaben")}</h3>

          <ul>
            {project.responsibilities.map((item) => (
              <li key={item}>{content(item)}</li>
            ))}
          </ul>

        </section>

        <section className="portfolio-section">

          <h3>{t("Features")}</h3>

          <ul>
            {project.features.map((item) => (
              <li key={item}>{content(item)}</li>
            ))}
          </ul>

        </section>

        <section className="portfolio-techstack">

          <h3>{t("Techstack")}</h3>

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

        </div>
      </aside>

    </div>
  );
}


export default PortfolioView;
