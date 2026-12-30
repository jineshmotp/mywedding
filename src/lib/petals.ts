import gsap from 'gsap';

const colours = ['#8c2f6b', '#0f6b5c', '#d9a441', '#c2263f', '#f3d9e3'];

/** A handful of petals thrown up from the middle of an element. Purely an ornament. */
export function throwPetals(from: HTMLElement, count = 30) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = from.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'petals';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const tl = gsap.timeline({ onComplete: () => layer.remove() });
  for (let i = 0; i < count; i++) {
    const petal = document.createElement('i');
    petal.style.background = colours[i % colours.length];
    layer.append(petal);
    const angle = gsap.utils.random(-Math.PI, 0);
    const reach = gsap.utils.random(0.5, 1.25) * Math.max(box.width, 180);
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    gsap.set(petal, { x, y, scale: gsap.utils.random(0.6, 1.3), rotation: gsap.utils.random(0, 360) });
    tl.to(petal, { x: x + Math.cos(angle) * reach, y: y + Math.sin(angle) * reach * 0.8, duration: 0.7, ease: 'power3.out' }, 0)
      .to(petal, { y: `+=${gsap.utils.random(220, 460)}`, x: `+=${gsap.utils.random(-60, 60)}`, duration: gsap.utils.random(1.4, 2.4), ease: 'sine.in' }, 0.6)
      .to(petal, { rotation: '+=420', rotationY: 360, duration: 2.4, ease: 'none' }, 0)
      .to(petal, { opacity: 0, duration: 0.5 }, 1.7);
  }
  // Never leave them lying if the browser holds animation back.
  setTimeout(() => layer.remove(), 5000);
}
