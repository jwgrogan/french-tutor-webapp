"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ModuleData {
  id: string;
  title: string;
  description: string | null;
  sourceType: string;
  _count: { exerciseAttempts: number; vocabItems: number };
}

export function ModuleGrid({ modules }: { modules: ModuleData[] }) {
  if (modules.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg">No modules yet</p>
        <p className="text-sm mt-1">
          Import content from Google Classroom to get started
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {modules.map((module) => (
        <Link key={module.id} href={`/modules/${module.id}`}>
          <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">{module.title}</CardTitle>
                <Badge variant="secondary" className="text-xs">
                  {module.sourceType.replace("_", " ")}
                </Badge>
              </div>
              {module.description && (
                <CardDescription className="line-clamp-2">
                  {module.description}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span>{module._count.vocabItems} vocab items</span>
                <span>{module._count.exerciseAttempts} attempts</span>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
