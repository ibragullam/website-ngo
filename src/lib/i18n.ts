import type { Locale } from "@/lib/locales";

export type ProgramCopy = {
  name: string;
  description: string;
  focus: string[];
};

export type ValueCopy = {
  title: string;
  description: string;
};

export type SiteMessages = {
  header: {
    home: string;
    about: string;
    programs: string;
    news: string;
    careers: string;
    contact: string;
    menuOpen: string;
    menuClose: string;
    staffPortal: string;
    mainNav: string;
    homeLabel: string;
    language: string;
  };
  footer: {
    description: string;
    organization: string;
    about: string;
    programs: string;
    news: string;
    getInvolved: string;
    careers: string;
    volunteer: string;
    partner: string;
    contact: string;
    sendMessage: string;
    copyright: string;
    motto: string;
  };
  home: {
    badge: string;
    titleFirst: string;
    titleSecond: string;
    description: string;
    programsCta: string;
    aboutCta: string;
    stats: { value: string; label: string }[];
    artLabel: string;
    artTitle: string;
    artCaption: string;
    scrollCue: string;
    areasLabel: string;
    areasTitle: string;
    areasDescription: string;
    highlights: { title: string; description: string }[];
    allAreas: string;
    missionLabel: string;
    missionTitle: string;
    missionDescription: string;
    missionPoints: string[];
    missionCta: string;
    impactLabel: string;
    impactTitle: string;
    impactDescription: string;
    allPrograms: string;
    teamEyebrow: string;
    teamTitleFirst: string;
    teamTitleSecond: string;
    teamMembers: { name: string; role: string; image: string }[];
    joinLabel: string;
    joinTitle: string;
    joinDescription: string;
    joinCta: string;
  };
  about: {
    eyebrow: string;
    titleFirst: string;
    titleSecond: string;
    description: string;
    storyLabel: string;
    storyTitle: string;
    storyFirst: string;
    storySecond: string;
    storyLink: string;
    storyArt: string;
    stats: { value: string; label: string }[];
    statsNote: string;
    valuesLabel: string;
    valuesTitle: string;
    valuesDescription: string;
    closingLabel: string;
    closingTitle: string;
    closingDescription: string;
    closingCta: string;
    values: ValueCopy[];
  };
  programs: {
    eyebrow: string;
    title: string;
    description: string;
    introLabel: string;
    introTitle: string;
    introDescription: string;
    closingLabel: string;
    closingTitle: string;
    closingCta: string;
    items: ProgramCopy[];
  };
  news: {
    eyebrow: string;
    title: string;
    description: string;
    emptyLabel: string;
    emptyTitle: string;
    emptyDescription: string;
    programsCta: string;
    contactCta: string;
  };
  careers: {
    eyebrow: string;
    title: string;
    description: string;
    introLabel: string;
    introTitle: string;
    introDescription: string;
    contactCta: string;
    contactNote: string;
    statusLabel: string;
    emptyTitle: string;
    emptyDescription: string;
    jobsLabel: string;
    jobsTitle: string;
    jobsDescription: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchButton: string;
    departmentLabel: string;
    locationLabel: string;
    closingLabel: string;
    salaryLabel: string;
    applicantsLabel: string;
    detailsCta: string;
    applyCta: string;
    noResultsTitle: string;
    noResultsDescription: string;
    backToJobs: string;
    responsibilitiesLabel: string;
    requirementsLabel: string;
    jobDescriptionLabel: string;
    employmentTypes: {
      fullTime: string;
      partTime: string;
      contract: string;
      temporary: string;
      internship: string;
      onSite: string;
      hybrid: string;
      remote: string;
    };
    applicationTitle: string;
    applicationDescription: string;
    nameLabel: string;
    emailFieldLabel: string;
    phoneLabel: string;
    coverLetterLabel: string;
    resumeLabel: string;
    resumeHelp: string;
    consentLabel: string;
    submitApplication: string;
    submitting: string;
    successTitle: string;
    successDescription: string;
    referenceLabel: string;
    applicationErrors: {
      invalid: string;
      duplicate: string;
      unavailable: string;
      rateLimited: string;
      resume: string;
      failed: string;
    };
  };
  contact: {
    eyebrow: string;
    title: string;
    description: string;
    introLabel: string;
    introTitle: string;
    introDescription: string;
    privacyNote: string;
    formTitle: string;
    formDescription: string;
    mailtoNotice: string;
  };
};

