"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ClassroomCourseWork } from "@/types/classroom";

interface ImportWizardProps {
  courseId: string;
  onImported: () => void;
  onBack: () => void;
}

export function ImportWizard({ courseId, onImported, onBack }: ImportWizardProps) {
  const [courseWork, setCourseWork] = useState<ClassroomCourseWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetch_coursework() {
      try {
        const res = await fetch(`/api/classroom/coursework?courseId=${courseId}`);
        if (!res.ok) throw new Error("Failed to load coursework");
        const data = await res.json();
        setCourseWork(data.courseWork);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetch_coursework();
  }, [courseId]);

  const handleImport = async (cw: ClassroomCourseWork) => {
    setImporting(cw.id);
    try {
      const res = await fetch("/api/classroom/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          courseworkId: cw.id,
          title: cw.title,
        }),
      });
      if (!res.ok) throw new Error("Import failed");
      onImported();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setImporting(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Button variant="ghost" onClick={onBack}>
        Back to courses
      </Button>

      {error && <p className="text-destructive">{error}</p>}

      {courseWork.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">
          No coursework found for this course.
        </p>
      ) : (
        <div className="space-y-3">
          {courseWork.map((cw) => (
            <Card key={cw.id}>
              <CardHeader className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{cw.title}</CardTitle>
                    {cw.description && (
                      <CardDescription className="line-clamp-2">
                        {cw.description}
                      </CardDescription>
                    )}
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleImport(cw)}
                    disabled={importing === cw.id}
                  >
                    {importing === cw.id ? "Importing..." : "Import"}
                  </Button>
                </div>
              </CardHeader>
              {cw.materials && cw.materials.length > 0 && (
                <CardContent className="pt-0 pb-4">
                  <p className="text-xs text-muted-foreground">
                    {cw.materials.length} attachment(s)
                  </p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
