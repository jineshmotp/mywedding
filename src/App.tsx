import { useCallback, useEffect, useRef, useState } from 'react';
import { ui, weddingContent, type Language } from './data/weddingContent';
import { LeafCover } from './components/LeafCover';
import { Hero } from './components/Hero';
import { Families } from './components/Families';
import { DateAndMuhurtham } from './components/DateAndMuhurtham';
import { Schedule } from './components/Schedule';
import { Gallery } from './components/Gallery';
import { Venue } from './components/Venue';
import { Closing } from './components/Closing';
import { Thread } from './components/Thread';

export default function App() {
  const [lang, setLang] = useState<Language>('ml');
  const [open, setOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const data = weddingContent[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${data.groom.name}, ${data.bride.name} | ${ui[lang].pageTitle}`;
  }, [lang, data]);

  useEffect(() => {
    document.documentElement.classList.toggle('is-closed', !open);
  }, [open]);

  const handleOpened = useCallback(() => {
    setOpen(true);
    // Move keyboard and screen-reader users into the invitation once it can be reached.
    requestAnimationFrame(() => mainRef.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true }));
  }, []);

  const handleClose = useCallback(() => {
    window.scrollTo(0, 0);
    setOpen(false);
  }, []);

  return (
    <>
      <main ref={mainRef} className="invitation" inert={!open}>
        <Thread layoutKey={lang} active={open} />
        <Hero data={data} lang={lang} onLang={setLang} onClose={handleClose} />
        <Families data={data} />
        <DateAndMuhurtham data={data} lang={lang} />
        <Schedule data={data} lang={lang} />
        <Gallery data={data} lang={lang} />
        <Venue data={data} lang={lang} />
        <Closing data={data} lang={lang} />
      </main>
      <LeafCover data={data} lang={lang} onLang={setLang} open={open} onOpened={handleOpened} />
    </>
  );
}
