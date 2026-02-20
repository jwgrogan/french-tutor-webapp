import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listCourses } from "@/lib/google/classroom";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const pageToken = searchParams.get("pageToken") ?? undefined;

  try {
    const data = await listCourses(session.accessToken, pageToken);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Classroom courses error:", error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 },
    );
  }
}
