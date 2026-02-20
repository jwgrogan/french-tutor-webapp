"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useExercises } from "@/hooks/use-exercises";
import { useEffect } from "react";
import { ConjugationDrill } from "@/components/exercises/conjugation-drill";
import { FillInBlank } from "@/components/exercises/fill-in-blank";
import { ErrorCorrection } from "@/components/exercises/error-correction";
import { ReadingComprehension } from "@/components/exercises/reading-comprehension";
import { WritingPrompt } from "@/components/exercises/writing-prompt";
import { DialoguePractice } from "@/components/exercises/dialogue-practice";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { ExerciseType } from "@/generated/prisma/client";
import type { Exercise, ExerciseSubmitResponse } from "@/types/exercise";
import Link from "next/link";

function ExerciseRenderer({
  exercise,
  result,
  onSubmit,
  onNext,
  isSubmitting,
}: {
  exercise: Exercise;
  result: ExerciseSubmitResponse | null;
  onSubmit: (answer: string) => void;
  onNext: () => void;
  isSubmitting: boolean;
}) {
  const props = { exercise, result, onSubmit, onNext, isSubmitting };

  switch (exercise.type) {
    case "CONJUGATION":
      return <ConjugationDrill {...props} />;
    case "FILL_IN_BLANK":
    case "VOCAB_DEFINITION":
    case "VOCAB_CONTEXT":
      return <FillInBlank {...props} />;
    case "ERROR_CORRECTION":
      return <ErrorCorrection {...props} />;
    case "READING_COMPREHENSION":
      return <ReadingComprehension {...props} />;
    case "WRITING_PROMPT":
      return <WritingPrompt {...props} />;
    case "DIALOGUE":
    case "SENTENCE_CONSTRUCTION":
    case "PRONUNCIATION":
      return <DialoguePractice {...props} />;
    default:
      return <DialoguePractice {...props} />;
  }
}

export default function ExercisePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const moduleId = params.moduleId as string;
  const exerciseType = searchParams.get("type") as ExerciseType | null;
  const { exercise, isGenerating, isSubmitting, result, error, generate, submit, reset } =
    useExercises(moduleId);

  useEffect(() => {
    if (exerciseType && !exercise && !isGenerating) {
      generate(exerciseType);
    }
  }, [exerciseType, exercise, isGenerating, generate]);

  if (!exerciseType) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No exercise type selected.</p>
        <Link href={`/modules/${moduleId}`}>
          <Button variant="link">Back to module</Button>
        </Link>
      </div>
    );
  }

  if (isGenerating) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32" />
        <Skeleton className="h-12" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-destructive">{error}</p>
        <Button onClick={() => generate(exerciseType)}>Try Again</Button>
      </div>
    );
  }

  if (!exercise) return null;

  return (
    <div className="space-y-4">
      <Link href={`/modules/${moduleId}`}>
        <Button variant="ghost" size="sm">
          Back to module
        </Button>
      </Link>

      <ExerciseRenderer
        exercise={exercise}
        result={result}
        onSubmit={submit}
        onNext={() => {
          reset();
          generate(exerciseType);
        }}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
