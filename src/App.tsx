import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./styles/animations.css";
import "./components/mobile/MobileViews.css";

import type { ViewState, MobileViewState } from "./types/viewState";
import type { Project } from "./types/project";

import { preloadAllImages } from "./utils/preloadImages";
import { useMobileHeadingShine } from "./hooks/useMobileHeadingShine";
import { projects } from "./data/projects";

import HomeView from "./components/home/HomeView";
import AboutView from "./components/about/AboutView";
import PortfolioView from "./components/portfolio/PortfolioView";
import ContactView from "./components/contact/ContactView";
import ImpressumView from "./components/home/ImpressView";
import DatenschutzView from "./components/home/DatenschutzView";

import HomeViewMobile from "./components/mobile/HomeViewMobile";
import ProjectsViewMobile from "./components/mobile/ProjectsViewMobile";
import AboutViewMobile from "./components/mobile/AboutViewMobile";
import PortfolioViewMobile from "./components/mobile/PortfolioViewMobile";
import ContactViewMobile from "./components/mobile/ContactViewMobile";
import ImpressViewMobile from "./components/mobile/ImpressViewMobile";
import DatenschutzViewMobile from "./components/mobile/DatenschutzViewMobile";

import Overlay from "./components/shared/Overlay";
import Footer from "./components/shared/Footer";

interface MobileLocation {
  mobileView: MobileViewState;
  projectId?: Project["id"];
  portfolioOrigin: MobileViewState;
  contactOrigin: MobileViewState;
}

const mobileHome: MobileLocation = {
  mobileView: "home",
  portfolioOrigin: "home",
  contactOrigin: "home",
};

