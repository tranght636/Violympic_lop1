export type CoreSubjectId = "math" | "vietnamese" | "english";
export type SubjectId = CoreSubjectId | "mixed";
export type ExamTerm = "gk1" | "ck1" | "gk2" | "ck2";
export type QuestionType = "choice" | "arrange" | "fill" | "essay";
export type UserAnswer = number | string | null;

export interface ImageCrop {
  viewBox: string;
  width: number;
  height: number;
}

export interface EssayPromptPart {
  type: "text" | "blank";
  text?: string;
  blankIndex?: number;
  width?: "sm" | "md";
  placeholder?: string;
  choices?: string[];
}

export interface EssayItem {
  label?: string;
  parts: EssayPromptPart[];
}

export interface EssaySpec {
  layout: "grid" | "row" | "list";
  items: EssayItem[];
  acceptedAnswers: string[][];
  validExpressions?: string[];
  displayAnswer: string;
}

export type QuestionDiagramId =
  | "house-geometry"
  | "triangle-count-9"
  | "tomato-expressions"
  | "grid-2x3"
  | "olympic-grid-diagonal"
  | "olympic-6-triangles"
  | "olympic-row-orange-girl"
  | "olympic-ducks-5-2"
  | "olympic-cubes-count"
  | "olympic-boys-girls-count"
  | "olympic-rectangular-prisms"
  | "olympic-circles-hexagons"
  | "olympic-scale-4-1-1"
  | "olympic-scale-2-3-3"
  | "olympic-arrow-9-4-1"
  | "olympic-arrow-plus2-8"
  | "olympic-mice-direction"
  | "olympic-find-shadow"
  | "olympic-count-5-thermometer"
  | "violympic-count-5-pics-3"
  | "violympic-bird-nest-2";

export interface Question {
  q: string;
  questionType?: QuestionType;
  targetWord?: string;
  scrambledLetters?: string[];
  fillWord?: string;
  fillPattern?: string;
  essaySpec?: EssaySpec;
  diagramId?: QuestionDiagramId;
  visual?: string;
  image?: string;
  imageCrop?: ImageCrop;
  audioText?: string;
  audioLang?: "vi" | "en";
  audioUrl?: string;
  options: [string, string, string, string] | string[];
  answer: number;
  explanation: string;
}

export type QuestionBank = Record<CoreSubjectId, Question[]>;

export type MedalTier = "gold" | "silver" | "bronze" | "effort";

export interface ExamHistoryEntry {
  id: string;
  subject: SubjectId | string;
  label?: string;
  score: number;
  total: number;
  timeUsedSeconds: number;
  medal: MedalTier;
  completedAt: string;
}
