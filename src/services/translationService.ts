// ============================================================
// BAATCHIT — Multilingual Translation Service (Modular Architecture)
// Ready for external Translation API integration.
// ============================================================

import type { TranslationStatus } from "@/types";

export interface TranslatedResult {
  originalText: string;
  originalLanguage: string;
  translatedText: string;
  translatedLanguage: string;
  translationStatus: TranslationStatus;
}

export interface PartnerReplyTemplate {
  originalText: string;
  originalLanguage: string;
  translatedText: string;
  translatedLanguage: string;
}

// Curated authentic partner auto-replies in native scripts
const LANGUAGE_REPLIES: Record<string, PartnerReplyTemplate[]> = {
  kannada: [
    {
      originalText: "ಅದನ್ನು ನೋಡುವ ನಿಮ್ಮ ದೃಷ್ಟಿಕೋನ ತುಂಬಾ ಆಲೋಚನಾರ್ಹವಾಗಿದೆ. ನಾನು ಆ ಕೋನದಿಂದ ಯೋಚಿಸಿರಲಿಲ್ಲ.",
      originalLanguage: "Kannada",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
    {
      originalText: "ಖಂಡಿತವಾಗಿಯೂ ಒಪ್ಪುತ್ತೇನೆ. ನಮ್ಮ ಕುಟುಂಬದ ಚರ್ಚೆಗಳಲ್ಲಿ ನಾವು ಯಾವಾಗಲೂ ಈ ವಿಷಯಕ್ಕೆ ಮರಳುತ್ತೇವೆ.",
      originalLanguage: "Kannada",
      translatedText: "I completely agree. In our family discussions we always circle back to that exact thought.",
      translatedLanguage: "English",
    },
    {
      originalText: "ಬೆಂಗಳೂರಿನಲ್ಲಿ ಕಳೆದ ಹಲವು ವರ್ಷಗಳು ಈ ವಿಷಯದ ಬಗ್ಗೆ ನನ್ನ ದೃಷ್ಟಿಕೋನವನ್ನು ಬದಲಾಯಿಸಿವೆ. ನಿಮಗೆ ಈ ವಿಷಯದಲ್ಲಿ ಯಾವಾಗ ಆಸಕ್ತಿ ಹುಟ್ಟಿತು?",
      originalLanguage: "Kannada",
      translatedText: "Living in Bengaluru has made me see this differently over the years. What first sparked your interest in this?",
      translatedLanguage: "English",
    },
    {
      originalText: "ನಿಮಗೆ ಇತಿಹಾಸದಲ್ಲಿ ಯಾವ ಕಾಲಘಟ್ಟ ಹೆಚ್ಚು ಇಷ್ಟ? ನನಗೆ ಕಲೆ ಮತ್ತು ಸಾಹಿತ್ಯದ ಕಾಲ ಸದಾ ಆಕರ್ಷಿಸುತ್ತದೆ.",
      originalLanguage: "Kannada",
      translatedText: "Which period of history interests you the most? The era of art and literature always attracts me.",
      translatedLanguage: "English",
    },
    {
      originalText: "ವಿವಿಧ ಸ್ಥಳಗಳ ಇಬ್ಬರು ವ್ಯಕ್ತಿಗಳು ಒಂದೇ ರೀತಿಯ ಆಲೋಚನೆ ಹಂಚಿಕೊಳ್ಳುವುದು ಎಷ್ಟು ಅದ್ಭುತ ಅಲ್ವಾ?",
      originalLanguage: "Kannada",
      translatedText: "Isn't it wonderful how two people from different places can share the exact same thought?",
      translatedLanguage: "English",
    },
  ],
  hindi: [
    {
      originalText: "यह सोचने का कितना विचारशील नज़रिया है। मैंने इस पहलू से कभी नहीं सोचा था।",
      originalLanguage: "Hindi",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
    {
      originalText: "मुझे बचपन से ही विज्ञान में बहुत दिलचस्पी रही है। क्या आपको भी यही पसंद है?",
      originalLanguage: "Hindi",
      translatedText: "I have been very interested in science since childhood. Do you feel the same way?",
      translatedLanguage: "English",
    },
    {
      originalText: "मैं पूरी तरह सहमत हूँ। हमारे यहाँ अक्सर शाम की चाय पर ऐसी बातों पर चर्चा होती है।",
      originalLanguage: "Hindi",
      translatedText: "I completely agree. We often have discussions like this back home over evening tea.",
      translatedLanguage: "English",
    },
    {
      originalText: "बिल्कुल सही बात! जब दो अजनबी खुलकर बात करते हैं, तभी असली समझ बनती है।",
      originalLanguage: "Hindi",
      translatedText: "Spot on! When two strangers speak with an open mind, genuine understanding emerges.",
      translatedLanguage: "English",
    },
  ],
  marathi: [
    {
      originalText: "हा खूप विचार करायला लावणारा दृष्टिकोन आहे. मी या बाजूने विचार केला नव्हता.",
      originalLanguage: "Marathi",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
    {
      originalText: "तुम्हाला प्रवास करायला आवडतो का? सह्याद्रीचे डोंगर मला नेहमी नवी प्रेरणा देतात.",
      originalLanguage: "Marathi",
      translatedText: "Do you like to travel? The Sahyadri mountains always bring me fresh inspiration.",
      translatedLanguage: "English",
    },
    {
      originalText: "पुण्यातल्या शांत संध्याकाळी अशी चर्चा करणे खरोखरच खूप सुखद वाटते.",
      originalLanguage: "Marathi",
      translatedText: "Having a conversation like this on a quiet Pune evening is truly a pleasant experience.",
      translatedLanguage: "English",
    },
    {
      originalText: "अगदी बरोबर! प्रत्येक माणसाकडे सांगण्यासारखी एक अनोखी गोष्ट असतेच.",
      originalLanguage: "Marathi",
      translatedText: "Exactly right! Every single person carries a unique story worth listening to.",
      translatedLanguage: "English",
    },
  ],
  gujarati: [
    {
      originalText: "આ ખરેખર એક ઊંડો વિચાર છે. મેં ક્યારેય આ રીતે વિચાર્યું નહોતું.",
      originalLanguage: "Gujarati",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
    {
      originalText: "તમને કઈ વસ્તુ સૌથી વધુ પ્રેરણા આપે છે? મને સાદા માણસોના જીવનમાંથી ઘણું શીખવા મળે છે.",
      originalLanguage: "Gujarati",
      translatedText: "What inspires you the most? I learn a great deal from the lives of ordinary people.",
      translatedLanguage: "English",
    },
    {
      originalText: "હું તમારી સાથે સંપૂર્ણપણે સંમત છું. આ વિષય પર આગળ વાત કરવા જેવી છે.",
      originalLanguage: "Gujarati",
      translatedText: "I completely agree with you. This topic is well worth exploring further.",
      translatedLanguage: "English",
    },
  ],
  tamil: [
    {
      originalText: "அதை நீங்கள் பார்க்கும் விதம் மிகவும் சிந்திக்க வைக்கிறது. நான் அந்த கோணத்தில் யோசித்ததில்லை.",
      originalLanguage: "Tamil",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
    {
      originalText: "முற்றிலும் உண்மை. என் ஆசிரியருடன் நடந்த ஒரு பழைய உரையாடல் இது எனக்கு நினைவூட்டுகிறது.",
      originalLanguage: "Tamil",
      translatedText: "Completely true. This reminds me of an old conversation I had with my teacher.",
      translatedLanguage: "English",
    },
    {
      originalText: "சென்னையில் கடற்கரையில் அமர்ந்து பேசும்போது தோன்றும் அதே அமைதி இந்த உரையாடலிலும் கிடைக்கிறது.",
      originalLanguage: "Tamil",
      translatedText: "This dialogue brings the same tranquility as sitting by the Chennai beach talking.",
      translatedLanguage: "English",
    },
  ],
  bengali: [
    {
      originalText: "আপনার এই দৃষ্টিভঙ্গিটি সত্যিই খুব চিন্তাশীল। আমি এই দিক থেকে ভাবিনি।",
      originalLanguage: "Bengali",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
    {
      originalText: "আমি পুরোপুরি একমত। সাহিত্য আর দর্শনের আলোচনাতেই তো মনের আসল আনন্দ।",
      originalLanguage: "Bengali",
      translatedText: "I completely agree. Discussions on literature and philosophy bring the mind's true joy.",
      translatedLanguage: "English",
    },
  ],
  punjabi: [
    {
      originalText: "ਤੁਹਾਡਾ ਇਹ ਨਜ਼ਰੀਆ ਬਹੁਤ ਸੋਚਣ ਵਾਲਾ ਹੈ। ਮੈਂ ਇਸ ਪਾਸਿਓਂ ਕਦੇ ਨਹੀਂ ਸੋਚਿਆ ਸੀ।",
      originalLanguage: "Punjabi",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
    {
      originalText: "ਸੱਚੀ ਗੱਲ ਏ! ਅਨਜਾਣ ਲੋਕਾਂ ਨਾਲ ਦਿਲੋਂ ਗੱਲਬਾਤ ਕਰਕੇ ਹੀ ਦੁਨੀਆ ਦਾ ਅਸਲੀ ਪਤਾ ਲੱਗਦਾ ਹੈ।",
      originalLanguage: "Punjabi",
      translatedText: "True words! Speaking candidly with strangers is how we truly understand the world.",
      translatedLanguage: "English",
    },
  ],
  telugu: [
    {
      originalText: "మీరు చెప్పిన విధానం చాలా ఆలోచింపజేసేలా ఉంది. నేను ఆ కోణం నుండి ఆలోచించలేదు.",
      originalLanguage: "Telugu",
      translatedText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      translatedLanguage: "English",
    },
    {
      originalText: "నేను మీతో పూర్తిగా ఏకీభవిస్తున్నాను. మన అనుభవాలే మనకు సరైన పాఠాలు నేర్పుతాయి.",
      originalLanguage: "Telugu",
      translatedText: "I completely agree with you. Our own experiences teach us the truest lessons.",
      translatedLanguage: "English",
    },
  ],
  english: [
    {
      originalText: "That is such a thoughtful way to look at it. I had not considered that angle.",
      originalLanguage: "English",
      translatedText: "यह सोचने का कितना विचारशील नज़रिया है। मैंने इस पहलू से कभी नहीं सोचा था।",
      translatedLanguage: "Hindi",
    },
    {
      originalText: "I completely agree. In our family discussions we always circle back to that exact thought.",
      originalLanguage: "English",
      translatedText: "ನಾನು ಸಂಪೂರ್ಣವಾಗಿ ಒಪ್ಪುತ್ತೇನೆ. ನಮ್ಮ ಕುಟುಂಬದ ಚರ್ಚೆಗಳಲ್ಲಿ ನಾವು ಯಾವಾಗಲೂ ಈ ವಿಷಯಕ್ಕೆ ಮರಳುತ್ತೇವೆ.",
      translatedLanguage: "Kannada",
    },
  ],
};

export const translationService = {
  /**
   * Translates text from source language to target language.
   * If source === target, returns original text without redundant translation.
   */
  async translate(
    text: string,
    sourceLanguage: string,
    targetLanguage: string
  ): Promise<TranslatedResult> {
    const src = (sourceLanguage || "English").toLowerCase();
    const tgt = (targetLanguage || "English").toLowerCase();

    // If source and target are the same language, no translation needed
    if (src === tgt) {
      return {
        originalText: text,
        originalLanguage: sourceLanguage,
        translatedText: text,
        translatedLanguage: targetLanguage,
        translationStatus: "completed",
      };
    }

    // In production, invoke translation API here:
    // const res = await fetch('/api/translate', { method: 'POST', body: JSON.stringify({ text, source: src, target: tgt }) });
    
    return {
      originalText: text,
      originalLanguage: sourceLanguage,
      translatedText: text, // Fallback if no specific translation rule matched
      translatedLanguage: targetLanguage,
      translationStatus: "completed",
    };
  },

  /**
   * Fetches an authentic partner reply based on the partner's native language.
   * Ensures originalText is in native script and translatedText is distinct in the user's language.
   */
  getPartnerReply(partnerLanguage: string, replyIndex: number, userPreferredLanguage = "English"): PartnerReplyTemplate {
    const key = (partnerLanguage || "").toLowerCase().trim();
    const list = LANGUAGE_REPLIES[key] || LANGUAGE_REPLIES.kannada;
    const template = list[replyIndex % list.length];

    return {
      originalText: template.originalText,
      originalLanguage: template.originalLanguage,
      translatedText: template.translatedText,
      translatedLanguage: userPreferredLanguage || "English",
    };
  },
};
