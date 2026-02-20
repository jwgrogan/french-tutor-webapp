import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLevelEstimates } from "@/lib/progress/level-estimator";
import { computeB2Readiness } from "@/lib/progress/delf-rubric";

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const [levelEstimates, recentAttempts] = await Promise.all([
    getLevelEstimates(user.id),
    prisma.exerciseAttempt.findMany({
      where: { userId: user.id },
      orderBy: { startedAt: "desc" },
      take: 50,
      select: {
        exerciseType: true,
        delfSkill: true,
        score: true,
        isCorrect: true,
        startedAt: true,
        module: { select: { title: true } },
      },
    }),
  ]);

  const b2Readiness = computeB2Readiness(
    levelEstimates.map((e) => ({ skill: e.skill, level: e.estimatedLevel })),
  );

  return NextResponse.json({
    levelEstimates,
    b2Readiness,
    recentAttempts,
  });
}
