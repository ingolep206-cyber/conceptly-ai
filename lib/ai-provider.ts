import { GoogleGenAI } from "@google/genai";
import type { Explanation } from "@/types/explanation";
import { explanationSchema } from "./schemas";
import { buildUserPrompt, systemPrompt } from "./prompts";
import type { ChatRequest, ExplainRequest } from "./schemas";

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

export async function generateChatReply(input: ChatRequest): Promise<string> {
  const apiKey = process.env.AI_PROVIDER_API_KEY;
  if (!apiKey) {
    return `For ${input.topic}, a useful way to answer that is to separate the basic rule from the specific example. ${input.message} should be traced through the smallest possible case, with each assumption stated before the result is checked. If the question is asking for an edge case or an exception, test the boundary and compare it with the normal process.`;
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.AI_MODEL || "gemini-2.5-flash";
  const context = input.context ? `The existing explanation context is: ${input.context}` : "No prior explanation is available.";
  const response = await ai.models.generateContent({
    model,
    contents: `${context}\nTopic: ${input.topic}\nDifficulty: ${input.level}\nSubject: ${input.subject || "Not specified"}\nFollow-up question: ${input.message}\nAnswer as a knowledgeable tutor. Be complete but structured. Explain the reasoning in clear paragraphs or short sections. Define jargon. Use an example when useful. Distinguish certainty from uncertainty and do not invent facts or citations.`,
    config: { temperature: 0.4 },
  });

  const text = response.text?.trim();
  if (!text) throw new Error("The AI provider returned an empty response.");
  return text;
}

function mockExplanation(input: ExplainRequest): Explanation {
  const title = input.topic;
  const isBinary = title.toLowerCase().includes("binary");
  const subject = input.subject ? ` in ${input.subject}` : "";

  return {
    title,
    overview: `${title} is a concept${subject} that becomes easier to understand when its purpose, mechanism, assumptions, and practical examples are studied together. This explanation introduces the idea first, explains how it works, and then shows where it succeeds and where it can fail.`,
    simpleDefinition: `${title} is a structured idea or process used to organize thinking and solve a related problem. It describes both what to do and why each step makes sense.`,
    whyItMatters: `Understanding ${title} helps you recognize when the idea applies, make better decisions, explain your reasoning, and avoid mistakes caused by confusing it with a similar concept.`,
    analogy: `Think of ${title} like following a well-marked route. The destination gives the route purpose, each checkpoint narrows the remaining choices, and skipping a checkpoint can lead to an incorrect result.`,
    prerequisites: ["The basic vocabulary used by the topic", "The goal the process is trying to achieve", "One small example you can trace manually", "Awareness that assumptions can change the result"],
    steps: [
      `State the problem or question that ${title} is meant to address.`,
      "Identify the information, assumptions, or inputs required before applying the idea.",
      "Break the process into one small operation at a time.",
      "Apply the operation consistently and record the result of each stage.",
      "Check whether the result satisfies the original goal.",
      "Review edge cases or assumptions that might invalidate the answer.",
    ],
    deepSections: [
      { heading: "The underlying mechanism", content: `${title} works by transforming inputs according to a defined rule. The mechanism is easier to learn if you separate the rule itself from the format of the input and the expected output.`, },
      { heading: "Why the sequence matters", content: "Changing the order of operations can change a result or make a later step impossible. A valid process therefore depends on both individual operations and the state reached before each operation.", },
      { heading: "Trade-offs and choices", content: "Many concepts offer a balance between speed, accuracy, simplicity, memory use, or ease of implementation. The preferred approach depends on the situation rather than on a universal rule.", },
      { heading: "How to reason through a new problem", content: "First identify what is known, what must be found, and which assumptions are explicit. Then apply the smallest relevant operation and verify that it moved you closer to the result.", },
    ],
    examples: [
      isBinary ? "Find 18 in [2, 5, 9, 18, 21]. Start near the middle, inspect 9, move to the right half, inspect 18, and stop because it matches." : `Apply ${title} to one small, familiar case and explain each transition aloud.`,
      isBinary ? "Find 14 in [2, 5, 9, 18, 21]. The search ends because the value is absent, even though 18 is reached as a nearby upper bound." : `Compare the successful case with a near-miss where one assumption fails.`,
      "Explain the same result using a table or numbered sequence so that you can audit every step.",
    ],
    example: isBinary ? "Find 18 in [2, 5, 9, 18, 21]. The list is sorted. Check 9, the middle item. Because 18 is larger, keep [18, 21]. Check 18 and stop because it matches." : `For ${title}, begin with the smallest valid input, follow every step exactly once, and compare the output with the goal before expanding to a larger case.`,
    commonMisconceptions: [
      `A worked example proves the entire ${title} process under every condition. It only proves the example.`,
      "Knowing the terms is the same as understanding the process. Transfer to a new problem requires tracing the mechanism.",
      "The fastest first solution is always the best. Constraints and correctness may require a different choice.",
    ],
    edgeCases: [
      "Empty or incomplete input",
      "Repeated or unusually large values",
      "Boundary conditions where the first or last item is required",
      "Cases where an assumed constraint is not present",
    ],
    limitations: [
      `The idea can only produce a meaningful result when its prerequisites are satisfied.`,
      "A simplified explanation omits implementation details that may matter in specialized situations.",
      "Always verify formulas, facts, and important academic claims against the course or a trusted source.",
    ],
    keyPoints: [
      `Define ${title} in terms of purpose, mechanism, and result.`,
      "Trace a small example before attempting a larger one.",
      "Distinguish requirements from optional implementation choices.",
      "Check assumptions, boundaries, and edge cases.",
      "Explain the idea aloud or write the reasoning in your own words.",
    ],
    recap: `${title} is easiest to remember as a sequence: define the goal, check the prerequisites, apply each step, verify the output, and review the conditions that could break the process.`,
    flashcards: [
      { front: `What problem does ${title} address?`, back: "It provides a structured way to reach a correct or useful result under a defined set of assumptions." },
      { front: `What are the essential steps for ${title}?`, back: "Check prerequisites, apply the core operations in order, verify the result, and inspect edge cases." },
      { front: "Why can an example be misleading?", back: "An example demonstrates only its own inputs and assumptions; it does not prove behavior for every possible case." },
      { front: "What should you check before applying the concept?", back: "Input validity, required assumptions, boundaries, and the intended result." },
    ],
    quiz: [
      { question: `What is the best first step when learning ${title}?`, options: ["Identify its main purpose", "Memorize every detail", "Skip the example"], answer: "Identify its main purpose", why: "Purpose provides context for the steps and helps you recognize when the concept applies." },
      { question: "Why should you test edge cases?", options: ["They reveal hidden assumptions", "They always make answers faster", "They remove the need for verification"], answer: "They reveal hidden assumptions", why: "Boundary cases expose conditions that normal examples may hide." },
      { question: "What is the strongest check of understanding?", options: ["Explain and apply the idea to a new case", "Repeat the definition exactly", "Memorize only the heading"], answer: "Explain and apply the idea to a new case", why: "A correct explanation and transfer to a new case show that you understand the mechanism." },
      { question: "When should assumptions be reviewed?", options: ["Before applying and while checking the result", "Only after every answer is complete", "Never, if the process has steps"], answer: "Before applying and while checking the result", why: "Assumptions control whether the process is valid and whether the result is meaningful." },
    ],
  };
}
