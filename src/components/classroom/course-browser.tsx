"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ClassroomCourse } from "@/types/classroom";

interface CourseBrowserProps {
  onSelectCourse: (courseId: string) => void;
}

export function CourseBrowser({ onSelectCourse }: CourseBrowserProps) {
  const [courses, setCourses] = useState<ClassroomCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async (pageToken?: string) => {
    const isLoadMore = !!pageToken;
    if (isLoadMore) setLoadingMore(true);
    else setLoading(true);

    try {
      const url = pageToken
        ? `/api/classroom/courses?pageToken=${encodeURIComponent(pageToken)}`
        : "/api/classroom/courses";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load courses");
      const data = await res.json();

      if (isLoadMore) {
        setCourses((prev) => [...prev, ...data.courses]);
      } else {
        setCourses(data.courses);
      }
      setNextPageToken(data.nextPageToken ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 space-y-3">
        <p className="text-destructive">{error}</p>
        <Button variant="outline" onClick={() => fetchCourses()}>
          Retry
        </Button>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No courses found. Make sure you have courses in Google Classroom.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {courses.map((course) => (
        <Card key={course.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-base">{course.name}</CardTitle>
                  <Badge
                    variant={course.courseState === "ACTIVE" ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {course.courseState.toLowerCase()}
                  </Badge>
                </div>
                {course.section && (
                  <CardDescription className="mt-1">{course.section}</CardDescription>
                )}
              </div>
              <Button
                size="sm"
                onClick={() => onSelectCourse(course.id)}
                className="shrink-0"
              >
                Browse
              </Button>
            </div>
          </CardHeader>
        </Card>
      ))}

      {nextPageToken && (
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            onClick={() => fetchCourses(nextPageToken)}
            disabled={loadingMore}
          >
            {loadingMore ? "Loading..." : "Load More Courses"}
          </Button>
        </div>
      )}
    </div>
  );
}
