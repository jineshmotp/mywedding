import { useEffect, useState, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Runs scroll animation set-up, but only once the browser has shown that it is really drawing
 * frames, and never when the visitor asked for less motion. In both cases the page is complete as it stands.
 */
export function useMotion(scope: RefObject<HTMLElement | null>, setup: () => void | (() => void), dependencies: unknown[] = []) {
  const [drawing, setDrawing] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setDrawing(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  useGSAP(
    () => {
      if (!drawing) return;
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', setup);
    },
    { scope, dependencies: [drawing, ...dependencies], revertOnUpdate: true },
  );
}
