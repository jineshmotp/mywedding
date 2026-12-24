import { useLayoutEffect, type RefObject } from 'react';

/** Below this share of the designed size, a name of several words wraps instead of shrinking further. */
const SMALLEST = 0.62;

/**
 * Keeps names of any length inside their column. Each part is measured as a whole and
 * never split inside a word, so Malayalam letters keep their shape. `maxScreenShare`
 * also limits how much of the screen height the names may take.
 */
export function useFitText(ref: RefObject<HTMLElement | null>, text: string, maxScreenShare = Infinity) {
  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    const fit = () => {
      el.style.fontSize = '';
      const style = getComputedStyle(parent);
      const room = parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      if (room <= 0) return;
      const size = parseFloat(getComputedStyle(el).fontSize);
      const needed = (width: string) => {
        el.style.width = width;
        const w = el.getBoundingClientRect().width;
        el.style.width = '';
        return w;
      };
      const oneLine = room / needed('max-content');
      if (oneLine < 1) {
        const longestWord = room / needed('min-content');
        const scale = oneLine >= SMALLEST ? oneLine : Math.min(SMALLEST, longestWord);
        el.style.fontSize = `${Math.floor(size * scale * 0.99)}px`;
      }
      const tall = el.offsetHeight / (window.innerHeight * maxScreenShare);
      if (tall > 1) el.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(el).fontSize) / tall)}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(parent);
    document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, [ref, text, maxScreenShare]);
}
