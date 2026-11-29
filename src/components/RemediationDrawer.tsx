"use client";

import { useEffect } from "react";
import {
  CalendarClock,
  FileCheck2,
  Server,
  ShieldAlert,
  UserCheck,
  X,
} from "lucide-react";
import { STATUS_STYLES, StatusIcon, StatusSelect } from "@/components/StatusBadge";
import type { Control, ControlStatus, Framework } from "@/types/compliance";

interface RemediationDrawerProps {
  control: Control | null;
  frameworks: Framework[];
  onClose: () => void;
  onStatusChange: (controlId: string, nextStatus: ControlStatus) => void;
}

export function RemediationDrawer({
  control,
  frameworks,
  onClose,
  onStatusChange,
}: RemediationDrawerProps) {
  useEffect(() => {
    if (!control) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [control, onClose]);

  if (!control) return null;

  const statusStyle = STATUS_STYLES[control.status];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      {/* Backdrop */}
      <div
        data-testid="drawer-backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px] transition-opacity"
      />

      <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-8">
        <div
          data-testid="remediation-drawer"
          className="pointer-events-auto flex h-full w-screen max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl"
        >
          {/* Drawer Header */}
          <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md border border-slate-300 bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-800">
                    {control.id}
                  </span>
                  <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                    {control.domain}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle.badge}`}
                  >
                    <StatusIcon status={control.status} />
                    {control.status}
                  </span>
                </div>
                <h2 id="drawer-title" className="text-lg font-semibold leading-snug text-slate-900">
                  {control.title}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close remediation drawer"
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
            {/* Live Simulation Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Simulate Control State
                </p>
                <p className="text-xs text-slate-600">
                  Updates all 5 framework readiness scorecards immediately
                </p>
              </div>
              <StatusSelect
                controlId={`${control.id}-drawer`}
                size="md"
                value={control.status}
                onChange={(nextStatus) => onStatusChange(control.id, nextStatus)}
              />
            </div>

            {/* Control Description */}
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Control Objective &amp; Description
              </h3>
              <p className="text-sm leading-relaxed text-slate-700">{control.description}</p>
            </section>

            {/* Metadata Grid: Owner, Systems, Due Date */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <UserCheck className="h-3.5 w-3.5 text-indigo-500" />
                  RACI Owner
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{control.owner}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5 text-indigo-500" />
                  Target Due Date
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{control.dueDate}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5 sm:col-span-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Server className="h-3.5 w-3.5 text-indigo-500" />
                  Affected AWS &amp; Technical Systems
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{control.system}</p>
              </div>
            </section>

            {/* Remediation Action Plan */}
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <ShieldAlert className="h-3.5 w-3.5 text-indigo-500" />
                Remediation Action Plan &amp; Audit Notes
              </h3>
              <div
                className={`rounded-xl border p-4 text-sm leading-relaxed ${
                  control.status === "Gap"
                    ? "border-rose-200 bg-rose-50/70 text-rose-950"
                    : control.status === "Partial"
                      ? "border-amber-200 bg-amber-50/70 text-amber-950"
                      : "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                }`}
              >
                {control.remediation}
              </div>
            </section>

            {/* Regulatory Clause Mappings */}
            <section className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <FileCheck2 className="h-3.5 w-3.5 text-indigo-500" />
                Cross-Framework Regulatory Clause Mappings
              </h3>
              <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
                {frameworks.map((framework) => {
                  const clause = control.mappings[framework.id];
                  if (!clause) return null;

                  return (
                    <div key={framework.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-indigo-700">
                            {framework.id}
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            {framework.name}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm font-medium text-slate-900">{clause}</p>
                      </div>
                      <span className="self-start rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:self-center">
                        {framework.region}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
