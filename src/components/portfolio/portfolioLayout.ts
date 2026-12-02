export interface PortfolioSpace {
  width: number;
  height: number;
  gap: number;
  galleryChrome: number;
  sidebarMinimum: number;
  galleryMinimum: number;
}

/** Values are the content box and measured gallery chrome, in CSS pixels. */
export function portfolioLayout({ width, height, gap, galleryChrome, sidebarMinimum, galleryMinimum }: PortfolioSpace) {
  const columns = Math.max(0, width - gap);
  const sidebar = Math.max(sidebarMinimum, columns / 3.4);
  const gallerySlot = Math.max(0, columns - sidebar);
  const heightLimitedWidth = Math.max(0, height - galleryChrome) * 16 / 9;
  const galleryWidth = Math.min(gallerySlot, heightLimitedWidth);
  return {
    mode: galleryWidth >= galleryMinimum ? "split" : "shared",
    galleryWidth,
  } as const;
}
