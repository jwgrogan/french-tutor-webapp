import type {
  ClassroomCourse,
  ClassroomCourseWork,
  ClassroomCoursesResponse,
  ClassroomCourseWorkResponse,
} from "@/types/classroom";

const CLASSROOM_API = "https://classroom.googleapis.com/v1";

async function classroomFetch<T>(
  accessToken: string,
  path: string,
  params?: Record<string, string>,
): Promise<T> {
  const url = new URL(`${CLASSROOM_API}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`Classroom API error: ${res.status} ${res.statusText}`);
  }

  return res.json() as Promise<T>;
}

export async function listCourses(
  accessToken: string,
  pageToken?: string,
): Promise<{ courses: ClassroomCourse[]; nextPageToken?: string }> {
  const params: Record<string, string> = { pageSize: "20" };
  if (pageToken) params.pageToken = pageToken;

  const data = await classroomFetch<ClassroomCoursesResponse>(
    accessToken,
    "/courses",
    params,
  );

  return {
    courses: data.courses || [],
    nextPageToken: data.nextPageToken,
  };
}

export async function listCourseWork(
  accessToken: string,
  courseId: string,
  pageToken?: string,
): Promise<{ courseWork: ClassroomCourseWork[]; nextPageToken?: string }> {
  const params: Record<string, string> = { pageSize: "20" };
  if (pageToken) params.pageToken = pageToken;

  const data = await classroomFetch<ClassroomCourseWorkResponse>(
    accessToken,
    `/courses/${courseId}/courseWork`,
    params,
  );

  return {
    courseWork: data.courseWork || [],
    nextPageToken: data.nextPageToken,
  };
}
