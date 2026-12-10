import { z } from "zod";

export const explainRequestSchema = z.object({
  topic: z.string().trim().min(2).max(200),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]),
  subject: z.string().trim().max(80).optional(),
  mode: z.enum(["explain", "simpler", "example", "quiz", "deeper"]).optional().default("explain"),
});

export const chatRequestSchema = z.object({
  topic: z.string().trim().min(2).max(200),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]),
  subject: z.string().trim().max(80).optional(),
  message: z.string().trim().min(2).max(1000),
  context: z.string().max(12000).optional(),
});

const quizSchema = z.object({
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(5),
  answer: z.string().min(1),
  why: z.string().min(1),
});

const flashcardSchema = z.object({
  front: z.string().min(1),
  back: z.string().min(1),
});

const deepSectionSchema = z.object({
  heading: z.string().min(1),
  content: z.string().min(1),
});

export const explanationSchema = z.object({
  title: z.string().min(1),
  overview: z.string().min(1),
  simpleDefinition: z.string().min(1),
  whyItMatters: z.string().min(1),
  analogy: z.string().min(1),
  prerequisites: z.array(z.string().min(1)).min(2).max(8),
  steps: z.array(z.string().min(1)).min(3).max(10),
  deepSections: z.array(deepSectionSchema).min(2).max(8),
  examples: z.array(z.string().min(1)).min(2).max(6),
  example: z.string().min(1),
  commonMisconceptions: z.array(z.string().min(1)).min(2).max(8),
  edgeCases: z.array(z.string().min(1)).min(2).max(8),
  limitations: z.array(z.string().min(1)).min(1).max(6),
  keyPoints: z.array(z.string().min(1)).min(3).max(10),
  recap: z.string().min(1),
  flashcards: z.array(flashcardSchema).min(3).max(8),
  quiz: z.array(quizSchema).min(3).max(5),
});

export type ExplainRequest = z.infer<typeof explainRequestSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;
