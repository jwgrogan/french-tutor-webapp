"use client";

import { useState, useCallback } from "react";
import type { Exercise, ExerciseSubmitResponse } from "@/types/exercise";
import type { ExerciseType, CefrLevel } from "@/generated/prisma/client";

export function useExercises(moduleId: string) {
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<ExerciseSubmitResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(
    async (exerciseType: ExerciseType, difficulty?: CefrLevel) => {
      setIsGenerating(true);
      setError(null);
      setResult(null);

      try {
        const res = await fetch("/api/exercises/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ moduleId, exerciseType, difficulty }),
        });

        if (!res.ok) throw new Error("Failed to generate exercise");

        const data = await res.json();
        setExercise(data.exercise);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setIsGenerating(false);
      }
    },
    [moduleId],
  );

  const submit = useCallback(
    async (userAnswer: string) => {
      if (!exercise) return;

      setIsSubmitting(true);
      setError(null);

      try {
        const res = await fetch("/api/exercises/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            moduleId,
            exerciseType: exercise.type,
            delfSkill: exercise.delfSkill,
            difficulty: exercise.difficulty,
            prompt: exercise.prompt,
            correctAnswer: exercise.correctAnswer,
            userAnswer,
          }),
        });

        if (!res.ok) throw new Error("Failed to submit answer");

        const data: ExerciseSubmitResponse = await res.json();
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setIsSubmitting(false);
      }
    },
    [exercise, moduleId],
  );

  return {
    exercise,
    isGenerating,
    isSubmitting,
    result,
    error,
    generate,
    submit,
    reset: () => {
      setExercise(null);
      setResult(null);
      setError(null);
    },
  };
}
