"use client";

import { Clock, Layers, MapPin, RotateCcw, ShieldCheck } from "lucide-react";
import type { CompanyProfile } from "@/types/compliance";

interface ExecutiveHeaderProps {
  company: CompanyProfile;
  overallSummary: {
    total: number;
    implemented: number;
    partial: number;
    gap: number;
    percentage: number;
  };
  simulatedChangeCount: number;
  onResetSimulation: () => void;
}

export function ExecutiveHeader({
  company,
  overallSummary,
  simulatedChangeCount,
  onResetSimulation,
}: ExecutiveHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    {company.name} · GRC Posture &amp; Gap Analyzer
                  </span>
                </div>
                <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                  ArkaPay Cross-Framework Compliance Mapper
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                Branches:
              </span>
              {company.regions.map((region) => (
                <span
                  key={region}
                  className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700"
                >
                  {region}
                </span>
              ))}
              <span className="hidden h-3.5 w-px bg-slate-200 sm:inline-block" />
              <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                <Layers className="h-3.5 w-3.5 text-indigo-500" />
                In-Scope Products:
              </span>
              {company.products.map((product) => (
                <span
                  key={product}
                  className="inline-flex items-center rounded-md border border-indigo-100 bg-indigo-50/70 px-2 py-0.5 font-medium text-indigo-700"
                >
                  {product}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center lg:flex-col lg:items-end">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-900 shadow-xs">
              <Clock className="h-4 w-4 text-amber-600" />
              <span>{company.auditWindow}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="inline-flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-700">
                <span>
                  Overall Readiness:{" "}
                  <strong className="font-semibold text-slate-900" data-testid="overall-readiness">
                    {overallSummary.percentage}%
                  </strong>
                </span>
                <span className="h-3 w-px bg-slate-300" />
                <span className="text-emerald-700 font-medium">
                  {overallSummary.implemented} Implemented
                </span>
                <span className="text-amber-700 font-medium">
                  {overallSummary.partial} Partial
                </span>
                <span className="text-rose-700 font-medium">
                  {overallSummary.gap} Gap
                </span>
              </div>

              {simulatedChangeCount > 0 && (
                <button
                  type="button"
                  onClick={onResetSimulation}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 font-medium text-indigo-700 transition hover:bg-indigo-100 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset {simulatedChangeCount} simulated{" "}
                  {simulatedChangeCount === 1 ? "change" : "changes"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
