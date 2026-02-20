import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listCourseWork } from "@/lib/google/classroom";
import { exportDocAsText, downloadFile, getFileMimeType } from "@/lib/google/drive";
import { readSheetValues, parseVocabSheet } from "@/lib/google/sheets";
import { extractTextFromPdf } from "@/lib/content/pdf";
import { parseContent } from "@/lib/content/parser";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.accessToken || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { courseId, courseworkId, title } = body;

  if (!courseId || !courseworkId) {
    return NextResponse.json(
      { error: "courseId and courseworkId required" },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  try {
    // Get coursework details
    const { courseWork } = await listCourseWork(session.accessToken, courseId);
    const work = courseWork.find((cw) => cw.id === courseworkId);
    if (!work) {
      return NextResponse.json({ error: "Coursework not found" }, { status: 404 });
    }

    // Extract text from all materials
    const texts: string[] = [];
    for (const material of work.materials || []) {
      if (material.driveFile) {
        const fileId = material.driveFile.driveFile.id;
        const mimeType = await getFileMimeType(session.accessToken, fileId);

        if (mimeType === "application/vnd.google-apps.document") {
          const text = await exportDocAsText(session.accessToken, fileId);
          texts.push(text);
        } else if (mimeType === "application/vnd.google-apps.spreadsheet") {
          const rows = await readSheetValues(session.accessToken, fileId);
          texts.push(rows.map((r) => r.join("\t")).join("\n"));
        } else if (mimeType === "application/pdf") {
          const buffer = await downloadFile(session.accessToken, fileId);
          const text = await extractTextFromPdf(buffer);
          texts.push(text);
        }
      }
    }

    const rawContent = texts.join("\n\n---\n\n");

    // Parse content with AI
    const parsed = rawContent.length > 0 ? await parseContent(rawContent) : null;

    // Create module
    const module = await prisma.module.create({
      data: {
        userId: user.id,
        title: title || work.title,
        description: work.description,
        sourceType: "CLASSROOM",
        classroomCourseId: courseId,
        classroomCourseworkId: courseworkId,
        rawContent,
        extractedVocab: parsed?.vocab ?? [],
        extractedGrammar: parsed?.grammar ?? [],
        extractedTopics: parsed?.topics ?? [],
      },
    });

    // Create vocab items if extracted
    if (parsed?.vocab && parsed.vocab.length > 0) {
      await prisma.vocabItem.createMany({
        data: parsed.vocab.map((v) => ({
          userId: user.id,
          moduleId: module.id,
          french: v.french,
          english: v.english,
          partOfSpeech: v.partOfSpeech,
          gender: v.gender,
        })),
      });
    }

    return NextResponse.json({ module });
  } catch (error) {
    console.error("Classroom sync error:", error);
    return NextResponse.json(
      { error: "Failed to sync classroom content" },
      { status: 500 },
    );
  }
}
