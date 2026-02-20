"use client";

import { useEffect, useState } from "react";
import { ModuleCard } from "@/components/modules/module-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ModuleData {
  id: string;
  title: string;
  description: string | null;
  sourceType: string;
  _count: { exerciseAttempts: number; vocabItems: number };
}

export default function ModulesPage() {
  const [modules, setModules] = useState<ModuleData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/modules");
        if (res.ok) {
          const data = await res.json();
          setModules(data.modules);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-40" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Modules</h1>
        <Link href="/classroom">
          <Button>Import from Classroom</Button>
        </Link>
      </div>

      {modules.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg">No modules yet</p>
          <p className="text-sm mt-1">
            Import content from Google Classroom to create your first module.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((m) => (
            <ModuleCard
              key={m.id}
              id={m.id}
              title={m.title}
              description={m.description}
              sourceType={m.sourceType}
              vocabCount={m._count.vocabItems}
              attemptCount={m._count.exerciseAttempts}
            />
          ))}
        </div>
      )}
    </div>
  );
}
