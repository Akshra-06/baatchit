export interface IndianProfile {
  id: string;
  region: string;
  state: string;
  language: string;
  langCode: string;
  prompt: string;
  fontClass?: string;
  image: string;
  archImage: string;
  archAlt: string;
  accentColor: string;
}

export const LEFT_INDIAN_PROFILES: IndianProfile[] = [
  {
    id: "punjab-1",
    region: "North India",
    state: "Punjab",
    language: "ਪੰਜਾਬੀ",
    langCode: "Punjabi",
    prompt: "ਕੀ ਗੱਲ ਕਰੀਏ ਅੱਜ?",
    fontClass: "font-gurmukhi",
    image:
      "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=800&q=80&auto=format&fit=crop",
    archImage:
      "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=600&q=80&auto=format&fit=crop",
    archAlt: "Amritsar heritage architecture",
    accentColor: "#C47D68",
  },
  {
    id: "gujarat-1",
    region: "West India",
    state: "Gujarat",
    language: "ગુજરાતી",
    langCode: "Gujarati",
    prompt: "આજે શું વાત કરીએ?",
    fontClass: "font-gujarati",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&q=80&auto=format&fit=crop",
    archImage:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&q=80&auto=format&fit=crop",
    archAlt: "Adalaj stepwell stone carving",
    accentColor: "#C47D68",
  },
  {
    id: "maharashtra-1",
    region: "West India",
    state: "Maharashtra",
    language: "मराठी",
    langCode: "Marathi",
    prompt: "आज काय बोलायचं?",
    fontClass: "font-devanagari",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80&auto=format&fit=crop",
    archImage:
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&q=80&auto=format&fit=crop",
    archAlt: "Mumbai heritage architecture",
    accentColor: "#C47D68",
  },
  {
    id: "rajasthan-1",
    region: "North India",
    state: "Rajasthan",
    language: "हिन्दी",
    langCode: "Hindi",
    prompt: "तुम्हारी सबसे अजीब थ्योरी क्या है?",
    fontClass: "font-devanagari",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80&auto=format&fit=crop",
    archImage:
      "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=600&q=80&auto=format&fit=crop",
    archAlt: "Jaipur Amer fort arches",
    accentColor: "#C47D68",
  },
  {
    id: "delhi-1",
    region: "North India",
    state: "Delhi",
    language: "हिन्दी",
    langCode: "Hindi",
    prompt: "क्या सोच रहे हो?",
    fontClass: "font-devanagari",
    image:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&q=80&auto=format&fit=crop",
    archImage:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&q=80&auto=format&fit=crop",
    archAlt: "Delhi sandstone monument",
    accentColor: "#C47D68",
  },
];

export const RIGHT_INDIAN_PROFILES: IndianProfile[] = [
  {
    id: "tamilnadu-1",
    region: "South India",
    state: "Tamil Nadu",
    language: "தமிழ்",
    langCode: "Tamil",
    prompt: "எதைப் பற்றிப் பேசலாம்?",
    fontClass: "font-tamil",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80&auto=format&fit=crop",
    archImage:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&q=80&auto=format&fit=crop",
    archAlt: "Tamil Nadu temple architecture",
    accentColor: "#8B9E82",
  },
  {
    id: "bengal-1",
    region: "East India",
    state: "West Bengal",
    language: "বাংলা",
    langCode: "Bengali",
    prompt: "তুমি এখন কী ভাবছ?",
    fontClass: "font-bengali",
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&q=80&auto=format&fit=crop",
    archImage:
      "https://images.unsplash.com/photo-1558431382-27e303142255?w=600&q=80&auto=format&fit=crop",
    archAlt: "Kolkata heritage monument",
    accentColor: "#8B9E82",
  },
  {
    id: "karnataka-1",
    region: "South India",
    state: "Karnataka",
    language: "ಕನ್ನಡ",
    langCode: "Kannada",
    prompt: "ಇಂದು ಏನು ಮಾತನಾಡೋಣ?",
    fontClass: "font-kannada",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&q=80&auto=format&fit=crop",
    archImage:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&q=80&auto=format&fit=crop",
    archAlt: "Mysore palace heritage",
    accentColor: "#8B9E82",
  },
  {
    id: "kerala-1",
    region: "South India",
    state: "Kerala",
    language: "മലയാളം",
    langCode: "Malayalam",
    prompt: "ഇന്ന് എന്തിനെക്കുറിച്ച് സംസാരിക്കാം?",
    fontClass: "",
    image:
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80&auto=format&fit=crop",
    archImage:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&q=80&auto=format&fit=crop",
    archAlt: "Kerala heritage wooden architecture",
    accentColor: "#8B9E82",
  },
  {
    id: "urban-english-1",
    region: "Pan-India",
    state: "India",
    language: "English",
    langCode: "English",
    prompt: "What is on your mind today?",
    fontClass: "",
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&q=80&auto=format&fit=crop",
    archImage:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&q=80&auto=format&fit=crop",
    archAlt: "Indian metropolitan dusk",
    accentColor: "#8B9E82",
  },
];
