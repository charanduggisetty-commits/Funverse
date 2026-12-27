export type FoxyTopicCategory =
  | "Studies"
  | "Culture"
  | "Values & Habits"
  | "Sports & Arts"
  | "Health & Wellness"
  | "Life & Careers"
  | "Fun & World";

export type FoxyMood = "happy" | "proud" | "curious" | "calm" | "cheer";

export interface FoxyKnowledgeEntry {
  id: string;
  category: FoxyTopicCategory;
  title: string;
  keywords: string[];
  answer: string;
  mood: FoxyMood;
}

export const FOXY_TOPIC_GROUPS: Array<{
  category: FoxyTopicCategory;
  emoji: string;
  prompts: Array<{ label: string; query: string }>;
}> = [
  {
    category: "Studies",
    emoji: "📚",
    prompts: [
      { label: "Fractions", query: "Explain fractions simply" },
      { label: "Water Cycle", query: "How does the water cycle work?" },
      { label: "Photosynthesis", query: "What is photosynthesis?" },
      { label: "Newton's Laws", query: "Explain force and motion" },
      { label: "Indian Rivers", query: "Tell me about rivers of India" },
      { label: "Coding & AI", query: "How do coding and AI work?" },
    ],
  },
  {
    category: "Culture",
    emoji: "🪔",
    prompts: [
      { label: "Diwali & Holi", query: "Tell me about Diwali festival" },
      { label: "Pongal / Sankranti / Ugadi", query: "Tell me about Sankranti Pongal Ugadi" },
      { label: "Classical Dances", query: "Tell me about Indian classical dances" },
      { label: "Monuments", query: "Tell me about Taj Mahal and Charminar" },
      { label: "Carnatic & Music", query: "Tell me about Indian classical music" },
      { label: "World Greetings", query: "How do people say hello around the world?" },
    ],
  },
  {
    category: "Values & Habits",
    emoji: "🌟",
    prompts: [
      { label: "Good Discipline", query: "Teach me good discipline and habits" },
      { label: "Study Routine", query: "Give me a smart study routine" },
      { label: "Calm Anger", query: "How to calm down when angry?" },
      { label: "Respect Elders", query: "Why should we respect parents and teachers?" },
      { label: "Honesty", query: "Why is honesty important?" },
      { label: "Kindness", query: "How can I be a kind friend?" },
    ],
  },
  {
    category: "Sports & Arts",
    emoji: "🏏",
    prompts: [
      { label: "Cricket", query: "Tell me about cricket rules and spirit" },
      { label: "Chess", query: "Why is chess good for the brain?" },
      { label: "Kabaddi & Olympics", query: "Tell me about Kabaddi and Olympics" },
      { label: "Rangoli & Arts", query: "Tell me about Rangoli Kalamkari and Madhubani art" },
    ],
  },
  {
    category: "Health & Wellness",
    emoji: "🧘",
    prompts: [
      { label: "Yoga & Breathing", query: "Why is yoga and pranayama good?" },
      { label: "Healthy Food", query: "What is a balanced diet?" },
      { label: "Sleep & Energy", query: "Why is good sleep important?" },
      { label: "Eye Care", query: "How can I protect my eyes from screens?" },
    ],
  },
  {
    category: "Life & Careers",
    emoji: "🚀",
    prompts: [
      { label: "Exam Confidence", query: "How do I stop exam fear?" },
      { label: "ISRO & Scientists", query: "Tell me about ISRO and APJ Abdul Kalam" },
      { label: "Saving Money", query: "How can kids learn to save money?" },
      { label: "Dream Careers", query: "What cool careers can I choose when I grow up?" },
    ],
  },
  {
    category: "Fun & World",
    emoji: "🎉",
    prompts: [
      { label: "Mood Booster", query: "Make me happy and smile!" },
      { label: "Dinosaurs", query: "Tell me fun dinosaur facts" },
      { label: "Wonders of World", query: "Tell me about the Seven Wonders of the World" },
      { label: "Safe Experiment", query: "Tell me a fun safe science experiment" },
    ],
  },
];

