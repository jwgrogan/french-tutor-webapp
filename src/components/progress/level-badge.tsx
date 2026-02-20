"use client";

import { Badge } from "@/components/ui/badge";
import type { CefrLevel } from "@/generated/prisma/client";

const LEVEL_COLORS: Record<CefrLevel, string> = {
  A1: "bg-gray-500",
  A2: "bg-blue-500",
  B1: "bg-green-500",
  B2: "bg-yellow-500",
  C1: "bg-orange-500",
  C2: "bg-red-500",
};

export function LevelBadge({ level }: { level: CefrLevel }) {
  return (
    <Badge className={`${LEVEL_COLORS[level]} text-white`}>
      {level}
    </Badge>
  );
}
