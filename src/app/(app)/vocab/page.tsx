"use client";

import { useEffect, useState } from "react";
import { VocabList } from "@/components/vocab/vocab-list";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface VocabItemData {
  id: string;
  french: string;
  english: string | null;
  partOfSpeech: string | null;
  gender: string | null;
  mastery: number;
  module: { title: string };
}

interface VocabSheetModule {
  id: string;
  title: string;
  vocabSheetId: string;
}

export default function VocabPage() {
  const [items, setItems] = useState<VocabItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterModule, setFilterModule] = useState<string | null>(null);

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
    setSyncResult(null);
    try {
      // Fetch modules that have vocab sheets
      const modulesRes = await fetch("/api/modules");
      if (!modulesRes.ok) throw new Error("Failed to fetch modules");
      const { modules } = await modulesRes.json();

      const vocabModules = modules.filter(
        (m: VocabSheetModule) => m.vocabSheetId,
      );

      if (vocabModules.length === 0) {
        setSyncResult("No modules with linked vocab sheets found.");
        await loadVocab();
        return;
      }

      // Sync each vocab sheet module
      let totalSynced = 0;
      for (const mod of vocabModules) {
        const res = await fetch("/api/vocab/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ moduleId: mod.id }),
        });
        if (res.ok) {
          const data = await res.json();
          totalSynced += data.synced;
        }
      }
      setSyncResult(`Synced ${totalSynced} words from ${vocabModules.length} sheet(s).`);
      await loadVocab();
    } catch {
      setSyncResult("Sync failed. Check your connection and try again.");
    } finally {
      setSyncing(false);
    }
  }

  // Get unique module names for filtering
  const moduleNames = [...new Set(items.map((i) => i.module.title))];

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !search ||
      item.french.toLowerCase().includes(search.toLowerCase()) ||
      item.english?.toLowerCase().includes(search.toLowerCase());
    const matchesModule = !filterModule || item.module.title === filterModule;
    return matchesSearch && matchesModule;
  });

  // Mastery stats
  const avgMastery = items.length > 0
    ? items.reduce((sum, i) => sum + i.mastery, 0) / items.length
    : 0;
  const masteredCount = items.filter((i) => i.mastery >= 0.8).length;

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
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Vocabulary</h1>
        <Button variant="outline" onClick={handleSync} disabled={syncing}>
          {syncing ? "Syncing..." : "Sync Sheets"}
        </Button>
      </div>

      {syncResult && (
        <p className="text-sm text-muted-foreground p-3 bg-muted rounded-lg">
          {syncResult}
        </p>
      )}

      {/* Stats */}
      <div className="flex gap-3 flex-wrap">
        <Badge variant="secondary" className="text-sm py-1 px-3">
          {items.length} words
        </Badge>
        <Badge variant="secondary" className="text-sm py-1 px-3">
          {masteredCount} mastered
        </Badge>
        <Badge variant="secondary" className="text-sm py-1 px-3">
          {Math.round(avgMastery * 100)}% avg mastery
        </Badge>
      </div>

      {/* Search and filter */}
      <div className="flex gap-3 flex-wrap">
        <Input
          placeholder="Search words..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        {moduleNames.length > 1 && (
          <div className="flex gap-1 flex-wrap">
            <Button
              size="sm"
              variant={filterModule === null ? "default" : "outline"}
              onClick={() => setFilterModule(null)}
            >
              All
            </Button>
            {moduleNames.map((name) => (
              <Button
                key={name}
                size="sm"
                variant={filterModule === name ? "default" : "outline"}
                onClick={() => setFilterModule(name)}
              >
                {name.length > 20 ? name.slice(0, 20) + "..." : name}
              </Button>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm text-muted-foreground">
        Showing {filteredItems.length} of {items.length} words
      </p>

      <VocabList items={filteredItems} />
    </div>
  );
}