const en: SiteMessages = {
  header: {
    home: "Home",
    about: "About",
    programs: "Programs",
    news: "News",
    careers: "Careers",
    contact: "Contact us",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    staffPortal: "Staff Portal",
    mainNav: "Main navigation",
    homeLabel: "Hand in Hand Eastern Africa — home",
    language: "Choose language",
  },
  footer: {
    description:
      "Empowering communities and changing lives through humanitarian relief, education, and sustainable development.",
    organization: "Hand in Hand Eastern Africa",
    about: "About us",
    programs: "Our programs",
    news: "News and updates",
    getInvolved: "Get involved",
    careers: "Careers",
    volunteer: "Volunteer",
    partner: "Partner with us",
    contact: "Contact",
    sendMessage: "View contact information",
    copyright: "Hand in Hand Eastern Africa. All rights reserved.",
    motto: "Community-led development",
  },
  home: {
    badge: "Non-governmental organization · Est. 2010",
    titleFirst: "Empowering communities.",
    titleSecond: "Changing lives.",
    description:
      "We work alongside communities to deliver humanitarian relief, education, and sustainable development — putting people at the heart of every intervention.",
    programsCta: "Explore our programs",
    aboutCta: "Discover our story",
    stats: [
      { value: "60,000+", label: "Lives reached" },
      { value: "8", label: "Countries of operation" },
      { value: "94%", label: "Funds to programs" },
    ],
    artLabel: "Change begins together",
    artTitle: "Together, we can",
    artCaption: "Communities leading the way",
    scrollCue: "Scroll to discover",
    areasLabel: "What we do",
    areasTitle: "Investing in the things that matter",
    areasDescription:
      "We take an integrated approach to the root causes of hardship — from urgent relief to lasting opportunities.",
    highlights: [
      { title: "Education", description: "Better opportunities for children and young people." },
      { title: "Livelihoods", description: "Skills and sustainable ways to earn a living." },
      { title: "Health", description: "Health and wellbeing for every community." },
      { title: "Clean water", description: "Water and sanitation where they are needed." },
    ],
    allAreas: "Explore all our areas of work",
    missionLabel: "Our mission",
    missionTitle: "Community-led. Evidence-informed. Built to last.",
    missionDescription:
      "Since 2010, we have believed lasting change happens when communities lead their own development. We design programs together, learn from results, and build partnerships for the long term.",
    missionPoints: [
      "Communities help shape every program",
      "Financial transparency and accountability",
      "Long-term partnerships, not short-term fixes",
      "Measurable outcomes and regular reporting",
    ],
    missionCta: "Read our story",
    impactLabel: "Our impact",
    impactTitle: "Programs that make a practical difference",
    impactDescription:
      "Every area of work contributes to healthier, more educated and more resilient communities.",
    allPrograms: "All programs",
    teamEyebrow: "Team",
    teamTitleFirst: "Meet",
    teamTitleSecond: "our members.",
    teamMembers: [
      { name: "Andrew Bowe", role: "Support Staff", image: "/team/andrew-bowe.png" },
      { name: "Carla Culos", role: "Volunteer", image: "/team/carla-culos.png" },
      { name: "Alisha Mahen", role: "Volunteer", image: "/team/alisha-mahen.png" },
      { name: "Alexandra Trab", role: "Support Staff", image: "/team/alexandra-trab.png" },
    ],
    joinLabel: "Get involved",
    joinTitle: "Find your way to make a difference.",
    joinDescription:
      "Join our team, share your skills, or start a partnership with Hand in Hand Eastern Africa.",
    joinCta: "Let's talk",
  },
  about: {
    eyebrow: "Who we are",
    titleFirst: "Rooted in community.",
    titleSecond: "Driven by purpose.",
    description:
      "We believe sustainable change happens when communities lead their own development. Since 2010, we have worked alongside communities to make that a reality.",
    storyLabel: "Our story",
    storyTitle: "Change lasts when communities lead it.",
    storyFirst:
      "What began in 2010 as a grassroots humanitarian response has grown into an organization working across multiple areas. Our founders partnered with local community leaders to build an integrated approach connecting relief, education and economic opportunity.",
    storySecond:
      "We believe life's challenges cannot be solved one at a time. That's why we listen to communities, design solutions with local partners, and focus on long-term outcomes.",
    storyLink: "Discover our programs",
    storyArt: "Together",
    stats: [
      { value: "2010", label: "Year we began" },
      { value: "8", label: "Countries of operation" },
      { value: "1,200+", label: "Community volunteers" },
      { value: "94%", label: "Funds to programs" },
    ],
    statsNote:
      "These figures are from the materials supplied with the original website and should be confirmed before publication.",
    valuesLabel: "Our values",
    valuesTitle: "What guides everything we do",
    valuesDescription: "These principles keep our work accountable to people and shared goals.",
    closingLabel: "What's next",
    closingTitle: "Let's work together for meaningful change.",
    closingDescription: "Contact us to explore how we can work together.",
    closingCta: "Contact us",
    values: [
      {
        title: "Community partnership",
        description:
          "Every program is designed with the communities we serve. Their voices and leadership shape our work.",
      },
      {
        title: "Transparency and accountability",
        description:
          "We value audits, transparent financial reporting, and accountability to communities and partners.",
      },
      {
        title: "Evidence-informed decisions",
        description:
          "We measure outcomes, listen to feedback, and improve programs based on what works.",
      },
      {
        title: "Sustainability",
        description:
          "We support communities to sustain progress and lead change long after a project ends.",
      },
    ],
  },
  programs: {
    eyebrow: "What we do",
    title: "Our programs",
    description:
      "Integrated, community-led programs tackling the root causes of poverty, vulnerability, and inequality.",
    introLabel: "Our areas of work",
    introTitle: "Solutions that see the whole picture.",
    introDescription:
      "We work with communities and local partners to identify priorities and develop responses that fit local needs.",
    closingLabel: "Work with us",
    closingTitle: "Have an idea, a skill, or a partnership to share?",
    closingCta: "Let's talk",
    items: [
      {
        name: "Humanitarian relief",
        description:
          "Food assistance, emergency shelter, essential supplies, and psychosocial support for communities affected by crises.",
        focus: ["Food assistance", "Shelter", "Emergency response"],
      },
      {
        name: "Education access",
        description:
          "Building schools, supporting teachers, providing scholarships and digital tools for children and young people.",
        focus: ["Scholarships", "Schools", "Digital learning"],
      },
      {
        name: "Livelihoods and skills",
        description:
          "Vocational training, access to microfinance, and agricultural support to help families build sustainable incomes.",
        focus: ["Vocational training", "Microfinance", "Agriculture"],
      },
      {
        name: "Health and nutrition",
        description:
          "Outreach clinics, maternal and child health, nutrition programs, and community health worker training.",
        focus: ["Maternal and child health", "Nutrition", "Community care"],
      },
      {
        name: "Water, sanitation and hygiene",
        description:
          "Water wells and solar pumps, sanitation facilities, and hygiene education for underserved communities.",
        focus: ["Clean water", "Sanitation", "Hygiene education"],
      },
      {
        name: "Gender equity",
        description:
          "Supporting girls' education, women's economic empowerment, gender-based violence prevention, and leadership.",
        focus: ["Girls' education", "Women's empowerment", "Leadership"],
      },
    ],
  },
  news: {
    eyebrow: "Stay informed",
    title: "News and updates",
    description: "Updates on our work, programs, and partnerships with communities.",
    emptyLabel: "From Hand in Hand Eastern Africa",
    emptyTitle: "No new updates just yet.",
    emptyDescription:
      "We'll share new updates here when they are available. Learn more about our work through our programs or get in touch.",
    programsCta: "Explore our programs",
    contactCta: "Contact us",
  },
  careers: {
    eyebrow: "Join our team",
    title: "Make your work matter.",
    description:
      "We welcome people committed to serving communities and creating meaningful change.",
    introLabel: "Careers at Hand in Hand Eastern Africa",
    introTitle: "Your skills can help communities move forward.",
    introDescription:
      "We value people who listen to communities, work with integrity, and stay open to learning. New vacancies will be posted here.",
    contactCta: "Contact us",
    contactNote: "Official contact details will be shared here when available.",
    statusLabel: "Job openings",
    emptyTitle: "There are no open positions right now.",
    emptyDescription:
      "Please check this page again later or visit our contact page for updates.",
    jobsLabel: "Current opportunities",
    jobsTitle: "Find your next opportunity.",
    jobsDescription:
      "Explore open roles and join a team working alongside communities across Tanzania.",
    searchLabel: "Search vacancies",
    searchPlaceholder: "Role, team, or location",
    searchButton: "Search",
    departmentLabel: "Team",
    locationLabel: "Location",
    closingLabel: "Apply by",
    salaryLabel: "Salary range",
    applicantsLabel: "Applicants",
    detailsCta: "View role",
    applyCta: "Apply now",
    noResultsTitle: "No roles match your search.",
    noResultsDescription: "Try a different search, or check back when new roles are posted.",
    backToJobs: "Back to all opportunities",
    responsibilitiesLabel: "What you will do",
    requirementsLabel: "What you will bring",
    jobDescriptionLabel: "About this role",
    employmentTypes: {
      fullTime: "Full-time",
      partTime: "Part-time",
      contract: "Contract",
      temporary: "Temporary",
      internship: "Internship",
      onSite: "On-site",
      hybrid: "Hybrid",
      remote: "Remote",
    },
    applicationTitle: "Apply for this role",
    applicationDescription:
      "Share a few details and attach your CV as a PDF or Word document (5 MB maximum).",
    nameLabel: "Full name",
    emailFieldLabel: "Email address",
    phoneLabel: "Phone number (optional)",
    coverLetterLabel: "Why are you interested in this role?",
    resumeLabel: "CV / resume (PDF or Word)",
    resumeHelp: "PDF or Word document, up to 5 MB.",
    consentLabel:
      "I consent to Hand in Hand Eastern Africa using this information, including AI-assisted screening, to assess my suitability for this role.",
    submitApplication: "Submit application",
    submitting: "Submitting…",
    successTitle: "Your application is in.",
    successDescription:
      "Thank you for your interest. Your application has been recorded for the recruitment team.",
    referenceLabel: "Application reference",
    applicationErrors: {
      invalid: "Check the required fields and try again.",
      duplicate: "An application with this email is already on file for this role.",
      unavailable: "This role is no longer accepting applications.",
      rateLimited: "Too many submissions. Please try again later.",
      resume: "Choose a valid PDF or Word resume no larger than 5 MB.",
      failed: "We could not submit your application. Please try again.",
    },
  },
  contact: {
    eyebrow: "We're here to listen",
    title: "Get in touch.",
    description:
      "Our official contact channels are being prepared. Please check back soon for verified details.",
    introLabel: "Start a conversation",
    introTitle: "How can we work together?",
    introDescription:
      "Explore our programs and partnerships while we prepare official contact details for the website.",
    privacyNote: "This page does not collect or store messages.",
    formTitle: "Contact channels are being set up",
    formDescription: "We are preparing our official contact details for launch.",
    mailtoNotice:
      "Please check back here when our website domain is ready for verified contact information.",
  },
};

