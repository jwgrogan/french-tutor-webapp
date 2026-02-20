import { prisma } from "@/lib/prisma";
import type { DelfSkill, CefrLevel, ExerciseType } from "@/generated/prisma/client";
import type { ModuleProgress } from "@/types/progress";
import { updateLevelEstimate } from "./level-estimator";

export async function recordAttempt(params: {
  userId: string;
  moduleId: string;
  exerciseType: ExerciseType;
  delfSkill: DelfSkill;
  difficulty: CefrLevel;
  prompt: string;
  correctAnswer: string;
  userAnswer: string;
  isCorrect: boolean;
  score: number;
  feedback: string;
  vocabItemId?: string;
}) {
  const attempt = await prisma.exerciseAttempt.create({
    data: {
      userId: params.userId,
      moduleId: params.moduleId,
      exerciseType: params.exerciseType,
      delfSkill: params.delfSkill,
      difficulty: params.difficulty,
      prompt: params.prompt,
      correctAnswer: params.correctAnswer,
      userAnswer: params.userAnswer,
      isCorrect: params.isCorrect,
      score: params.score,
      feedback: params.feedback,
      vocabItemId: params.vocabItemId,
      completedAt: new Date(),
    },
  });

  // Update level estimate after each attempt
  await updateLevelEstimate(params.userId, params.delfSkill);

  // Update vocab mastery if applicable
  if (params.vocabItemId) {
    await updateVocabMastery(params.vocabItemId);
  }

  return attempt;
}

async function updateVocabMastery(vocabItemId: string) {
  const attempts = await prisma.exerciseAttempt.findMany({
    where: { vocabItemId },
    orderBy: { startedAt: "desc" },
    take: 10,
    select: { score: true },
  });

  if (attempts.length === 0) return;

  const avgScore = attempts.reduce((sum, a) => sum + (a.score ?? 0), 0) / attempts.length;

  await prisma.vocabItem.update({
    where: { id: vocabItemId },
    data: { mastery: avgScore },
  });
}

export async function getModuleProgress(
  userId: string,
  moduleId: string,
): Promise<ModuleProgress> {
  const [module, attempts] = await Promise.all([
    prisma.module.findUnique({
      where: { id: moduleId },
      select: { title: true },
    }),
    prisma.exerciseAttempt.findMany({
      where: { userId, moduleId },
      orderBy: { startedAt: "desc" },
    }),
  ]);

  const breakdown: Record<string, { attempts: number; averageScore: number }> = {};
  for (const attempt of attempts) {
    const key = attempt.exerciseType;
    if (!breakdown[key]) breakdown[key] = { attempts: 0, averageScore: 0 };
    breakdown[key].attempts++;
    breakdown[key].averageScore += attempt.score ?? 0;
  }
  for (const key of Object.keys(breakdown)) {
    breakdown[key].averageScore /= breakdown[key].attempts;
  }

  return {
    moduleId,
    moduleTitle: module?.title ?? "Unknown",
    totalAttempts: attempts.length,
    averageScore:
      attempts.length > 0
        ? attempts.reduce((s, a) => s + (a.score ?? 0), 0) / attempts.length
        : 0,
    lastPracticedAt: attempts[0]?.startedAt ?? null,
    exerciseTypeBreakdown: breakdown,
  };
}
