export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type QuizQuestion = {
  question: string;
  options: string[];
  answer: string;
  why: string;
};

export type Explanation = {
  title: string;
  simpleDefinition: string;
  whyItMatters: string;
  analogy: string;
  steps: string[];
  example: string;
  keyPoints: string[];
  recap: string;
  quiz: QuizQuestion[];
};
