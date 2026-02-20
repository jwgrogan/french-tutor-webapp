import type { DelfSkill, CefrLevel } from "@/generated/prisma/client";

export interface SkillProgress {
  skill: DelfSkill;
  level: CefrLevel;
  confidence: number;
  totalAttempts: number;
  correctRate: number;
  recentTrend: "improving" | "stable" | "declining";
}

export interface ModuleProgress {
  moduleId: string;
  moduleTitle: string;
  totalAttempts: number;
  averageScore: number;
  lastPracticedAt: Date | null;
  exerciseTypeBreakdown: Record<string, { attempts: number; averageScore: number }>;
}

export interface LevelEstimate {
  skill: DelfSkill;
  estimatedLevel: CefrLevel;
  confidence: number;
  dataPoints: number;
  lastUpdated: Date;
}

export interface B2ReadinessReport {
  overallReadiness: number;
  skills: B2SkillReadiness[];
  recommendations: string[];
}

export interface B2SkillReadiness {
  skill: DelfSkill;
  skillLabel: string;
  currentLevel: CefrLevel;
  targetLevel: "B2";
  readinessPercent: number;
  gaps: string[];
}

export const DELF_SKILL_LABELS: Record<DelfSkill, string> = {
  READING: "Compr\u00e9hension des \u00e9crits",
  WRITING: "Production \u00e9crite",
  LISTENING: "Compr\u00e9hension de l\u2019oral",
  SPEAKING: "Production orale",
};

export const CEFR_LEVEL_ORDER: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function cefrLevelToNumber(level: CefrLevel): number {
  return CEFR_LEVEL_ORDER.indexOf(level);
}

export function cefrReadinessPercent(current: CefrLevel, target: CefrLevel): number {
  const currentIdx = cefrLevelToNumber(current);
  const targetIdx = cefrLevelToNumber(target);
  if (currentIdx >= targetIdx) return 100;
  return Math.round((currentIdx / targetIdx) * 100);
}
