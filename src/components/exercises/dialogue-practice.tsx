"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ExerciseShell } from "./exercise-shell";
import type { Exercise, ExerciseSubmitResponse } from "@/types/exercise";

interface DialoguePracticeProps {
  exercise: Exercise;
  result: ExerciseSubmitResponse | null;
  onSubmit: (answer: string) => void;
  onNext: () => void;
  isSubmitting: boolean;
}

export function DialoguePractice({
  exercise,
  result,
  onSubmit,
  onNext,
  isSubmitting,
}: DialoguePracticeProps) {
  const [answer, setAnswer] = useState("");

  return (
    <ExerciseShell exercise={exercise} result={result} onNext={onNext}>
      {!result && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(answer);
          }}
          className="space-y-2"
        >
          <Input
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your response..."
            autoFocus
          />
          <Button type="submit" disabled={isSubmitting || !answer.trim()} className="w-full">
            {isSubmitting ? "Checking..." : "Respond"}
          </Button>
        </form>
      )}
    </ExerciseShell>
  );
}
