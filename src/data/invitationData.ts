export type Language = 'te' | 'en';

export const MAPS_URL = 'https://maps.app.goo.gl/kiit2tSawFAV3EAq6';
export const ORIGINAL_POSTER_URL = '/assets/aistudio/image_0ea77f0e.png';
export const ORIGINAL_POSTER_BACK_URL =
  '/assets/aistudio/8d5b6f49-141c-4de1-a0e3-24498112f881_70f507f9.jpg';

export interface ScriptureEntry {
  id: string;
  lines: string[];
  reference: string;
}

export interface InvitationContent {
  brandLabel: string;
  nav: {
    details: string;
    scripture: string;
    share: string;
    toggleLabel: string;
    musicOn: string;
    musicOff: string;
  };
  openingLine: string;
  churchName: string;
  hostedBy: string;
  eventTitle: string;
  eventTitleSecondary: string;
  dateValue: string;
  dayValue: string;
  timeValue: string;
  countdown: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
    liveNow: string;
    ended: string;
  };
  speakerLabel: string;
  speakerName: string;
  speakerLocation: string;
  venueLabel: string;
  venueLine1: string;
  venueLine2: string;
  hospitalityLabel: string;
  welcomeMessage: string;
  fellowshipMeal: string;
  scrollHint: string;
  sections: {
    detailsTitle: string;
    programTitle: string;
    scriptureTitle: string;
    shareTitle: string;
  };
  isaiahStatements: {
    items: string[];
    reference: string;
  };
  scriptures: ScriptureEntry[];
  actions: {
    directionsTitle: string;
    openMaps: string;
    viewPoster: string;
    shareWhatsApp: string;
    copyLink: string;
    linkCopied: string;
    addToCalendar: string;
    googleCalendar: string;
    downloadIcs: string;
    returnTop: string;
    closePoster: string;
  };
  posterModal: {
    title: string;
    caption: string;
    alt: string;
    altBack: string;
    frontSide: string;
    backSide: string;
  };
  inviters: {
    heading: string;
    pastorLabel: string;
    pastorName: string;
    pastorPlace: string;
    servantsLabel: string;
    servantsNames: string;
    membersLine: string;
    cellLabel: string;
    phones: Array<{ display: string; tel: string }>;
  };
  whatsappMessage: (shareUrl: string) => string;
}

