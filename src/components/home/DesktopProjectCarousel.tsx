import { useLanguage } from "../../i18n/context";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiPause, FiPlay } from "react-icons/fi";
import { LuMouse, LuPointer } from "react-icons/lu";
import type { Project } from "../../types/project";
import ProjectCard from "./ProjectCard";
import "./DesktopProjectCarousel.css";
import { projectIndex, cardPose, snapDirection, carouselEase, carouselGeometry } from "./carouselMath";
import { initialFeaturedCenter, featuredOccurrence, canHighlight } from "./featuredCarousel";

interface Props {
  projects: Project[];
  onProjectClick: (project: Project) => void;
  active: boolean;
  introComplete?: boolean;
}

// Unbounded occurrence indices allow the three-project loop to cross its seam
// without recycling a visible DOM node during a transition.

export default function DesktopProjectCarousel({ projects, onProjectClick, active, introComplete = active }: Props) {
  const { t } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<{ paint: () => void; resetIdle: () => void } | null>(null);
  const [center, setCenter] = useState(() => initialFeaturedCenter(projects));
  const settledPosition = useRef(center);
  const [paused, setPaused] = useState(false);
  const configuration = useRef({ active, paused, introComplete });
  const count = projects.length;
  const looping = count >= 3;
  const indices = looping ? Array.from({ length: 7 }, (_, i) => center + i - 3) : projects.map((_, i) => i);

  useLayoutEffect(() => { engine.current?.paint(); }, [center]);
  useLayoutEffect(() => {
    configuration.current.active = active;
    configuration.current.paused = paused;
    engine.current?.resetIdle();
  }, [active, paused]);
  useLayoutEffect(() => { configuration.current.introComplete = introComplete; }, [introComplete]);

  useEffect(() => {
    const element = root.current;
    if (!element || !count) return;
    const desktop = matchMedia("(min-width: 1001px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let position = settledPosition.current;
    let settled = settledPosition.current;
    let frame = 0;
    let animating = false;
    let queued = 0;
    let hovered = element.matches(":hover");
    let focused = element.contains(document.activeElement);
    let lastInteraction = performance.now();
    let wheelTotal = 0;
    let wheelTime = 0;
    let wheelStep = 0;
    let suppressClick = false;
    const initial = initialFeaturedCenter(projects);
    let initialPending = settled === initial;
    let automaticMove = false;
    let highlight: { node: HTMLElement; grow: Animation } | null = null;
    const highlightedOccurrences = new Set<number>();
    const ending = new Set<Animation>();
    const cancelHighlight = (immediate = false) => {
      if (!highlight) return;
      const { node, grow } = highlight;
      highlight = null;
      const transform = getComputedStyle(node).transform;
      grow.cancel();
      node.classList.remove("is-featured");
      node.classList.add("featured-ending");
      if (!immediate) {
        const returnAnimation = node.animate([{ transform }, { transform: "scale(1)" }], { duration: 180, easing: "ease-out" });
        ending.add(returnAnimation);
        returnAnimation.onfinish = () => { ending.delete(returnAnimation); node.classList.remove("featured-ending"); };
      } else node.classList.remove("featured-ending");
    };
    const startHighlight = (index: number) => {
      if (!canHighlight({ desktop: desktop.matches, reduced: reduced.matches, hidden: document.hidden, hovered, focused, dragging: !!drag, queued: !!queued, introComplete: configuration.current.introComplete })) return;
      if (!projects[projectIndex(index, count)]?.featured || highlightedOccurrences.has(index)) return;
      const node = element.querySelector<HTMLElement>(`[data-index="${index}"] .carousel-highlight`);
      if (!node) return;
      highlightedOccurrences.add(index);
      cancelHighlight();
      const style = getComputedStyle(element);
      const duration = parseFloat(style.getPropertyValue("--featured-grow-duration"));
      const scale = parseFloat(style.getPropertyValue("--featured-scale"));
      node.classList.remove("featured-ending");
      node.classList.add("is-featured");
      const grow = node.animate([{ transform: "scale(1)", offset: 0 }, { transform: `scale(${scale})`, offset: .36 }, { transform: "scale(1)", offset: 1 }], { duration, easing: "cubic-bezier(.22,.61,.36,1)" });
      highlight = { node, grow };
      grow.onfinish = () => { if (highlight?.grow === grow) { highlight = null; node.classList.remove("is-featured"); } };
      return true;
    };
    let drag: { id: number; y: number; start: number; lastY: number; time: number; velocity: number; moved: boolean } | null = null;
    const slots = () => Array.from(element.querySelectorAll<HTMLElement>(".carousel-measure"));
    let geometry = carouselGeometry(0, 0, 0);
    const measure = () => {
      const measures = slots();
      if (!measures.length) return;
      const first = measures[0].getBoundingClientRect();
      const gap = measures[1] ? measures[1].getBoundingClientRect().top - first.bottom : 0;
      geometry = carouselGeometry(first.height, gap, measures.length);
    };
    const paint = () => {
      const { step } = geometry;
      if (!step) return;
      element.querySelectorAll<HTMLElement>(".carousel-occurrence").forEach(node => {
        const index = Number(node.dataset.index);
        const offset = looping ? index - position : index - 1;
        const pose = cardPose(offset, looping);
        node.style.transform = `translateY(${(offset + 1) * step}px) scale(${pose.scale})`;
        node.style.opacity = String(pose.opacity);
        const visible = Math.abs(offset) < 1.01;
        node.inert = !visible;
        node.setAttribute("aria-hidden", String(!visible));
        node.style.pointerEvents = visible ? "auto" : "none";
      });
    };
    const finish = (target: number) => {
      const candidate = featuredOccurrence(settled, target, automaticMove);
      if (target !== settled) initialPending = false;
      automaticMove = false;
      position = settled = settledPosition.current = target;
      animating = false;
      paint();
      setCenter(target);
      if (candidate !== null) startHighlight(candidate);
      if (queued) {
        const direction = queued;
        queued = 0;
        requestMove(direction);
      }
    };
    const animate = (target: number) => {
      cancelAnimationFrame(frame);
      const from = position;
      const start = performance.now();
      animating = true;
      const tick = (now: number) => {
        const t = reduced.matches ? 1 : Math.min(1, (now - start) / 800);
        position = from + (target - from) * carouselEase(t);
        paint();
        if (t < 1) frame = requestAnimationFrame(tick);
        else finish(target);
      };
      frame = requestAnimationFrame(tick);
    };
    const requestMove = (direction: number, automatic = false) => {
      if (!desktop.matches || !looping || drag) return;
      cancelHighlight();
      if (!automatic) automaticMove = false;
      lastInteraction = performance.now();
      if (animating) { queued = direction; return; }
      automaticMove = automatic;
      animate(settled + direction);
    };
    engine.current = { paint, resetIdle: () => { lastInteraction = performance.now(); } };
    measure();
    paint();
    const observer = new ResizeObserver(() => { measure(); paint(); });
    const viewport = element.querySelector<HTMLElement>(".carousel-viewport");
    if (viewport) observer.observe(viewport);
    const enter = () => { hovered = true; automaticMove = false; cancelHighlight(); };
    const leave = () => { hovered = false; lastInteraction = performance.now(); };
    const focus = () => { focused = true; automaticMove = false; cancelHighlight(); };
    const blur = (event: FocusEvent) => {
      focused = element.contains(event.relatedTarget as Node | null);
      lastInteraction = performance.now();
    };
    const wheel = (event: WheelEvent) => {
      if (!desktop.matches || !looping || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      cancelHighlight();
      automaticMove = false;
      const now = performance.now();
      // A fresh gesture may navigate; momentum tails are allowed to scroll
      // the page after a short consumption window, avoiding a scroll trap.
      if (now - wheelTime > 180) wheelTotal = 0;
      wheelTime = now;
      lastInteraction = now;
      if (now - wheelStep < 900) return;
      wheelTotal += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1);
      event.preventDefault();
      if (Math.abs(wheelTotal) >= 35) {
        requestMove(Math.sign(wheelTotal));
        wheelTotal = 0;
        wheelStep = now;
      }
    };
    const down = (event: PointerEvent) => {
      cancelHighlight();
      automaticMove = false;
      if (!desktop.matches || !looping || event.button !== 0 || (event.target as Element).closest(".carousel-controls")) return;
      lastInteraction = performance.now();
      suppressClick = false;
      if (animating) return;
      drag = { id: event.pointerId, y: event.clientY, start: position, lastY: event.clientY, time: performance.now(), velocity: 0, moved: false };
    };
    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const distance = event.clientY - drag.y;
      const now = performance.now();
      drag.velocity = (event.clientY - drag.lastY) / Math.max(1, now - drag.time);
      drag.lastY = event.clientY;
      drag.time = now;
      if (Math.abs(distance) > 5) {
        drag.moved = suppressClick = true;
        element.setPointerCapture(event.pointerId);
        element.classList.add("is-dragging");
      }
      if (!drag.moved) return;
      event.preventDefault();
      const { step } = geometry;
      if (!step) return;
      position = drag.start + Math.max(-1, Math.min(1, -distance / step));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    const up = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const previous = drag;
      drag = null;
      element.classList.remove("is-dragging");
      if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
      lastInteraction = performance.now();
      if (!previous.moved) return;
      const delta = position - previous.start;
      const direction = snapDirection(delta, previous.velocity, performance.now() - previous.time < 100, event.type === "pointercancel");
      animate(settled + direction);
    };
    const click = (event: MouseEvent) => {
      cancelHighlight();
      if (suppressClick && event.detail !== 0) { event.preventDefault(); event.stopPropagation(); suppressClick = false; }
    };
    const key = (event: KeyboardEvent) => {
      if (desktop.matches && looping && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
        event.preventDefault();
        // Keep focus available when the previously focused card leaves a slot.
        element.focus({ preventScroll: true });
        requestMove(event.key === "ArrowDown" ? 1 : -1);
      }
    };
    const visibility = () => { lastInteraction = performance.now(); automaticMove = false; cancelHighlight(true); };
    const breakpoint = () => {
      automaticMove = false;
      cancelHighlight(true);
      cancelAnimationFrame(frame);
      drag = null;
      queued = 0;
      element.classList.remove("is-dragging");
      finish(settled);
    };
    element.addEventListener("mouseenter", enter);
    element.addEventListener("mouseleave", leave);
    element.addEventListener("focusin", focus);
    element.addEventListener("focusout", blur);
    element.addEventListener("wheel", wheel, { passive: false });
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    element.addEventListener("click", click, true);
    element.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", visibility);
    desktop.addEventListener("change", breakpoint);
    reduced.addEventListener("change", breakpoint);
    const timer = window.setInterval(() => {
      if (configuration.current.active && !configuration.current.paused && !animating && initialPending && settled === initial && startHighlight(initial)) {
        initialPending = false;
        lastInteraction = performance.now();
      }
      if (configuration.current.active && configuration.current.introComplete && desktop.matches && !configuration.current.paused && !reduced.matches && !document.hidden && !hovered && !focused && !drag && !animating && performance.now() - lastInteraction >= 7000) requestMove(1, true);
    }, 100);
    return () => {
      cancelHighlight(true);
      ending.forEach(animation => animation.cancel());
      cancelAnimationFrame(frame);
      clearInterval(timer);
      observer.disconnect();
      engine.current = null;
      element.removeEventListener("mouseenter", enter);
      element.removeEventListener("mouseleave", leave);
      element.removeEventListener("focusin", focus);
      element.removeEventListener("focusout", blur);
      element.removeEventListener("wheel", wheel);
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      element.removeEventListener("click", click, true);
      element.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", visibility);
      desktop.removeEventListener("change", breakpoint);
      reduced.removeEventListener("change", breakpoint);
    };
  }, [count, looping, projects]);

  return <div ref={root} className="desktop-project-carousel" role="region" aria-roledescription={t("Karussell")} aria-label={t("Projekte")} tabIndex={0}>
    <div className="carousel-viewport" data-visible-count={Math.min(3, count)}>
    <div className="project-sidebar-list carousel-measures" aria-hidden="true" inert>
      {projects.slice(0, 3).map(project => <div className="carousel-measure" key={project.id}><ProjectCard project={project} onClick={() => {}} /></div>)}
    </div>
    <div className="carousel-stage">
      {indices.map(index => {
        const project = projects[projectIndex(index, count)];
        const hidden = looping && Math.abs(index - center) > 1;
        return <div className="carousel-occurrence" data-index={index} key={index} inert={hidden} aria-hidden={hidden}>
          <div className="carousel-highlight">
            <ProjectCard project={project} onClick={() => onProjectClick(project)} />
            <span className="featured-light" aria-hidden="true" />
          </div>
        </div>;
      })}
    </div>
    </div>
    {looping && <div className="carousel-controls">
      <span className="carousel-hint"><LuMouse aria-hidden="true" /><span className="carousel-divider" /><LuPointer aria-hidden="true" /> {t("Scrollen oder ziehen")}</span>
      {looping && <button type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused} aria-label={paused ? t("Automatische Rotation fortsetzen") : t("Automatische Rotation pausieren")}>{paused ? <FiPlay /> : <FiPause />}</button>}
    </div>}
  </div>;
}
