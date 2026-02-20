"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ModuleCardProps {
  id: string;
  title: string;
  description: string | null;
  sourceType: string;
  vocabCount: number;
  attemptCount: number;
}

export function ModuleCard({
  id,
  title,
  description,
  sourceType,
  vocabCount,
  attemptCount,
}: ModuleCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          <Badge variant="outline">{sourceType.replace("_", " ")}</Badge>
        </div>
        {description && (
          <CardDescription className="line-clamp-3">{description}</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <span>{vocabCount} vocab items</span>
          <span>{attemptCount} exercises completed</span>
        </div>
      </CardContent>
      <CardFooter>
        <Link href={`/modules/${id}`} className="w-full">
          <Button className="w-full">Practice</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
