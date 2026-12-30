/*
 * The names and photographs are real. STILL SAMPLES: the date, times, venue, and everything in [brackets].
 *
 * To put in the real details, change only this file:
 *   1. `event`: date and times. Weekday, month, countdown and calendar link follow by themselves.
 *   2. `groom` and `bride`: name, parents, residence, in both `ml` and `en`.
 *   3. `venue` and `timeline`, in both languages.
 *   4. `rsvp.contacts`: real numbers. Only then set `phoneLinksLive` to true.
 *   5. `photos`: the couple's own pictures, in public/images. scripts/cut-photos.sh makes them.
 *      `groom` and `bride` are upright portraits (4 : 5). `gallery` can hold any number of pictures.
 *      Everything but `engagement` is a drawing made from a photograph by scripts/cut-photos.sh; `drawing`
 *      names its parts. Leave `drawing` out to show a plain photograph in a rounded frame.
 *   6. `photos.engagement`: the pile of prints; an empty list hides it.
 *
 * The user asked for no religious symbols: keep them out of the words and the pictures.
 */

/** Sample numbers may belong to strangers, so no call or WhatsApp links until this is true. */
export const phoneLinksLive: boolean = false;

/** The only place the date and time are set. Countdown, calendar link and all date text use it. */
export const event = {
  start: '2027-04-25T09:30:00+05:30',
  end: '2027-04-25T10:15:00+05:30',
  /** End of the calendar entry. */
  calendarEnd: '2027-04-25T14:00:00+05:30',
};

export type Language = 'en' | 'ml';

export interface TimelineEvent {
  time: string;
  title: string;
  desc: string;
}

export interface Photo {
  url: string;
  /** Where the parts of a drawing are (…_map.webp), so that the page can draw it line by line. */
  drawing?: string;
  caption: string;
  width: number;
  height: number;
  /** The picture speaks for itself: its caption is only read aloud. */
  bare?: boolean;
}

export interface WeddingData {
  groom: {
    name: string;
    sub: string;
    parents: string;
    residence: string;
  };
  bride: {
    name: string;
    sub: string;
    parents: string;
    residence: string;
  };
  venue: {
    name: string;
    address: string;
    city: string;
    state: string;
    googleMapsUrl: string;
    mapsEmbedQuery: string;
  };
  invitationText: {
    heading: string;
    lead: string;
    body: string;
    closing: string;
  };
  timeline: TimelineEvent[];
  buttons: {
    /** Small line over the button of the first screen, and the button itself. */
    toOpen: string;
    viewInvite: string;
    backToWelcome: string;
    getDirections: string;
    addToCalendar: string;
    calendarSuccess: string;
    share: string;
  };
  photos: {
    /** The two together, on the first screen and again on the last. */
    hero: Photo;
    groom: string;
    bride: string;
    /** Where the parts of these two drawings are. */
    groomDrawing?: string;
    brideDrawing?: string;
    gallery: Photo[];
    /** Shown as its own group in the gallery. Leave empty to hide it. */
    engagement: Photo[];
  };
  rsvp: {
    title: string;
    note: string;
    contacts: {
      name: string;
      phone: string;
    }[];
  };
}

