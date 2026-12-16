//src/hooks/useKeyboardOpen.ts
import { useEffect, useState } from 'react';

export function useKeyboardOpen(): boolean {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    const viewport = window.visualViewport;

    const updateKeyboardState = () => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      const isTextFocused = activeTag === 'input' || activeTag === 'textarea';
      const visibleHeight = viewport ? viewport.height : window.innerHeight;

      document.documentElement.style.setProperty(
        '--vvh',
        `${Math.round(visibleHeight)}px`
      );

      if (!viewport) {
        setIsKeyboardOpen(isTextFocused);
        return;
      }

      const heightShrinks = window.innerHeight - viewport.height > 140;
      setIsKeyboardOpen(isTextFocused && heightShrinks);
    };

    updateKeyboardState();

    viewport?.addEventListener('resize', updateKeyboardState);
    viewport?.addEventListener('scroll', updateKeyboardState);
    window.addEventListener('resize', updateKeyboardState);
    document.addEventListener('focusin', updateKeyboardState);
    document.addEventListener('focusout', updateKeyboardState);

    return () => {
      viewport?.removeEventListener('resize', updateKeyboardState);
      viewport?.removeEventListener('scroll', updateKeyboardState);
      window.removeEventListener('resize', updateKeyboardState);
      document.removeEventListener('focusin', updateKeyboardState);
      document.removeEventListener('focusout', updateKeyboardState);
    };
  }, []);

  return isKeyboardOpen;
}