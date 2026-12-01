export interface ShineRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Distance to the nearest actual text fragment, including wrapped lines. */
export function textProximity(x: number, y: number, fragments: ShineRect[], radius: number) {
  if (radius <= 0 || !fragments.length) return 0;
  let distance = Infinity;
  for (const rect of fragments) {
    const dx = Math.max(rect.left - x, 0, x - rect.right);
    const dy = Math.max(rect.top - y, 0, y - rect.bottom);
    distance = Math.min(distance, Math.hypot(dx, dy));
  }
  const t = Math.min(1, distance / radius);
  return 1 - t * t * (3 - 2 * t);
}

/** Frame-rate independent lag, snapping to rest so the RAF loop can stop. */
export function followShine(current: number, target: number, elapsed: number, lag: number) {
  const next = lag <= 0 ? target : current + (target - current) * (1 - Math.exp(-elapsed / lag));
  return Math.abs(next - target) < .1 ? target : next;
}

export function fadeShine(current: number, target: number, elapsed: number, duration: number) {
  const step = duration <= 0 ? 1 : elapsed / duration;
  return current < target ? Math.min(target, current + step) : Math.max(target, current - step);
}