const sw: SiteMessages = {
  header: {
    home: "Nyumbani",
    about: "Kuhusu sisi",
    programs: "Programu",
    news: "Habari",
    careers: "Ajira",
    contact: "Wasiliana nasi",
    menuOpen: "Fungua menyu",
    menuClose: "Funga menyu",
    staffPortal: "Lango la Watumishi",
    mainNav: "Menyu kuu",
    homeLabel: "Hand in Hand Eastern Africa — ukurasa wa mwanzo",
    language: "Chagua lugha",
  },
  footer: {
    description:
      "Kuwezesha jamii na kubadili maisha kupitia msaada wa kibinadamu, elimu na maendeleo endelevu.",
    organization: "Hand in Hand Eastern Africa",
    about: "Kuhusu sisi",
    programs: "Programu zetu",
    news: "Habari na taarifa",
    getInvolved: "Shiriki nasi",
    careers: "Nafasi za kazi",
    volunteer: "Kujitolea",
    partner: "Ushirikiano",
    contact: "Wasiliana",
    sendMessage: "Angalia mawasiliano",
    copyright: "Hand in Hand Eastern Africa. Haki zote zimehifadhiwa.",
    motto: "Maendeleo yanayoongozwa na jamii",
  },
  home: {
    badge: "Shirika lisilo la kiserikali · Tangu 2010",
    titleFirst: "Kuwezesha jamii.",
    titleSecond: "Kubadili maisha.",
    description:
      "Tunashirikiana na jamii kuleta msaada wa kibinadamu, elimu na maendeleo endelevu — tukitanguliza watu katika kila hatua.",
    programsCta: "Gundua programu zetu",
    aboutCta: "Jifunze kuhusu sisi",
    stats: [
      { value: "60,000+", label: "Maisha yaliyofikiwa" },
      { value: "8", label: "Nchi tunakofanya kazi" },
      { value: "94%", label: "Fedha kwa programu" },
    ],
    artLabel: "Mabadiliko huanza pamoja",
    artTitle: "Pamoja tunaweza",
    artCaption: "Jamii ikiwa mstari wa mbele",
    scrollCue: "Shuka kuona zaidi",
    areasLabel: "Tunachofanya",
    areasTitle: "Maeneo tunayowekeza katika maisha",
    areasDescription:
      "Tunashughulikia chanzo cha changamoto kwa mtazamo jumuishi — kuanzia msaada wa dharura hadi fursa za kujitegemea.",
    highlights: [
      { title: "Elimu", description: "Fursa bora kwa watoto na vijana." },
      { title: "Kipato", description: "Ujuzi na maisha endelevu." },
      { title: "Afya", description: "Afya na ustawi kwa wote." },
      { title: "Maji safi", description: "Maji na usafi katika jamii." },
    ],
    allAreas: "Tazama maeneo yetu yote ya kazi",
    missionLabel: "Dhamira yetu",
    missionTitle: "Jamii inaongoza. Ushahidi unaelekeza. Mabadiliko yanadumu.",
    missionDescription:
      "Tangu 2010, tunaamini mabadiliko ya kweli hutokea pale jamii zinapoongoza safari yao ya maendeleo. Tunabuni programu pamoja, tunajifunza kutokana na matokeo na kujenga ushirikiano wa muda mrefu.",
    missionPoints: [
      "Jamii hushiriki katika kila hatua ya programu",
      "Uwazi wa fedha na uwajibikaji kwa washirika",
      "Ushirikiano wa muda mrefu, si suluhisho la muda mfupi",
      "Matokeo yanayopimika na taarifa za mara kwa mara",
    ],
    missionCta: "Soma hadithi yetu",
    impactLabel: "Athari zetu",
    impactTitle: "Programu zinazogusa maisha kwa vitendo",
    impactDescription:
      "Kila eneo la kazi linaunganishwa na lengo moja: jamii zenye afya, elimu na fursa zaidi.",
    allPrograms: "Programu zote",
    teamEyebrow: "Timu",
    teamTitleFirst: "Kutana na",
    teamTitleSecond: "wanachama wetu.",
    teamMembers: [
      { name: "Andrew Bowe", role: "Wafanyakazi wa usaidizi", image: "/team/andrew-bowe.png" },
      { name: "Carla Culos", role: "Mjitolea", image: "/team/carla-culos.png" },
      { name: "Alisha Mahen", role: "Mjitolea", image: "/team/alisha-mahen.png" },
      { name: "Alexandra Trab", role: "Wafanyakazi wa usaidizi", image: "/team/alexandra-trab.png" },
    ],
    joinLabel: "Jiunge nasi",
    joinTitle: "Tafuta namna yako ya kuleta mabadiliko.",
    joinDescription:
      "Jiunge na timu, shiriki ujuzi wako au anzisha ushirikiano na Hand in Hand Eastern Africa.",
    joinCta: "Tuongee",
  },
  about: {
    eyebrow: "Sisi ni nani",
    titleFirst: "Tumekita mizizi kwenye jamii.",
    titleSecond: "Tunaongozwa na dhamira.",
    description:
      "Tunaamini mabadiliko endelevu hutokea pale jamii zinapoongoza maendeleo yao. Tangu 2010, tumekuwa tukishirikiana na jamii kufanikisha hilo.",
    storyLabel: "Hadithi yetu",
    storyTitle: "Mabadiliko hudumu jamii inapoyaongoza.",
    storyFirst:
      "Kilichoanza mwaka 2010 kama mwitikio wa kibinadamu unaoongozwa na jamii kimekua na kuwa shirika linalofanya kazi katika maeneo mbalimbali. Waanzilishi wetu walishirikiana na viongozi wa jamii kujenga mtazamo unaounganisha misaada, elimu na fursa za kiuchumi.",
    storySecond:
      "Tunaamini changamoto za maisha haziwezi kutatuliwa moja baada ya nyingine. Ndiyo maana tunasikiliza jamii, tunatengeneza suluhisho pamoja na washirika wa eneo husika na kuangalia matokeo ya muda mrefu.",
    storyLink: "Jifunze kuhusu programu zetu",
    storyArt: "Pamoja",
    stats: [
      { value: "2010", label: "Tangu tulipoanza" },
      { value: "8", label: "Nchi tunakofanya kazi" },
      { value: "1,200+", label: "Wajitolea wa jamii" },
      { value: "94%", label: "Fedha kwa programu" },
    ],
    statsNote:
      "Takwimu hizi zimetokana na nyaraka za tovuti iliyotolewa na zinapaswa kuthibitishwa kabla ya kuchapishwa.",
    valuesLabel: "Misingi yetu",
    valuesTitle: "Mambo yanayoongoza kila tunachofanya",
    valuesDescription:
      "Misingi hii hutuweka karibu na watu na malengo ya pamoja.",
    closingLabel: "Hatua inayofuata",
    closingTitle: "Tuungane kuleta mabadiliko yenye maana.",
    closingDescription: "Wasiliana nasi ili kujadili namna ya kushirikiana.",
    closingCta: "Wasiliana nasi",
    values: [
      {
        title: "Ushirikiano na jamii",
        description:
          "Kila programu hubuniwa kwa ushirikiano na jamii. Maoni na uongozi wa watu ndio msingi wa kazi yetu.",
      },
      {
        title: "Uwazi na uwajibikaji",
        description:
          "Tunathamini ukaguzi, taarifa za fedha zilizo wazi na uwajibikaji kwa jamii na washirika wetu.",
      },
      {
        title: "Maamuzi yanayotegemea ushahidi",
        description:
          "Tunapima matokeo, tunasikiliza mrejesho na kuboresha programu kulingana na mambo yanayofanya kazi.",
      },
      {
        title: "Uendelevu",
        description:
          "Tunasaidia jamii kuendeleza mafanikio na kusimamia mabadiliko hata baada ya mradi kukamilika.",
      },
    ],
  },
  programs: {
    eyebrow: "Tunachofanya",
    title: "Programu zetu",
    description:
      "Programu jumuishi, zinazoongozwa na jamii, zinazoshughulikia chanzo cha umaskini, mazingira magumu na ukosefu wa usawa.",
    introLabel: "Maeneo ya kazi",
    introTitle: "Suluhisho linaloangalia maisha kwa ujumla.",
    introDescription:
      "Tunafanya kazi na jamii na washirika wa eneo husika ili kutambua vipaumbele na kuendeleza majibu yanayofaa kwa mazingira yao.",
    closingLabel: "Tufanye kazi pamoja",
    closingTitle: "Una wazo, ujuzi au ushirikiano unaoweza kusaidia?",
    closingCta: "Tuongee",
    items: [
      {
        name: "Msaada wa kibinadamu",
        description:
          "Msaada wa chakula, makazi ya dharura, vifaa muhimu na huduma za msaada wa kisaikolojia kwa jamii zilizoathiriwa na majanga.",
        focus: ["Chakula", "Makazi", "Msaada wa dharura"],
      },
      {
        name: "Upatikanaji wa elimu",
        description:
          "Kujenga shule, kuwawezesha walimu, kutoa ufadhili wa masomo na zana za kidijitali ili watoto na vijana wapate elimu bora.",
        focus: ["Ufadhili wa masomo", "Shule", "Elimu ya kidijitali"],
      },
      {
        name: "Kujenga kipato na ujuzi",
        description:
          "Mafunzo ya ufundi, upatikanaji wa mitaji midogo na msaada wa kilimo ili familia zijenge kipato kinachodumu.",
        focus: ["Mafunzo ya ufundi", "Mitaji midogo", "Kilimo"],
      },
      {
        name: "Afya na lishe",
        description:
          "Huduma za afya zinazowafikia watu, afya ya mama na mtoto, lishe na mafunzo kwa wahudumu wa afya wa jamii.",
        focus: ["Afya ya mama na mtoto", "Lishe", "Huduma za jamii"],
      },
      {
        name: "Maji, usafi na afya ya mazingira",
        description:
          "Visima na pampu za nishati ya jua, miundombinu ya vyoo na elimu ya usafi kwa jamii zisizofikiwa vya kutosha.",
        focus: ["Maji safi", "Usafi wa mazingira", "Elimu ya usafi"],
      },
      {
        name: "Usawa wa kijinsia",
        description:
          "Kusaidia elimu ya wasichana, uwezeshaji wa wanawake kiuchumi, kuzuia ukatili wa kijinsia na kukuza uongozi.",
        focus: ["Elimu ya wasichana", "Uwezeshaji", "Uongozi"],
      },
    ],
  },
  news: {
    eyebrow: "Endelea kufuatilia",
    title: "Habari na taarifa",
    description: "Taarifa kuhusu kazi zetu, programu na ushirikiano na jamii.",
    emptyLabel: "Kutoka Hand in Hand Eastern Africa",
    emptyTitle: "Hakuna taarifa mpya kwa sasa.",
    emptyDescription:
      "Tutaweka taarifa mpya zitakapopatikana. Jifunze zaidi kuhusu kazi yetu kupitia programu zetu au wasiliana nasi.",
    programsCta: "Gundua programu zetu",
    contactCta: "Wasiliana nasi",
  },
  careers: {
    eyebrow: "Jiunge nasi",
    title: "Fanya kazi yenye maana.",
    description:
      "Tunakaribisha watu wanaojali kuhudumia jamii na kuleta mabadiliko yenye maana.",
    introLabel: "Kazi Hand in Hand Eastern Africa",
    introTitle: "Ujuzi wako unaweza kusaidia jamii kusonga mbele.",
    introDescription:
      "Tunathamini watu wanaosikiliza jamii, wanaofanya kazi kwa uadilifu na walio tayari kujifunza. Nafasi mpya zikitangazwa, taarifa zitawekwa hapa.",
    contactCta: "Wasiliana nasi",
    contactNote: "Taarifa rasmi za mawasiliano zitawekwa hapa zitakapopatikana.",
    statusLabel: "Nafasi za kazi",
    emptyTitle: "Hakuna nafasi zilizo wazi kwa sasa.",
    emptyDescription:
      "Tafadhali tembelea ukurasa huu tena baadaye au angalia ukurasa wetu wa mawasiliano kwa taarifa.",
    jobsLabel: "Nafasi zilizopo",
    jobsTitle: "Pata nafasi yako inayofuata.",
    jobsDescription:
      "Chunguza nafasi zilizo wazi na ujiunge na timu inayoshirikiana na jamii kote Tanzania.",
    searchLabel: "Tafuta nafasi za kazi",
    searchPlaceholder: "Nafasi, timu au eneo",
    searchButton: "Tafuta",
    departmentLabel: "Timu",
    locationLabel: "Eneo",
    closingLabel: "Tuma maombi kabla ya",
    salaryLabel: "Kiwango cha mshahara",
    applicantsLabel: "Waombaji",
    detailsCta: "Angalia nafasi",
    applyCta: "Tuma ombi",
    noResultsTitle: "Hakuna nafasi zinazolingana na utafutaji wako.",
    noResultsDescription: "Jaribu utafutaji mwingine au tembelea tena baadaye.",
    backToJobs: "Rudi kwenye nafasi zote",
    responsibilitiesLabel: "Majukumu yako",
    requirementsLabel: "Sifa unazopaswa kuwa nazo",
    jobDescriptionLabel: "Kuhusu nafasi hii",
    employmentTypes: {
      fullTime: "Ajira ya muda wote",
      partTime: "Ajira ya muda mfupi",
      contract: "Mkataba",
      temporary: "Ya muda",
      internship: "Mafunzo kwa vitendo",
      onSite: "Ofisini",
      hybrid: "Mseto",
      remote: "Kazi ya mbali",
    },
    applicationTitle: "Omba nafasi hii",
    applicationDescription:
      "Jaza maelezo machache na uambatishe wasifu wako wa PDF au Word (usiozidi MB 5).",
    nameLabel: "Jina kamili",
    emailFieldLabel: "Barua pepe",
    phoneLabel: "Namba ya simu (si lazima)",
    coverLetterLabel: "Kwa nini una nia ya nafasi hii?",
    resumeLabel: "Wasifu / CV (PDF au Word)",
    resumeHelp: "PDF au hati ya Word, hadi MB 5.",
    consentLabel:
      "Ninakubali Hand in Hand Eastern Africa kutumia taarifa hizi, ikiwemo uchunguzi unaosaidiwa na AI, kutathmini kama ninafaa kwa nafasi hii.",
    submitApplication: "Wasilisha ombi",
    submitting: "Inawasilisha…",
    successTitle: "Ombi lako limepokelewa.",
    successDescription:
      "Asante kwa nia yako. Timu ya ajira imepokea ombi lako.",
    referenceLabel: "Namba ya kumbukumbu ya ombi",
    applicationErrors: {
      invalid: "Kagua sehemu zinazohitajika kisha ujaribu tena.",
      duplicate: "Ombi lenye barua pepe hii tayari limewasilishwa kwa nafasi hii.",
      unavailable: "Nafasi hii haipokei maombi tena.",
      rateLimited: "Maombi mengi yametumwa. Tafadhali jaribu tena baadaye.",
      resume: "Chagua wasifu halali wa PDF au Word usiozidi MB 5.",
      failed: "Ombi lako halikuweza kutumwa. Tafadhali jaribu tena.",
    },
  },
  contact: {
    eyebrow: "Tuko hapa kusikiliza",
    title: "Wasiliana nasi.",
    description:
      "Njia rasmi za mawasiliano zinaandaliwa. Tafadhali tembelea tena hivi karibuni kwa taarifa sahihi.",
    introLabel: "Tuanzishe mazungumzo",
    introTitle: "Tunaweza kushirikiana vipi?",
    introDescription:
      "Jifunze kuhusu programu na ushirikiano wetu tunapoandaa taarifa rasmi za mawasiliano za tovuti.",
    privacyNote: "Ukurasa huu haukusanyi wala kuhifadhi ujumbe.",
    formTitle: "Tunatayarisha njia za mawasiliano",
    formDescription: "Tunaandaa taarifa rasmi za mawasiliano kwa ajili ya uzinduzi.",
    mailtoNotice:
      "Tembelea ukurasa huu tena baada ya kupata kikoa cha tovuti ili kuona taarifa sahihi za mawasiliano.",
  },
};

