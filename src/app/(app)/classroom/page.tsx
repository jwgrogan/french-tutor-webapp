"use client";

import { useState } from "react";
import { CourseBrowser } from "@/components/classroom/course-browser";
import { ImportWizard } from "@/components/classroom/import-wizard";
import { useRouter } from "next/navigation";

export default function ClassroomPage() {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const router = useRouter();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Google Classroom</h1>
      <p className="text-muted-foreground">
        Browse your courses and import materials to create study modules.
      </p>

      {selectedCourseId ? (
        <ImportWizard
          courseId={selectedCourseId}
          onImported={() => router.push("/modules")}
          onBack={() => setSelectedCourseId(null)}
        />
      ) : (
        <CourseBrowser onSelectCourse={setSelectedCourseId} />
      )}
    </div>
  );
}
