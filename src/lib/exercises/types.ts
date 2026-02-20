import type { ExerciseType, DelfSkill } from "@/generated/prisma/client";

export const EXERCISE_DELF_MAPPING: Record<ExerciseType, DelfSkill[]> = {
  CONJUGATION: ["READING", "WRITING"],
  FILL_IN_BLANK: ["READING", "WRITING"],
  ERROR_CORRECTION: ["READING", "WRITING"],
  READING_COMPREHENSION: ["READING"],
  WRITING_PROMPT: ["WRITING"],
  DIALOGUE: ["SPEAKING", "LISTENING"],
  VOCAB_DEFINITION: ["READING"],
  VOCAB_CONTEXT: ["READING", "WRITING"],
  PRONUNCIATION: ["SPEAKING"],
  SENTENCE_CONSTRUCTION: ["WRITING"],
};

export function getPrimaryDelfSkill(exerciseType: ExerciseType): DelfSkill {
  return EXERCISE_DELF_MAPPING[exerciseType][0];
}
