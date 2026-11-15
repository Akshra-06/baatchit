export interface MediaAsset {
  id: string;
  title: string;
  caption?: string;
  videoSrc?: string;
  imageSrc: string;
  poster: string;
  aspectRatio?: "16/9" | "4/3" | "1/1" | "3/4" | "4/5" | "21/9";
  location?: string;
  alt: string;
}

export const ATMOSPHERIC_MEDIA: Record<string, MediaAsset> = {
  cafeConversation: {
    id: "cafe_conversation",
    title: "Chai & Perspectives",
    caption: "Two people sharing ideas over tea in a vibrant cafe.",
    videoSrc: "/videos/cafe_conversation.mp4",
    imageSrc: "/images/cafe_conversation.jpg",
    poster: "/images/cafe_conversation.jpg",
    aspectRatio: "16/9",
    location: "Bengaluru, Karnataka",
    alt: "Two people having a lively conversation in a cafe",
  },
  smilingListener: {
    id: "smiling_listener",
    title: "Attentive Listening",
    caption: "A genuine moment of connection and understanding.",
    videoSrc: "/videos/smiling_listener.mp4",
    imageSrc: "/images/smiling_listener.jpg",
    poster: "/images/smiling_listener.jpg",
    aspectRatio: "4/5",
    location: "Mumbai, Maharashtra",
    alt: "Young woman listening and smiling warmly",
  },
  libraryReading: {
    id: "library_reading",
    title: "Curiosity & Wonder",
    caption: "Discovering ideas that reshape how we perceive the world.",
    videoSrc: "/videos/library_reading.mp4",
    imageSrc: "/images/library_reading.jpg",
    poster: "/images/library_reading.jpg",
    aspectRatio: "16/9",
    location: "Pune, Maharashtra",
    alt: "A peaceful university library environment with books",
  },
  friendsLaughing: {
    id: "friends_laughing",
    title: "Spontaneous Laughter",
    caption: "The warmth of humor that transcends regional borders.",
    videoSrc: "/videos/friends_laughing.mp4",
    imageSrc: "/images/friends_laughing.jpg",
    poster: "/images/friends_laughing.jpg",
    aspectRatio: "16/9",
    location: "Jaipur, Rajasthan",
    alt: "Friends sharing an everyday moment of laughter",
  },
  cityCulture: {
    id: "city_culture",
    title: "Heritage & Living History",
    caption: "Stories etched into timeless Indian architecture and streets.",
    videoSrc: "/videos/city_culture.mp4",
    imageSrc: "/images/city_culture.jpg",
    poster: "/images/city_culture.jpg",
    aspectRatio: "16/9",
    location: "Agra, Uttar Pradesh",
    alt: "Historic Indian architectural landscape",
  },
  conversationalPortrait: {
    id: "conversational_portrait",
    title: "Genuine Connection",
    caption: "Connecting with someone who brings a fresh perspective.",
    videoSrc: "/videos/video_call_demo.mp4",
    imageSrc: "/images/video_call_demo.jpg",
    poster: "/images/video_call_demo.jpg",
    aspectRatio: "16/9",
    location: "Delhi NCR",
    alt: "Young woman in warm conversation",
  },
  thoughtfulPortrait: {
    id: "thoughtful_portrait",
    title: "Deep In Thought",
    caption: "Quiet contemplation before answering a meaningful question.",
    videoSrc: "/videos/thoughtful_portrait.mp4",
    imageSrc: "/images/thoughtful_portrait.jpg",
    poster: "/images/thoughtful_portrait.jpg",
    aspectRatio: "3/4",
    location: "Kochi, Kerala",
    alt: "Thoughtful young man contemplating a question",
  },
};
