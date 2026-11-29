"use client";

import { AlertTriangle, CheckCircle2, Globe } from "lucide-react";
import type { FrameworkId, FrameworkReadiness } from "@/types/compliance";

interface FrameworkScorecardsProps {
  readiness: FrameworkReadiness[];
  activeFramework: FrameworkId | "ALL";
  onSelectFramework: (frameworkId: FrameworkId | "ALL") => void;
}

function getBarColor(percentage: number): string {
  if (percentage >= 80) return "bg-emerald-500";
  if (percentage >= 60) return "bg-indigo-600";
  return "bg-amber-500";
}

function getScoreTextColor(percentage: number): string {
  if (percentage >= 80) return "text-emerald-700";
  if (percentage >= 60) return "text-indigo-700";
  return "text-amber-700";
}

export function FrameworkScorecards({
  readiness,
  activeFramework,
  onSelectFramework,
}: FrameworkScorecardsProps) {
  return (
    <section aria-label="Framework Readiness Scorecards">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Live Framework Readiness Scorecards
        </h2>
        <span className="text-xs text-slate-500">
          Implemented = 100% · Partial = 50% · Gap = 0% (click card to filter)
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {readiness.map((item) => {
          const { framework, percentage, mappedCount, gapCount, partialCount } = item;
          const isSelected = activeFramework === framework.id;

          return (
            <button
              key={framework.id}
              type="button"
              data-testid={`scorecard-${framework.id}`}
              onClick={() => onSelectFramework(isSelected ? "ALL" : framework.id)}
              title={framework.description}
              className={`group flex flex-col justify-between rounded-xl border bg-white p-4 text-left shadow-xs transition cursor-pointer ${
                isSelected
                  ? "border-indigo-500 ring-2 ring-indigo-500/20"
                  : "border-slate-200 hover:border-indigo-300 hover:shadow-sm"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    <Globe className="h-3 w-3 text-slate-400" />
                    {framework.region}
                  </span>
                  <span className="font-mono text-[11px] font-medium text-slate-400">
                    {framework.id}
                  </span>
                </div>

                <h3 className="text-sm font-semibold leading-snug text-slate-900 group-hover:text-indigo-700">
                  {framework.name}
                </h3>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <span
                    data-testid={`scorecard-pct-${framework.id}`}
                    className={`text-2xl font-bold tracking-tight ${getScoreTextColor(percentage)}`}
                  >
                    {percentage}%
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {mappedCount} mapped
                  </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${getBarColor(percentage)}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between pt-0.5 text-xs">
                  {gapCount > 0 ? (
                    <span className="inline-flex items-center gap-1 font-medium text-rose-700">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {gapCount} {gapCount === 1 ? "Open Gap" : "Open Gaps"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      0 Open Gaps
                    </span>
                  )}
                  <span className="text-slate-500">{partialCount} Partial</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
