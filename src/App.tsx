import { useCallback, useEffect, useRef, useState } from 'react';
import { ui, weddingContent, type Language } from './data/weddingContent';
import { Welcome } from './components/Welcome';
import { TopBar } from './components/TopBar';
import { Invite } from './components/Invite';
import { People } from './components/People';
import { WeddingDate } from './components/WeddingDate';
import { Schedule } from './components/Schedule';
import { Gallery } from './components/Gallery';
import { Venue } from './components/Venue';
import { Thread } from './components/Thread';
import { Closing } from './components/Closing';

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
        <Thread main={mainRef} open={open} lang={lang} />
        <TopBar data={data} lang={lang} onLang={setLang} onClose={handleClose} />
        <Invite data={data} lang={lang} />
        <People data={data} />
        <Gallery data={data} lang={lang} />
        <WeddingDate data={data} lang={lang} />
        <Schedule data={data} lang={lang} />
        <Venue data={data} lang={lang} />
        <Closing data={data} />
      </main>
      <Welcome data={data} lang={lang} onLang={setLang} open={open} onOpened={handleOpened} />
    </>
  );
}
