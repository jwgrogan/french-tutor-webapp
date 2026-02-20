"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ExerciseShell } from "./exercise-shell";
import type { Exercise, ExerciseSubmitResponse } from "@/types/exercise";

interface WritingPromptProps {
  exercise: Exercise;
  result: ExerciseSubmitResponse | null;
  onSubmit: (answer: string) => void;
  onNext: () => void;
  isSubmitting: boolean;
}

export function WritingPrompt({
  exercise,
  result,
  onSubmit,
  onNext,
  isSubmitting,
}: WritingPromptProps) {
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
          <Textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Write your response in French..."
            rows={6}
            autoFocus
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">
              {answer.split(/\s+/).filter(Boolean).length} words
            </span>
            <Button type="submit" disabled={isSubmitting || !answer.trim()}>
              {isSubmitting ? "Evaluating..." : "Submit"}
            </Button>
          </div>
        </form>
      )}
    </ExerciseShell>
  );
}
