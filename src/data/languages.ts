import type { Language } from "@/types";

export const LANGUAGES: Language[] = [
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", script: "Devanagari", fontClass: "font-devanagari", region: "North India" },
  { code: "en", name: "English", nativeName: "English", script: "Latin", fontClass: "", region: "Pan-India" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", script: "Gurmukhi", fontClass: "font-gurmukhi", region: "North India" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", script: "Devanagari", fontClass: "font-devanagari", region: "West India" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", script: "Gujarati", fontClass: "font-gujarati", region: "West India" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", script: "Bengali", fontClass: "font-bengali", region: "East India" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", script: "Tamil", fontClass: "font-tamil", region: "South India" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", script: "Telugu", fontClass: "", region: "South India" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", script: "Kannada", fontClass: "font-kannada", region: "South India" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", script: "Malayalam", fontClass: "", region: "South India" },
  { code: "ur", name: "Urdu", nativeName: "اردو", script: "Nastaliq", fontClass: "", region: "North India" },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ", script: "Odia", fontClass: "", region: "East India" },
  { code: "as", name: "Assamese", nativeName: "অসমীয়া", script: "Bengali", fontClass: "font-bengali", region: "Northeast India" },
  { code: "ks", name: "Kashmiri", nativeName: "کٲشُر", script: "Nastaliq", fontClass: "", region: "North India" },
  { code: "kok", name: "Konkani", nativeName: "कोंकणी", script: "Devanagari", fontClass: "font-devanagari", region: "West India" },
  { code: "ne", name: "Nepali", nativeName: "नेपाली", script: "Devanagari", fontClass: "font-devanagari", region: "Northeast India" },
  { code: "mni", name: "Manipuri", nativeName: "ꯃꯤꯇꯩ", script: "Meitei", fontClass: "", region: "Northeast India" },
];

export const getLanguageByCode = (code: string): Language | undefined =>
  LANGUAGES.find((l) => l.code === code);
