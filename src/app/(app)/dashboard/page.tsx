"use client";

import { useEffect, useState } from "react";
import { ModuleGrid } from "@/components/dashboard/module-grid";
import { SkillSummary } from "@/components/dashboard/skill-summary";
import { B2Tracker } from "@/components/dashboard/b2-tracker";
import { Skeleton } from "@/components/ui/skeleton";
import type { LevelEstimate, B2ReadinessReport } from "@/types/progress";

export default function DashboardPage() {
  const [modules, setModules] = useState([]);
  const [levelEstimates, setLevelEstimates] = useState<LevelEstimate[]>([]);
  const [b2Readiness, setB2Readiness] = useState<B2ReadinessReport | null>(null);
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
        <Skeleton className="h-8 w-48" />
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section>
            <h2 className="text-lg font-semibold mb-3">Your Modules</h2>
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
