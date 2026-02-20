"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ExerciseShell } from "./exercise-shell";
import type { Exercise, ExerciseSubmitResponse } from "@/types/exercise";

interface ErrorCorrectionProps {
  exercise: Exercise;
  result: ExerciseSubmitResponse | null;
  onSubmit: (answer: string) => void;
  onNext: () => void;
  isSubmitting: boolean;
}

export function ErrorCorrection({
  exercise,
  result,
  onSubmit,
  onNext,
  isSubmitting,
}: ErrorCorrectionProps) {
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
            placeholder="Type the corrected sentence..."
            autoFocus
          />
          <Button type="submit" disabled={isSubmitting || !answer.trim()} className="w-full">
            {isSubmitting ? "Checking..." : "Submit Correction"}
          </Button>
        </form>
      )}
    </ExerciseShell>
  );
}
