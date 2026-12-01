/** Distribute featured entries evenly; retain the relative order of normal entries. */
export function desktopProjectOrder<T extends { featured?: boolean }>(projects: readonly T[]): T[] {
  const featured = projects.filter(project => project.featured);
  const normal = projects.filter(project => !project.featured);
  if (!featured.length) return [...projects];
  let nextFeatured = 0;
  let nextNormal = 0;
  return projects.map((_, slot) => {
    if (nextFeatured < featured.length && slot === Math.floor(nextFeatured * projects.length / featured.length)) {
      return featured[nextFeatured++];
    }
    return normal[nextNormal++];
  });
}
