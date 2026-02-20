import type { ExerciseType, CefrLevel } from "@/generated/prisma/client";
import type { Exercise } from "@/types/exercise";
import type { ParsedContent } from "@/lib/content/parser";
import { generateJSON, createStream } from "@/lib/anthropic";
import { buildExerciseSystemPrompt, buildExerciseUserPrompt } from "./prompts";
import { getPrimaryDelfSkill } from "./types";

export async function generateExercise(
  exerciseType: ExerciseType,
  content: ParsedContent | null,
  difficulty: CefrLevel,
): Promise<Exercise> {
  const systemPrompt = buildExerciseSystemPrompt(exerciseType, difficulty);
  const userPrompt = buildExerciseUserPrompt(exerciseType, content, difficulty);

  const raw = await generateJSON<{
    prompt: string;
    options?: string[];
    correctAnswer: string;
    explanation?: string;
    hint?: string;
  }>(systemPrompt, userPrompt);

  return {
    type: exerciseType,
    delfSkill: getPrimaryDelfSkill(exerciseType),
    difficulty,
    prompt: raw.prompt,
    options: raw.options,
    correctAnswer: raw.correctAnswer,
    explanation: raw.explanation,
    hint: raw.hint,
  };
}

export function generateExerciseStream(
  exerciseType: ExerciseType,
  content: ParsedContent | null,
  difficulty: CefrLevel,
) {
  const systemPrompt = buildExerciseSystemPrompt(exerciseType, difficulty);
  const userPrompt = buildExerciseUserPrompt(exerciseType, content, difficulty);
  return createStream(systemPrompt, userPrompt);
}
