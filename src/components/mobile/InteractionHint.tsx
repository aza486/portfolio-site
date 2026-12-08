import { useLanguage } from "../../i18n/context";
import { useEffect, useRef } from "react";
import "./InteractionHint.css";

interface InteractionHintProps {
  variant: "portrait" | "techstack";
  ready?: boolean;
}

/** Decorative instructions: never intercept the existing portrait/icon taps. */
export default function InteractionHint({ variant, ready = true }: InteractionHintProps) {
  const { t } = useLanguage();
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!ready || !element || typeof IntersectionObserver === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const view = element.closest(".app-view");
    let visible = false;
    const update = () => {
      let entering = false;
      for (let node: Element | null = element.parentElement; node; node = node.parentElement) {
        entering ||= (node.getAnimations?.() ?? []).some(animation =>
          animation.playState !== "finished" && animation.playState !== "idle" &&
          animation.effect?.getComputedTiming().iterations !== Infinity);
        if (node === view) break;
      }
      element.toggleAttribute("data-hint-running", visible && !document.hidden && !motion.matches &&
        !entering && !view?.classList.contains("view-leave"));
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        visible = entry.isIntersecting && entry.intersectionRatio >= .25;
      }
      update();
    }, { threshold: .25 });
    observer.observe(element);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    view?.addEventListener("animationstart", update);
    view?.addEventListener("animationend", update);
    view?.addEventListener("animationcancel", update);
    return () => {
      observer.disconnect();
      element.removeAttribute("data-hint-running");
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      view?.removeEventListener("animationstart", update);
      view?.removeEventListener("animationend", update);
      view?.removeEventListener("animationcancel", update);
    };
  }, [ready]);

  return <span ref={root} className={`interaction-hint interaction-hint--${variant}`} hidden={!ready} aria-hidden="true">
    <span className="interaction-hint-connector">
      <svg viewBox="0 0 48 32" preserveAspectRatio="none" fill="none" focusable="false">
        <path d={variant === "portrait" ? "M3 28 C16 9 23 3 46 3" : "M3 16 H46"} vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="interaction-hint-point"><span className="interaction-hint-ring" /></span>
    </span>
    <span className="interaction-hint-label">{variant === "portrait" ? t("Tap me") : t("Tap for more")}</span>
  </span>;
}
