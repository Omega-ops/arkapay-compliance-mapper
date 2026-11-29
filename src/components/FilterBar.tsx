"use client";

import { Download, Filter, Search, X } from "lucide-react";
import { STATUS_OPTIONS } from "@/lib/compliance";
import type { ControlFilters, ControlStatus, Framework, FrameworkId } from "@/types/compliance";

interface FilterBarProps {
  frameworks: Framework[];
  regions: string[];
  filters: ControlFilters;
  totalCount: number;
  filteredCount: number;
  filteredOpenGapCount: number;
  simulatedChangeCount: number;
  onFilterChange: (nextFilters: ControlFilters) => void;
  onExportCsv: () => void;
}

export function FilterBar({
  frameworks,
  regions,
  filters,
  totalCount,
  filteredCount,
  filteredOpenGapCount,
  simulatedChangeCount,
  onFilterChange,
  onExportCsv,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.framework !== "ALL" ||
    filters.region !== "ALL" ||
    filters.status !== "ALL" ||
    filters.query.trim().length > 0;

  return (
    <section
      aria-label="Control Filters and Export"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search Input */}
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Search controls"
              placeholder="Search ID, title, owner, system..."
              value={filters.query}
              onChange={(event) =>
                onFilterChange({ ...filters, query: event.target.value })
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Framework Filter */}
          <div className="relative">
            <select
              aria-label="Filter by framework"
              value={filters.framework}
              onChange={(event) =>
                onFilterChange({
                  ...filters,
                  framework: event.target.value as FrameworkId | "ALL",
                })
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              <option value="ALL">Framework: All Frameworks</option>
              {frameworks.map((framework) => (
                <option key={framework.id} value={framework.id}>
                  {framework.id} — {framework.name}
                </option>
              ))}
            </select>
          </div>

          {/* Region Filter */}
          <div>
            <select
              aria-label="Filter by region"
              value={filters.region}
              onChange={(event) =>
                onFilterChange({ ...filters, region: event.target.value })
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              <option value="ALL">Region: All Branches</option>
              {regions.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(event) =>
                onFilterChange({
                  ...filters,
                  status: event.target.value as ControlStatus | "ALL",
                })
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              <option value="ALL">Status: All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 lg:border-t-0 lg:pt-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <span>
              Showing <strong className="text-slate-800">{filteredCount}</strong> of{" "}
              <strong className="text-slate-800">{totalCount}</strong> controls
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() =>
                  onFilterChange({
                    framework: "ALL",
                    region: "ALL",
                    status: "ALL",
                    query: "",
                  })
                }
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-indigo-600 transition hover:bg-indigo-50 cursor-pointer"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={filteredCount === 0}
            title={
              simulatedChangeCount > 0
                ? "Export reflects all live status updates and resolved gaps"
                : "Export currently filtered controls to CSV"
            }
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export Gap Report (CSV)</span>
            <span
              data-testid="export-gap-count"
              className="rounded-md bg-indigo-500/80 px-1.5 py-0.5 text-xs font-semibold text-white"
            >
              {filteredOpenGapCount} {filteredOpenGapCount === 1 ? "Gap" : "Gaps"}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
