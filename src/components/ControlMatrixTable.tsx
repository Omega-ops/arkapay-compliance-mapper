"use client";

import { CalendarClock, ChevronRight, SearchX, Server, UserCheck } from "lucide-react";
import { StatusSelect } from "@/components/StatusBadge";
import type { Control, ControlStatus, Framework, FrameworkId } from "@/types/compliance";

interface ControlMatrixTableProps {
  controls: Control[];
  frameworks: Framework[];
  activeFramework: FrameworkId | "ALL";
  selectedControlId: string | null;
  onStatusChange: (controlId: string, nextStatus: ControlStatus) => void;
  onSelectControl: (controlId: string) => void;
  onClearFilters: () => void;
}

export function ControlMatrixTable({
  controls,
  frameworks,
  activeFramework,
  selectedControlId,
  onStatusChange,
  onSelectControl,
  onClearFilters,
}: ControlMatrixTableProps) {
  if (controls.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <SearchX className="h-6 w-6" />
        </span>
        <h3 className="text-base font-semibold text-slate-900">No matching controls found</h3>
        <p className="mt-1 max-w-md text-sm text-slate-500">
          Adjust your framework, region, status, or keyword filters to inspect ArkaPay&apos;s compliance control matrix.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 cursor-pointer"
        >
          Reset all filters
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Interactive Control Matrix"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
    >
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left">
          <thead className="bg-slate-50/90">
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:pl-6">
                Control ID
              </th>
              <th scope="col" className="px-3 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Control &amp; Domain
              </th>
              <th scope="col" className="px-3 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Owner &amp; System
              </th>
              <th scope="col" className="px-3 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Mapped Frameworks
              </th>
              <th scope="col" className="px-3 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Status (Simulate)
              </th>
              <th scope="col" className="py-3.5 pl-3 pr-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 sm:pr-6">
                Details
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {controls.map((control) => {
              const isSelected = selectedControlId === control.id;

              return (
                <tr
                  key={control.id}
                  tabIndex={0}
                  data-testid={`control-row-${control.id}`}
                  onClick={() => onSelectControl(control.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelectControl(control.id);
                    }
                  }}
                  className={`group cursor-pointer transition focus:outline-none focus:bg-indigo-50/60 ${
                    isSelected ? "bg-indigo-50/60" : "hover:bg-slate-50/90"
                  }`}
                >
                  {/* Control ID & Due Date */}
                  <td className="whitespace-nowrap py-4 pl-4 pr-3 align-top sm:pl-6">
                    <div className="flex flex-col items-start gap-1.5">
                      <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                        {control.id}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                        <CalendarClock className="h-3 w-3 text-slate-400" />
                        {control.dueDate}
                      </span>
                    </div>
                  </td>

                  {/* Control Title & Domain */}
                  <td className="max-w-xs px-3 py-4 align-top">
                    <div className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                      {control.title}
                    </div>
                    <div className="mt-1 inline-flex items-center rounded-md bg-indigo-50/70 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                      {control.domain}
                    </div>
                  </td>

                  {/* Owner & System */}
                  <td className="max-w-xs px-3 py-4 align-top text-xs text-slate-600">
                    <div className="flex items-start gap-1.5 font-medium text-slate-800">
                      <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{control.owner}</span>
                    </div>
                    <div className="mt-1.5 flex items-start gap-1.5 text-slate-500">
                      <Server className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{control.system}</span>
                    </div>
                  </td>

                  {/* Mapped Framework Badges */}
                  <td className="px-3 py-4 align-top">
                    <div className="flex flex-wrap gap-1.5">
                      {frameworks.map((framework) => {
                        const clause = control.mappings[framework.id];
                        if (!clause) return null;

                        const isHighlighted = activeFramework === framework.id;
                        return (
                          <span
                            key={framework.id}
                            title={`${framework.name}: ${clause}`}
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium transition ${
                              isHighlighted
                                ? "border-indigo-300 bg-indigo-100 text-indigo-800"
                                : "border-slate-200 bg-slate-50 text-slate-700"
                            }`}
                          >
                            {framework.id}
                          </span>
                        );
                      })}
                    </div>
                  </td>

                  {/* Interactive Status Selector */}
                  <td className="whitespace-nowrap px-3 py-4 align-top">
                    <StatusSelect
                      controlId={control.id}
                      value={control.status}
                      onChange={(nextStatus) => onStatusChange(control.id, nextStatus)}
                    />
                  </td>

                  {/* Row Action */}
                  <td className="whitespace-nowrap py-4 pl-3 pr-4 text-right align-top sm:pr-6">
                    <span className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition group-hover:bg-indigo-50 group-hover:text-indigo-700">
                      Remediation
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
