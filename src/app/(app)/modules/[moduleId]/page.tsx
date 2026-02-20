"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExercisePicker } from "@/components/modules/exercise-picker";
import { VocabList } from "@/components/vocab/vocab-list";
import { Skeleton } from "@/components/ui/skeleton";
import type { ExerciseType } from "@/generated/prisma/client";

interface ModuleDetail {
  id: string;
  title: string;
  description: string | null;
  sourceType: string;
  extractedTopics: string[] | null;
  vocabItems: Array<{
    id: string;
    french: string;
    english: string | null;
    partOfSpeech: string | null;
    gender: string | null;
    mastery: number;
  }>;
  _count: { exerciseAttempts: number };
}

export default function ModuleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const moduleId = params.moduleId as string;
  const [module, setModule] = useState<ModuleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showExercises, setShowExercises] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/modules/${moduleId}`);
        if (res.ok) {
          const data = await res.json();
          setModule(data.module);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [moduleId]);

  const handleExerciseSelect = (type: ExerciseType) => {
    router.push(`/modules/${moduleId}/exercise?type=${type}`);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!module) {
    return <p className="text-destructive">Module not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{module.title}</h1>
        {module.description && (
          <p className="text-muted-foreground mt-1">{module.description}</p>
        )}
      </div>

      <div className="flex gap-2 flex-wrap">
        <Badge variant="outline">{module.sourceType.replace("_", " ")}</Badge>
        <Badge variant="secondary">
          {module._count.exerciseAttempts} exercises completed
        </Badge>
        {module.extractedTopics?.map((topic) => (
          <Badge key={topic} variant="secondary">
            {topic}
          </Badge>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Practice</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowExercises(!showExercises)}
            >
              {showExercises ? "Hide" : "Choose Exercise"}
            </Button>
          </div>
          <CardDescription>
            Select an exercise type to start practicing
          </CardDescription>
        </CardHeader>
        {showExercises && (
          <CardContent>
            <ExercisePicker onSelect={handleExerciseSelect} />
          </CardContent>
        )}
      </Card>

      {module.vocabItems.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-3">
            Vocabulary ({module.vocabItems.length})
          </h2>
          <VocabList items={module.vocabItems} />
        </section>
      )}
    </div>
  );
}
