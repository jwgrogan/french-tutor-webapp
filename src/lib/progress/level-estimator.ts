import { prisma } from "@/lib/prisma";
import type { DelfSkill, CefrLevel } from "@/generated/prisma/client";
import { LEVEL_ESTIMATION } from "@/lib/config";
import type { LevelEstimate } from "@/types/progress";
import { CEFR_LEVEL_ORDER, cefrLevelToNumber } from "@/types/progress";

export async function updateLevelEstimate(
  userId: string,
  skill: DelfSkill,
): Promise<void> {
  const attempts = await prisma.exerciseAttempt.findMany({
    where: { userId, delfSkill: skill, completedAt: { not: null } },
    orderBy: { startedAt: "desc" },
    take: 100,
    select: {
      score: true,
      difficulty: true,
      startedAt: true,
    },
  });

  if (attempts.length < LEVEL_ESTIMATION.MIN_ATTEMPTS_FOR_ESTIMATE) {
    await prisma.skillLevel.upsert({
      where: { userId_skill: { userId, skill } },
      update: {
        totalAttempts: attempts.length,
        confidence: 0,
      },
      create: {
        userId,
        skill,
        level: "A1",
        confidence: 0,
        totalAttempts: attempts.length,
        correctRate: 0,
      },
    });
    return;
  }

  // Weight recent attempts higher
  let weightedCorrect = 0;
  let totalWeight = 0;
  for (let i = 0; i < attempts.length; i++) {
    const weight = Math.pow(LEVEL_ESTIMATION.DECAY_FACTOR, i);
    weightedCorrect += (attempts[i].score ?? 0) * weight;
    totalWeight += weight;
  }
  const weightedRate = weightedCorrect / totalWeight;

  // Get current level
  const current = await prisma.skillLevel.findUnique({
    where: { userId_skill: { userId, skill } },
  });

  const currentLevel = current?.level ?? "A1";
  const currentIdx = cefrLevelToNumber(currentLevel);

  // Determine new level
  let newLevel = currentLevel;
  if (
    weightedRate >= LEVEL_ESTIMATION.PROMOTE_THRESHOLD &&
    attempts.length >= LEVEL_ESTIMATION.PROMOTE_MIN_ATTEMPTS &&
    currentIdx < CEFR_LEVEL_ORDER.length - 1
  ) {
    newLevel = CEFR_LEVEL_ORDER[currentIdx + 1];
  } else if (
    weightedRate <= LEVEL_ESTIMATION.DEMOTE_THRESHOLD &&
    currentIdx > 0
  ) {
    newLevel = CEFR_LEVEL_ORDER[currentIdx - 1];
  }

  // Confidence asymptotically approaches 1.0
  const confidence = 1 - Math.exp(-attempts.length / 30);

  await prisma.skillLevel.upsert({
    where: { userId_skill: { userId, skill } },
    update: {
      level: newLevel,
      confidence,
      totalAttempts: attempts.length,
      correctRate: weightedRate,
    },
    create: {
      userId,
      skill,
      level: newLevel,
      confidence,
      totalAttempts: attempts.length,
      correctRate: weightedRate,
    },
  });
}

export async function getLevelEstimates(
  userId: string,
): Promise<LevelEstimate[]> {
  const skills = await prisma.skillLevel.findMany({
    where: { userId },
  });

  return skills.map((s) => ({
    skill: s.skill,
    estimatedLevel: s.level,
    confidence: s.confidence,
    dataPoints: s.totalAttempts,
    lastUpdated: s.updatedAt,
  }));
}
