/*
 * SAMPLE CONTENT. The people, date, venue and phone numbers here are placeholders.
 *
 * To put in the real details, change only this file:
 *   1. `event`: date and times. Weekday, month, countdown and calendar link follow by themselves.
 *   2. `groom` and `bride`: name, parents, residence, in both `ml` and `en`.
 *   3. `date.malayalamEra`: the Kollam era date, checked against a panchangam. Left out until then.
 *   4. `venue` and `timeline`, in both languages.
 *   5. `rsvp.contacts`: real numbers. Only then set `phoneLinksLive` to true.
 *   6. `photos`: the couple's own pictures, in public/images. The first also has a 640 px copy.
 *   7. `photos.engagement`: the three pictures there are SAMPLE DRAWINGS. Put the real engagement
 *      photographs in public/images and list them; an empty list hides that part of the gallery.
 */

/** Sample numbers may belong to strangers, so no call or WhatsApp links until this is true. */
export const phoneLinksLive: boolean = false;

/** The only place the date and time are set. Countdown, calendar link and all date text use it. */
export const event = {
  muhurthamStart: '2027-04-25T09:30:00+05:30',
  muhurthamEnd: '2027-04-25T10:15:00+05:30',
  /** End of the calendar entry. */
  calendarEnd: '2027-04-25T14:00:00+05:30',
};

export type Language = 'en' | 'ml';

