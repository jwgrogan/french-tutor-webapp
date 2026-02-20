"use client";

import { Progress } from "@/components/ui/progress";

interface B2ProgressBarProps {
  readinessPercent: number;
  label: string;
}

export function B2ProgressBar({ readinessPercent, label }: B2ProgressBarProps) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-medium">{Math.round(readinessPercent)}%</span>
      </div>
      <Progress value={readinessPercent} />
    </div>
  );
}
