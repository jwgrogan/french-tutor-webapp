"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ModuleGrid } from "@/components/dashboard/module-grid";
import { SkillSummary } from "@/components/dashboard/skill-summary";
import { B2Tracker } from "@/components/dashboard/b2-tracker";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { LevelEstimate, B2ReadinessReport } from "@/types/progress";

interface RecentAttempt {
  exerciseType: string;
  startedAt: string;
}

export default function DashboardPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [modules, setModules] = useState<any[]>([]);
  const [levelEstimates, setLevelEstimates] = useState<LevelEstimate[]>([]);
  const [b2Readiness, setB2Readiness] = useState<B2ReadinessReport | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<RecentAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [modulesRes, progressRes] = await Promise.all([
          fetch("/api/modules"),
          fetch("/api/progress"),
        ]);

        if (modulesRes.ok) {
          const data = await modulesRes.json();
          setModules(data.modules);
        }
        if (progressRes.ok) {
          const data = await progressRes.json();
          setLevelEstimates(data.levelEstimates);
          setB2Readiness(data.b2Readiness);
          setRecentAttempts(data.recentAttempts || []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Count today's exercises
  const today = new Date().toDateString();
  const todaysExercises = recentAttempts.filter(
    (a) => new Date(a.startedAt).toDateString() === today,
  ).length;

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Skeleton className="h-64" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-40" />
            <Skeleton className="h-60" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-primary">{todaysExercises}</p>
            <p className="text-xs text-muted-foreground mt-1">Exercises today</p>
          </CardContent>
        </Card>
        <Link href="/speak">
          <Card className="hover:shadow-md transition-shadow h-full">
            <CardContent className="p-4 text-center flex flex-col justify-center h-full">
              <p className="text-lg font-medium">Speak</p>
              <p className="text-xs text-muted-foreground mt-1">Practice pronunciation</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/vocab">
          <Card className="hover:shadow-md transition-shadow h-full">
            <CardContent className="p-4 text-center flex flex-col justify-center h-full">
              <p className="text-lg font-medium">Vocab</p>
              <p className="text-xs text-muted-foreground mt-1">Review words</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/classroom">
          <Card className="hover:shadow-md transition-shadow h-full">
            <CardContent className="p-4 text-center flex flex-col justify-center h-full">
              <p className="text-lg font-medium">Import</p>
              <p className="text-xs text-muted-foreground mt-1">From Classroom</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Your Modules</h2>
              {modules.length > 0 && (
                <Link href="/modules">
                  <Button variant="ghost" size="sm">View all</Button>
                </Link>
              )}
            </div>
            <ModuleGrid modules={modules} />
          </section>
        </div>

        <div className="space-y-4">
          <SkillSummary estimates={levelEstimates} />
          <B2Tracker report={b2Readiness} />
        </div>
      </div>
    </div>
  );
}
