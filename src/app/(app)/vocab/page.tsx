"use client";

import { useEffect, useState } from "react";
import { VocabList } from "@/components/vocab/vocab-list";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

interface VocabItemData {
  id: string;
  french: string;
  english: string | null;
  partOfSpeech: string | null;
  gender: string | null;
  mastery: number;
  module: { title: string };
}

export default function VocabPage() {
  const [items, setItems] = useState<VocabItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    loadVocab();
  }, []);

  async function loadVocab() {
    try {
      const res = await fetch("/api/vocab");
      if (res.ok) {
        const data = await res.json();
        setItems(data.vocabItems);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSync() {
    setSyncing(true);
    // This would sync all vocab sheet modules
    // For now, just refresh the list
    await loadVocab();
    setSyncing(false);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Vocabulary</h1>
        <Button variant="outline" onClick={handleSync} disabled={syncing}>
          {syncing ? "Syncing..." : "Sync"}
        </Button>
      </div>

      <p className="text-muted-foreground">
        {items.length} words across all modules
      </p>

      <VocabList items={items} />
    </div>
  );
}
