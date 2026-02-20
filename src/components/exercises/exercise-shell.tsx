"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Exercise, ExerciseSubmitResponse } from "@/types/exercise";

interface ExerciseShellProps {
  exercise: Exercise;
  result: ExerciseSubmitResponse | null;
  children: React.ReactNode;
  onNext: () => void;
}

function exerciseLabel(type: string): string {
  return type
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function ExerciseShell({ exercise, result, children, onNext }: ExerciseShellProps) {
  const [showHint, setShowHint] = useState(false);

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base">
            {exerciseLabel(exercise.type)}
          </CardTitle>
          <div className="flex gap-1.5">
            <Badge variant="outline">{exercise.difficulty}</Badge>
            <Badge variant="secondary">{exercise.delfSkill}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-lg whitespace-pre-wrap leading-relaxed">{exercise.prompt}</p>

        {exercise.hint && !result && (
          <div>
            {showHint ? (
              <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                {exercise.hint}
              </p>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground"
                onClick={() => setShowHint(true)}
              >
                Show hint
              </Button>
            )}
          </div>
        )}

        {children}

        {result && (
          <div
            className={`p-4 rounded-lg ${
              result.isCorrect
                ? "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800"
                : "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
            } border`}
          >
            <p className="font-semibold text-lg">
              {result.isCorrect ? "Correct!" : "Not quite"}
            </p>
            {result.score !== undefined && (
              <p className="text-sm font-medium mt-0.5">
                Score: {Math.round(result.score * 100)}%
              </p>
            )}
            <p className="text-sm mt-2">{result.feedback}</p>
            {!result.isCorrect && (
              <p className="text-sm mt-2">
                Correct answer: <strong>{result.correctAnswer}</strong>
              </p>
            )}
            {exercise.explanation && (
              <p className="text-sm mt-2 pt-2 border-t border-current/10">
                {exercise.explanation}
              </p>
            )}
          </div>
        )}
      </CardContent>
      {result && (
        <CardFooter>
          <Button onClick={onNext} className="w-full" size="lg">
            Next Exercise
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
