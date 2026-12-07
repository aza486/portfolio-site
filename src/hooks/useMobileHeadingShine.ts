import { useEffect } from "react";
import type { RefObject } from "react";

export function useMobileHeadingShine(root: RefObject<HTMLDivElement | null>, view: string, active: boolean) {
  useEffect(() => {
    const container = root.current;
    if (!active || !container || typeof IntersectionObserver === "undefined") return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const headings = container.querySelectorAll<HTMLElement>(
      ".cursor-shine, .legal-view-mobile .legal-view :is(h1, h2)",
    );
    // Measure the visible line, not an overflowing inline title. Font loading
    // and long titles must not change the visibility threshold for its shine.
    const paintTargets = new Map<Element, HTMLElement>();
    for (const heading of headings) {
      paintTargets.set(heading.closest("[data-shine-viewport]") ?? heading, heading);
    }
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        paintTargets.get(target)?.toggleAttribute("data-mobile-shine-visible", isIntersecting && intersectionRatio >= .4);
      }
    }, { threshold: .4 });

    const clear = () => {
      observer.disconnect();
      for (const heading of headings) {
        heading.removeAttribute("data-mobile-shine-visible");
        heading.style.removeProperty("--mobile-heading-slot");
      }
    };
    const updateMotion = () => {
      clear();
      if (motion.matches) return;
      headings.forEach((heading, index) => {
        heading.style.setProperty("--mobile-heading-slot", String(index));
      });
      for (const target of paintTargets.keys()) observer.observe(target);
    };
    const updateVisibility = () => container.toggleAttribute("data-mobile-shine-paused", document.hidden);
    updateMotion();
    updateVisibility();
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      clear();
      container.removeAttribute("data-mobile-shine-paused");
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, [root, view, active]);
}