const fr: SiteMessages = {
  header: {
    home: "Accueil",
    about: "À propos",
    programs: "Programmes",
    news: "Actualités",
    careers: "Carrières",
    contact: "Nous contacter",
    menuOpen: "Ouvrir le menu",
    menuClose: "Fermer le menu",
    staffPortal: "Espace personnel",
    mainNav: "Navigation principale",
    homeLabel: "Hand in Hand Eastern Africa — accueil",
    language: "Choisir la langue",
  },
  footer: {
    description:
      "Renforcer les communautés et changer des vies grâce à l'aide humanitaire, à l'éducation et au développement durable.",
    organization: "Hand in Hand Eastern Africa",
    about: "À propos",
    programs: "Nos programmes",
    news: "Actualités",
    getInvolved: "Participez",
    careers: "Carrières",
    volunteer: "Bénévolat",
    partner: "Devenir partenaire",
    contact: "Contact",
    sendMessage: "Voir les coordonnées",
    copyright: "Hand in Hand Eastern Africa. Tous droits réservés.",
    motto: "Un développement porté par les communautés",
  },
  home: {
    badge: "Organisation non gouvernementale · Depuis 2010",
    titleFirst: "Renforcer les communautés.",
    titleSecond: "Changer des vies.",
    description:
      "Nous agissons aux côtés des communautés pour apporter une aide humanitaire, soutenir l'éducation et favoriser un développement durable, en plaçant les personnes au cœur de chaque action.",
    programsCta: "Découvrir nos programmes",
    aboutCta: "Notre histoire",
    stats: [
      { value: "60 000+", label: "Personnes touchées" },
      { value: "8", label: "Pays d'intervention" },
      { value: "94 %", label: "Des fonds aux programmes" },
    ],
    artLabel: "Le changement commence ensemble",
    artTitle: "Ensemble, nous pouvons",
    artCaption: "Les communautés ouvrent la voie",
    scrollCue: "Découvrir la suite",
    areasLabel: "Nos actions",
    areasTitle: "Investir dans l'essentiel",
    areasDescription:
      "Nous agissons sur les causes profondes des difficultés, de l'aide d'urgence aux perspectives durables.",
    highlights: [
      { title: "Éducation", description: "De meilleures perspectives pour les enfants et les jeunes." },
      { title: "Moyens de subsistance", description: "Des compétences et des revenus durables." },
      { title: "Santé", description: "La santé et le bien-être au sein des communautés." },
      { title: "Eau potable", description: "L'accès à l'eau et à l'assainissement." },
    ],
    allAreas: "Découvrir tous nos domaines d'action",
    missionLabel: "Notre mission",
    missionTitle: "Porté par les communautés. Guidé par les faits. Durable.",
    missionDescription:
      "Depuis 2010, nous sommes convaincus que le changement durable commence lorsque les communautés dirigent leur propre développement. Nous concevons les programmes ensemble, tirons des enseignements des résultats et construisons des partenariats durables.",
    missionPoints: [
      "Les communautés participent à chaque programme",
      "Transparence financière et responsabilité",
      "Des partenariats durables, pas des solutions temporaires",
      "Des résultats mesurables et des bilans réguliers",
    ],
    missionCta: "Lire notre histoire",
    impactLabel: "Notre impact",
    impactTitle: "Des programmes qui améliorent concrètement les vies",
    impactDescription:
      "Chaque domaine contribue à des communautés en meilleure santé, mieux éduquées et plus résilientes.",
    allPrograms: "Tous les programmes",
    teamEyebrow: "Équipe",
    teamTitleFirst: "Rencontrez",
    teamTitleSecond: "notre équipe.",
    teamMembers: [
      { name: "Andrew Bowe", role: "Personnel de soutien", image: "/team/andrew-bowe.png" },
      { name: "Carla Culos", role: "Bénévole", image: "/team/carla-culos.png" },
      { name: "Alisha Mahen", role: "Bénévole", image: "/team/alisha-mahen.png" },
      { name: "Alexandra Trab", role: "Personnel de soutien", image: "/team/alexandra-trab.png" },
    ],
    joinLabel: "Participez",
    joinTitle: "Trouvez votre façon de faire la différence.",
    joinDescription:
      "Rejoignez notre équipe, partagez vos compétences ou créez un partenariat avec Hand in Hand Eastern Africa.",
    joinCta: "Parlons-en",
  },
  about: {
    eyebrow: "Qui sommes-nous",
    titleFirst: "Ancrés dans les communautés.",
    titleSecond: "Guidés par une mission.",
    description:
      "Nous croyons que le changement durable survient lorsque les communautés prennent en main leur développement. Depuis 2010, nous travaillons à leurs côtés.",
    storyLabel: "Notre histoire",
    storyTitle: "Le changement dure lorsque les communautés le portent.",
    storyFirst:
      "Née en 2010 d'une réponse humanitaire locale, notre organisation intervient aujourd'hui dans plusieurs domaines. Nos fondateurs ont travaillé avec des responsables communautaires pour relier l'aide, l'éducation et les perspectives économiques.",
    storySecond:
      "Les difficultés de la vie ne se résolvent pas une par une. C'est pourquoi nous écoutons les communautés, concevons des solutions avec nos partenaires locaux et privilégions les résultats à long terme.",
    storyLink: "Découvrir nos programmes",
    storyArt: "Ensemble",
    stats: [
      { value: "2010", label: "Année de création" },
      { value: "8", label: "Pays d'intervention" },
      { value: "1 200+", label: "Bénévoles communautaires" },
      { value: "94 %", label: "Des fonds aux programmes" },
    ],
    statsNote:
      "Ces chiffres proviennent des documents fournis avec le site d'origine et doivent être confirmés avant publication.",
    valuesLabel: "Nos valeurs",
    valuesTitle: "Les principes qui guident notre action",
    valuesDescription:
      "Ces principes nous engagent envers les personnes et nos objectifs communs.",
    closingLabel: "Et maintenant",
    closingTitle: "Ensemble, faisons naître un changement durable.",
    closingDescription: "Contactez-nous pour envisager un partenariat.",
    closingCta: "Nous contacter",
    values: [
      {
        title: "Partenariat communautaire",
        description:
          "Chaque programme se construit avec les communautés. Leur parole et leur leadership guident notre action.",
      },
      {
        title: "Transparence et responsabilité",
        description:
          "Nous privilégions les audits, des rapports financiers transparents et la responsabilité envers nos partenaires.",
      },
      {
        title: "Des décisions fondées sur les faits",
        description:
          "Nous mesurons les résultats, écoutons les retours et améliorons nos programmes en fonction des enseignements.",
      },
      {
        title: "Durabilité",
        description:
          "Nous aidons les communautés à préserver les acquis et à poursuivre le changement après les projets.",
      },
    ],
  },
  programs: {
    eyebrow: "Nos actions",
    title: "Nos programmes",
    description:
      "Des programmes intégrés, portés par les communautés, qui s'attaquent aux causes de la pauvreté, de la vulnérabilité et des inégalités.",
    introLabel: "Nos domaines d'action",
    introTitle: "Des solutions qui prennent en compte toute la réalité.",
    introDescription:
      "Avec les communautés et les partenaires locaux, nous définissons les priorités et développons des réponses adaptées.",
    closingLabel: "Agissons ensemble",
    closingTitle: "Une idée, une compétence ou un partenariat à proposer ?",
    closingCta: "Parlons-en",
    items: [
      {
        name: "Aide humanitaire",
        description:
          "Aide alimentaire, abris d'urgence, produits essentiels et soutien psychosocial aux communautés touchées par les crises.",
        focus: ["Aide alimentaire", "Abris", "Urgences"],
      },
      {
        name: "Accès à l'éducation",
        description:
          "Construction d'écoles, accompagnement des enseignants, bourses et outils numériques pour les enfants et les jeunes.",
        focus: ["Bourses", "Écoles", "Apprentissage numérique"],
      },
      {
        name: "Moyens de subsistance et compétences",
        description:
          "Formation professionnelle, accès à la microfinance et appui agricole pour développer des revenus durables.",
        focus: ["Formation professionnelle", "Microfinance", "Agriculture"],
      },
      {
        name: "Santé et nutrition",
        description:
          "Cliniques mobiles, santé maternelle et infantile, nutrition et formation d'agents de santé communautaires.",
        focus: ["Santé maternelle et infantile", "Nutrition", "Soins communautaires"],
      },
      {
        name: "Eau, assainissement et hygiène",
        description:
          "Forages et pompes solaires, installations sanitaires et sensibilisation à l'hygiène dans les communautés mal desservies.",
        focus: ["Eau potable", "Assainissement", "Hygiène"],
      },
      {
        name: "Égalité de genre",
        description:
          "Soutien à l'éducation des filles, à l'autonomie économique des femmes, à la prévention des violences et au leadership.",
        focus: ["Éducation des filles", "Autonomie des femmes", "Leadership"],
      },
    ],
  },
  news: {
    eyebrow: "Restez informés",
    title: "Actualités et informations",
    description: "Des nouvelles de nos actions, programmes et partenariats.",
    emptyLabel: "Hand in Hand Eastern Africa vous informe",
    emptyTitle: "Aucune actualité pour le moment.",
    emptyDescription:
      "Les nouvelles seront publiées ici dès qu'elles seront disponibles. Découvrez nos programmes ou contactez-nous pour en savoir plus.",
    programsCta: "Découvrir nos programmes",
    contactCta: "Nous contacter",
  },
  careers: {
    eyebrow: "Rejoignez-nous",
    title: "Donnez du sens à votre travail.",
    description:
      "Nous recherchons des personnes engagées au service des communautés et d'un changement concret.",
    introLabel: "Carrières chez Hand in Hand Eastern Africa",
    introTitle: "Vos compétences peuvent faire avancer les communautés.",
    introDescription:
      "Nous apprécions les personnes à l'écoute, intègres et désireuses d'apprendre. Les nouveaux postes seront publiés ici.",
    contactCta: "Nous contacter",
    contactNote: "Les coordonnées officielles seront publiées ici dès qu'elles seront disponibles.",
    statusLabel: "Offres d'emploi",
    emptyTitle: "Aucun poste n'est à pourvoir actuellement.",
    emptyDescription:
      "Consultez cette page ultérieurement ou la page Contact pour suivre les prochaines mises à jour.",
    jobsLabel: "Postes à pourvoir",
    jobsTitle: "Trouvez votre prochaine opportunité.",
    jobsDescription:
      "Découvrez nos postes ouverts et rejoignez une équipe engagée auprès des communautés de Tanzanie.",
    searchLabel: "Rechercher une offre",
    searchPlaceholder: "Poste, équipe ou lieu",
    searchButton: "Rechercher",
    departmentLabel: "Équipe",
    locationLabel: "Lieu",
    closingLabel: "Date limite",
    salaryLabel: "Fourchette salariale",
    applicantsLabel: "Candidatures",
    detailsCta: "Voir le poste",
    applyCta: "Postuler",
    noResultsTitle: "Aucun poste ne correspond à votre recherche.",
    noResultsDescription:
      "Essayez une autre recherche ou revenez consulter les nouvelles offres.",
    backToJobs: "Retour à toutes les offres",
    responsibilitiesLabel: "Vos missions",
    requirementsLabel: "Votre profil",
    jobDescriptionLabel: "À propos du poste",
    employmentTypes: {
      fullTime: "Temps plein",
      partTime: "Temps partiel",
      contract: "Contrat",
      temporary: "Temporaire",
      internship: "Stage",
      onSite: "Sur site",
      hybrid: "Hybride",
      remote: "À distance",
    },
    applicationTitle: "Postuler à ce poste",
    applicationDescription:
      "Renseignez quelques informations et joignez votre CV au format PDF ou Word (5 Mo maximum).",
    nameLabel: "Nom complet",
    emailFieldLabel: "Adresse e-mail",
    phoneLabel: "Téléphone (facultatif)",
    coverLetterLabel: "Pourquoi ce poste vous intéresse-t-il ?",
    resumeLabel: "CV (PDF ou Word)",
    resumeHelp: "PDF ou document Word, jusqu'à 5 Mo.",
    consentLabel:
      "J'autorise Hand in Hand Eastern Africa à utiliser ces informations, y compris pour une analyse assistée par IA, afin d'évaluer mon profil pour ce poste.",
    submitApplication: "Envoyer ma candidature",
    submitting: "Envoi en cours…",
    successTitle: "Votre candidature a été envoyée.",
    successDescription:
      "Merci pour votre intérêt. L'équipe recrutement a bien reçu votre candidature.",
    referenceLabel: "Référence de candidature",
    applicationErrors: {
      invalid: "Vérifiez les champs obligatoires puis réessayez.",
      duplicate: "Une candidature avec cette adresse e-mail existe déjà pour ce poste.",
      unavailable: "Ce poste n'accepte plus de candidatures.",
      rateLimited: "Trop de candidatures envoyées. Veuillez réessayer plus tard.",
      resume: "Choisissez un CV PDF ou Word valide de 5 Mo maximum.",
      failed: "Impossible d'envoyer votre candidature. Veuillez réessayer.",
    },
  },
  contact: {
    eyebrow: "À votre écoute",
    title: "Contactez-nous.",
    description:
      "Nos coordonnées officielles sont en préparation. Revenez bientôt pour consulter des informations vérifiées.",
    introLabel: "Entrons en contact",
    introTitle: "Comment pouvons-nous agir ensemble ?",
    introDescription:
      "Découvrez nos programmes et partenariats pendant la préparation de nos coordonnées officielles.",
    privacyNote: "Cette page ne recueille ni ne conserve de messages.",
    formTitle: "Nos coordonnées sont en préparation",
    formDescription: "Nous préparons les coordonnées officielles avant le lancement.",
    mailtoNotice:
      "Revenez sur cette page lorsque le domaine du site sera disponible pour consulter nos coordonnées vérifiées.",
  },
};

export const dictionaries: Record<Locale, SiteMessages> = { en, sw, fr };

export function getMessages(locale: Locale) {
  return dictionaries[locale];
}
