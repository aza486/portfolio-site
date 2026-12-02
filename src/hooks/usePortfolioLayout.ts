import { useLayoutEffect } from "react";
import type { RefObject } from "react";
import { portfolioLayout } from "../components/portfolio/portfolioLayout";

export function usePortfolioLayout(root: RefObject<HTMLDivElement | null>, footprint: RefObject<HTMLDivElement | null>, availableSpace: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const element = root.current;
    const probe = footprint.current;
    const space = availableSpace.current;
    if (!element || !probe || !space) return;
    const update = () => {
      const style = getComputedStyle(element);
      const number = (name: string) => parseFloat(style.getPropertyValue(name)) || 0;
      const layout = portfolioLayout({
        width: element.clientWidth - number("padding-left") - number("padding-right"),
        height: space.clientHeight,
        gap: number("column-gap"),
        galleryChrome: probe.offsetHeight,
        sidebarMinimum: space.clientWidth || number("--portfolio-sidebar-min"),
        galleryMinimum: probe.offsetWidth || number("--portfolio-gallery-min"),
      });
      // The fixed-width probe is independent of the chosen mode: no resize loop.
      if (element.getAttribute("data-scroll-mode") !== layout.mode) element.setAttribute("data-scroll-mode", layout.mode);
      const width = `${layout.galleryWidth}px`;
      if (element.style.getPropertyValue("--portfolio-gallery-width") !== width) {
        element.style.setProperty("--portfolio-gallery-width", width);
      }
      const height = `${Math.ceil(layout.galleryWidth * 9 / 16 + probe.offsetHeight)}px`;
      if (element.style.getPropertyValue("--portfolio-content-height") !== height) {
        element.style.setProperty("--portfolio-content-height", height);
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    observer.observe(probe);
    observer.observe(space);
    return () => {
      observer.disconnect();
      element.removeAttribute("data-scroll-mode");
      element.style.removeProperty("--portfolio-gallery-width");
      element.style.removeProperty("--portfolio-content-height");
    };
  }, [root, footprint, availableSpace]);
}
