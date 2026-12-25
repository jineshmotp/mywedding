/*
 * SAMPLE CONTENT. The people, date, venue and phone numbers here are placeholders.
 *
 * To put in the real details, change only this file:
 *   1. `event`: date and times. Weekday, month, countdown and calendar link follow by themselves.
 *   2. `groom` and `bride`: name, parents, residence, in both `ml` and `en`.
 *   3. `venue` and `timeline`, in both languages.
 *   4. `rsvp.contacts`: real numbers. Only then set `phoneLinksLive` to true.
 *   5. `photos`: the couple's own pictures, in public/images. The first also has a 640 px copy.
 *      `groom` and `bride` are upright portraits (4 : 5). `gallery` can hold any number of pictures.
 *      `cut` is the same picture without its background. Make it with scripts/cut-photos.sh, or leave
 *      it out: the photograph then shows whole, in a rounded frame.
 *   6. `photos.engagement`: the three pictures there are SAMPLE DRAWINGS. Put the real engagement
 *      photographs in public/images and list them; an empty list hides that part of the gallery.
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
  /** The same picture without its background. */
  cut?: string;
  caption: string;
  width: number;
  height: number;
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
    viewInvite: string;
    backToWelcome: string;
    getDirections: string;
    addToCalendar: string;
    calendarSuccess: string;
    share: string;
  };
  photos: {
    /** The large photograph on the first screen. */
    hero: Photo;
    groom: string;
    bride: string;
    /** The same two without their background. */
    groomCut?: string;
    brideCut?: string;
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
      name: "അനന്തു",
      sub: "വരൻ",
      parents: "ശ്രീ രാമചന്ദ്രൻ നായർ & ശ്രീമതി ഗീത",
      residence: "പാലക്കാട്",
    },
    bride: {
      name: "ദേവിക",
      sub: "വധു",
      parents: "ശ്രീ മുരളീധരൻ പിള്ള & ശ്രീമതി രാധിക",
      residence: "തൃപ്പൂണിത്തുറ, കൊച്ചി",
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
      viewInvite: "ക്ഷണക്കത്ത് കാണുക",
      backToWelcome: "സ്വാഗതം",
      getDirections: "വഴി കണ്ടെത്തുക (Google\u00a0Maps)",
      addToCalendar: "കലണ്ടറിൽ കുറിക്കുക",
      calendarSuccess: "കലണ്ടറിലേക്ക് ചേർത്തു",
      share: "പങ്കുവെക്കുക",
    },
    photos: {
      hero: { url: "./images/couple_main.webp", cut: "./images/couple_main_cut.webp", caption: "പുതിയൊരു യാത്രയുടെ തുടക്കം", width: 1160, height: 1450 },
      groom: "./images/groom.webp",
      bride: "./images/bride.webp",
      groomCut: "./images/groom_cut.webp",
      brideCut: "./images/bride_cut.webp",
      gallery: [
        { url: "./images/couple_main.webp", cut: "./images/couple_main_cut.webp", caption: "പുതിയൊരു യാത്രയുടെ തുടക്കം", width: 1160, height: 1450 },
        { url: "./images/couple_hands2.webp", cut: "./images/couple_hands2_cut.webp", caption: "കൈകോർത്ത്", width: 1000, height: 750 },
        { url: "./images/couple_hands.webp", cut: "./images/couple_hands_cut.webp", caption: "എന്നും ഒരുമിച്ച്", width: 1000, height: 750 },
      ],
      engagement: [
        { url: "./images/engagement_1.webp", caption: "മോതിരം മാറൽ", width: 1200, height: 896 },
        { url: "./images/engagement_2.webp", caption: "വിവാഹനിശ്ചയ വേദി", width: 896, height: 1200 },
        { url: "./images/engagement_3.webp", caption: "മധുരം പങ്കിടൽ", width: 896, height: 1200 },
      ],
    },
    rsvp: {
      title: "ബന്ധപ്പെടേണ്ട നമ്പറുകൾ",
      note: "താങ്കളുടെ സാന്നിധ്യം ഞങ്ങൾക്ക് ഏറെ സന്തോഷമാണ്",
      contacts: [
        { name: "രാമചന്ദ്രൻ നായർ", phone: "+91 98470 XXXXX" },
        { name: "മുരളീധരൻ പിള്ള", phone: "+91 94471 XXXXX" },
      ],
    },
  },
  en: {
    groom: {
      name: "Ananthu",
      sub: "The Groom",
      parents: "S/o Sri. Ramachandran Nair & Smt. Geetha",
      residence: "Palakkad",
    },
    bride: {
      name: "Devika",
      sub: "The Bride",
      parents: "D/o Sri. Muralidharan Pillai & Smt. Radhika",
      residence: "Tripunithura, Kochi",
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
      viewInvite: "View Invitation",
      backToWelcome: "Welcome",
      getDirections: "Get Directions (Google\u00a0Maps)",
      addToCalendar: "Save to Calendar",
      calendarSuccess: "Added to Calendar",
      share: "Share Invitation",
    },
    photos: {
      hero: { url: "./images/couple_main.webp", cut: "./images/couple_main_cut.webp", caption: "The beginning of a new journey", width: 1160, height: 1450 },
      groom: "./images/groom.webp",
      bride: "./images/bride.webp",
      groomCut: "./images/groom_cut.webp",
      brideCut: "./images/bride_cut.webp",
      gallery: [
        { url: "./images/couple_main.webp", cut: "./images/couple_main_cut.webp", caption: "The beginning of a new journey", width: 1160, height: 1450 },
        { url: "./images/couple_hands2.webp", cut: "./images/couple_hands2_cut.webp", caption: "Hand in hand", width: 1000, height: 750 },
        { url: "./images/couple_hands.webp", cut: "./images/couple_hands_cut.webp", caption: "Always together", width: 1000, height: 750 },
      ],
      engagement: [
        { url: "./images/engagement_1.webp", caption: "Exchange of rings", width: 1200, height: 896 },
        { url: "./images/engagement_2.webp", caption: "The engagement stage", width: 896, height: 1200 },
        { url: "./images/engagement_3.webp", caption: "Sharing sweets", width: 896, height: 1200 },
      ],
    },
    rsvp: {
      title: "Get in touch",
      note: "Your presence will mean a great deal to us",
      contacts: [
        { name: "Ramachandran Nair", phone: "+91 98470 XXXXX" },
        { name: "Muralidharan Pillai", phone: "+91 94471 XXXXX" },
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
    gallery: 'Our photographs',
    schedule: 'The day',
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
