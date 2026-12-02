function milliseconds(value: string) {
  return value.trim().endsWith("ms") ? parseFloat(value) || 0 : (parseFloat(value) || 0) * 1000;
}

/** Includes CSS delays; used only as a guard when the end event is missing. */
export function effectDuration(style: CSSStyleDeclaration, animation: boolean) {
  const durations = (animation ? style.animationDuration : style.transitionDuration).split(",").map(milliseconds);
  const delays = (animation ? style.animationDelay : style.transitionDelay).split(",").map(milliseconds);
  return Math.max(0, ...durations.map((duration, index) => duration + delays[index % delays.length]));
}

export function runMobileExit(root: HTMLElement, close: boolean, complete: () => void) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let stopped = false;
  let timer: number | undefined;
  let removeEnd = () => {};
  root.style.setProperty("--view-exit-opacity", getComputedStyle(root).opacity || "1");
  const cleanup = (removePhase = true) => {
    window.clearTimeout(timer);
    removeEnd();
    motion.removeEventListener("change", reduced);
    if (removePhase) {
      root.removeAttribute("data-exit-phase");
      root.style.removeProperty("--view-exit-opacity");
    }
  };
  const finish = () => {
    if (stopped) return;
    stopped = true;
    // Keep the final transparent frame until React replaces the keyed root.
    // Resetting the phase here can reveal the outgoing view during rendering.
    cleanup(false);
    complete();
  };
  const reduced = () => { if (motion.matches) finish(); };
  const wait = (target: HTMLElement, animation: boolean, next: () => void) => {
    const eventName = animation ? "animationend" : "transitionend";
    const end = (event: Event) => {
      if (event.target !== target) return;
      if (animation ? (event as AnimationEvent).animationName !== "viewLeave" : (event as TransitionEvent).propertyName !== "transform") return;
      window.clearTimeout(timer);
      removeEnd();
      next();
    };
    target.addEventListener(eventName, end);
    removeEnd = () => target.removeEventListener(eventName, end);
    const duration = effectDuration(getComputedStyle(target), animation);
    if (duration === 0) { removeEnd(); next(); }
    else timer = window.setTimeout(() => { removeEnd(); next(); }, duration + 80);
  };
  const fade = () => {
    if (stopped) return;
    root.setAttribute("data-exit-phase", "view");
    wait(root, true, finish);
  };
  motion.addEventListener("change", reduced);
  const button = close ? root.querySelector<HTMLElement>(".mobile-close") : null;
  if (motion.matches) finish();
  else if (button) {
    // Flush the current pressed state before applying the persistent exit state.
    void getComputedStyle(button).transform;
    root.setAttribute("data-exit-phase", "close");
    wait(button, false, fade);
  } else fade();
  return () => { stopped = true; cleanup(); };
}
