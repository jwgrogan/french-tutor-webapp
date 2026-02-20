import type { DelfSkill, CefrLevel } from "@/generated/prisma/client";
import type { B2ReadinessReport, B2SkillReadiness } from "@/types/progress";
import { DELF_SKILL_LABELS, cefrReadinessPercent } from "@/types/progress";

const B2_GAPS: Record<DelfSkill, Record<CefrLevel, string[]>> = {
  READING: {
    A1: ["Basic letter/word recognition", "Simple sentence comprehension", "Identifying main topics", "Understanding complex arguments"],
    A2: ["Understanding short texts", "Identifying main topics", "Understanding complex arguments"],
    B1: ["Inferring meaning from context", "Understanding complex arguments"],
    B2: [],
    C1: [],
    C2: [],
  },
  WRITING: {
    A1: ["Basic sentence formation", "Paragraph structure", "Argumentation", "Formal register"],
    A2: ["Paragraph structure", "Expressing opinions", "Argumentation", "Formal register"],
    B1: ["Complex sentence structures", "Argumentation", "Formal register"],
    B2: [],
    C1: [],
    C2: [],
  },
  LISTENING: {
    A1: ["Understanding slow speech", "Following conversations", "Understanding native-speed speech", "Understanding media broadcasts"],
    A2: ["Following conversations", "Understanding native-speed speech", "Understanding media broadcasts"],
    B1: ["Understanding native-speed speech", "Understanding media broadcasts"],
    B2: [],
    C1: [],
    C2: [],
  },
  SPEAKING: {
    A1: ["Basic greetings", "Simple descriptions", "Sustained conversation", "Presenting arguments"],
    A2: ["Simple descriptions", "Sustained conversation", "Presenting arguments"],
    B1: ["Fluent conversation", "Presenting arguments"],
    B2: [],
    C1: [],
    C2: [],
  },
};

export function computeB2Readiness(
  skillLevels: Array<{ skill: DelfSkill; level: CefrLevel }>,
): B2ReadinessReport {
  const allSkills: DelfSkill[] = ["READING", "WRITING", "LISTENING", "SPEAKING"];

  const skills: B2SkillReadiness[] = allSkills.map((skill) => {
    const found = skillLevels.find((s) => s.skill === skill);
    const currentLevel: CefrLevel = found?.level ?? "A1";
    const readiness = cefrReadinessPercent(currentLevel, "B2");
    const gaps = B2_GAPS[skill][currentLevel] || [];

    return {
      skill,
      skillLabel: DELF_SKILL_LABELS[skill],
      currentLevel,
      targetLevel: "B2" as const,
      readinessPercent: readiness,
      gaps,
    };
  });

  const overallReadiness =
    skills.reduce((sum, s) => sum + s.readinessPercent, 0) / skills.length;

  const recommendations: string[] = [];
  const weakest = skills.reduce((min, s) =>
    s.readinessPercent < min.readinessPercent ? s : min,
  );
  if (weakest.readinessPercent < 100) {
    recommendations.push(
      `Focus on ${weakest.skillLabel} — currently at ${weakest.currentLevel}, needs the most improvement.`,
    );
  }
  for (const s of skills) {
    if (s.gaps.length > 0) {
      recommendations.push(
        `${s.skillLabel}: work on ${s.gaps[0].toLowerCase()}.`,
      );
    }
  }

  return { overallReadiness, skills, recommendations };
}
