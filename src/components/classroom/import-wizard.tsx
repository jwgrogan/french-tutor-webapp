"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ClassroomCourseWork, ClassroomMaterial } from "@/types/classroom";

interface ImportWizardProps {
  courseId: string;
  onImported: () => void;
  onBack: () => void;
}

function MaterialLabel({ material }: { material: ClassroomMaterial }) {
  if (material.driveFile) {
    const title = material.driveFile.driveFile.title;
    const ext = title.split(".").pop()?.toLowerCase();
    const typeLabel =
      ext === "pdf" ? "PDF" :
      ext === "docx" || ext === "doc" ? "Doc" :
      ext === "xlsx" || ext === "xls" ? "Sheet" :
      ext === "pptx" || ext === "ppt" ? "Slides" :
      title.includes("Google Docs") ? "Doc" : "File";
    return (
      <Badge variant="outline" className="text-xs">
        {typeLabel}: {title.length > 30 ? title.slice(0, 30) + "..." : title}
      </Badge>
    );
  }
  if (material.youtubeVideo) {
    return (
      <Badge variant="outline" className="text-xs">
        Video: {material.youtubeVideo.title.length > 30
          ? material.youtubeVideo.title.slice(0, 30) + "..."
          : material.youtubeVideo.title}
      </Badge>
    );
  }
  if (material.link) {
    return (
      <Badge variant="outline" className="text-xs">
        Link: {material.link.title || "External"}
      </Badge>
    );
  }
  return null;
}

export function ImportWizard({ courseId, onImported, onBack }: ImportWizardProps) {
  const [courseWork, setCourseWork] = useState<ClassroomCourseWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [importing, setImporting] = useState<string | null>(null);
  const [imported, setImported] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const fetchCoursework = useCallback(async (pageToken?: string) => {
    const isLoadMore = !!pageToken;
    if (isLoadMore) setLoadingMore(true);
    else setLoading(true);

    try {
      const url = pageToken
        ? `/api/classroom/coursework?courseId=${courseId}&pageToken=${encodeURIComponent(pageToken)}`
        : `/api/classroom/coursework?courseId=${courseId}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load coursework");
      const data = await res.json();

      if (isLoadMore) {
        setCourseWork((prev) => [...prev, ...data.courseWork]);
      } else {
        setCourseWork(data.courseWork);
      }
      setNextPageToken(data.nextPageToken ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchCoursework();
  }, [fetchCoursework]);

  const handleImport = async (cw: ClassroomCourseWork) => {
    setImporting(cw.id);
    setError(null);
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
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Import failed");
      }
      setImported((prev) => new Set(prev).add(cw.id));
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
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack}>
          ← Back to courses
        </Button>
        {imported.size > 0 && (
          <Button onClick={onImported}>
            Done ({imported.size} imported)
          </Button>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          {error}
        </div>
      )}

      {courseWork.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">
          No coursework found for this course.
        </p>
      ) : (
        <div className="space-y-3">
          {courseWork.map((cw) => {
            const isImported = imported.has(cw.id);
            const isImporting = importing === cw.id;
            const hasMaterials = cw.materials && cw.materials.length > 0;

            return (
              <Card key={cw.id} className={isImported ? "opacity-60" : ""}>
                <CardHeader className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-base">{cw.title}</CardTitle>
                        <Badge variant="secondary" className="text-xs">
                          {cw.workType.replace(/_/g, " ").toLowerCase()}
                        </Badge>
                      </div>
                      {cw.description && (
                        <CardDescription className="line-clamp-2 mt-1">
                          {cw.description}
                        </CardDescription>
                      )}
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleImport(cw)}
                      disabled={isImporting || isImported}
                      variant={isImported ? "secondary" : "default"}
                      className="shrink-0"
                    >
                      {isImported ? "Imported" : isImporting ? "Importing..." : "Import"}
                    </Button>
                  </div>
                </CardHeader>
                {hasMaterials && (
                  <CardContent className="pt-0 pb-4">
                    <div className="flex gap-2 flex-wrap">
                      {cw.materials!.map((material, idx) => (
                        <MaterialLabel key={idx} material={material} />
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}

          {nextPageToken && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                onClick={() => fetchCoursework(nextPageToken)}
                disabled={loadingMore}
              >
                {loadingMore ? "Loading..." : "Load More"}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
