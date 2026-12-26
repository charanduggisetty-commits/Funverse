export type AgeGroup = "5-7" | "8-11" | "12-15";

export type LocaleCode = "te" | "hi" | "en" | "ta" | "ml";

export type SpeechLocale = "te-IN" | "hi-IN" | "en-IN" | "ta-IN" | "ml-IN";

export type AmmuluMood = "happy" | "talking" | "thinking" | "comforting" | "celebrating" | "waving";

export type ReviewStatus = "unreviewed" | "reviewed";

export type QuizSubject = "gk" | "maths" | "science" | "logic";

export interface SourceCitation {
  title: string;
  publisher: string;
  reference: string;
}

export interface LocalizedText {
  te: string;
  hi: string;
  en: string;
  ta: string;
  ml: string;
}

export interface AmmuluLines {
  welcome: string[];
  win: string[];
  tryAgain: string[];
  upset: string[];
  goodbye: string[];
  hint: string[];
  unsure: string[];
  safeAdult: string[];
  dangerAlert: string[];
}

export interface QuizQuestion {
  id: string;
  subject: QuizSubject;
  ageGroup: AgeGroup;
  reviewStatus: ReviewStatus;
  question: LocalizedText;
  options: [LocalizedText, LocalizedText, LocalizedText, LocalizedText];
  correctIndex: 0 | 1 | 2 | 3;
  hint: LocalizedText;
  explanation: LocalizedText;
  /** Required for all GK and science facts */
  source?: SourceCitation;
  /** Deterministic maths verification expression (e.g. { op: "add", args: [7, 5], expected: 12 }) */
  mathCheck?: {
    op: "add" | "sub" | "mul" | "div" | "pow" | "pct" | "seq_next" | "fraction_sum" | "area_rect" | "perimeter_rect";
    args: number[];
    expected: number;
  };
}

export interface StoryScene {
  id: string;
  visual: "forest" | "river" | "nest" | "school" | "night" | "village" | "garden" | "bridge" | "market" | "sun";
  chinnuMood: AmmuluMood;
  text: Record<AgeGroup, LocalizedText>;
}

export interface StoryQuizItem {
  question: LocalizedText;
  options: [LocalizedText, LocalizedText, LocalizedText];
  correctIndex: 0 | 1 | 2;
  explanation: LocalizedText;
}

export interface StoryItem {
  id: string;
  reviewStatus: ReviewStatus;
  title: LocalizedText;
  moral: LocalizedText;
  durationMinutes: number;
  themeColor: string;
  scenes: StoryScene[];
  quiz: Record<AgeGroup, StoryQuizItem[]>;
}

export interface BadgeDef {
  id: string;
  icon: "star" | "book" | "brain" | "palette" | "music" | "heart" | "trophy" | "compass";
  requirementStars: number;
}

export interface ChildProgress {
  stars: number;
  quizzesCompleted: number;
  storiesRead: string[];
  gamesPlayed: string[];
  badges: string[];
  minutesUsedToday: number;
  usageDate: string; // YYYY-MM-DD
}
