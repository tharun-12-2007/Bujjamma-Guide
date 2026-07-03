import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "en" | "te" | "hi";

const dict = {
  en: {
    appName: "Bujjamma Guide",
    tagline: "Discover places around you",
    loginToApp: "Login to App",
    signup: "Create account",
    signin: "Sign in",
    email: "Email",
    password: "Password",
    fullName: "Full name (optional)",
    haveAccount: "Already have an account?",
    noAccount: "Don't have an account?",
    continue: "Continue",
    welcomeVoice: "Welcome! I'll guide you with my voice.",
    chooseLanguage: "Choose your language",
    english: "English",
    telugu: "తెలుగు",
    hindi: "हिन्दी",
    favoritePlaces: "What places do you love?",
    favoritePlacesHelp: "Pick what you enjoy. We'll suggest those first.",
    nature: "Nature (hills, waterfalls, beaches)",
    religious: "Temples & spiritual places",
    food: "Food & restaurants",
    history: "History & monuments",
    customCat: "Anything else? (comma separated)",
    locationTitle: "Allow your location",
    locationHelp: "We only show places within 30 km of you. Your location stays on your device.",
    allowLocation: "Allow location",
    skip: "Skip for now",
    nearbyPlaces: "Places near you",
    radius: "Within 30 km",
    eventsNearby: "Events around you",
    bestTime: "Best time to visit",
    openNow: "Open now",
    closed: "Closed",
    rating: "Rating",
    getDirections: "Get directions",
    loading: "Loading…",
    refresh: "Refresh",
    logout: "Log out",
    newPlaceTitle: "You've entered a new area",
    settings: "Settings",
  },
  te: {
    appName: "బుజ్జమ్మ గైడ్",
    tagline: "మీ చుట్టుపక్కల ప్రాంతాలను కనుగొనండి",
    loginToApp: "యాప్‌లోకి లాగిన్",
    signup: "ఖాతా సృష్టించండి",
    signin: "సైన్ ఇన్",
    email: "ఇమెయిల్",
    password: "పాస్‌వర్డ్",
    fullName: "మీ పేరు (ఐచ్ఛికం)",
    haveAccount: "ఖాతా ఉందా?",
    noAccount: "ఖాతా లేదా?",
    continue: "కొనసాగించు",
    welcomeVoice: "స్వాగతం! నేను నా వాయిస్‌తో మిమ్మల్ని మార్గనిర్దేశం చేస్తాను.",
    chooseLanguage: "మీ భాషను ఎంచుకోండి",
    english: "English",
    telugu: "తెలుగు",
    hindi: "हिन्दी",
    favoritePlaces: "మీకు ఇష్టమైన ప్రాంతాలు?",
    favoritePlacesHelp: "మీకు నచ్చినవి ఎంచుకోండి.",
    nature: "ప్రకృతి (కొండలు, జలపాతాలు, బీచ్‌లు)",
    religious: "దేవాలయాలు & ఆధ్యాత్మిక ప్రాంతాలు",
    food: "ఆహారం & రెస్టారెంట్లు",
    history: "చరిత్ర & స్మారక చిహ్నాలు",
    customCat: "ఇంకేమైనా? (కామాతో వేరు చేయండి)",
    locationTitle: "మీ స్థానాన్ని అనుమతించండి",
    locationHelp: "మీకు 30 కి.మీ లోపల ఉన్న ప్రాంతాలను మాత్రమే చూపిస్తాము.",
    allowLocation: "స్థానం అనుమతించు",
    skip: "ఇప్పటికి దాటవేయి",
    nearbyPlaces: "మీ సమీపంలోని ప్రాంతాలు",
    radius: "30 కి.మీ లోపల",
    eventsNearby: "మీ చుట్టూ ఈవెంట్లు",
    bestTime: "సందర్శించడానికి ఉత్తమ సమయం",
    openNow: "ఇప్పుడు తెరిచి ఉంది",
    closed: "మూసివేయబడింది",
    rating: "రేటింగ్",
    getDirections: "దిశలు పొందండి",
    loading: "లోడ్ అవుతోంది…",
    refresh: "రిఫ్రెష్",
    logout: "లాగ్ అవుట్",
    newPlaceTitle: "మీరు కొత్త ప్రాంతంలోకి ప్రవేశించారు",
    settings: "సెట్టింగ్‌లు",
  },
  hi: {
    appName: "बुज्जम्मा गाइड",
    tagline: "अपने आसपास की जगहें खोजें",
    loginToApp: "ऐप में लॉगिन",
    signup: "खाता बनाएं",
    signin: "साइन इन",
    email: "ईमेल",
    password: "पासवर्ड",
    fullName: "आपका नाम (वैकल्पिक)",
    haveAccount: "पहले से खाता है?",
    noAccount: "खाता नहीं है?",
    continue: "जारी रखें",
    welcomeVoice: "स्वागत है! मैं अपनी आवाज़ से आपका मार्गदर्शन करूंगा।",
    chooseLanguage: "अपनी भाषा चुनें",
    english: "English",
    telugu: "తెలుగు",
    hindi: "हिन्दी",
    favoritePlaces: "आपको कौन सी जगहें पसंद हैं?",
    favoritePlacesHelp: "जो पसंद है उसे चुनें।",
    nature: "प्रकृति (पहाड़, झरने, समुद्र तट)",
    religious: "मंदिर और आध्यात्मिक स्थान",
    food: "खाना और रेस्तरां",
    history: "इतिहास और स्मारक",
    customCat: "और कुछ? (कॉमा से अलग करें)",
    locationTitle: "अपना स्थान अनुमति दें",
    locationHelp: "हम आपके 30 किमी के भीतर की जगहें ही दिखाते हैं।",
    allowLocation: "स्थान अनुमति दें",
    skip: "अभी छोड़ें",
    nearbyPlaces: "आपके पास की जगहें",
    radius: "30 किमी के भीतर",
    eventsNearby: "आपके आसपास इवेंट्स",
    bestTime: "जाने का सबसे अच्छा समय",
    openNow: "अभी खुला है",
    closed: "बंद",
    rating: "रेटिंग",
    getDirections: "दिशा-निर्देश",
    loading: "लोड हो रहा है…",
    refresh: "रीफ्रेश",
    logout: "लॉग आउट",
    newPlaceTitle: "आप एक नए क्षेत्र में आए हैं",
    settings: "सेटिंग्स",
  },
} as const;

export type TKey = keyof (typeof dict)["en"];

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: TKey) => string };

const I18nCtx = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("bg.lang")) as Lang | null;
    if (saved === "en" || saved === "te" || saved === "hi") setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("bg.lang", l);
  };

  const t = (key: TKey) => dict[lang][key] ?? dict.en[key] ?? key;

  return <I18nCtx.Provider value={{ lang, setLang, t }}>{children}</I18nCtx.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nCtx);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
