"use client";

import { useEffect, useState } from "react";
import { SkillChart } from "@/components/progress/skill-chart";
import { B2Tracker } from "@/components/dashboard/b2-tracker";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { LevelEstimate, B2ReadinessReport } from "@/types/progress";

interface RecentAttempt {
  exerciseType: string;
  delfSkill: string;
  score: number | null;
  isCorrect: boolean | null;
  startedAt: string;
  module: { title: string };
}

export default function ProgressPage() {
  const [levelEstimates, setLevelEstimates] = useState<LevelEstimate[]>([]);
  const [b2Readiness, setB2Readiness] = useState<B2ReadinessReport | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<RecentAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/progress");
        if (res.ok) {
          const data = await res.json();
          setLevelEstimates(data.levelEstimates);
          setB2Readiness(data.b2Readiness);
          setRecentAttempts(data.recentAttempts);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Progress</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">CEFR Level Estimates</CardTitle>
          </CardHeader>
          <CardContent>
            {levelEstimates.length > 0 ? (
              <SkillChart estimates={levelEstimates} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Complete at least 10 exercises per skill to see level estimates.
              </p>
            )}
          </CardContent>
        </Card>

        <B2Tracker report={b2Readiness} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentAttempts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No exercises completed yet.
            </p>
          ) : (
            <div className="space-y-2">
              {recentAttempts.slice(0, 20).map((attempt, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {attempt.exerciseType.replace(/_/g, " ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {attempt.module.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={attempt.isCorrect ? "default" : "destructive"}
                    >
                      {attempt.score !== null
                        ? `${Math.round(attempt.score * 100)}%`
                        : "---"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
