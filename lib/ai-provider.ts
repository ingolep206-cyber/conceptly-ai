import { GoogleGenAI } from "@google/genai";
import type { Explanation } from "@/types/explanation";
import { explanationSchema } from "./schemas";
import { buildUserPrompt, systemPrompt } from "./prompts";
import type { ExplainRequest } from "./schemas";

export async function generateExplanation(input: ExplainRequest): Promise<Explanation> {
  const apiKey = process.env.AI_PROVIDER_API_KEY;

  if (!apiKey) {
    return mockExplanation(input);
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.AI_MODEL || "gemini-2.5-flash";
  const response = await ai.models.generateContent({
    model,
    contents: buildUserPrompt(input),
    config: {
      systemInstruction: systemPrompt,
      temperature: 0.4,
      responseMimeType: "application/json",
    },
  });

  const text = response.text?.trim();
  if (!text) throw new Error("The AI provider returned an empty response.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The AI provider returned malformed JSON.");
  }

  const validated = explanationSchema.safeParse(parsed);
  if (!validated.success) throw new Error("The AI provider returned an unexpected response format.");
  return validated.data;
}

function mockExplanation(input: ExplainRequest): Explanation {
  const title = input.topic;
  return {
    title,
    simpleDefinition: `${title} is a way of organizing or carrying out an idea so a learner can understand it step by step.`,
    whyItMatters: `Understanding ${title} helps you connect a core idea to situations where it is useful, rather than memorizing disconnected facts.`,
    analogy: `Think of ${title} like following a reliable recipe: one clear action leads to the next, and the order matters.`,
    steps: [
      `Identify the main goal of ${title}.`,
      "Separate the idea into one or two smaller parts.",
      "Apply those parts in the correct order.",
      "Check the result and revise your understanding.",
    ],
    example: input.topic.toLowerCase().includes("binary")
      ? "Find 18 in [2, 5, 9, 18, 21]. Start in the middle at 9, move right to [18, 21], check 18, and stop because it matches."
      : `Start with a familiar, small case for ${title}, perform each step, and explain why the final result makes sense.`,
    keyPoints: [
      "Use the idea in small pieces before combining them.",
      "Check assumptions before applying a rule.",
      "Explain each step in your own words.",
      "A worked example is evidence, not a replacement for understanding.",
    ],
    recap: `${title} becomes easier when you understand the goal, follow the steps, and test the idea with a concrete example.`,
    quiz: [
      {
        question: `What is the best first step when learning ${title}?`,
        options: ["Identify its main purpose", "Memorize every detail", "Skip the example"],
        answer: "Identify its main purpose",
        why: "A clear goal gives the remaining steps context.",
      },
      {
        question: "Why are worked examples useful?",
        options: ["They reveal how steps connect", "They remove the need to think", "They guarantee every answer"],
        answer: "They reveal how steps connect",
        why: "Examples make the sequence and result easier to inspect.",
      },
      {
        question: "What should you do after understanding a new step?",
        options: ["Explain it in your own words", "Ignore it", "Add more unrelated facts"],
        answer: "Explain it in your own words",
        why: "Restating the idea checks whether you understand it.",
      },
    ],
  };
}
