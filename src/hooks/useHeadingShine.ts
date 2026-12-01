import { useEffect } from "react";
import type { RefObject } from "react";
import { fadeShine, followShine, textProximity } from "../utils/headingShineMath";
import type { ShineRect } from "../utils/headingShineMath";

interface Heading {
  element: HTMLElement;
  reveals: HTMLElement[];
  animation: string;
  visibleClass: string;
  ready: boolean;
  fragments: ShineRect[];
  left: number;
  top: number;
  x: number;
  y: number;
  intensity: number;
  positioned: boolean;
}

/** One controller per desktop HomeView; never updates React state. */
export function useHeadingShine(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !CSS.supports("color", "color-mix(in srgb, red, transparent)") ||
      !(CSS.supports("background-clip", "text") || CSS.supports("-webkit-background-clip", "text"))) return;

    const eligibility = matchMedia("(min-width: 1001px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const headings: Heading[] = [];
    const add = (selector: string, revealSelector: string, animation: string, visibleClass: string, tone: string) => {
      const elements = Array.from(root.querySelectorAll<HTMLElement>(selector));
      for (const element of elements) {
        // Both independently revealed hero spans must finish before either shines.
        const reveals = selector === ".hero-title > span" ? elements :
          [element.closest<HTMLElement>(revealSelector)].filter((value): value is HTMLElement => value !== null);
        if (!reveals.length) continue;
        element.style.setProperty("--shine-base", getComputedStyle(element).color);
        element.classList.add("cursor-shine", `cursor-shine--${tone}`);
        headings.push({ element, reveals, animation, visibleClass, ready: false,
          fragments: [], left: 0, top: 0, x: 0, y: 0, intensity: 0, positioned: false });
      }
    };
    add(".hero-name", ".hero-name", "heroName", "show", "silver");
    add(".hero-title > span", ".intro-title", "heroReveal", "show", "copper");
    add(".profile-content > .about-content > .about-title", ".about-content", "aboutContentReveal", "about-content-show", "mint");
    add(".profile-content > .tech-stack > h2", ".tech-stack", "profileContentReveal", "tech-stack-show", "mint");
    add(".project-sidebar > h2", ".project-sidebar", "projectSidebarReveal", "project-sidebar-show", "mint");

    let active = false;
    let disposed = false;
    let frame = 0;
    let previous = 0;
    let dirty = true;
    let pointer: { x: number; y: number } | null = null;
    let radius = 150;
    let lag = 100;
    let fade = 350;

    const measure = () => {
      dirty = false;
      const style = getComputedStyle(root);
      const setting = (name: string, fallback: number) => {
        const value = Number.parseFloat(style.getPropertyValue(name));
        return Number.isFinite(value) ? Math.max(0, value) : fallback;
      };
      radius = setting("--heading-shine-radius", 150);
      lag = setting("--heading-shine-lag", 100);
      fade = setting("--heading-shine-fade", 350);
      // Batch all geometry reads before writing any shine styles.
      for (const heading of headings) {
        if (!heading.ready) continue;
        const range = document.createRange();
        range.selectNodeContents(heading.element);
        heading.fragments = Array.from(range.getClientRects()).filter(rect => rect.width > 0 && rect.height > 0);
        const rect = heading.element.getBoundingClientRect();
        heading.left = rect.left;
        heading.top = rect.top;
      }
    };

    const draw = (heading: Heading) => {
      if (heading.intensity === 0) {
        heading.element.removeAttribute("data-shine-active");
        heading.positioned = false;
        return;
      }
      heading.element.style.setProperty("--shine-x", `${heading.x.toFixed(2)}px`);
      heading.element.style.setProperty("--shine-y", `${heading.y.toFixed(2)}px`);
      heading.element.style.setProperty("--shine-intensity", String(heading.intensity));
      heading.element.setAttribute("data-shine-active", "true");
    };

    const tick = (now: number) => {
      frame = 0;
      if (!active || document.hidden) return;
      const elapsed = previous ? Math.min(now - previous, 50) : 1000 / 60;
      previous = now;
      if (dirty) measure();
      let unsettled = false;
      for (const heading of headings) {
        const target = heading.ready && pointer ? textProximity(pointer.x, pointer.y, heading.fragments, radius) : 0;
        if (target === 0 && heading.intensity === 0) continue;
        const x = pointer ? pointer.x - heading.left : heading.x;
        const y = pointer ? pointer.y - heading.top : heading.y;
        if (!heading.positioned) {
          heading.x = x;
          heading.y = y;
          heading.positioned = true;
        }
        heading.x = followShine(heading.x, x, elapsed, lag);
        heading.y = followShine(heading.y, y, elapsed, lag);
        heading.intensity = fadeShine(heading.intensity, target, elapsed, fade);
        draw(heading);
        if (heading.intensity !== target || (heading.intensity > 0 && (heading.x !== x || heading.y !== y))) unsettled = true;
      }
      if (unsettled) frame = requestAnimationFrame(tick);
      else previous = 0;
    };

    const wake = () => {
      if (active && !document.hidden && !frame) frame = requestAnimationFrame(tick);
    };
    const invalidate = () => { dirty = true; if (pointer) wake(); };
    const readiness = (event?: AnimationEvent) => {
      if (event && !headings.some(heading => heading.animation === event.animationName &&
        heading.reveals.includes(event.target as HTMLElement))) return;
      let changed = false;
      for (const heading of headings) {
        const ready = heading.reveals.every(element => element.classList.contains(heading.visibleClass) &&
          element.getAnimations().some(animation => (animation as CSSAnimation).animationName === heading.animation && animation.playState === "finished"));
        if (heading.ready !== ready) changed = true;
        heading.ready = ready;
      }
      if (changed) invalidate();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      // HomeView remains mounted under modals; never shine through an overlay.
      if (event.target instanceof Element && event.target.closest(".overlay-backdrop")) {
        pointer = null;
      } else pointer = { x: event.clientX, y: event.clientY };
      wake();
    };
    const leave = (event: PointerEvent) => {
      if (event.relatedTarget === null) { pointer = null; wake(); }
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = previous = 0;
      pointer = null;
      for (const heading of headings) {
        heading.intensity = 0;
        draw(heading);
      }
    };
    const visibility = () => { if (document.hidden) reset(); else invalidate(); };
    const sync = () => {
      if (active === eligibility.matches) return;
      active = eligibility.matches;
      if (active) {
        readiness();
        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("pointerout", leave, { passive: true });
      } else {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerout", leave);
        reset();
      }
    };
    const observer = new ResizeObserver(invalidate);
    observer.observe(root);
    for (const heading of headings) {
      observer.observe(heading.element);
      heading.reveals.forEach(element => observer.observe(element));
    }
    root.addEventListener("animationend", readiness);
    window.addEventListener("resize", invalidate, { passive: true });
    window.addEventListener("scroll", invalidate, { passive: true, capture: true });
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", visibility);
    document.fonts.addEventListener("loadingdone", invalidate);
    eligibility.addEventListener("change", sync);
    void document.fonts.ready.then(() => { if (!disposed) invalidate(); });
    sync();

    return () => {
      disposed = true;
      active = false;
      reset();
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leave);
      root.removeEventListener("animationend", readiness);
      window.removeEventListener("resize", invalidate);
      window.removeEventListener("scroll", invalidate, true);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", visibility);
      document.fonts.removeEventListener("loadingdone", invalidate);
      eligibility.removeEventListener("change", sync);
      for (const { element } of headings) {
        element.classList.remove("cursor-shine", "cursor-shine--silver", "cursor-shine--copper", "cursor-shine--mint");
        for (const property of ["--shine-base", "--shine-x", "--shine-y", "--shine-intensity"]) element.style.removeProperty(property);
      }
    };
  }, [rootRef]);
}
