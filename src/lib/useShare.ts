import { useState } from 'react';
import { ui, type Language, type WeddingData } from '../data/weddingContent';
import { dateText } from './eventTime';

/** Opens the phone's share sheet, or copies the link, or shows it to copy by hand. */
export function useShare(data: WeddingData, lang: Language) {
  const [result, setResult] = useState<'idle' | 'copied' | 'manual'>('idle');
  const link = `${location.origin}${location.pathname}`;
  const share = async () => {
    const date = dateText(lang);
    const title = `${data.groom.name}, ${data.bride.name} | ${ui[lang].pageTitle}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: `${title}, ${date.day} ${date.monthYear}`, url: link });
        return;
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      setResult('copied');
    } catch {
      setResult('manual');
    }
  };
  return { share, result, link };
}
