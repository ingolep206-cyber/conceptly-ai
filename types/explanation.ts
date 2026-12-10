export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type QuizQuestion = {
  question: string;
  options: string[];
  answer: string;
  why: string;
};

export type Flashcard = {
  front: string;
  back: string;
};

export type DeepSection = {
  heading: string;
  content: string;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type Explanation = {
  title: string;
  overview: string;
  simpleDefinition: string;
  whyItMatters: string;
  analogy: string;
  prerequisites: string[];
  steps: string[];
  deepSections: DeepSection[];
  examples: string[];
  example: string;
  commonMisconceptions: string[];
  edgeCases: string[];
  limitations: string[];
  keyPoints: string[];
  recap: string;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
};
