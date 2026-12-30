import { useRef } from 'react';
import { useFitText } from '../lib/useFitText';
import ScrollReveal from './reactbits/ScrollReveal';
import type { Language, WeddingData } from '../data/weddingContent';

export function Invite({ data, lang }: { data: WeddingData; lang: Language }) {
  const { invitationText: text } = data;
  const names = useRef<HTMLHeadingElement>(null);
  useFitText(names, data.groom.name + data.bride.name);
  return (
    <section className="invite">
      <p className="invite-kicker">{text.heading}</p>
      <h1 ref={names} tabIndex={-1}>
        <span>{data.groom.name}</span> <i>&amp;</i> <span>{data.bride.name}</span>
      </h1>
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
      <div className={data.photos.hero.drawing ? 'invite-slot is-cut' : 'invite-slot'} aria-hidden="true" />
    </section>
  );
}