function App() {
  const [mobileLocation, setMobileLocation] = useState(mobileHome);
  const { mobileView, projectId, portfolioOrigin, contactOrigin } = mobileLocation;
  const mobileProject = projects.find(project => project.id === projectId);
  const mobileRoot = useRef<HTMLDivElement>(null);
  const navigationTimer = useRef<number | undefined>(undefined);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1000);

  const [isLeaving, setIsLeaving] =
    useState(false);

  const goBackMobile = () => {

    navigateMobile(portfolioOrigin);

  };

  const goBackContact = () => {

    navigateMobile(contactOrigin);

  };

    useEffect(() => {
    preloadAllImages();
    }, []);

    useEffect(() => {

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 1000);
      if (window.innerWidth > 1000 && navigationTimer.current !== undefined) {
        window.clearTimeout(navigationTimer.current);
        navigationTimer.current = undefined;
        setIsLeaving(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () =>
      window.removeEventListener("resize", handleResize);

  }, []);

  const navigateMobile = (nextView: MobileViewState, project?: Project) => {
    if (navigationTimer.current !== undefined) return;

    const destination: MobileLocation = {
      ...mobileLocation,
      mobileView: nextView,
      projectId: project?.id,
      portfolioOrigin: nextView === "portfolio" ? mobileView : portfolioOrigin,
      contactOrigin: nextView === "contact" ? mobileView : contactOrigin,
    };
    const navigate = () => {
      navigationTimer.current = undefined;
      window.history.pushState(destination, "");
      setMobileLocation(destination);
      setIsLeaving(false);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      navigate();
    } else {
      setIsLeaving(true);
      navigationTimer.current = window.setTimeout(navigate, 350);
    }
  };

  useMobileHeadingShine(mobileRoot, mobileView, isMobile && !isLeaving);

  useLayoutEffect(() => {
    if (mobileRoot.current) window.scrollTo(0, 0);
  }, [mobileLocation, isMobile]);

  useEffect(() => () => window.clearTimeout(navigationTimer.current), []);

  const [playHomeIntro, setPlayHomeIntro] = useState(true);

  const [activeOverlay, setActiveOverlay] =
    useState<ViewState | null>(null);

  const [selectedProject, setSelectedProject] =
    useState<Project | null>(null);

    useEffect(() => {

        window.history.replaceState(
            {
                ...mobileHome,
                overlay: null,
            },
            ""
        );

    }, []);

    useEffect(() => {

        const handlePopState = (event: PopStateEvent) => {
            if (navigationTimer.current !== undefined) {
                window.clearTimeout(navigationTimer.current);
                navigationTimer.current = undefined;
                setIsLeaving(false);
            }

            if (!event.state) {

                setMobileLocation(mobileHome);
                setActiveOverlay(null);
                setSelectedProject(null);

                return;
            }

            if (event.state.mobileView) {

                setMobileLocation({ ...mobileHome, ...event.state });

            }

            if ("overlay" in event.state) {

                setActiveOverlay(event.state.overlay);

            }

        };

        window.addEventListener("popstate", handlePopState);

        return () =>
            window.removeEventListener(
                "popstate",
                handlePopState
            );

    }, []);

const closeOverlay = () => {

    window.history.back();

};
  

  return isMobile ? (

  <div ref={mobileRoot} key={mobileView} className={`app-view ${isLeaving ? "view-leave" : ""}`}>

      {mobileView === "home" && (
        <HomeViewMobile
          playIntro={playHomeIntro}
          onIntroFinished={() => setPlayHomeIntro(false)}
          setMobileView={navigateMobile}
        />
      )}

      {mobileView === "about" && (
        <AboutViewMobile
            onNavigate={navigateMobile}
            onContact={() => navigateMobile("contact")}
        />
      )}

      {mobileView === "projects" && (
        <ProjectsViewMobile
          onNavigate={navigateMobile}
          onProjectSelect={project => navigateMobile("portfolio", project)}
                  />
      )}

      {mobileView === "portfolio" &&
        mobileProject && (
          <PortfolioViewMobile
            key={mobileProject.id}
            project={mobileProject}
            onBack={goBackMobile}
          />
        )}

        {mobileView === "contact" && (

            <ContactViewMobile
                onBack={goBackContact}
            />

      )}

      {mobileView === "impressum" && (

          <ImpressViewMobile
              onNavigate={navigateMobile}
          />

      )}

      {mobileView === "datenschutz" && (

          <DatenschutzViewMobile
              onNavigate={navigateMobile}
          />

      )}

      {mobileView === "home" && (

            <Footer
                mobile
                onImpressum={() => navigateMobile("impressum")}
                onDatenschutz={() => navigateMobile("datenschutz")}
            />

      )}

    </div>

  ) : (

    <>
      <HomeView
        onAbout={() => {

            window.history.pushState(
                {
                    overlay: "about",
                },
                ""
            );

            setActiveOverlay("about");

        }}
        onContact={() => {

            window.history.pushState(
                {
                    overlay: "contact",
                },
                ""
            );

            setActiveOverlay("contact");

        }}
        onProjectClick={(project) => {

            setSelectedProject(project);

            window.history.pushState(
                {
                    overlay: "portfolio",
                },
                ""
            );

            setActiveOverlay("portfolio");

        }}
      />

      <Footer
        onImpressum={() => {

            window.history.pushState(
                {
                    overlay: "impressum",
                },
                ""
            );

            setActiveOverlay("impressum");

        }}
        onDatenschutz={() => {

            window.history.pushState(
                {
                    overlay: "datenschutz",
                },
                ""
            );

            setActiveOverlay("datenschutz");

        }}
      />

      {activeOverlay === "about" && (
        <Overlay onClose={closeOverlay}>
          <AboutView />
        </Overlay>
      )}

      {activeOverlay === "contact" && (
        <Overlay size="contact" onClose={closeOverlay}>
          <ContactView />
        </Overlay>
      )}

      {activeOverlay === "portfolio" &&
        selectedProject && (
          <Overlay
              size="portfolio"
              onClose={closeOverlay}
          >
            <PortfolioView
              project={selectedProject}
            />
          </Overlay>
        )}

      {activeOverlay === "impressum" && (

          <Overlay
              size="legal"
              onClose={closeOverlay}
          >

              <ImpressumView />

          </Overlay>

      )}

      {activeOverlay === "datenschutz" && (

          <Overlay
              size="legal"
              onClose={closeOverlay}
          >

              <DatenschutzView />

          </Overlay>

      )}
    </>

  );
}

export default App;