import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { anthropic, MODEL } from "@/lib/anthropic";

interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { message, history, topic, level } = body as {
    message: string;
    history: ConversationMessage[];
    topic?: string;
    level?: string;
  };

  if (!message) {
    return NextResponse.json({ error: "message required" }, { status: 400 });
  }

  try {
    const systemPrompt = `You are a friendly French conversation partner helping a student practice spoken French.
The student's approximate level is ${level || "A2-B1"}.

Guidelines:
- Respond ONLY in French
- Keep responses conversational and natural, 1-3 sentences
- Adapt your vocabulary and grammar complexity to the student's level
- If the student makes errors, gently model the correct form in your response without explicitly correcting them
- Ask follow-up questions to keep the conversation flowing
- ${topic ? `The conversation topic is: ${topic}` : "Talk about everyday topics"}

Important: Be encouraging and keep the conversation going naturally.`;

    const messages = [
      ...history.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      { role: "user" as const, content: message },
    ];

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 256,
      system: systemPrompt,
      messages,
    });

    const textBlock = response.content.find((block) => block.type === "text");
    const reply = textBlock?.type === "text" ? textBlock.text : "Désolé, je n'ai pas compris.";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Conversation error:", error);
    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 },
    );
  }
}