export const weddingContent: Record<Language, WeddingData> = {
  ml: {
    groom: {
      name: "ജിനേഷ്",
      sub: "വരൻ",
      parents: "[അച്ഛന്റെയും അമ്മയുടെയും പേര്]",
      residence: "ഒറ്റപ്പാലം, പാലക്കാട്",
    },
    bride: {
      name: "കീർത്തി",
      sub: "വധു",
      parents: "[അച്ഛന്റെയും അമ്മയുടെയും പേര്]",
      residence: "കൊടുങ്ങല്ലൂർ, തൃശ്ശൂർ",
    },
    venue: {
      name: "കല്യാണ മണ്ഡപം",
      address: "സ്റ്റാച്യു ജംഗ്ഷൻ, തൃപ്പൂണിത്തുറ",
      city: "കൊച്ചി",
      state: "കേരളം - 682301",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Statue+Junction+Tripunithura",
      mapsEmbedQuery: "Statue+Junction+Tripunithura",
    },
    invitationText: {
      heading: "സ്നേഹപൂർവ്വം വിവാഹത്തിലേക്ക് ക്ഷണിക്കുന്നു",
      lead: "കുടുംബാംഗങ്ങളുടെ ആശീർവാദത്തോടെ ഞങ്ങൾ ഒരുമിച്ചൊരു ജീവിതം തുടങ്ങുന്നു.",
      body: "ആ സന്തോഷത്തിൽ പങ്കുചേരാൻ താങ്കളെയും കുടുംബത്തെയും സ്നേഹത്തോടെ ക്ഷണിക്കുന്നു.",
      closing: "സ്നേഹാദരങ്ങളോടെ, കുടുംബാംഗങ്ങൾ",
    },
    timeline: [
      { time: "9:00", title: "അതിഥികളെ സ്വീകരിക്കൽ", desc: "നാദസ്വരത്തോടെ സ്വാഗതം" },
      { time: "9:45", title: "വിവാഹം", desc: "രണ്ടു കുടുംബങ്ങളുടെയും സാന്നിധ്യത്തിൽ" },
      { time: "10:30", title: "മാലയിടൽ", desc: "വധൂവരന്മാർ പരസ്പരം മാല അണിയിക്കുന്നു" },
      { time: "11:30", title: "കേരളീയ സദ്യ", desc: "തൂശനിലയിൽ വിഭവസമൃദ്ധമായ സദ്യ" },
    ],
    buttons: {
      toOpen: "ക്ഷണക്കത്ത് തുറക്കാൻ",
      viewInvite: "ഇവിടെ ക്ലിക്ക് ചെയ്യൂ",
      backToWelcome: "സ്വാഗതം",
      getDirections: "വഴി കണ്ടെത്തുക (Google\u00a0Maps)",
      addToCalendar: "കലണ്ടറിൽ കുറിക്കുക",
      calendarSuccess: "കലണ്ടറിലേക്ക് ചേർത്തു",
      share: "പങ്കുവെക്കുക",
    },
    photos: {
      hero: { url: './images/couple_whole.webp', drawing: './images/couple', caption: 'ജിനേഷും കീർത്തിയും', width: 1024, height: 1536 },
      groom: './images/jinesh_whole.webp',
      bride: './images/keerthi_whole.webp',
      groomDrawing: './images/jinesh',
      brideDrawing: './images/keerthi',
      gallery: [
        { url: './images/walk_whole.webp', drawing: './images/walk', caption: 'കൈകോർത്ത് ഒരുമിച്ച്', width: 1024, height: 1535 },
        { url: './images/seated_whole.webp', drawing: './images/seated', caption: 'വരിക്കാശ്ശേരി മനയുടെ പടിയിൽ', width: 1820, height: 2200, bare: true },
      ],
      engagement: [
        { url: './images/ring_1.webp', caption: 'ഞങ്ങളുടെ മോതിരങ്ങൾ', width: 800, height: 1200 },
        { url: './images/ring_2.webp', caption: 'മോതിരം മാറൽ', width: 1200, height: 800 },
        { url: './images/ring_3.webp', caption: 'ആ നിമിഷം', width: 800, height: 1200 },
        { url: './images/ring_4.webp', caption: 'പുതിയൊരു തുടക്കം', width: 800, height: 1200 },
      ],
    },
    rsvp: {
      title: "ബന്ധപ്പെടേണ്ട നമ്പറുകൾ",
      note: "താങ്കളുടെ സാന്നിധ്യം ഞങ്ങൾക്ക് ഏറെ സന്തോഷമാണ്",
      contacts: [
        { name: "[വരന്റെ വീട്ടിൽ നിന്ന്]", phone: "+91 98470 XXXXX" },
        { name: "[വധുവിന്റെ വീട്ടിൽ നിന്ന്]", phone: "+91 94471 XXXXX" },
      ],
    },
  },
  en: {
    groom: {
      name: "Jinesh",
      sub: "The Groom",
      parents: "[Parents’ names]",
      residence: "Ottapalam, Palakkad",
    },
    bride: {
      name: "Keerthi",
      sub: "The Bride",
      parents: "[Parents’ names]",
      residence: "Kodungallur, Thrissur",
    },
    venue: {
      name: "Kalyana Mandapam",
      address: "Statue Junction, Tripunithura",
      city: "Kochi",
      state: "Kerala - 682301",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Statue+Junction+Tripunithura",
      mapsEmbedQuery: "Statue+Junction+Tripunithura",
    },
    invitationText: {
      heading: "With love, we invite you to our wedding",
      lead: "With the good wishes of our families, we are beginning a life together.",
      body: "We would be delighted if you and your family could share this joy with us.",
      closing: "With warm regards, our families",
    },
    timeline: [
      { time: "9:00", title: "Welcoming our guests", desc: "To the music of the nadaswaram" },
      { time: "9:45", title: "The wedding", desc: "With both families present" },
      { time: "10:30", title: "Exchange of garlands", desc: "The couple garland each other" },
      { time: "11:30", title: "Kerala sadhya", desc: "A full feast served on a banana leaf" },
    ],
    buttons: {
      toOpen: "To open the invitation",
      viewInvite: "Click here",
      backToWelcome: "Welcome",
      getDirections: "Get Directions (Google\u00a0Maps)",
      addToCalendar: "Save to Calendar",
      calendarSuccess: "Added to Calendar",
      share: "Share Invitation",
    },
    photos: {
      hero: { url: './images/couple_whole.webp', drawing: './images/couple', caption: 'Jinesh and Keerthi', width: 1024, height: 1536 },
      groom: './images/jinesh_whole.webp',
      bride: './images/keerthi_whole.webp',
      groomDrawing: './images/jinesh',
      brideDrawing: './images/keerthi',
      gallery: [
        { url: './images/walk_whole.webp', drawing: './images/walk', caption: 'Hand in hand', width: 1024, height: 1535 },
        { url: './images/seated_whole.webp', drawing: './images/seated', caption: 'On the steps of Varikkassery Mana', width: 1820, height: 2200, bare: true },
      ],
      engagement: [
        { url: './images/ring_1.webp', caption: 'Our rings', width: 800, height: 1200 },
        { url: './images/ring_2.webp', caption: 'Exchange of rings', width: 1200, height: 800 },
        { url: './images/ring_3.webp', caption: 'That moment', width: 800, height: 1200 },
        { url: './images/ring_4.webp', caption: 'A new beginning', width: 800, height: 1200 },
      ],
    },
    rsvp: {
      title: "Get in touch",
      note: "Your presence will mean a great deal to us",
      contacts: [
        { name: "[Groom’s family]", phone: "+91 98470 XXXXX" },
        { name: "[Bride’s family]", phone: "+91 94471 XXXXX" },
      ],
    },
  },
};

