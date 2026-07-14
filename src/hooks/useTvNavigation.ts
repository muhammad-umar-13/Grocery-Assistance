import { useEffect, useState } from 'react';

export function useTvNavigation() {
  const [isTvMode, setIsTvMode] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const arrowKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
      if (!arrowKeys.includes(e.key)) return;

      // Enable TV Mode on first Arrow press for high-visibility visual feedback
      if (!isTvMode && localStorage.getItem('tvModeDismissed') !== 'true') {
        setIsTvMode(true);
        document.body.classList.add('is-tv-mode');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTvMode]);

  return { isTvMode, setIsTvMode };
}
