import type { LocalizedText } from "@/types";

export type WordCategory = "All" | "Animals" | "Food" | "Nature" | "School" | "Feelings" | "Colours";

export interface DictionaryWord {
  id: string;
  icon: string;
  category: Exclude<WordCategory, "All">;
  words: LocalizedText;
}

/**
 * Curated offline 5-language kid word dictionary for instant, safe translation
 * with zero external API calls or data logging. Marked unreviewed pending native check.
 */
export const WORD_DICTIONARY: DictionaryWord[] = [
  // Animals
  { id: "parrot", icon: "🦜", category: "Animals", words: { en: "Parrot", te: "చిలుక", hi: "तोता", ta: "கிளி", ml: "തത്ത" } },
  { id: "elephant", icon: "🐘", category: "Animals", words: { en: "Elephant", te: "ఏనుగు", hi: "हाथी", ta: "யானை", ml: "ആന" } },
  { id: "rabbit", icon: "🐰", category: "Animals", words: { en: "Rabbit", te: "కుందేలు", hi: "खरगोश", ta: "முயல்", ml: "മുയൽ" } },
  { id: "peacock", icon: "🦚", category: "Animals", words: { en: "Peacock", te: "నెమలి", hi: "मोर", ta: "மயில்", ml: "മയിൽ" } },
  { id: "turtle", icon: "🐢", category: "Animals", words: { en: "Turtle", te: "తాబేలు", hi: "कछुआ", ta: "ஆமை", ml: "ആമ" } },
  { id: "butterfly", icon: "🦋", category: "Animals", words: { en: "Butterfly", te: "సీతాకోకచిలుక", hi: "तितली", ta: "வண்ணத்துப்பூச்சி", ml: "ചിത്രശലഭം" } },
  { id: "fish", icon: "🐟", category: "Animals", words: { en: "Fish", te: "చేప", hi: "मछली", ta: "மீன்", ml: "മത്സ്യം" } },
  { id: "sparrow", icon: "🐦", category: "Animals", words: { en: "Bird", te: "పక్షి", hi: "चिड़िया", ta: "பறவை", ml: "പക്ഷി" } },

  // Food & Fruits
  { id: "mango", icon: "🥭", category: "Food", words: { en: "Mango", te: "మామిడిపండు", hi: "आम", ta: "மாம்பഴம்", ml: "മാമ്പഴം" } },
  { id: "apple", icon: "🍎", category: "Food", words: { en: "Apple", te: "ఆపిల్", hi: "सेब", ta: "ஆப்பிள்", ml: "ആപ്പിൾ" } },
  { id: "banana", icon: "🍌", category: "Food", words: { en: "Banana", te: "అరటిపండు", hi: "केला", ta: "வாழைப்பழம்", ml: "വാഴപ്പഴം" } },
  { id: "milk", icon: "🥛", category: "Food", words: { en: "Milk", te: "పాలు", hi: "दूध", ta: "பால்", ml: "പാൽ" } },
  { id: "water", icon: "💧", category: "Food", words: { en: "Water", te: "నీళ్లు", hi: "पानी", ta: "தண்ணீர்", ml: "വെള്ളം" } },
  { id: "rice", icon: "🍚", category: "Food", words: { en: "Rice", te: "అన్నం", hi: "चावल", ta: "சோறு", ml: "ചോറ്" } },
  { id: "carrot", icon: "🥕", category: "Food", words: { en: "Carrot", te: "క్యారెట్", hi: "गाजर", ta: "கேரட்", ml: "കാരറ്റ്" } },

  // Nature & Space
  { id: "sun", icon: "☀️", category: "Nature", words: { en: "Sun", te: "సూర్యుడు", hi: "सूर्य", ta: "சூரியன்", ml: "സൂര്യൻ" } },
  { id: "moon", icon: "🌙", category: "Nature", words: { en: "Moon", te: "చంద్రుడు", hi: "चंद्रमा", ta: "நிலா", ml: "ചന്ദ്രൻ" } },
  { id: "star", icon: "⭐", category: "Nature", words: { en: "Star", te: "నక్షత్రం", hi: "तारा", ta: "நட்சத்திரம்", ml: "നക്ഷത്രം" } },
  { id: "tree", icon: "🌳", category: "Nature", words: { en: "Tree", te: "చెట్టు", hi: "पेड़", ta: "மரம்", ml: "മരം" } },
  { id: "flower", icon: "🌼", category: "Nature", words: { en: "Flower", te: "పువ్వు", hi: "फूल", ta: "பூ", ml: "പൂവ്" } },
  { id: "rain", icon: "🌧️", category: "Nature", words: { en: "Rain", te: "వర్షం", hi: "बारिश", ta: "மழை", ml: "മഴ" } },
  { id: "rainbow", icon: "🌈", category: "Nature", words: { en: "Rainbow", te: "ఇంద్రధనస్సు", hi: "इंद्रधनुष", ta: "வானவில்", ml: "മഴവില്ല്" } },
  { id: "river", icon: "🌊", category: "Nature", words: { en: "River", te: "నది", hi: "नदी", ta: "ஆறு", ml: "പുഴ" } },

  // School & Study
  { id: "book", icon: "📚", category: "School", words: { en: "Book", te: "పుస్తకం", hi: "किताब", ta: "புத்தகம்", ml: "പുസ്തകം" } },
  { id: "pencil", icon: "✏️", category: "School", words: { en: "Pencil", te: "పెన్సిల్", hi: "पेंसिल", ta: "பென்சில்", ml: "പെൻസിൽ" } },
  { id: "school", icon: "🏫", category: "School", words: { en: "School", te: "పాఠశాల", hi: "स्कूल", ta: "பள்ளி", ml: "സ്കൂൾ" } },
  { id: "teacher", icon: "👩‍🏫", category: "School", words: { en: "Teacher", te: "టీచర్", hi: "शिक्षक", ta: "ஆசிரியர்", ml: "അധ്യാപിക" } },
  { id: "friend", icon: "🤝", category: "School", words: { en: "Friend", te: "స్నేహితుడు", hi: "दोस्त", ta: "நண்பன்", ml: "കൂട്ടുകാരൻ" } },
  { id: "rocket", icon: "🚀", category: "School", words: { en: "Rocket", te: "రాకెట్", hi: "रॉकेट", ta: "ராக்கெட்", ml: "റോക്കറ്റ്" } },

  // Feelings & Kind Words
  { id: "happy", icon: "😊", category: "Feelings", words: { en: "Happy", te: "సంతోషం", hi: "ख़ुश", ta: "மகிழ்ச்சி", ml: "സന്തോഷം" } },
  { id: "kind", icon: "💖", category: "Feelings", words: { en: "Kind", te: "దయ", hi: "दयालु", ta: "அன்பு", ml: "ദയ" } },
  { id: "brave", icon: "🦁", category: "Feelings", words: { en: "Brave", te: "ధైర్యం", hi: "बहादुर", ta: "துணிவு", ml: "ധൈര്യം" } },
  { id: "thankyou", icon: "🙏", category: "Feelings", words: { en: "Thank you", te: "ధన్యవాదాలు", hi: "धन्यवाद", ta: "நன்றி", ml: "നന്ദി" } },
  { id: "sorry", icon: "💐", category: "Feelings", words: { en: "Sorry", te: "క్షమించండి", hi: "माफ़ करना", ta: "மன்னிக்கவும்", ml: "ക്ഷമിക്കണം" } },
  { id: "smile", icon: "😄", category: "Feelings", words: { en: "Smile", te: "చిరునవ్వు", hi: "मुस्कान", ta: "புன்னகை", ml: "പുഞ്ചിരി" } },

  // Colours
  { id: "red", icon: "🔴", category: "Colours", words: { en: "Red", te: "ఎరుపు", hi: "लाल", ta: "சிவப்பு", ml: "ചുവപ്പ്" } },
  { id: "green", icon: "🟢", category: "Colours", words: { en: "Green", te: "ఆకుపచ్చ", hi: "हरा", ta: "பச்சை", ml: "പച്ച" } },
  { id: "yellow", icon: "🟡", category: "Colours", words: { en: "Yellow", te: "పసుపు", hi: "पीला", ta: "மஞ்சள்", ml: "മഞ്ഞ" } },
  { id: "white", icon: "⚪", category: "Colours", words: { en: "White", te: "తెలుపు", hi: "सफ़ेद", ta: "வெள்ளை", ml: "വെള്ള" } },
  { id: "brown", icon: "🟤", category: "Colours", words: { en: "Brown", te: "గోధుమ", hi: "भूरा", ta: "பழுப்பு", ml: "തവിട്ട്" } },
];

export const WORD_CATEGORIES: WordCategory[] = [
  "All",
  "Animals",
  "Food",
  "Nature",
  "School",
  "Feelings",
  "Colours",
];
