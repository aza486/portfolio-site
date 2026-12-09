/** Bewerbius starts in the middle; other data sets center their first feature. */
export function initialFeaturedCenter(projects: { id?: string; featured?: boolean }[]) {
  const preferred = projects.findIndex(project => project.id === 'project-e' && project.featured);
  const first = preferred >= 0 ? preferred : projects.findIndex(project => project.featured);
  return projects.length >= 3 && first >= 0 ? first : 1;
}

/** Only completed automatic forward slides can introduce a highlight.
 * Occurrence indices, rather than project IDs, distinguish repeat loop entries.
 */
export function featuredOccurrence(from: number, to: number, automatic: boolean) {
  if (!automatic || to !== from + 1) return null;
  return to + 1;
}

export function canHighlight(state: {
  desktop: boolean; reduced: boolean; hidden: boolean; hovered: boolean;
  focused: boolean; dragging: boolean; queued: boolean; introComplete: boolean;
}) {
  return state.desktop && state.introComplete && !state.reduced && !state.hidden &&
    !state.hovered && !state.focused && !state.dragging && !state.queued;
}
