import { Share2 } from 'lucide-react';
import { ui, type Language, type WeddingData } from '../data/weddingContent';
import { useShare } from '../lib/useShare';

export function ShareButton({ data, lang }: { data: WeddingData; lang: Language }) {
  const { share, result, link } = useShare(data, lang);
  return (
    <>
      <button type="button" className="share" onClick={share}>
        <Share2 size={18} aria-hidden="true" />
        <span>{data.buttons.share}</span>
      </button>
      <p className="share-result" role="status">
        {result === 'copied' && ui[lang].copied}
        {result === 'manual' && (
          <>
            {ui[lang].copyThis}: <span className="share-link">{link}</span>
          </>
        )}
      </p>
    </>
  );
}
