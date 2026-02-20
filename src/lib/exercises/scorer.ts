import { generateJSON } from "@/lib/anthropic";
import type { ExerciseType } from "@/generated/prisma/client";

export interface ScoreResult {
  isCorrect: boolean;
  score: number;
  feedback: string;
}

const SCORING_SYSTEM_PROMPT = `You are a French language tutor evaluating a student's answer.
Compare the student's answer to the correct answer. Consider:
- Exact matches (score: 1.0)
- Minor spelling/accent errors (score: 0.7-0.9)
- Partially correct responses (score: 0.3-0.6)
- Incorrect responses (score: 0.0-0.2)

For writing exercises, evaluate grammar, vocabulary usage, coherence, and relevance.

Return JSON: {"isCorrect": boolean, "score": number, "feedback": "constructive feedback in English with the correct French forms"}`;

export async function scoreAnswer(
  exerciseType: ExerciseType,
  prompt: string,
  correctAnswer: string,
  userAnswer: string,
): Promise<ScoreResult> {
  // For multiple-choice, exact match is simple
  if (userAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase()) {
    return {
      isCorrect: true,
      score: 1.0,
      feedback: "Correct! Well done.",
    };
  }

  // For open-ended types, use AI scoring
  const openEndedTypes: ExerciseType[] = [
    "WRITING_PROMPT",
    "DIALOGUE",
    "SENTENCE_CONSTRUCTION",
    "CONJUGATION",
    "ERROR_CORRECTION",
  ];

  if (openEndedTypes.includes(exerciseType)) {
    return generateJSON<ScoreResult>(
      SCORING_SYSTEM_PROMPT,
      `Exercise: ${prompt}\nCorrect answer: ${correctAnswer}\nStudent answer: ${userAnswer}\n\nEvaluate the student's answer.`,
    );
  }

  // Default: simple comparison
  return {
    isCorrect: false,
    score: 0,
    feedback: `Incorrect. The correct answer is: ${correctAnswer}`,
  };
}
