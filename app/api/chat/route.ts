import { NextResponse } from "next/server";
import { generateChatReply } from "@/lib/ai-provider";
import { chatRequestSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const parsed = chatRequestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter a follow-up question between 2 and 1,000 characters." },
        { status: 400 },
      );
    }

    const answer = await generateChatReply(parsed.data);
    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Chat generation failed", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "We couldn't answer that follow-up right now. Please try again." },
      { status: 503 },
    );
  }
}
