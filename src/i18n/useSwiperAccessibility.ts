import { useLayoutEffect } from 'react';
import type { Swiper } from 'swiper';
import { useLanguage } from './context';

/** Refresh accessible names without reinitialising the gallery or its slide. */
export function useSwiperAccessibility(swiper: Swiper | null, kind: 'image' | 'project' = 'image') {
  const { t } = useLanguage();
  const paginationBulletMessage = t(kind === 'image' ? 'Zu Bild {{index}} wechseln' : 'Zu Projekt {{index}} wechseln');
  const slideLabelMessage = t('Folie {{index}} von {{slidesLength}}');
  useLayoutEffect(() => {
    if (!swiper || swiper.destroyed) return;
    const update = () => {
      swiper.pagination?.bullets?.forEach((bullet, index) => bullet.setAttribute('aria-label', paginationBulletMessage.replace('{{index}}', String(index + 1))));
      swiper.slides.forEach((slide, index) => slide.setAttribute('aria-label', slideLabelMessage.replace('{{index}}', String(index + 1)).replace('{{slidesLength}}', String(swiper.slides.length))));
    };
    update();
    swiper.on('paginationUpdate', update);
    return () => { if (!swiper.destroyed) swiper.off('paginationUpdate', update); };
  }, [swiper, paginationBulletMessage, slideLabelMessage]);
  return {
    paginationBulletMessage,
    slideLabelMessage,
    prevSlideMessage: t('Vorherige Folie'),
    nextSlideMessage: t('Nächste Folie'),
  };
}
