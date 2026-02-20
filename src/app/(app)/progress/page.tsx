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

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function exerciseLabel(type: string): string {
  return type
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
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

  // Summary stats
  const totalExercises = recentAttempts.length;
  const correctCount = recentAttempts.filter((a) => a.isCorrect).length;
  const accuracy = totalExercises > 0 ? Math.round((correctCount / totalExercises) * 100) : 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}
        </div>
        <Skeleton className="h-64" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Progress</h1>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{totalExercises}</p>
            <p className="text-xs text-muted-foreground">Total exercises</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{correctCount}</p>
            <p className="text-xs text-muted-foreground">Correct</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{accuracy}%</p>
            <p className="text-xs text-muted-foreground">Accuracy</p>
          </CardContent>
        </Card>
      </div>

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
              No exercises completed yet. Start practicing to see your progress!
            </p>
          ) : (
            <div className="space-y-1">
              {recentAttempts.slice(0, 20).map((attempt, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2.5 border-b last:border-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {exerciseLabel(attempt.exerciseType)}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-xs text-muted-foreground truncate">
                        {attempt.module.title}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(attempt.startedAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <Badge variant="outline" className="text-xs">
                      {attempt.delfSkill}
                    </Badge>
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