/** Interface words that were not part of the invitation text. */
export const ui = {
  ml: {
    pageTitle: 'വിവാഹ ക്ഷണക്കത്ത്',
    language: 'ഭാഷ',
    enlargeAll: 'ചിത്രങ്ങൾ വലുതായി കാണുക',
    engagement: 'വിവാഹനിശ്ചയം',
    until: 'വിവാഹത്തിന് ഇനി',
    today: 'ഇന്നാണ് ആ ദിവസം',
    since: 'ആ ദിവസം കഴിഞ്ഞിട്ട്',
    days: 'ദിവസം',
    hours: 'മണിക്കൂർ',
    minutes: 'മിനിറ്റ്',
    seconds: 'സെക്കൻഡ്',
    gallery: 'ഞങ്ങളുടെ ചിത്രങ്ങൾ',
    schedule: 'ആ ദിവസം',
    when: 'കല്യാണം എന്നാണ്?',
    scratch: 'സ്വർണ്ണം ചുരണ്ടി നോക്കൂ',
    showDate: 'തീയതി കാണിക്കൂ',
    venue: 'എത്തേണ്ട സ്ഥലം',
    seeVenue: 'സ്ഥലം',
    map: 'സ്ഥലത്തിന്റെ മാപ്പ്',
    enlarge: 'വലുതായി കാണുക',
    close: 'അടയ്ക്കുക',
    next: 'അടുത്ത ചിത്രം',
    previous: 'മുൻ ചിത്രം',
    copied: 'ലിങ്ക് പകർത്തി',
    copyThis: 'ഈ ലിങ്ക് പകർത്തുക',
  },
  en: {
    pageTitle: 'Wedding invitation',
    language: 'Language',
    enlargeAll: 'See the photos large',
    engagement: 'Engagement',
    until: 'Until the wedding',
    today: 'Today is the day',
    since: 'Since the wedding day',
    days: 'days',
    hours: 'hours',
    minutes: 'minutes',
    seconds: 'seconds',
    gallery: 'Our pictures',
    schedule: 'The day',
    when: 'When is the wedding?',
    scratch: 'Scratch the gold to find out',
    showDate: 'Show the date',
    venue: 'How to find us',
    seeVenue: 'Venue',
    map: 'Map of the venue',
    enlarge: 'Enlarge',
    close: 'Close',
    next: 'Next photo',
    previous: 'Previous photo',
    copied: 'Link copied',
    copyThis: 'Copy this link',
  },
} satisfies Record<Language, Record<string, string>>;