export const FOXY_ENCYCLOPEDIA: FoxyKnowledgeEntry[] = [
  // ===================== VALUES & HABITS =====================
  {
    id: "v-discipline",
    category: "Values & Habits",
    title: "Good Discipline",
    keywords: ["discipline", "good habit", "habits", "good child", "good student", "behave", "behaviour", "manners", "polite"],
    answer:
      "Good discipline is like a superpower! Start with 5 easy daily steps: wake up smiling on time, greet parents and teachers with 'Please' and 'Thank you', keep your desk tidy, finish homework before playtime, and speak kindly to everyone. You're doing great just by asking!",
    mood: "proud",
  },
  {
    id: "v-routine",
    category: "Values & Habits",
    title: "Smart Study Routine",
    keywords: ["routine", "timetable", "schedule", "study plan", "focus", "concentrate", "study tips", "how to study", "homework"],
    answer:
      "Try Foxy's happy 25-5 study trick! Study for 25 focused minutes at a clean desk, take a 5-minute water and stretch break, teach what you learned out loud, and sleep 8 to 9 hours on time. Calm daily revision beats last-minute rushing every time!",
    mood: "happy",
  },
  {
    id: "v-respect",
    category: "Values & Habits",
    title: "Respect",
    keywords: ["respect", "parents", "teacher", "elders", "grandparents", "listen", "obey"],
    answer:
      "Respect means listening patiently, using warm words like 'Please', 'Sorry', and 'Thank you', and lending a helping hand to parents, grandparents, and teachers. When you show respect, everyone feels loved and super proud of you!",
    mood: "calm",
  },
  {
    id: "v-anger",
    category: "Values & Habits",
    title: "Calm Anger",
    keywords: ["angry", "anger", "fight", "shout", "mad", "calm down", "frustrated", "stress", "anxious", "worried"],
    answer:
      "Even brave foxes feel upset sometimes — that is totally okay! Try Foxy's calm-down magic: take 3 slow breaths (in for 4, hold 2, out for 4), sip cool water, and use calm words to tell a parent or teacher how you feel. You've got this!",
    mood: "calm",
  },
  {
    id: "v-honesty",
    category: "Values & Habits",
    title: "Honesty",
    keywords: ["honest", "honesty", "lie", "lying", "truth", "cheat", "cheating", "steal", "trust"],
    answer:
      "Choosing the truth makes your heart feel light, brave, and free! Even if telling the truth feels a tiny bit scary, honesty builds lasting trust with parents, teachers, and friends.",
    mood: "proud",
  },
  {
    id: "v-morning",
    category: "Values & Habits",
    title: "Morning & Hygiene",
    keywords: ["morning", "wake up", "brush", "clean", "bath", "tidy", "room", "hygiene", "wash hands"],
    answer:
      "A joyful morning starts with stretching like a cat, brushing teeth twice a day, washing hands before meals, drinking fresh water, and packing your school bag the night before! Clean habits keep your smile sparkling.",
    mood: "happy",
  },
  {
    id: "v-screens",
    category: "Values & Habits",
    title: "Focus & Screen Balance",
    keywords: ["lazy", "procrastinate", "bored of study", "phone", "mobile", "addiction", "screen time", "tv", "gaming too much"],
    answer:
      "Start with just 5 tiny minutes — opening the book is the biggest win! Put phones away during homework, go play outside in sunshine, and enjoy screens happily only after your important work is done.",
    mood: "cheer",
  },
  {
    id: "v-kindness",
    category: "Values & Habits",
    title: "Kindness & Friendship",
    keywords: ["kind", "kindness", "share", "sharing", "friend", "friendship", "bully", "tease", "help others", "compassion"],
    answer:
      "Kindness is the brightest light you can carry! Share smiles, invite lonely classmates to play, and cheer up your friends. If anyone teases or bullies you, stay calm, walk away, and tell a trusted parent or teacher right away.",
    mood: "happy",
  },
  {
    id: "v-gratitude",
    category: "Values & Habits",
    title: "Gratitude & Positivity",
    keywords: ["gratitude", "thankful", "positive", "happy life", "be happy", "cheer up", "make me happy", "smile", "motivation", "encourage"],
    answer:
      "Here is a giant fluffy fox cheer for you! Every night, name 3 tiny happy things from your day — a tasty meal, a friend's laugh, or something new you learned. You are smart, kind, unique, and capable of amazing things!",
    mood: "cheer",
  },

  // ===================== STUDIES: MATHS & LOGIC =====================
  {
    id: "s-fractions",
    category: "Studies",
    title: "Fractions",
    keywords: ["fraction", "fractions", "numerator", "denominator", "half", "quarter"],
    answer:
      "A fraction shows equal parts of a whole! Think of a pizza cut into 4 equal slices: 1 slice is 1/4 (one-quarter). The top number (numerator) counts the slices you have, and the bottom number (denominator) counts the total equal slices!",
    mood: "happy",
  },
  {
    id: "s-decimals-pct",
    category: "Studies",
    title: "Decimals & Percentages",
    keywords: ["decimal", "decimals", "percent", "percentage", "ratio", "proportion"],
    answer:
      "Decimals and percentages are different outfits for the same number! Half is 1/2, which equals 0.5 as a decimal, and 50% (meaning 50 out of 100) as a percentage. Cool trick: 'per cent' literally means 'out of 100'!",
    mood: "curious",
  },
  {
    id: "s-geometry",
    category: "Studies",
    title: "Shapes, Area & Perimeter",
    keywords: ["area", "perimeter", "volume", "geometry", "triangle", "rectangle", "circle", "angle", "shapes", "polygon", "radius"],
    answer:
      "Easy way to remember: Perimeter is the fence AROUND a garden (add all sides!). Area is the grass INSIDE it (for a rectangle: Length × Breadth!). A circle's distance around is its circumference, and 90° makes a neat right angle!",
    mood: "happy",
  },
  {
    id: "s-numbers",
    category: "Studies",
    title: "Prime, Even, Odd, LCM & HCF",
    keywords: ["prime number", "even number", "odd number", "lcm", "hcf", "gcd", "factor", "multiple", "composite"],
    answer:
      "Even numbers end in 0, 2, 4, 6, or 8; Odd numbers end in 1, 3, 5, 7, or 9! A Prime number (like 2, 3, 5, 7, 11) has only two factors: 1 and itself. HCF is the biggest shared factor; LCM is the smallest shared multiple!",
    mood: "curious",
  },
  {
    id: "s-algebra",
    category: "Studies",
    title: "Algebra Basics",
    keywords: ["algebra", "equation", "variable", "quadratic", "linear", "polynomial", "solve for x"],
    answer:
      "Algebra is like a friendly detective game where a letter like 'x' hides a mystery number! Example: if x + 5 = 12, subtract 5 from both sides to reveal x = 7! Keep both sides balanced like a seesaw.",
    mood: "proud",
  },
  {
    id: "s-roman-time",
    category: "Studies",
    title: "Roman Numerals & Clock",
    keywords: ["roman numeral", "roman numbers", "read clock", "tell time", "am and pm", "leap year"],
    answer:
      "Roman numerals: I=1, V=5, X=10, L=50, C=100, D=500, M=1000! On a clock, the short hand shows hours and the long hand shows minutes (each number is 5 minutes). Every 4 years is usually a Leap Year with 366 days!",
    mood: "curious",
  },

  // ===================== STUDIES: PHYSICS & CHEMISTRY =====================
  {
    id: "s-motion",
    category: "Studies",
    title: "Force, Motion & Newton's Laws",
    keywords: ["force", "motion", "newton", "inertia", "friction", "speed", "velocity", "acceleration"],
    answer:
      "Force is a push or a pull! Newton's 3 laws in kid words: (1) Things stay still or keep moving unless pushed/pulled. (2) Bigger push = faster jump! (3) Every push pushes back equally (like jumping off a trampoline!). Friction helps our shoes grip the floor.",
    mood: "curious",
  },
  {
    id: "s-gravity",
    category: "Studies",
    title: "Gravity",
    keywords: ["gravity", "why things fall", "weight", "mass", "orbit"],
    answer:
      "Gravity is Earth's invisible gentle hug that keeps our feet on the ground, brings tossed cricket balls back down, and keeps the Moon dancing safely around Earth!",
    mood: "happy",
  },
  {
    id: "s-light-sound",
    category: "Studies",
    title: "Light, Sound & Rainbow",
    keywords: ["light", "sound", "vibration", "echo", "mirror", "reflection", "refraction", "rainbow", "vibgyor", "prism", "shadow"],
    answer:
      "Light travels super fast in straight lines and bends through raindrops to paint 7 rainbow colours (VIBGYOR)! Sound is made by tiny vibrations — it needs air or water to travel, which is why space is completely quiet!",
    mood: "curious",
  },
  {
    id: "s-energy",
    category: "Studies",
    title: "Energy & Renewable Power",
    keywords: ["energy", "solar energy", "wind energy", "renewable", "kinetic", "potential", "conservation of energy"],
    answer:
      "Energy helps everything move, glow, and grow! Solar panels turn bright sunlight into electricity, windmills turn breezes into power, and dams use flowing water. Clean renewable energy keeps our Earth green and happy!",
    mood: "proud",
  },
  {
    id: "s-electricity",
    category: "Studies",
    title: "Electricity & Magnets",
    keywords: ["electricity", "battery", "circuit", "conductor", "insulator", "magnet", "compass", "poles"],
    answer:
      "Electricity flows around a closed loop called a circuit to power lights and fans — always use plugs safely with adults! Magnets have North and South poles: opposite poles attract, matching poles push apart, and a compass needle points North!",
    mood: "curious",
  },
  {
    id: "s-atoms",
    category: "Studies",
    title: "Atoms, Molecules & Periodic Table",
    keywords: ["atom", "atoms", "molecule", "element", "periodic table", "proton", "electron", "chemistry", "h2o", "water formula"],
    answer:
      "Everything around you is built from tiny invisible building blocks called atoms! Two Hydrogen atoms plus one Oxygen atom join hands to make one water molecule (H₂O)! Scientists organize all elements neatly in the Periodic Table.",
    mood: "curious",
  },
  {
    id: "s-matter",
    category: "Studies",
    title: "States of Matter",
    keywords: ["states of matter", "solid", "liquid", "gas", "evaporat", "condens", "melting", "boiling", "freezing"],
    answer:
      "Matter has 3 everyday states: Solid (keeps shape like ice), Liquid (flows like juice), and Gas (spreads everywhere like steam)! Heat melts solid → liquid → gas; cooling flips it back!",
    mood: "happy",
  },
  {
    id: "s-acids",
    category: "Studies",
    title: "Acids, Bases & Chemical Change",
    keywords: ["acid", "base", "ph", "litmus", "rust", "chemical change", "physical change", "solution", "mixture"],
    answer:
      "Acids taste sour (like lemon!) and turn blue litmus paper red. Bases feel soapy (like baking soda!) and turn red litmus blue. Melting ice is a physical change, while baking a cake or rusting iron is a chemical change!",
    mood: "curious",
  },
  {
    id: "s-float",
    category: "Studies",
    title: "Buoyancy & Density",
    keywords: ["float", "sink", "buoyancy", "density", "archimedes", "ship float"],
    answer:
      "An object floats if it is lighter for its size (less dense) than water! Big ships float because they are filled with hollow air spaces, pushing aside enough water to lift them up happily.",
    mood: "curious",
  },

  // ===================== STUDIES: BIOLOGY & ENVIRONMENT =====================
  {
    id: "s-photosynthesis",
    category: "Studies",
    title: "Photosynthesis",
    keywords: ["photosynthesis", "plants make food", "chlorophyll", "stomata", "green leaves"],
    answer:
      "Green leaves are nature's sunny kitchens! Plants mix sunlight, water from their roots, and carbon dioxide from the air (using green chlorophyll) to cook sugar food — and release fresh oxygen for us to breathe!",
    mood: "happy",
  },
  {
    id: "s-water-cycle",
    category: "Studies",
    title: "Water Cycle",
    keywords: ["water cycle", "how rain", "rain come", "cloud form", "precipitation", "clouds"],
    answer:
      "The water cycle dances in 3 steps: (1) Sun warms rivers & oceans so water rises as vapour (evaporation). (2) Cool sky turns vapour into fluffy clouds (condensation). (3) Heavy clouds fall back as rain (precipitation)!",
    mood: "happy",
  },
  {
    id: "s-body",
    category: "Studies",
    title: "Human Body Systems",
    keywords: ["heart", "blood", "bones", "skeleton", "lungs", "brain", "stomach", "digestion", "human body", "organs", "cell", "cells", "dna", "sense organs"],
    answer:
      "Your body is an incredible teamwork machine! Your brain thinks, your heart pumps blood 100,000 times a day, your lungs breathe in oxygen, your stomach digests food for energy, your 206 adult bones hold you strong, and your 5 senses let you enjoy the world!",
    mood: "proud",
  },
  {
    id: "s-foodchain",
    category: "Studies",
    title: "Food Chain & Animals",
    keywords: ["food chain", "food web", "herbivore", "carnivore", "omnivore", "ecosystem", "habitat", "pollination"],
    answer:
      "Every living creature helps another! Grass makes food (producer), deer eat grass (herbivore), lions eat meat (carnivore), bears & foxes eat both (omnivores), and tiny decomposers recycle soil so fresh plants grow again!",
    mood: "happy",
  },
  {
    id: "s-environment",
    category: "Studies",
    title: "Earth Care & Climate",
    keywords: ["tree", "trees", "environment", "save water", "recycle", "pollution", "plastic", "climate change", "global warming", "ozone"],
    answer:
      "Trees give us oxygen, cool shade, yummy fruit, and bird homes! You can be an Earth Hero every day: turn off unused taps and lights, use cloth bags, plant saplings, recycle waste, and keep parks sparkling clean!",
    mood: "proud",
  },
  {
    id: "s-space",
    category: "Studies",
    title: "Solar System & Space",
    keywords: ["solar system", "8 planets", "planets", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "milky way", "galaxy", "black hole", "eclipse", "day and night", "seasons"],
    answer:
      "Our 8 planets from the Sun are Mercury, Venus, Earth, Mars, Jupiter (biggest!), Saturn (icy rings!), Uranus, and Neptune! Earth spins every 24 hours for Day & Night, orbits the Sun in 365 days for Seasons, and lives inside the Milky Way galaxy!",
    mood: "curious",
  },

  // ===================== STUDIES: HISTORY, GEOGRAPHY & CIVICS =====================
  {
    id: "g-india",
    category: "Studies",
    title: "India Overview & Symbols",
    keywords: ["india", "capital of india", "new delhi", "national bird", "national animal", "national flower", "national tree", "national fruit", "national anthem", "flag", "tiranga"],
    answer:
      "India's capital is New Delhi! Our national symbols: Bird — Peacock, Animal — Royal Bengal Tiger, Flower — Lotus, Tree — Banyan, Fruit — Mango, Anthem — 'Jana Gana Mana' by Rabindranath Tagore. Our Tiranga flag stands for courage (saffron), peace (white), growth (green), and progress (Ashoka Chakra)!",
    mood: "proud",
  },
  {
    id: "g-rivers",
    category: "Studies",
    title: "Rivers & Mountains of India",
    keywords: ["river", "rivers", "ganga", "godavari", "krishna", "kaveri", "cauvery", "narmada", "yamuna", "brahmaputra", "himalayas", "western ghats", "everest"],
    answer:
      "India's mighty rivers nourish farms and cities: Ganga, Yamuna, Brahmaputra in the North; Narmada in the center; Godavari (Dakshin Ganga!), Krishna, and Kaveri in the South! The snowy Himalayas crown the North, with Mount Everest as the world's tallest peak above sea level!",
    mood: "happy",
  },
  {
    id: "g-states",
    category: "Studies",
    title: "States & Capitals",
    keywords: ["states", "capital of", "telangana", "hyderabad", "andhra pradesh", "amaravati", "tamil nadu", "chennai", "kerala", "thiruvananthapuram", "karnataka", "bengaluru", "maharashtra", "mumbai"],
    answer:
      "India has 28 States and 8 Union Territories! Some friendly capitals: Telangana — Hyderabad, Andhra Pradesh — Amaravati, Tamil Nadu — Chennai, Kerala — Thiruvananthapuram, Karnataka — Bengaluru, Maharashtra — Mumbai, West Bengal — Kolkata, Rajasthan — Jaipur!",
    mood: "happy",
  },
  {
    id: "g-world",
    category: "Studies",
    title: "Continents, Oceans & Maps",
    keywords: ["continent", "continents", "ocean", "oceans", "equator", "latitude", "longitude", "compass", "monsoon", "map"],
    answer:
      "Earth has 7 continents (Asia — the biggest!, Africa, North America, South America, Antarctica, Europe, Australia) and 5 oceans (Pacific — the largest!, Atlantic, Indian, Southern, Arctic). The Equator is the imaginary warm belt circling Earth's middle!",
    mood: "curious",
  },
  {
    id: "g-history",
    category: "Studies",
    title: "Ancient India & Freedom Heroes",
    keywords: ["history", "indus valley", "harappa", "ashoka", "freedom fighter", "gandhi", "mahatma", "bhagat singh", "subhas chandra bose", "lakshmibai", "ambedkar", "sardar patel", "independence day", "republic day"],
    answer:
      "India's story shines with ancient cities like Harappa & Mohenjo-daro, peace-loving Emperor Ashoka, and brave freedom heroes like Mahatma Gandhi, Subhas Chandra Bose, Rani Lakshmibai, Bhagat Singh, Sardar Patel, and Dr. B.R. Ambedkar! Independence Day is August 15 and Republic Day is January 26!",
    mood: "proud",
  },
  {
    id: "g-civics",
    category: "Studies",
    title: "Democracy & Constitution",
    keywords: ["constitution", "democracy", "parliament", "president", "prime minister", "fundamental rights", "duties", "voting", "civics"],
    answer:
      "India is the world's largest democracy — citizens choose leaders through fair voting! Our Constitution (drafted under Dr. B.R. Ambedkar's leadership) gives us rights like education and equality, plus duties like respecting nature, heritage, and fellow citizens!",
    mood: "proud",
  },

  // ===================== STUDIES: ENGLISH & COMPUTERS =====================
  {
    id: "e-grammar",
    category: "Studies",
    title: "English Grammar & Vowels",
    keywords: ["grammar", "noun", "verb", "adjective", "adverb", "pronoun", "preposition", "conjunction", "vowel", "tense", "synonym", "antonym", "opposite", "plural", "punctuation", "homophone"],
    answer:
      "Happy Grammar Cheatsheet! Noun = naming word (fox, book). Pronoun = replaces a noun (he, she, they). Verb = action word (jump, sing). Adjective = describes a noun (bright, fluffy). Adverb = describes a verb (runs quickly). Vowels = A, E, I, O, U!",
    mood: "happy",
  },
  {
    id: "e-writing",
    category: "Studies",
    title: "Essay, Story & Reading Tips",
    keywords: ["essay", "write a story", "letter writing", "paragraph", "reading", "vocabulary", "improve english", "speak english", "spelling"],
    answer:
      "To write awesome essays and stories, use the 3-step sandwich: (1) Opening — introduce your topic clearly. (2) Middle — share 2 or 3 interesting points or events. (3) Ending — wrap up with a happy takeaway! Reading 10 minutes a day grows your vocabulary like magic!",
    mood: "cheer",
  },
  {
    id: "e-computers",
    category: "Studies",
    title: "Computers, Coding & AI",
    keywords: ["computer", "cpu", "ram", "hardware", "software", "internet", "coding", "program", "python", "javascript", "robot", "artificial intelligence", "ai", "cyber safety"],
    answer:
      "Computers work in 3 steps: Input (keyboard/mic), Process (CPU — the brain!), and Output (screen/speaker). Coding gives clear step-by-step instructions (loops, conditions, variables), and AI learns patterns to help people! Cyber safety tip: never share passwords or addresses online!",
    mood: "curious",
  },

  // ===================== CULTURE & TRADITIONS =====================
  {
    id: "c-diwali-holi",
    category: "Culture",
    title: "Diwali & Holi",
    keywords: ["diwali", "deepavali", "holi", "festival of lights", "festival of colors", "rangoli", "diya"],
    answer:
      "Diwali is the joyful Festival of Lights celebrating goodness winning over darkness — families light clay diyas, draw bright rangolis, wear new clothes, and share sweets! Holi is the playful Festival of Colours welcoming happy spring with natural colours and laughter!",
    mood: "cheer",
  },
  {
    id: "c-harvest",
    category: "Culture",
    title: "Pongal, Sankranti, Ugadi, Onam & Bihu",
    keywords: ["pongal", "sankranti", "makar sankranti", "ugadi", "onam", "bihu", "lohri", "baisakhi", "harvest festival", "bathukamma", "pookalam", "kite festival"],
    answer:
      "India celebrates harvests with gratitude and colour! Makar Sankranti & Pongal thank farmers and the Sun with kites and sweet pongal. Ugadi celebrates the Telugu & Kannada New Year with Ugadi Pachadi (6 tastes of life!). Onam paints Kerala with floral Pookalams & boat races, Bihu dances in Assam, and Bathukamma blooms across Telangana!",
    mood: "cheer",
  },
  {
    id: "c-diverse-festivals",
    category: "Culture",
    title: "Eid, Christmas, Navratri, Ganesh Chaturthi & More",
    keywords: ["eid", "ramadan", "christmas", "santa", "navratri", "dussehra", "durga puja", "ganesh", "raksha bandhan", "rakhi", "buddha purnima", "guru nanak", "festivals", "culture"],
    answer:
      "Every festival teaches love, sharing, and unity! Eid brings warm hugs and sweet sheer khurma; Christmas celebrates kindness, carols & star decorations; Navratri, Durga Puja & Dussehra celebrate courage and dance; Ganesh Chaturthi spreads joy and creativity; Raksha Bandhan honours sibling love; and Guru Nanak Jayanti & Buddha Purnima teach peace and equality!",
    mood: "happy",
  },
  {
    id: "c-dance",
    category: "Culture",
    title: "Indian Classical Dances",
    keywords: ["classical dance", "dance", "bharatanatyam", "kuchipudi", "kathak", "odissi", "kathakali", "mohiniyattam", "manipuri", "sattriya"],
    answer:
      "India has 8 treasured classical dances that tell stories with eyes, hands (mudras), and rhythmic footsteps! Bharatanatyam (Tamil Nadu), Kuchipudi (Andhra Pradesh & Telangana), Kathak (North India), Odissi (Odisha), Kathakali & Mohiniyattam (Kerala), Manipuri (Manipur), and Sattriya (Assam)!",
    mood: "cheer",
  },
  {
    id: "c-music",
    category: "Culture",
    title: "Indian & World Music",
    keywords: ["music", "carnatic", "hindustani", "tabla", "veena", "sitar", "flute", "mridangam", "violin", "piano", "guitar", "raga", "tala", "sargam"],
    answer:
      "Music speaks straight to the heart in every language! India's classical traditions are Carnatic (South) and Hindustani (North), built on melodic ragas, rhythmic talas, and the 7 musical notes: Sa, Re, Ga, Ma, Pa, Da, Ni! Instruments like veena, flute, tabla, sitar, mridangam, guitar, and piano fill the world with joy!",
    mood: "happy",
  },
  {
    id: "c-arts",
    category: "Culture",
    title: "Traditional Arts & Crafts",
    keywords: ["rangoli", "kolam", "muggulu", "kalamkari", "madhubani", "warli", "origami", "pottery", "craft", "folk art", "handicraft"],
    answer:
      "India is overflowing with gorgeous folk arts! Kolam/Muggulu/Rangoli welcome guests with rice-flour geometric patterns, Kalamkari paints stories with natural dyes, Madhubani fills Bihar homes with bold bird & nature art, and Warli draws happy village life in simple white triangles!",
    mood: "happy",
  },
  {
    id: "c-monuments",
    category: "Culture",
    title: "Famous Monuments & Wonders",
    keywords: ["taj mahal", "charminar", "hampi", "konark", "brihadeeswarar", "mysore palace", "golden temple", "red fort", "qutub minar", "wonder", "seven wonders", "eiffel tower", "pyramids", "colosseum", "great wall", "monument"],
    answer:
      "Amazing monuments keep history alive! In India: Taj Mahal (Agra), Charminar (Hyderabad), Hampi (Karnataka), Konark Sun Temple (Odisha), Brihadeeswarar Temple (Thanjavur), Mysore Palace, Golden Temple (Amritsar), and Red Fort (Delhi). Around the world: the Great Wall of China, Pyramids of Egypt, Colosseum, Petra, Machu Picchu, Christ the Redeemer, Chichen Itza, and Eiffel Tower!",
    mood: "curious",
  },
  {
    id: "c-languages",
    category: "Culture",
    title: "Languages & World Greetings",
    keywords: ["language", "languages", "telugu", "hindi", "tamil", "malayalam", "kannada", "sanskrit", "greetings", "say hello", "world greeting", "unity in diversity"],
    answer:
      "India celebrates rich languages including Telugu, Hindi, Tamil, Malayalam, Kannada, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Urdu, and ancient Sanskrit! Warm hellos around the world: Namaskaram (Telugu/Malayalam), Namaste (Hindi), Vanakkam (Tamil), Bonjour (French), Hola (Spanish), Konnichiwa (Japanese), and Hello (English)!",
    mood: "cheer",
  },
  {
    id: "c-food-attire",
    category: "Culture",
    title: "Traditional Foods & Clothing",
    keywords: ["food", "cuisine", "dosa", "idli", "biryani", "sadya", "pesarattu", "appam", "saree", "kurta", "dhoti", "lungi", "attire", "dress", "clothes"],
    answer:
      "Every region brings delicious flavours and bright clothes! Think fluffy idli-dosa, spicy biryani, crispy pesarattu, creamy appam, grand Onam Sadya on banana leaves, warm dal-roti, and sweet payasam & ladoo — paired with graceful sarees, kurtas, dhotis, and colourful pattu pavadais!",
    mood: "happy",
  },
  {
    id: "c-stories-epics",
    category: "Culture",
    title: "Epics, Folklore & Timeless Values",
    keywords: ["panchatantra", "tenali rama", "birbal", "akbar", "ramayana", "mahabharata", "jataka", "folklore", "epic", "vasudhaiva"],
    answer:
      "Classic stories teach clever thinking and big hearts! Panchatantra uses animals to share wisdom, Tenali Rama & Akbar-Birbal spark witty laughs, and timeless epics like Ramayana & Mahabharata celebrate duty, courage, and kindness. 'Vasudhaiva Kutumbakam' means: the whole world is one big family!",
    mood: "proud",
  },

  // ===================== SPORTS & ARTS =====================
  {
    id: "sp-cricket",
    category: "Sports & Arts",
    title: "Cricket",
    keywords: ["cricket", "bat", "ball", "wicket", "virat", "dhoni", "sachin", "ipl", "six", "century"],
    answer:
      "Cricket is played between two teams of 11 players! One team bats to score runs (4 when the ball rolls past the boundary, 6 when it sails over!), while the other bowls and fields to take wickets. True champions always respect umpires and cheer good shots!",
    mood: "cheer",
  },
  {
    id: "sp-chess",
    category: "Sports & Arts",
    title: "Chess",
    keywords: ["chess", "grandmaster", "checkmate", "viswanathan anand", "gukesh", "praggnanandhaa", "pawn", "knight"],
    answer:
      "Chess is an ancient board game invented in India (originally called Chaturanga!). Playing chess sharpens memory, patience, and smart planning — legends like Viswanathan Anand and young stars like Gukesh & Praggnanandhaa inspire millions!",
    mood: "proud",
  },
  {
    id: "sp-other",
    category: "Sports & Arts",
    title: "Football, Badminton, Kabaddi & Olympics",
    keywords: ["football", "soccer", "badminton", "kabaddi", "kho kho", "hockey", "basketball", "tennis", "olympics", "sports", "athelete", "medal"],
    answer:
      "Sports keep our body strong and our friendships joyful! Hockey, badminton, football, basketball, tennis, and exciting traditional games like Kabaddi & Kho-Kho build speed and teamwork. At the Olympics, athletes from every country compete in friendship and fair play!",
    mood: "cheer",
  },

  // ===================== HEALTH & WELLNESS =====================
  {
    id: "h-yoga",
    category: "Health & Wellness",
    title: "Yoga & Breathing",
    keywords: ["yoga", "pranayama", "meditation", "asana", "surya namaskar", "breathing", "mindfulness"],
    answer:
      "Yoga is India's gift to the whole world for calm minds and flexible bodies! Gentle poses like Tree Pose, Butterfly Pose, and slow Pranayama belly-breathing lower stress, boost focus before exams, and make you feel peaceful and strong!",
    mood: "calm",
  },
  {
    id: "h-nutrition",
    category: "Health & Wellness",
    title: "Balanced Diet & Water",
    keywords: ["healthy food", "balanced diet", "vitamin", "protein", "calcium", "fruits", "vegetables", "nutrition", "drink water", "junk food"],
    answer:
      "Colour your plate like a rainbow every day! Fruits & veggies give vitamins, dal/eggs/milk/nuts build strong muscles (protein & calcium), rice/roti/millets give energy, and clean water keeps your brain super sharp. Enjoy junk food only as a rare treat!",
    mood: "happy",
  },
  {
    id: "h-sleep-eyes",
    category: "Health & Wellness",
    title: "Sleep & Eye Care",
    keywords: ["sleep", "bedtime", "eye care", "eyes", "20-20-20", "tired", "exercise", "fitness", "first aid"],
    answer:
      "Growing kids and teens need 8 to 10 hours of restful sleep so the brain can store everything learned today! To protect your eyes during study or screens, try the 20-20-20 rule: every 20 minutes, look 20 feet away for 20 seconds!",
    mood: "calm",
  },

  // ===================== LIFE & CAREERS =====================
  {
    id: "l-exam-fear",
    category: "Life & Careers",
    title: "Exam Confidence & Stage Fear",
    keywords: ["exam fear", "nervous", "stage fear", "public speaking", "confidence", "shy", "afraid", "fail", "marks", "grades"],
    answer:
      "Exams and stages don't measure your worth — they just show what to practice next! Take 3 calm breaths, smile, read questions slowly, do the easy ones first, and believe in yourself. Even the greatest heroes started out a little shy!",
    mood: "cheer",
  },
  {
    id: "l-isro-kalam",
    category: "Life & Careers",
    title: "ISRO & Dr. APJ Abdul Kalam",
    keywords: ["isro", "nasa", "chandrayaan", "mangalyaan", "aditya", "kalam", "apj", "missile man", "rocket", "astronaut"],
    answer:
      "India's space agency ISRO wowed the world with Chandrayaan-3 landing near the Moon's south pole, Mangalyaan orbiting Mars, and Aditya-L1 studying the Sun! Beloved scientist & President Dr. APJ Abdul Kalam reminded kids: 'Dream, dream, dream — dreams transform into thoughts and actions!'",
    mood: "proud",
  },
  {
    id: "l-money",
    category: "Life & Careers",
    title: "Smart Money & Savings",
    keywords: ["save money", "money", "piggy bank", "budget", "bank", "pocket money", "needs and wants"],
    answer:
      "Try the smart 3-jar habit with pocket money: Jar 1 — Save (for a future goal!), Jar 2 — Share (help someone or buy a gift!), Jar 3 — Spend (on small fun treats!). Knowing the difference between 'needs' and 'wants' makes you super wise!",
    mood: "happy",
  },
  {
    id: "l-careers",
    category: "Life & Careers",
    title: "Dream Careers",
    keywords: ["career", "grow up", "become a", "job", "doctor", "engineer", "pilot", "chef", "artist", "farmer", "firefighter", "veterinarian", "scientist"],
    answer:
      "The world needs every kind of bright talent! You can become a healing doctor, caring vet, ISRO rocket scientist, creative artist, game coder, inspiring teacher, sky-flying pilot, delicious chef, brave firefighter, or food-growing farmer. Follow what makes your eyes sparkle!",
    mood: "cheer",
  },

  // ===================== FUN & WORLD =====================
  {
    id: "f-dinos",
    category: "Fun & World",
    title: "Dinosaurs",
    keywords: ["dinosaur", "dinosaurs", "t-rex", "fossil", "jurassic", "triceratops", "stegosaurus"],
    answer:
      "Dinosaurs walked Earth millions of years ago! Gentle giants like Brachiosaurus munched treetops, Triceratops wore 3 cool horns, and scientists study buried fossils to uncover their secrets. Fun twist: modern birds are actually living relatives of small dinosaurs!",
    mood: "curious",
  },
  {
    id: "f-experiment",
    category: "Fun & World",
    title: "Safe Home Science Experiment",
    keywords: ["experiment", "science project", "volcano project", "baking soda", "vinegar", "magic trick", "diy science"],
    answer:
      "Try the fizzing rainbow cup with an adult! Put a spoonful of baking soda and a drop of food colour inside a cup on a tray, then pour in vinegar. Whoosh — fizzy bubbles of safe carbon dioxide gas erupt like a mini volcano!",
    mood: "cheer",
  },
  {
    id: "f-world-records",
    category: "Fun & World",
    title: "Amazing World Facts",
    keywords: ["fastest", "biggest", "tallest", "smallest", "deepest", "world record", "cheetah", "blue whale", "hummingbird", "mariana trench"],
    answer:
      "Wild world champions! Fastest land animal: Cheetah (~110 km/h sprint!). Biggest animal ever: Blue Whale! Smallest bird: Bee Hummingbird (can hover backward!). Deepest ocean spot: Mariana Trench (~11 km deep!). Nature is full of marvels!",
    mood: "curious",
  },
];

const STOP_WORDS = new Set([
  "what", "is", "are", "the", "a", "an", "of", "in", "to", "for", "me", "my",
  "tell", "about", "explain", "how", "why", "who", "can", "you", "give", "please",
  "do", "does", "on", "with", "and", "or", "some", "more", "foxy", "teacher",
]);

/**
 * Smart multi-keyword scorer across all Studies, Culture, Sports, Health,
 * Life Skills, and Fun Encyclopedia entries.
 */
export function findBestEncyclopediaEntry(query: string): FoxyKnowledgeEntry | null {
  const lower = query.toLowerCase();
  const tokens = lower
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));

  let best: { entry: FoxyKnowledgeEntry; score: number } | null = null;

  for (const entry of FOXY_ENCYCLOPEDIA) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (kw.includes(" ")) {
        if (lower.includes(kw)) score += 6;
      } else {
        const re = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
        if (re.test(lower)) score += kw.length >= 6 ? 4 : 3;
      }
    }
    if (entry.title.toLowerCase().includes(tokens[0] ?? "___")) score += 2;
    for (const t of tokens) {
      if (entry.keywords.some((k) => k === t)) score += 2;
    }

    if (score >= 3 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }

  return best?.entry ?? null;
}
