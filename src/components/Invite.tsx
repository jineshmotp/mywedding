import ScrollReveal from './reactbits/ScrollReveal';
import type { Language, WeddingData } from '../data/weddingContent';

export function Invite({ data, lang }: { data: WeddingData; lang: Language }) {
  const { invitationText: text } = data;
  return (
    <section className="invite">
      <h1 tabIndex={-1}>{text.heading}</h1>
      <div className="invite-words">
        <ScrollReveal
          key={lang}
          baseOpacity={0.65}
          baseRotation={0}
          enableBlur={false}
          stagger={0.12}
          containerClassName="invite-lead"
          wordAnimationEnd="bottom 95%"
        >
          {text.lead}
        </ScrollReveal>
        <p>{text.body}</p>
      </div>
      <div className={data.photos.hero.cut ? 'invite-slot is-cut' : 'invite-slot'} aria-hidden="true" />
    </section>
  );
}