export const INVITATION_CONTENT: Record<Language, InvitationContent> = {
  te: {
    brandLabel: 'ఆహ్వానం',
    nav: {
      details: 'వివరాలు',
      scripture: 'వాక్యములు',
      share: 'పంచుకోండి',
      toggleLabel: 'English',
      musicOn: 'సంగీతం ఆపండి',
      musicOff: 'సంగీతం',
    },
    openingLine: 'దేవుడు లోకమును ఎంతో ప్రేమించెను.',
    churchName: 'జీవముల గల దేవుని సంఘం',
    hostedBy: 'వారి నిర్వహించు',
    eventTitle: 'నూతన సంవత్సర ఆరాధన పండుగ',
    eventTitleSecondary: 'New Year Worship Celebration',
    dateValue: '02-01-2027',
    dayValue: 'శనివారం',
    timeValue: 'సా॥ 6 గం॥ల నుండి',
    countdown: {
      days: 'రోజులు',
      hours: 'గంటలు',
      minutes: 'నిమిషాలు',
      seconds: 'సెకన్లు',
      liveNow: 'ఆరాధన ప్రారంభమైంది',
      ended: 'ఆశీర్వాదకరమైన ఆరాధన ముగిసినది',
    },
    speakerLabel: 'వాక్యోపదేశకులు',
    speakerName: 'బ్రదర్. రాజేష్ కమల్ గారు,',
    speakerLocation: 'గుడివాడ.',
    venueLabel: 'స్థలం',
    venueLine1: 'గున్నేపల్లి అగ్రహారం,',
    venueLine2: 'సిద్ధార్థనగర్.',
    hospitalityLabel: 'ఆతిథ్యం',
    welcomeMessage: 'అందరికీ ఆహ్వానము',
    fellowshipMeal: 'ప్రేమ విందు కలదు',
    scrollHint: 'క్రిందికి స్క్రోల్ చేయండి',
    sections: {
      detailsTitle: 'ఆరాధన వివరాలు',
      programTitle: 'సువార్త ఆహ్వానము',
      scriptureTitle: 'పరిశుద్ధ వాక్యములు',
      shareTitle: 'ఆహ్వానాన్ని పంచుకోండి',
    },
    isaiahStatements: {
      items: [
        'దీనులకు సువార్త (శుభవార్త) ప్రకటించుటకు...',
        'నలిగిన హృదయము గలవారిని ద్రుఢ పరుచుటకు....',
        'చెరలో ఉన్నవారికి విడుదల కలిగించుటకు...',
        'బందించబడిన వారికి విముక్తి ప్రకటించుటకు...',
      ],
      reference: 'యెషయా 61 :1',
    },
    scriptures: [
      {
        id: 'john-1-4',
        lines: [
          'ఆయన లో జీవము ఉండెను',
          'ఆ జీవము మనుష్యులకు వెలుగుగా ఉండెను.',
        ],
        reference: 'యోహాను 1 :4',
      },
      {
        id: 'john-3-16',
        lines: [
          'దేవుడు లోకమును ఎంతో ప్రేమించెను',
          'కాగా ఆయన తన అద్వితీయ కుమారుడుగా పుట్టిన వాని యందు',
          'ప్రతి ఒక్కరు నశించక నిత్య జీవము',
          'పొందుటకు ఆయనను పుట్టించెను',
        ],
        reference: 'యోహాను 3 : 16',
      },
      {
        id: 'romans-10-19',
        lines: [
          'అది ఏమనగా ...',
          'యేసు “ప్రభువు ” అని నా నోటితో ఒప్పుకొని',
          'దేవుడు మృతులలో నుండి యేసుక్రీస్తును తిరిగి లేపినని',
          'నా హృదయమందు విశ్వాసముంచుటవలన నేను రక్షించబడితిని.',
        ],
        reference: 'రోమా 10 : 19',
      },
    ],
    actions: {
      directionsTitle: 'స్థలం మరియు దారి',
      openMaps: 'గూగుల్ మ్యాప్స్‌లో చూడండి',
      viewPoster: 'అసలు ఆహ్వాన పత్రిక',
      shareWhatsApp: 'వాట్సాప్‌లో పంచుకోండి',
      copyLink: 'లింక్ కాపీ చేయండి',
      linkCopied: 'లింక్ కాపీ అయింది',
      addToCalendar: 'క్యాలెండర్‌లో చేర్చండి',
      googleCalendar: 'గూగుల్ క్యాలెండర్',
      downloadIcs: 'క్యాలెండర్ ఫైల్ (.ics)',
      returnTop: 'పైకి వెళ్ళండి',
      closePoster: 'మూసివేయండి',
    },
    posterModal: {
      title: 'అసలు ఆహ్వాన పత్రిక',
      caption: 'జీవముల గల దేవుని సంఘం వారిచే ముద్రించబడిన ఆహ్వాన పత్రిక',
      alt: 'జీవముల గల దేవుని సంఘం - నూతన సంవత్సర ఆరాధన పండుగ ఆహ్వాన పత్రిక (ముందు భాగం)',
      altBack: 'జీవముల గల దేవుని సంఘం - ఆహ్వాన పత్రిక (వెనుక భాగం)',
      frontSide: 'ముందు భాగం',
      backSide: 'వెనుక భాగం',
    },
    inviters: {
      heading: 'ప్రేమతో ఆహ్వానించు వారు...',
      pastorLabel: 'ఆత్మీయ సేవకులు',
      pastorName: 'కె.సమూయేలురాజు గారు,',
      pastorPlace: 'రెడ్డిపల్లి',
      servantsLabel: 'సంఘ సేవకులు',
      servantsNames: 'స్టీఫెన్ (శ్రీను), శ్రీమతి బ్లెస్సి',
      membersLine: 'సంఘ సభ్యులు మరియు విశ్వాసులు',
      cellLabel: 'సెల్',
      phones: [
        { display: '94900 99470', tel: '+919490099470' },
        { display: '90008 26904', tel: '+919000826904' },
      ],
    },
    whatsappMessage: (shareUrl: string) =>
      `దేవుడు లోకమును ఎంతో ప్రేమించెను.\n\nజీవముల గల దేవుని సంఘం వారి నిర్వహించు\n*నూతన సంవత్సర ఆరాధన పండుగ*\n\nది. 02-01-2027 శనివారం | సా॥ 6 గం॥ల నుండి\nవాక్యోపదేశకులు: బ్రదర్. రాజేష్ కమల్ గారు, గుడివాడ.\nస్థలం: గున్నేపల్లి అగ్రహారం, సిద్ధార్థనగర్.\n\nఅందరికీ ఆహ్వానము · ప్రేమ విందు కలదు\n\nఆహ్వానం చూడండి:\n${shareUrl}\n\nలొకేషన్:\n${MAPS_URL}`,
  },
  en: {
    brandLabel: 'Invitation',
    nav: {
      details: 'Details',
      scripture: 'Scripture',
      share: 'Share',
      toggleLabel: 'తెలుగు',
      musicOn: 'Pause Music',
      musicOff: 'Music',
    },
    openingLine: 'God so loved the world.',
    churchName: 'Jeevamula Gala Devuni Sangham',
    hostedBy: 'Hosted by',
    eventTitle: 'New Year Worship Celebration',
    eventTitleSecondary: 'నూతన సంవత్సర ఆరాధన పండుగ',
    dateValue: '02-01-2027',
    dayValue: 'Saturday',
    timeValue: 'From 6:00 PM onwards',
    countdown: {
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
      liveNow: 'Worship has begun',
      ended: 'Concluded with blessings',
    },
    speakerLabel: 'Speaker',
    speakerName: 'Brother Rajesh Kamal,',
    speakerLocation: 'Gudivada.',
    venueLabel: 'Venue',
    venueLine1: 'Gunnepalli Agraharam,',
    venueLine2: 'Siddharthanagar.',
    hospitalityLabel: 'Hospitality',
    welcomeMessage: 'Everyone is welcome',
    fellowshipMeal: 'Love feast will be served',
    scrollHint: 'Scroll to explore',
    sections: {
      detailsTitle: 'Gathering Details',
      programTitle: 'Purpose of the Gathering',
      scriptureTitle: 'Holy Scripture',
      shareTitle: 'Share this Invitation',
    },
    isaiahStatements: {
      items: [
        'To proclaim good news (the Gospel) to the humble...',
        'To strengthen those with broken hearts...',
        'To bring release to those in captivity...',
        'To proclaim freedom to those who are bound...',
      ],
      reference: 'Isaiah 61:1',
    },
    scriptures: [
      {
        id: 'john-1-4',
        lines: [
          'In Him was life,',
          'and that life was the light of all mankind.',
        ],
        reference: 'John 1:4',
      },
      {
        id: 'john-3-16',
        lines: [
          'God so loved the world,',
          'that He brought forth His only begotten Son,',
          'so that everyone who believes in Him shall not perish,',
          'but have eternal life.',
        ],
        reference: 'John 3:16',
      },
      {
        id: 'romans-10-19',
        lines: [
          'That is...',
          'By confessing with my mouth that Jesus is “Lord,”',
          'and believing in my heart that God raised Jesus Christ from the dead,',
          'I am saved.',
        ],
        reference: 'Romans 10:19',
      },
    ],
    actions: {
      directionsTitle: 'Venue & Directions',
      openMaps: 'Open in Google Maps',
      viewPoster: 'Original Poster',
      shareWhatsApp: 'Share on WhatsApp',
      copyLink: 'Copy Invitation Link',
      linkCopied: 'Link Copied',
      addToCalendar: 'Add to Calendar',
      googleCalendar: 'Google Calendar',
      downloadIcs: 'Download .ics',
      returnTop: 'Back to Top',
      closePoster: 'Close',
    },
    posterModal: {
      title: 'Original Printed Poster',
      caption: 'Original Telugu invitation card hosted by Jeevamula Gala Devuni Sangham',
      alt: 'Original Telugu invitation poster for New Year Worship Celebration (Front Side)',
      altBack: 'Original Telugu invitation poster for New Year Worship Celebration (Back Side)',
      frontSide: 'Front Side',
      backSide: 'Back Side',
    },
    inviters: {
      heading: 'With Love, Inviting You...',
      pastorLabel: 'Spiritual Servants',
      pastorName: 'K. Samuel Raju,',
      pastorPlace: 'Reddipalli',
      servantsLabel: 'Church Servants',
      servantsNames: 'Stephen (Srinu), Mrs. Blessy',
      membersLine: 'Church Members and Believers',
      cellLabel: 'Cell',
      phones: [
        { display: '94900 99470', tel: '+919490099470' },
        { display: '90008 26904', tel: '+919000826904' },
      ],
    },
    whatsappMessage: (shareUrl: string) =>
      `God so loved the world.\n\nHosted by Jeevamula Gala Devuni Sangham\n*New Year Worship Celebration*\n\nSaturday, 02-01-2027 | From 6:00 PM onwards\nSpeaker: Brother Rajesh Kamal, Gudivada.\nVenue: Gunnepalli Agraharam, Siddharthanagar.\n\nEveryone is welcome · Love feast will be served\n\nView Invitation:\n${shareUrl}\n\nGoogle Maps:\n${MAPS_URL}`,
  },
};
