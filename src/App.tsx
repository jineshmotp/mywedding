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
import { Stage } from './components/Stage';
import { Closing } from './components/Closing';

export default function App() {
  const [lang, setLang] = useState<Language>('ml');
  const [open, setOpen] = useState(false);
  const [begun, setBegun] = useState(false);
  // On the stage every part is always on screen, so the map is fetched only when its scene is near.
  const [staged, setStaged] = useState(false);
  const [nearMap, setNearMap] = useState(false);
  const showMap = useCallback(() => setNearMap(true), []);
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
    setBegun(true);
    setOpen(true);
    // Move keyboard and screen-reader users into the invitation once it can be reached.
    requestAnimationFrame(() => mainRef.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true }));
  }, []);

  const handleBegin = useCallback(() => setBegun(true), []);

  const handleClose = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setOpen(false);
    setBegun(false);
  }, []);

  return (
    <>
      <main ref={mainRef} className="invitation" inert={!open}>
        <Stage main={mainRef} data={data} lang={lang} open={open} begun={begun} onStaged={setStaged} onNearMap={showMap}>
          <TopBar data={data} lang={lang} onLang={setLang} onClose={handleClose} />
          <div className="opening">
            <Invite data={data} lang={lang} />
          </div>
          <People data={data} />
          <Gallery data={data} lang={lang} />
          <WeddingDate data={data} lang={lang} />
          <Schedule data={data} lang={lang} />
          <Venue data={data} lang={lang} mapNeeded={!staged || nearMap} />
          <Closing data={data} />
        </Stage>
      </main>
      <Welcome data={data} lang={lang} onLang={setLang} open={open} onBegin={handleBegin} onOpened={handleOpened} />
    </>
  );
}
