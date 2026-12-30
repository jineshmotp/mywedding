import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Stack from './reactbits/Stack';
import { ui, type Language, type WeddingData } from '../data/weddingContent';

gsap.registerPlugin(useGSAP);

export function Gallery({ data, lang }: { data: WeddingData; lang: Language }) {
  const words = ui[lang];
  const wedding = data.photos.gallery;
  const engagement = data.photos.engagement;
  const photos = [...wedding, ...engagement];
  const [shown, setShown] = useState(0);
  const [top, setTop] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeFrom = useRef<number | null>(null);
  const photo = photos[shown];
  const { contextSafe } = useGSAP({ scope: dialog });
  const arrive = contextSafe((from: gsap.TweenVars) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo('figure', from, { x: 0, scale: 1, duration: 0.45, ease: 'power3.out', overwrite: true });
  });

  const open = (index: number) => {
    setShown(index);
    dialog.current?.showModal();
    arrive({ scale: 0.86, x: 0 });
  };
  const step = (by: number) => {
    setShown(now => (now + by + photos.length) % photos.length);
    arrive({ x: by * 70, scale: 1 });
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };
  const onPointerUp = (e: PointerEvent) => {
    const from = swipeFrom.current;
    swipeFrom.current = null;
    if (from !== null && Math.abs(e.clientX - from) > 45) step(e.clientX < from ? 1 : -1);
  };

  return (
    <section className="gallery">
      <div className="album">
        <h2>{words.gallery}</h2>
        <div className="gallery-row">
          {wedding.map((item, i) => (
            <figure key={item.url} className={[item.drawing && 'is-cut', item.drawing && item.width > item.height && 'is-wide', item.bare && 'is-bare'].filter(Boolean).join(' ') || undefined}>
              <button type="button" onClick={() => open(i)} aria-label={`${words.enlarge}: ${item.caption}`}>
                <img src={item.url} width={item.width} height={item.height} alt="" loading="lazy" />
              </button>
              <figcaption className={item.bare ? 'sr-only' : undefined}>{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      {engagement.length > 0 && (
        <div className="engagement">
          <div className="engagement-words">
            <h2>{words.engagement}</h2>
            <p className="prints-caption" aria-live="polite">
              {engagement[top]?.caption}
            </p>
            <button type="button" className="button see-large" onClick={() => open(wedding.length + top)}>
              <Expand size={18} aria-hidden="true" />
              {words.enlargeAll}
            </button>
          </div>
          {/* A pile of prints to flick through. The button opens the same pictures large, for every kind of user. */}
          <div className="prints">
            <Stack
              key={lang}
              layout="pile"
              radius={0}
              frame={10}
              frameColor="#ffffff"
              onChange={setTop}
              cards={engagement.map(item => (
                <img key={item.url} src={item.url} alt="" draggable={false} />
              ))}
            />
          </div>
        </div>
      )}

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={words.gallery}
        onKeyDown={onKeyDown}
        onClick={e => e.target === e.currentTarget && dialog.current?.close()}
      >
        <figure onPointerDown={e => (swipeFrom.current = e.clientX)} onPointerUp={onPointerUp} onPointerCancel={() => (swipeFrom.current = null)}>
          <img src={photo.url} width={photo.width} height={photo.height} alt={photo.caption} draggable={false} />
          <figcaption aria-live="polite">{photo.caption}</figcaption>
        </figure>
        <div className="lightbox-bar">
          <button type="button" onClick={() => step(-1)} aria-label={words.previous}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" onClick={() => dialog.current?.close()} aria-label={words.close}>
            <X aria-hidden="true" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label={words.next}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </dialog>
    </section>
  );
}
