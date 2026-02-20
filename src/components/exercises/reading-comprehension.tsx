"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ExerciseShell } from "./exercise-shell";
import type { Exercise, ExerciseSubmitResponse } from "@/types/exercise";
import { cn } from "@/lib/utils";

interface ReadingComprehensionProps {
  exercise: Exercise;
  result: ExerciseSubmitResponse | null;
  onSubmit: (answer: string) => void;
  onNext: () => void;
  isSubmitting: boolean;
}

export function ReadingComprehension({
  exercise,
  result,
  onSubmit,
  onNext,
  isSubmitting,
}: ReadingComprehensionProps) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <ExerciseShell exercise={exercise} result={result} onNext={onNext}>
      {!result && exercise.options && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2">
            {exercise.options.map((option) => (
              <button
                key={option}
                onClick={() => setSelected(option)}
                className={cn(
                  "p-3 rounded-lg border text-left transition-colors",
                  selected === option
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50",
                )}
              >
                {option}
              </button>
            ))}
          </div>
          <Button
            onClick={() => selected && onSubmit(selected)}
            disabled={isSubmitting || !selected}
            className="w-full"
          >
            {isSubmitting ? "Checking..." : "Submit Answer"}
          </Button>
        </div>
      )}
    </ExerciseShell>
  );
}
