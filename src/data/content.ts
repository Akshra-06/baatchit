export interface MultilingualPhrase {
  id: string;
  phrase: string;
  language: string;
  script: string;
  fontClass: string;
  meaning: string;
}

export const MULTILINGUAL_PHRASES: MultilingualPhrase[] = [
  {
    id: "hi",
    phrase: "क्या बात करें?",
    language: "Hindi",
    script: "Devanagari",
    fontClass: "font-devanagari",
    meaning: "What shall we talk about?",
  },
  {
    id: "pa",
    phrase: "ਕੀ ਗੱਲ ਕਰੀਏ?",
    language: "Punjabi",
    script: "Gurmukhi",
    fontClass: "font-gurmukhi",
    meaning: "What shall we talk about?",
  },
  {
    id: "mr",
    phrase: "काय बोलायचं?",
    language: "Marathi",
    script: "Devanagari",
    fontClass: "font-devanagari",
    meaning: "What shall we talk about?",
  },
  {
    id: "gu",
    phrase: "શા વિશે વાત કરીએ?",
    language: "Gujarati",
    script: "Gujarati",
    fontClass: "font-gujarati",
    meaning: "What shall we talk about?",
  },
  {
    id: "ta",
    phrase: "என்ன பேசலாம்?",
    language: "Tamil",
    script: "Tamil",
    fontClass: "font-tamil",
    meaning: "What shall we talk about?",
  },
  {
    id: "bn",
    phrase: "কী নিয়ে কথা বলব?",
    language: "Bengali",
    script: "Bengali",
    fontClass: "font-bengali",
    meaning: "What shall we talk about?",
  },
  {
    id: "kn",
    phrase: "ಏನು ಮಾತನಾಡೋಣ?",
    language: "Kannada",
    script: "Kannada",
    fontClass: "font-kannada",
    meaning: "What shall we talk about?",
  },
  {
    id: "en",
    phrase: "What shall we talk about?",
    language: "English",
    script: "Latin",
    fontClass: "font-serif italic",
    meaning: "Universal question of connection",
  },
];

export interface CuratedTopic {
  id: string;
  number: string;
  title: string;
  editorialSub: string;
  prompt: string;
  reflection: string;
}

export const CURATED_TOPICS: CuratedTopic[] = [
  {
    id: "science",
    number: "01",
    title: "Science and the unknown",
    editorialSub: "From quantum entanglement to consciousness and cosmic horizons.",
    prompt: "If dark matter interacts with extra spatial dimensions, what does that say about what we call reality?",
    reflection: "Most of us go months without discussing the architecture of the cosmos with anyone.",
  },
  {
    id: "history",
    number: "02",
    title: "History and culture",
    editorialSub: "Forgotten trade routes, domestic folklore, and the stories textbooks omit.",
    prompt: "What is an ordinary ancient custom that would feel utterly surreal to someone living in a modern city?",
    reflection: "History feels different when narrated by someone who grew up 2,000 kilometers away.",
  },
  {
    id: "philosophy",
    number: "03",
    title: "Ideas and philosophy",
    editorialSub: "Free will, ethics of ambition, and questions that keep you awake at night.",
    prompt: "Is being fundamentally happy more important than knowing the demonstrable truth?",
    reflection: "Philosophical dialogue requires a clean slate where neither person has a reputation to uphold.",
  },
  {
    id: "politics",
    number: "04",
    title: "Politics and perspectives",
    editorialSub: "Nuanced societal paradoxes, urban design, and radical ideas for the next half-century.",
    prompt: "What public policy sounds utopian today but will be seen as basic human dignity in thirty years?",
    reflection: "Real civil discourse happens when algorithms aren't monetizing mutual outrage.",
  },
  {
    id: "comedy",
    number: "05",
    title: "Comedy and everyday absurdities",
    editorialSub: "Unhinged domestic observations and debates with no correct answers.",
    prompt: "What is a completely useless piece of trivia that you know far too much intricate detail about?",
    reflection: "Laughter is the shortest distance between two total strangers.",
  },
  {
    id: "life",
    number: "06",
    title: "Life and personal experiences",
    editorialSub: "Turning points, quiet triumphs, and the heavy price of family expectations.",
    prompt: "What is a turning point in your life that felt entirely ordinary on the afternoon it occurred?",
    reflection: "Everyone you pass on the street is carrying a private library of untold experiences.",
  },
];

export interface ConversationFragment {
  id: string;
  cityA: string;
  cityB: string;
  topic: string;
  snippetA: string;
  snippetB: string;
}

