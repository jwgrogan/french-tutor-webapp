"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { B2ReadinessReport } from "@/types/progress";

export function B2Tracker({ report }: { report: B2ReadinessReport | null }) {
  if (!report) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">DELF B2 Readiness</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Not enough data yet. Keep practicing!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">DELF B2 Readiness</CardTitle>
          <span className="text-2xl font-bold text-primary">
            {Math.round(report.overallReadiness)}%
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {report.skills.map((skill) => (
          <div key={skill.skill} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>{skill.skillLabel}</span>
              <span className="text-muted-foreground">
                {skill.currentLevel} / {skill.targetLevel}
              </span>
            </div>
            <Progress value={skill.readinessPercent} />
          </div>
        ))}

        {report.recommendations.length > 0 && (
          <div className="pt-2 border-t">
            <p className="text-xs font-medium mb-1">Recommendations</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              {report.recommendations.slice(0, 3).map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
