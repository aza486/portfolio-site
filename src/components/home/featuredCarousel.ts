/** The initial featured project starts in the bottom slot. */
export function initialFeaturedCenter(projects: { featured?: boolean }[]) {
  const first = projects.findIndex(project => project.featured);
  return projects.length >= 3 && first >= 0 ? first - 1 : 1;
}

/** Only completed automatic forward slides can introduce a highlight.
 * Occurrence indices, rather than project IDs, distinguish repeat loop entries.
 */
export function featuredOccurrence(from: number, to: number, initial: number, pending: boolean, automatic: boolean) {
  if (!automatic || to !== from + 1) return null;
  return pending && from === initial ? to : to + 1;
}

export function canHighlight(state: {
  desktop: boolean; reduced: boolean; hidden: boolean; hovered: boolean;
  focused: boolean; dragging: boolean; queued: boolean; introComplete: boolean;
}) {
  return state.desktop && state.introComplete && !state.reduced && !state.hidden &&
    !state.hovered && !state.focused && !state.dragging && !state.queued;
}
