import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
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

  const modules = await prisma.module.findMany({
    where: { userId: user.id, isActive: true },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: {
        select: { exerciseAttempts: true, vocabItems: true },
      },
    },
  });

  return NextResponse.json({ modules });
}
