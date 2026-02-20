import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listCourseWork } from "@/lib/google/classroom";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get("courseId");
  const pageToken = searchParams.get("pageToken") ?? undefined;

  if (!courseId) {
    return NextResponse.json({ error: "courseId required" }, { status: 400 });
  }

  try {
    const data = await listCourseWork(session.accessToken, courseId, pageToken);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Classroom coursework error:", error);
    return NextResponse.json(
      { error: "Failed to fetch coursework" },
      { status: 500 },
    );
  }
}
