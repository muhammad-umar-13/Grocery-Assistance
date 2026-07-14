import { useState, useEffect, useCallback } from 'react';

/**
 * useFocusManager
 * Manages an explicit active index for keyboard/D-pad navigation.
 * Ensures focus stays on primary interactive units (like cards) and 
 * recovers focus if it's lost to the document body.
 */
export function useFocusManager(selector = '[data-focus-index]', disabled = false) {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const getFocusables = useCallback(() => {
    let elements = Array.from(document.querySelectorAll(selector)) as HTMLElement[];
    
    // Filter for visibility
    let focusables = elements
      .filter(el => {
        const style = window.getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden' && !el.hasAttribute('disabled');
      });

    // Check if any focusable is inside a modal container
    const modalFocusables = focusables.filter(el => el.closest('.focus-modal'));
    
    // If we have modal elements, ONLY consider them to "trap" focus
    const targetFocusables = modalFocusables.length > 0 ? modalFocusables : focusables;

    return targetFocusables.sort((a, b) => {
      const idxA = parseInt(a.getAttribute('data-focus-index') || '0', 10);
      const idxB = parseInt(b.getAttribute('data-focus-index') || '0', 10);
      return idxA - idxB;
    });
  }, [selector]);

  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const { key } = e;
      const arrowKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'];
      if (!arrowKeys.includes(key)) return;

      const focusables = getFocusables();
      if (focusables.length === 0) return;

      const activeEl = document.activeElement as HTMLElement;
      const isBodyFocused = activeEl === document.body || !activeEl;

      // If focus is lost or in body, force it back to the activeIndex or first item
      if (isBodyFocused && (key === 'ArrowDown' || key === 'ArrowRight' || key === 'Tab')) {
        e.preventDefault();
        const target = focusables[Math.min(activeIndex, focusables.length - 1)] || focusables[0];
        target.focus();
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }

      // Explicit index management for directional navigation if focused on a managed item
      const currentIndex = focusables.findIndex(el => el === activeEl || el.contains(activeEl));
      if (currentIndex === -1) return;

      let nextIndex = currentIndex;

      if (key === 'ArrowRight' || (key === 'Tab' && !e.shiftKey)) {
        nextIndex = Math.min(currentIndex + 1, focusables.length - 1);
      } else if (key === 'ArrowLeft' || (key === 'Tab' && e.shiftKey)) {
        nextIndex = Math.max(currentIndex - 1, 0);
      } else if (key === 'ArrowDown') {
        // Try to find element below (grid logic placeholder - can be refined if grid dims are known)
        nextIndex = Math.min(currentIndex + 1, focusables.length - 1);
      } else if (key === 'ArrowUp') {
        nextIndex = Math.max(currentIndex - 1, 0);
      }

      if (nextIndex !== currentIndex) {
        e.preventDefault();
        setActiveIndex(nextIndex);
        const target = focusables[nextIndex];
        target.focus();
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [getFocusables, activeIndex]);

  return { activeIndex, setActiveIndex };
}
