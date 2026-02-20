"use client";

import type { LevelEstimate } from "@/types/progress";
import { DELF_SKILL_LABELS, cefrLevelToNumber } from "@/types/progress";
import { Progress } from "@/components/ui/progress";

export function SkillChart({ estimates }: { estimates: LevelEstimate[] }) {
  return (
    <div className="space-y-4">
      {estimates.map((est) => (
        <div key={est.skill} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="font-medium">{DELF_SKILL_LABELS[est.skill]}</span>
            <span>
              {est.estimatedLevel}
              {est.confidence < 0.5 && (
                <span className="text-muted-foreground ml-1">(low confidence)</span>
              )}
            </span>
          </div>
          <Progress value={(cefrLevelToNumber(est.estimatedLevel) / 5) * 100} />
          <p className="text-xs text-muted-foreground">
            {est.dataPoints} exercises completed
          </p>
        </div>
      ))}
    </div>
  );
}
