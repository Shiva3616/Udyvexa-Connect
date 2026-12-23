import { useEffect, useState } from 'react';

export function useShowcaseCarousel(totalSlides, intervalMs = 3000) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);

  useEffect(() => {
    if (!totalSlides || totalSlides <= 1) return undefined;

    let timerId = null;
    let exitClearId = null;

    const tick = () => {
      if (document.hidden) return;
      setActiveIndex((current) => {
        const next = (current + 1) % totalSlides;
        setPrevIndex(current);
        if (exitClearId) window.clearTimeout(exitClearId);
        exitClearId = window.setTimeout(() => setPrevIndex(null), 900);
        return next;
      });
    };

    const start = () => {
      if (timerId) window.clearInterval(timerId);
      timerId = window.setInterval(tick, intervalMs);
    };

    const stop = () => {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    start();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stop();
      if (exitClearId) window.clearTimeout(exitClearId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [totalSlides, intervalMs]);

  return { activeIndex, prevIndex };
}
