import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const moduleId = searchParams.get("moduleId");

  const where = moduleId
    ? { userId: user.id, moduleId }
    : { userId: user.id };

  const vocabItems = await prisma.vocabItem.findMany({
    where,
    orderBy: { french: "asc" },
    include: { module: { select: { title: true } } },
  });

  return NextResponse.json({ vocabItems });
}