export const CONVERSATION_FRAGMENTS: ConversationFragment[] = [
  {
    id: "frag-1",
    cityA: "Pune",
    cityB: "Madurai",
    topic: "Astrophysics & Sanskrit metaphysics",
    snippetA: "Nobody in my lab wants to debate this, but Hawking radiation fundamentally challenges physics determinism.",
    snippetB: "In ancient Indian void philosophy, sunyata is not nothingness; it is the ontological substrate of all possibilities.",
  },
  {
    id: "frag-2",
    cityA: "Mughalsarai",
    cityB: "Bengaluru",
    topic: "Railway station sociology",
    snippetA: "For thirty-two years on the platform, I saw rich and poor lay a newspaper on the same concrete floor at night. No place is more egalitarian.",
    snippetB: "In software we design abstract 'user journeys', but the genuine emotional connectivity of this country breathes on that concrete.",
  },
  {
    id: "frag-3",
    cityA: "Delhi",
    cityB: "Shillong",
    topic: "Middle-class career anxiety",
    snippetA: "Whenever my family calls, it feels like their unfulfilled youth is a stone on my shoulders. I vanished from my own twenties.",
    snippetB: "Living to complete someone else's unfinished dream is a slow death. For the first time today, say that aloud without shame.",
  },
];

// Backward-compatible types and constants for auxiliary views
export interface RealLifeScenario {
  id: string;
  title: string;
  tagline: string;
  cityA: string;
  cityB: string;
  duration: string;
  languagePair: string;
  participants: { nameA: string; cityA: string; nameB: string; cityB: string };
  backstory?: string;
  breakthroughInsight?: string;
  dialogue: {
    speaker: string;
    nativeText: string;
    translatedEnglish: string;
  }[];
}

export const REAL_LIFE_SCENARIOS: RealLifeScenario[] = [
  {
    id: "sc-1",
    title: "The Physics of Impermanence",
    tagline: "Late night debate on astrophysics and Sanskrit void philosophy",
    cityA: "Pune",
    cityB: "Madurai",
    duration: "42 mins",
    languagePair: "Marathi + Tamil → English",
    participants: { nameA: "Aarav", cityA: "Pune", nameB: "Meenakshi", cityB: "Madurai" },
    backstory: "Two individuals connected on the question of whether entropy implies cosmic meaninglessness.",
    breakthroughInsight: "Sunyata is not nothingness; it is the ontological substrate of all possibilities.",
    dialogue: [
      {
        speaker: "Astronomer in Pune",
        nativeText: "आपण जे विश्व पाहतो, ते केवळ आपल्या मर्यादित इंद्रियांचा एक भ्रम आहे.",
        translatedEnglish: "The cosmos we observe is merely an illusion created by our constrained sensory apparatus.",
      },
      {
        speaker: "Linguist in Madurai",
        nativeText: "இதைத்தான் எங்கள் பழைய நூல்கள் 'சூனியம்' என்று கூறுகின்றன. ஒன்றுமில்லாதது அல்ல, எல்லாவற்றையும் உள்ளடக்கியது.",
        translatedEnglish: "This is precisely what our ancient treatises refer to as 'Sunyata' — not a void of nothingness, but the matrix containing all possibilities.",
      },
    ],
  },
];

export interface IcebreakerCard {
  id: string;
  theme: string;
  question: string;
  subtext: string;
  category: string;
  context?: string;
  index?: string;
  nativeSnippet?: string;
  tags?: string[];
}

export const CURATED_ICEBREAKERS: IcebreakerCard[] = [
  {
    id: "ice-1",
    theme: "Existential",
    question: "What is something you believed with 100% certainty at eighteen that you now believe is false?",
    subtext: "Tests whether you are comfortable admitting past ignorance.",
    category: "Philosophy",
    context: "A question that breaks down social ego immediately.",
    index: "01",
    nativeSnippet: "क्या आपकी सोच बदली?",
  },
  {
    id: "ice-2",
    theme: "Cultural",
    question: "What is an ordinary dish from your childhood that modern restaurants consistently ruin?",
    subtext: "Instantly brings out nostalgia, regional pride, and culinary passion.",
    category: "Culture",
    context: "Universal culinary nostalgia across Indian homes.",
    index: "02",
    nativeSnippet: "உங்களுக்கு பிடித்த உணவு எது?",
  },
];


export interface TopicStream {
  id: string;
  title: string;
  tagline: string;
  nativeTitle: string;
  category: string;
  prompts: string[];
  accentColor: string;
  number?: string;
  tone?: string;
  activeSpeakers?: number;
  listenersCount?: number;
}

export const TOPIC_STREAMS: TopicStream[] = [
  {
    id: "stream-1",
    title: "Midnight Hypotheses",
    tagline: "The architecture of reality and forgotten ancient history",
    nativeTitle: "अज्ञात विश्व",
    category: "Sciences",
    prompts: [
      "Is time truly an arrow, or are we just trapped in three dimensions?",
      "What ancient empire was far more advanced than textbooks admit?",
    ],
    accentColor: "#18252D",
    number: "01",
    tone: "Contemplative",
    activeSpeakers: 18,
    listenersCount: 42,
  },
];


