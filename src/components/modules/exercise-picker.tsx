"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
          className="cursor-pointer hover:shadow-md transition-shadow active:scale-[0.98]"
          onClick={() => onSelect(config.type)}
        >
          <CardHeader className="p-4">
            <CardTitle className="text-sm">{config.label}</CardTitle>
            <CardDescription className="text-xs mt-1">
              {config.description}
            </CardDescription>
            <div className="flex gap-1 mt-2 flex-wrap">
              {config.delfSkills.map((skill) => (
                <Badge key={skill} variant="outline" className="text-[10px] px-1.5 py-0">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
