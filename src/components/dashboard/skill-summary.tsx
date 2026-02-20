"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { LevelEstimate } from "@/types/progress";
import { DELF_SKILL_LABELS } from "@/types/progress";

export function SkillSummary({ estimates }: { estimates: LevelEstimate[] }) {
  const allSkills = ["READING", "WRITING", "LISTENING", "SPEAKING"] as const;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Skill Levels</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {allSkills.map((skill) => {
            const estimate = estimates.find((e) => e.skill === skill);
            return (
              <div key={skill} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                <span className="text-sm font-medium">
                  {DELF_SKILL_LABELS[skill]}
                </span>
                <Badge variant={estimate ? "default" : "secondary"}>
                  {estimate ? estimate.estimatedLevel : "---"}
                </Badge>
              </div>
            );
          })}
        </div>
        {estimates.length === 0 && (
          <p className="text-xs text-muted-foreground mt-2">
            Complete exercises to see your estimated levels
          </p>
        )}
      </CardContent>
    </Card>
  );
}
