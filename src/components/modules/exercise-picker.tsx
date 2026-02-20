"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { EXERCISE_TYPE_CONFIGS } from "@/types/exercise";
import type { ExerciseType } from "@/generated/prisma/client";

interface ExercisePickerProps {
  onSelect: (type: ExerciseType) => void;
}

export function ExercisePicker({ onSelect }: ExercisePickerProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {EXERCISE_TYPE_CONFIGS.map((config) => (
        <Card
          key={config.type}
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => onSelect(config.type)}
        >
          <CardHeader className="p-4">
            <CardTitle className="text-sm">{config.label}</CardTitle>
            <CardDescription className="text-xs">
              {config.description}
            </CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
