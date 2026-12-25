import { ArrowLeft, MapPin } from 'lucide-react';
import { LanguageSwitch } from './LanguageSwitch';
import { ShareButton } from './ShareButton';
import { ui, type Language, type WeddingData } from '../data/weddingContent';

interface Props {
  data: WeddingData;
  lang: Language;
  onLang: (lang: Language) => void;
  onClose: () => void;
}

/** Back to the welcome screen, straight to the venue, share, and the language. */
export function TopBar({ data, lang, onLang, onClose }: Props) {
  return (
    <header className="bar">
      <nav>
        <button type="button" className="back" onClick={onClose}>
          <ArrowLeft size={18} aria-hidden="true" />
          <span>{data.buttons.backToWelcome}</span>
        </button>
        <a href="#venue">
          <MapPin size={18} aria-hidden="true" />
          <span>{ui[lang].seeVenue}</span>
        </a>
        <ShareButton data={data} lang={lang} />
      </nav>
      <LanguageSwitch lang={lang} onLang={onLang} />
    </header>
  );
}
