/** Match an unbounded carousel occurrence to its project, including backwards. */
export function projectIndex(occurrence: number, count: number): number {
  return count > 0 ? ((occurrence % count) + count) % count : 0;
}

/** Geometry shared by measured slots and translation; never shrink the stack. */
export function carouselGeometry(cardHeight: number, gap: number, visibleCount: number) {
  const count = Math.max(0, Math.min(3, visibleCount));
  const height = Math.max(0, cardHeight);
  const spacing = Math.max(0, gap);
  return { step: height + spacing, height: count * height + Math.max(0, count - 1) * spacing };
}

export function cardPose(offset: number, looping = true) {
  const outside = looping ? Math.min(1, Math.max(0, Math.abs(offset) - 1)) : 0;
  return {
    scale: 1 - outside * .08,
    opacity: 1 - outside,
  };
}

export function snapDirection(delta: number, velocity: number, fresh: boolean, cancelled = false) {
  if (cancelled) return 0;
  if (Math.abs(delta) >= .25) return Math.sign(delta);
  return fresh && Math.abs(velocity) > .5 ? -Math.sign(velocity) : 0;
}

/** cubic-bezier(0.22, 1, 0.36, 1), evaluated for a linear time fraction. */
export function carouselEase(time: number): number {
  if (time <= 0 || time >= 1) return Math.max(0, Math.min(1, time));
  let low = 0;
  let high = 1;
  for (let i = 0; i < 18; i++) {
    const t = (low + high) / 2;
    const x = 3 * (1 - t) ** 2 * t * .22 + 3 * (1 - t) * t ** 2 * .36 + t ** 3;
    if (x < time) low = t;
    else high = t;
  }
  return 1 - (1 - (low + high) / 2) ** 3;
}
