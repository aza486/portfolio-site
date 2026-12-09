const desktopIds = ['project-a', 'project-e', 'project-b', 'project-d', 'project-f', 'project-c', 'project-g'];
const mobileIds = ['project-e', 'project-a', 'project-b', 'project-d', 'project-f', 'project-c', 'project-g'];

function orderById<T extends { id: string }>(projects: readonly T[], ids: readonly string[]): T[] {
  const rank = new Map(ids.map((id, index) => [id, index]));
  // Keep the original records and retain any future projects after this sequence.
  return [...projects].sort((a, b) => (rank.get(a.id) ?? ids.length) - (rank.get(b.id) ?? ids.length));
}

export const desktopProjectOrder = <T extends { id: string }>(projects: readonly T[]) => orderById(projects, desktopIds);
export const mobileProjectOrder = <T extends { id: string }>(projects: readonly T[]) => orderById(projects, mobileIds);
