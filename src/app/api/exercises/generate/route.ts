import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateExercise } from "@/lib/exercises/generator";
import type { ExerciseGenerateRequest } from "@/types/exercise";
import type { ParsedContent } from "@/lib/content/parser";
import { getLevelEstimates } from "@/lib/progress/level-estimator";
import { getPrimaryDelfSkill } from "@/lib/exercises/types";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: ExerciseGenerateRequest = await request.json();
  const { moduleId, exerciseType, difficulty: requestedDifficulty } = body;

  if (!moduleId || !exerciseType) {
    return NextResponse.json(
      { error: "moduleId and exerciseType required" },
      { status: 400 },
    );
  }

  try {
    // Get module content
    const module = await prisma.module.findUnique({
      where: { id: moduleId },
      select: { extractedVocab: true, extractedGrammar: true, extractedTopics: true },
    });

    const content: ParsedContent | null = module
      ? {
          vocab: (module.extractedVocab as ParsedContent["vocab"]) || [],
          grammar: (module.extractedGrammar as ParsedContent["grammar"]) || [],
          topics: (module.extractedTopics as string[]) || [],
        }
      : null;

    // Determine difficulty from user level or request
    let difficulty = requestedDifficulty;
    if (!difficulty) {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email },
      });
      if (user) {
        const estimates = await getLevelEstimates(user.id);
        const primarySkill = getPrimaryDelfSkill(exerciseType);
        const estimate = estimates.find((e) => e.skill === primarySkill);
        difficulty = estimate?.estimatedLevel ?? "A2";
      } else {
        difficulty = "A2";
      }
    }

    const exercise = await generateExercise(exerciseType, content, difficulty);
    return NextResponse.json({ exercise });
  } catch (error) {
    console.error("Exercise generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate exercise" },
      { status: 500 },
    );
  }
}
