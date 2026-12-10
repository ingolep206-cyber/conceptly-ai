import { z } from "zod";

export const explainRequestSchema = z.object({
  topic: z.string().trim().min(2).max(200),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]),
  subject: z.string().trim().max(80).optional(),
  mode: z.enum(["explain", "simpler", "example", "quiz"]).optional().default("explain"),
});

const quizSchema = z.object({
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(5),
  answer: z.string().min(1),
  why: z.string().min(1),
});

export const explanationSchema = z.object({
  title: z.string().min(1),
  simpleDefinition: z.string().min(1),
  whyItMatters: z.string().min(1),
  analogy: z.string().min(1),
  steps: z.array(z.string().min(1)).min(2).max(7),
  example: z.string().min(1),
  keyPoints: z.array(z.string().min(1)).min(2).max(8),
  recap: z.string().min(1),
  quiz: z.array(quizSchema).min(3).max(5),
});

export type ExplainRequest = z.infer<typeof explainRequestSchema>;
