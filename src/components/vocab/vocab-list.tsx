"use client";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface VocabItemData {
  id: string;
  french: string;
  english: string | null;
  partOfSpeech: string | null;
  gender: string | null;
  mastery: number;
}

export function VocabList({ items }: { items: VocabItemData[] }) {
  if (items.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-8">
        No vocabulary items yet.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between p-3 border rounded-lg"
        >
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium">{item.french}</span>
              {item.gender && (
                <Badge variant="outline" className="text-xs">
                  {item.gender}
                </Badge>
              )}
              {item.partOfSpeech && (
                <Badge variant="secondary" className="text-xs">
                  {item.partOfSpeech}
                </Badge>
              )}
            </div>
            {item.english && (
              <p className="text-sm text-muted-foreground">{item.english}</p>
            )}
          </div>
          <div className="w-20">
            <Progress value={item.mastery * 100} />
          </div>
        </div>
      ))}
    </div>
  );
}
