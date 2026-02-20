"use client";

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

export function ExerciseShell({ exercise, result, children, onNext }: ExerciseShellProps) {
  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">
            {exercise.type.replace(/_/g, " ")}
          </CardTitle>
          <Badge variant="outline">{exercise.difficulty}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-lg whitespace-pre-wrap">{exercise.prompt}</p>
        {children}
        {result && (
          <div
            className={`p-4 rounded-lg ${
              result.isCorrect
                ? "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800"
                : "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
            } border`}
          >
            <p className="font-medium">
              {result.isCorrect ? "Correct!" : "Incorrect"}
            </p>
            <p className="text-sm mt-1">{result.feedback}</p>
            {!result.isCorrect && (
              <p className="text-sm mt-1">
                Correct answer: <strong>{result.correctAnswer}</strong>
              </p>
            )}
          </div>
        )}
      </CardContent>
      {result && (
        <CardFooter>
          <Button onClick={onNext} className="w-full">
            Next Exercise
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
