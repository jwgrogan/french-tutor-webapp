"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ClassroomCourse } from "@/types/classroom";

interface CourseBrowserProps {
  onSelectCourse: (courseId: string) => void;
}

export function CourseBrowser({ onSelectCourse }: CourseBrowserProps) {
  const [courses, setCourses] = useState<ClassroomCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await fetch("/api/classroom/courses");
        if (!res.ok) throw new Error("Failed to load courses");
        const data = await res.json();
        setCourses(data.courses);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, []);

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
    return <p className="text-destructive">{error}</p>;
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
        <Card key={course.id} className="cursor-pointer hover:shadow-md transition-shadow">
          <CardHeader className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">{course.name}</CardTitle>
                {course.section && (
                  <CardDescription>{course.section}</CardDescription>
                )}
              </div>
              <Button size="sm" onClick={() => onSelectCourse(course.id)}>
                Browse
              </Button>
            </div>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
