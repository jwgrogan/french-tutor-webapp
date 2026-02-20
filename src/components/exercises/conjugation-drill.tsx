"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ExerciseShell } from "./exercise-shell";
import type { Exercise, ExerciseSubmitResponse } from "@/types/exercise";

interface ConjugationDrillProps {
  exercise: Exercise;
  result: ExerciseSubmitResponse | null;
  onSubmit: (answer: string) => void;
  onNext: () => void;
  isSubmitting: boolean;
}

export function ConjugationDrill({
  exercise,
  result,
  onSubmit,
  onNext,
  isSubmitting,
}: ConjugationDrillProps) {
  const [answer, setAnswer] = useState("");

  return (
    <ExerciseShell exercise={exercise} result={result} onNext={onNext}>
      {!result && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(answer);
          }}
          className="flex gap-2"
        >
          <Input
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type the conjugated form..."
            autoFocus
            className="flex-1"
          />
          <Button type="submit" disabled={isSubmitting || !answer.trim()}>
            {isSubmitting ? "Checking..." : "Check"}
          </Button>
        </form>
      )}
    </ExerciseShell>
  );
}
