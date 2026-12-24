import { event, weddingContent, type Language } from '../data/weddingContent';

const IST = 330 * 60_000;
const DAY = 86_400_000;

const MONTHS: Record<Language, string[]> = {
  ml: ['ജനുവരി', 'ഫെബ്രുവരി', 'മാർച്ച്', 'ഏപ്രിൽ', 'മേയ്', 'ജൂൺ', 'ജൂലൈ', 'ഓഗസ്റ്റ്', 'സെപ്റ്റംബർ', 'ഒക്ടോബർ', 'നവംബർ', 'ഡിസംബർ'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
const WEEKDAYS: Record<Language, string[]> = {
  ml: ['ഞായറാഴ്ച', 'തിങ്കളാഴ്ച', 'ചൊവ്വാഴ്ച', 'ബുധനാഴ്ച', 'വ്യാഴാഴ്ച', 'വെള്ളിയാഴ്ച', 'ശനിയാഴ്ച'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

const start = Date.parse(event.muhurthamStart);
const end = Date.parse(event.muhurthamEnd);
const calendarEnd = Date.parse(event.calendarEnd);

/** Wall-clock parts in Kerala, whatever the guest's own time zone is. */
const inKerala = (time: number) => {
  const d = new Date(time + IST);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate(), weekday: d.getUTCDay(), hour: d.getUTCHours(), minute: d.getUTCMinutes() };
};
const pad = (n: number) => String(n).padStart(2, '0');

export const clock = (time: number) => {
  const { hour, minute } = inKerala(time);
  return `${pad(hour % 12 || 12)}:${pad(minute)}`;
};

export const muhurthamClock = { start: clock(start), end: clock(end) };

export function dateText(lang: Language) {
  const d = inKerala(start);
  return { day: String(d.day), monthYear: `${MONTHS[lang][d.month]} ${d.year}`, weekday: WEEKDAYS[lang][d.weekday] };
}

export function muhurthamText(lang: Language) {
  const am = (t: number) => (inKerala(t).hour < 12 ? 'AM' : 'PM');
  if (lang === 'en') return `Between ${clock(start)} ${am(start)} & ${clock(end)} ${am(end)}`;
  const h = inKerala(start).hour;
  const part = h < 12 ? 'രാവിലെ' : h < 16 ? 'ഉച്ചയ്ക്ക്' : 'വൈകുന്നേരം';
  return `${part} ${clock(start)} നും ${clock(end)} നും ഇടയ്ക്ക്`;
}

export type EventStatus =
  | { phase: 'before'; days: number; hours: number; minutes: number; seconds: number }
  | { phase: 'today' }
  | { phase: 'after'; days: number };

export function eventStatus(now: number): EventStatus {
  if (now < start) {
    const s = Math.floor((start - now) / 1000);
    return { phase: 'before', days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
  }
  // Whole calendar days in Kerala, so the count changes at midnight there.
  const days = Math.floor((now + IST) / DAY) - Math.floor((start + IST) / DAY);
  return days <= 0 ? { phase: 'today' } : { phase: 'after', days };
}

/** While developing, ?now=2026-10-01T08:00:00+05:30 shows the page as it looks at that time. */
const shift = (() => {
  if (!import.meta.env.DEV) return 0;
  const asked = Date.parse(new URLSearchParams(location.search).get('now')?.replace(' ', '+') ?? '');
  return Number.isNaN(asked) ? 0 : asked - Date.now();
})();
export const currentTime = () => Date.now() + shift;

export function calendarUrl(lang: Language) {
  const data = weddingContent[lang];
  const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const place = `${data.venue.name}, ${data.venue.address}, ${data.venue.city}`;
  const words = lang === 'ml' ? ['വിവാഹം', 'മുഹൂർത്തം', 'വേദി'] : ['Wedding', 'Muhurtham', 'Venue'];
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${words[0]}: ${data.groom.name} & ${data.bride.name}`,
    dates: `${stamp(start)}/${stamp(calendarEnd)}`,
    details: `${data.invitationText.heading}\n${words[1]}: ${muhurthamText(lang)}\n${words[2]}: ${place}`,
    location: place,
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}
