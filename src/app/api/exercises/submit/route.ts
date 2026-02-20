import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { scoreAnswer } from "@/lib/exercises/scorer";
import { recordAttempt } from "@/lib/progress/tracker";
import type { ExerciseSubmitRequest } from "@/types/exercise";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: ExerciseSubmitRequest = await request.json();
  const {
    moduleId,
    exerciseType,
    delfSkill,
    difficulty,
    prompt,
    correctAnswer,
    userAnswer,
    vocabItemId,
  } = body;

  if (!moduleId || !exerciseType || !userAnswer) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  try {
    // Score the answer
    const result = await scoreAnswer(
      exerciseType,
      prompt,
      correctAnswer,
      userAnswer,
    );

    // Record the attempt
    await recordAttempt({
      userId: user.id,
      moduleId,
      exerciseType,
      delfSkill,
      difficulty,
      prompt,
      correctAnswer,
      userAnswer,
      isCorrect: result.isCorrect,
      score: result.score,
      feedback: result.feedback,
      vocabItemId,
    });

    return NextResponse.json({
      isCorrect: result.isCorrect,
      score: result.score,
      feedback: result.feedback,
      correctAnswer,
    });
  } catch (error) {
    console.error("Exercise submit error:", error);
    return NextResponse.json(
      { error: "Failed to submit exercise" },
      { status: 500 },
    );
  }
}
