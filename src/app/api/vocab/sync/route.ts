import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readSheetValues, parseVocabSheet } from "@/lib/google/sheets";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.accessToken || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { moduleId } = body;

  if (!moduleId) {
    return NextResponse.json({ error: "moduleId required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const module = await prisma.module.findUnique({
    where: { id: moduleId },
  });

  if (!module || module.userId !== user.id || !module.vocabSheetId) {
    return NextResponse.json(
      { error: "Module not found or no vocab sheet linked" },
      { status: 404 },
    );
  }

  try {
    const rows = await readSheetValues(session.accessToken, module.vocabSheetId);
    const vocabItems = parseVocabSheet(rows);

    // Delete existing vocab items for this module and re-create
    await prisma.vocabItem.deleteMany({
      where: { moduleId: module.id, userId: user.id },
    });

    if (vocabItems.length > 0) {
      await prisma.vocabItem.createMany({
        data: vocabItems.map((v) => ({
          userId: user.id,
          moduleId: module.id,
          french: v.french,
          english: v.english,
          partOfSpeech: v.partOfSpeech,
          gender: v.gender,
          example: v.example,
        })),
      });
    }

    // Update sync timestamp
    await prisma.module.update({
      where: { id: module.id },
      data: {
        vocabSheetLastSync: new Date(),
        extractedVocab: vocabItems,
      },
    });

    return NextResponse.json({
      synced: vocabItems.length,
      lastSync: new Date(),
    });
  } catch (error) {
    console.error("Vocab sync error:", error);
    return NextResponse.json(
      { error: "Failed to sync vocab sheet" },
      { status: 500 },
    );
  }
}
