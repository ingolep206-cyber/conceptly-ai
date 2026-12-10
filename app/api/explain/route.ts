import { NextResponse } from "next/server";
import { generateExplanation } from "@/lib/ai-provider";
import { explainRequestSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = explainRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a topic between 2 and 200 characters and choose a valid difficulty." },
        { status: 400 },
      );
    }

    const explanation = await generateExplanation(parsed.data);
    return NextResponse.json({ explanation });
  } catch (error) {
    console.error("Explanation generation failed", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "We couldn't generate this right now. Please try again." },
      { status: 503 },
    );
  }
}
