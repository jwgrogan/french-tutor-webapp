"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface VocabExerciseProps {
  french: string;
  english: string;
  onResult: (correct: boolean) => void;
}

export function VocabExercise({ french, english, onResult }: VocabExerciseProps) {
  const [answer, setAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const isCorrect = answer.trim().toLowerCase() === english.trim().toLowerCase();

  const handleSubmit = () => {
    setShowResult(true);
    onResult(isCorrect);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">What does this mean?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-2xl font-medium text-center py-4">{french}</p>

        {!showResult ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="flex gap-2"
          >
            <Input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="English translation..."
              autoFocus
            />
            <Button type="submit" disabled={!answer.trim()}>
              Check
            </Button>
          </form>
        ) : (
          <div
            className={`p-3 rounded-lg text-center ${
              isCorrect
                ? "bg-green-50 dark:bg-green-950"
                : "bg-red-50 dark:bg-red-950"
            }`}
          >
            <p className="font-medium">
              {isCorrect ? "Correct!" : `Incorrect. Answer: ${english}`}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
