import RubberSegment from './reactbits/RubberSegment';
import { ui, type Language } from '../data/weddingContent';

const items = [
  { value: 'ml', label: <span lang="ml">മലയാളം</span> },
  { value: 'en', label: <span lang="en">English</span> },
];

export function LanguageSwitch({ lang, onLang }: { lang: Language; onLang: (lang: Language) => void }) {
  return (
    <RubberSegment
      className="language"
      items={items}
      value={lang}
      onChange={value => onLang(value as Language)}
      size="lg"
      radius={22}
      equalSlots={false}
      trackColor="rgb(255 255 255 / 0.82)"
      thumbColor="#0d5548"
      textColor="#36112f"
      activeTextColor="#ffffff"
      aria-label={ui[lang].language}
    />
  );
}