export interface TimelineEvent {
  time: string;
  title: string;
  desc: string;
  iconName: 'music' | 'ring' | 'flower' | 'utensils';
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
  /** Day, month and weekday come from `event` below. Only the Kollam era date is typed by hand. */
  date: { malayalamEra?: string };
  /** The time itself comes from `event` below. */
  muhurtham: { label: string };
  venue: {
    name: string;
    subVenue: string;
    address: string;
    city: string;
    state: string;
    landmark: string;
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
    hero: {
      url: string;
      caption: string;
    };
    ceremony: {
      url: string;
      caption: string;
    };
    celebration: {
      url: string;
      caption: string;
    };
    /** Shown as its own group in the gallery. Leave empty to hide it. */
    engagement: { url: string; caption: string; width: number; height: number }[];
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
    date: {},
    muhurtham: {
      label: "സുമംഗലീ മുഹൂർത്തം",
    },
    venue: {
      name: "ശ്രീ പൂർണ്ണത്രയീശ ക്ഷേത്ര ഓഡിറ്റോറിയം",
      subVenue: "കല്യാണ മണ്ഡപം",
      address: "സ്റ്റാച്യു ജംഗ്ഷൻ, തൃപ്പൂണിത്തുറ",
      city: "കൊച്ചി",
      state: "കേരളം - 682301",
      landmark: "ശ്രീ പൂർണ്ണത്രയീശ ക്ഷേത്രത്തിന് സമീപം",
      googleMapsUrl: "https://maps.google.com/?q=Sree+Poornathrayeesa+Temple+Tripunithura+Kochi",
      mapsEmbedQuery: "Sree+Poornathrayeesa+Temple+Tripunithura+Kochi",
    },
    invitationText: {
      heading: "സ്നേഹപൂർവ്വം വിവാഹത്തിലേക്ക് ക്ഷണിക്കുന്നു",
      lead: "ഈശ്വരാനുഗ്രഹത്തോടും കുടുംബാംഗങ്ങളുടെ അനുഗ്രഹാശിസ്സുകളോടും കൂടി ഞങ്ങളുടെ വിവാഹം ശുഭമുഹൂർത്തത്തിൽ നടത്താൻ നിശ്ചയിച്ചിരിക്കുന്നു.",
      body: "പുതിയൊരു ജീവിതത്തിലേക്ക് കാൽവെക്കുന്ന ഈ ശുഭവേളയിൽ അങ്ങയുടെയും കുടുംബാംഗങ്ങളുടെയും സാന്നിധ്യവും മംഗളാശംസകളും സാദരം അഭ്യർത്ഥിക്കുന്നു.",
      closing: "സ്നേഹാദരങ്ങളോടെ, കുടുംബാംഗങ്ങൾ",
    },
    timeline: [
      {
        time: "09:00 AM",
        title: "നാദസ്വരം & ആഗമനം",
        desc: "മംഗള നാദസ്വരത്തോടൊപ്പം അതിഥികളെ സ്വീകരിക്കുന്നു",
        iconName: "music",
      },
      {
        time: "09:45 AM",
        title: "സുമംഗലീ മുഹൂർത്തം & താലികെട്ട്",
        desc: "പവിത്രമായ താലികെട്ടും ശുഭ മംഗല്യ ചടങ്ങുകളും",
        iconName: "ring",
      },
      {
        time: "10:30 AM",
        title: "മാലയിടൽ & പുഷ്പവൃഷ്ടി",
        desc: "തുളസിമാല ചാർത്തലും ആശീർവാദവും",
        iconName: "flower",
      },
      {
        time: "11:30 AM മുതൽ",
        title: "പരമ്പരാഗത കേരളീയ സദ്യ",
        desc: "വിഭവസമൃദ്ധമായ പരമ്പരാഗത തൂശനില സദ്യ",
        iconName: "utensils",
      },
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
      hero: {
        url: "/images/couple_1.webp",
        caption: "പുതിയൊരു യാത്രയുടെ ശുഭാരംഭം",
      },
      ceremony: {
        url: "/images/couple_2.webp",
        caption: "വിശുദ്ധ ബന്ധത്തിന്റെ മംഗല്യ നിമിഷം",
      },
      celebration: {
        url: "/images/couple_3.webp",
        caption: "സ്നേഹവും പ്രാർത്ഥനയും നിറഞ്ഞ ദിനം",
      },
      engagement: [
        { url: "/images/engagement_1.webp", caption: "മോതിരം മാറൽ", width: 1200, height: 896 },
        { url: "/images/engagement_2.webp", caption: "വിവാഹനിശ്ചയ വേദി", width: 896, height: 1200 },
        { url: "/images/engagement_3.webp", caption: "താംബൂലം", width: 896, height: 1200 },
      ],
    },
    rsvp: {
      title: "ബന്ധപ്പെടേണ്ട നമ്പറുകൾ",
      note: "താങ്കളുടെ സാന്നിധ്യം ഞങ്ങൾക്ക് ഏറ്റവും വലിയ അനുഗ്രഹമാണ്",
      contacts: [
        { name: "രാമചന്ദ്രൻ നായർ", phone: "+91 98470 12345" },
        { name: "മുരളീധരൻ പിള്ള", phone: "+91 94471 67890" },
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
    date: {},
    muhurtham: {
      label: "Auspicious Muhurtham",
    },
    venue: {
      name: "Sree Poornathrayeesa Temple Auditorium",
      subVenue: "Kalyana Mandapam",
      address: "Statue Junction, Tripunithura",
      city: "Kochi",
      state: "Kerala - 682301",
      landmark: "Near East Nada, Sree Poornathrayeesa Temple",
      googleMapsUrl: "https://maps.google.com/?q=Sree+Poornathrayeesa+Temple+Tripunithura+Kochi",
      mapsEmbedQuery: "Sree+Poornathrayeesa+Temple+Tripunithura+Kochi",
    },
    invitationText: {
      heading: "Cordially Invite Your Gracious Presence",
      lead: "With the divine blessings of God Almighty and our elders, we joyfully celebrate the sacred wedding of our children.",
      body: "We request the honor of your gracious presence, prayers, and blessings with family and friends on this auspicious occasion as they begin their sacred journey together.",
      closing: "With Warm Regards & Best Compliments, Families & Well-wishers",
    },
    timeline: [
      {
        time: "09:00 AM",
        title: "Welcome & Nadaswaram",
        desc: "Auspicious musical welcome with traditional Nadaswaram",
        iconName: "music",
      },
      {
        time: "09:45 AM",
        title: "Auspicious Muhurtham & Thalikettu",
        desc: "The sacred tying of the sacred Thali thread",
        iconName: "ring",
      },
      {
        time: "10:30 AM",
        title: "Varmala & Flower Shower",
        desc: "Exchange of sacred jasmine garlands & blessings",
        iconName: "flower",
      },
      {
        time: "11:30 AM onwards",
        title: "Traditional Kerala Sadhya",
        desc: "Authentic royal Kerala wedding feast served on plantain leaf",
        iconName: "utensils",
      },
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
      hero: {
        url: "/images/couple_1.webp",
        caption: "Beginning of an eternal journey of love",
      },
      ceremony: {
        url: "/images/couple_2.webp",
        caption: "Bound in sacred vows and timeless traditions",
      },
      celebration: {
        url: "/images/couple_3.webp",
        caption: "Surrounded by smiles, blessings, and grace",
      },
      engagement: [
        { url: "/images/engagement_1.webp", caption: "Exchange of rings", width: 1200, height: 896 },
        { url: "/images/engagement_2.webp", caption: "The engagement stage", width: 896, height: 1200 },
        { url: "/images/engagement_3.webp", caption: "Thamboolam", width: 896, height: 1200 },
      ],
    },
    rsvp: {
      title: "Contact & RSVP",
      note: "Your esteemed presence and prayers are our most treasured gifts",
      contacts: [
        { name: "Ramachandran Nair", phone: "+91 98470 12345" },
        { name: "Muralidharan Pillai", phone: "+91 94471 67890" },
      ],
    },
  },
};

/** Interface words that were not part of the invitation text. */
export const ui = {
  ml: {
    pageTitle: 'വിവാഹ ക്ഷണക്കത്ത്',
    language: 'ഭാഷ',
    skip: 'നേരെ അകത്തേക്ക്',
    enlargeAll: 'ചിത്രങ്ങൾ വലുതായി കാണുക',
    engagement: 'വിവാഹനിശ്ചയം',
    until: 'മുഹൂർത്തത്തിന് ഇനി',
    today: 'ഇന്നാണ് ആ ശുഭദിനം',
    since: 'ആ ശുഭദിനം കഴിഞ്ഞിട്ട്',
    days: 'ദിവസം',
    hours: 'മണിക്കൂർ',
    minutes: 'മിനിറ്റ്',
    seconds: 'സെക്കൻഡ്',
    gallery: 'മംഗല്യ ചിത്രങ്ങൾ',
    schedule: 'വിവാഹ ചടങ്ങുകൾ',
    venue: 'വേദി',
    seeVenue: 'വേദിയും മാപ്പും',
    map: 'വേദിയുടെ മാപ്പ്',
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
    skip: 'Skip to the invitation',
    enlargeAll: 'See the photos large',
    engagement: 'Engagement',
    until: 'Until the muhurtham',
    today: 'Today is the day',
    since: 'Since the wedding day',
    days: 'days',
    hours: 'hours',
    minutes: 'minutes',
    seconds: 'seconds',
    gallery: 'Couple moments',
    schedule: 'Ceremony schedule',
    venue: 'Venue',
    seeVenue: 'Venue and map',
    map: 'Map of the venue',
    enlarge: 'Enlarge',
    close: 'Close',
    next: 'Next photo',
    previous: 'Previous photo',
    copied: 'Link copied',
    copyThis: 'Copy this link',
  },
} satisfies Record<Language, Record<string, string>>;
