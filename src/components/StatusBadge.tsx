"use client";

import { AlertCircle, CheckCircle2, ChevronDown, Clock } from "lucide-react";
import { STATUS_OPTIONS } from "@/lib/compliance";
import type { ControlStatus } from "@/types/compliance";

export const STATUS_STYLES: Record<
  ControlStatus,
  {
    badge: string;
    select: string;
    dot: string;
    label: string;
  }
> = {
  Implemented: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    select:
      "bg-emerald-50 text-emerald-800 border-emerald-200 hover:border-emerald-300 focus:ring-emerald-500/20 focus:border-emerald-500",
    dot: "bg-emerald-500",
    label: "Implemented",
  },
  Partial: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    select:
      "bg-amber-50 text-amber-800 border-amber-200 hover:border-amber-300 focus:ring-amber-500/20 focus:border-amber-500",
    dot: "bg-amber-500",
    label: "Partial",
  },
  Gap: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    select:
      "bg-rose-50 text-rose-800 border-rose-200 hover:border-rose-300 focus:ring-rose-500/20 focus:border-rose-500",
    dot: "bg-rose-500",
    label: "Gap",
  },
};

export function StatusIcon({ status, className = "h-3.5 w-3.5" }: { status: ControlStatus; className?: string }) {
  if (status === "Implemented") return <CheckCircle2 className={className} />;
  if (status === "Partial") return <Clock className={className} />;
  return <AlertCircle className={className} />;
}

interface StatusSelectProps {
  controlId: string;
  value: ControlStatus;
  onChange: (nextStatus: ControlStatus) => void;
  size?: "sm" | "md";
}

export function StatusSelect({ controlId, value, onChange, size = "sm" }: StatusSelectProps) {
  const style = STATUS_STYLES[value];

  return (
    <div
      className="relative inline-flex items-center"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-2.5 h-2 w-2 rounded-full ${style.dot}`}
      />
      <select
        aria-label={`Status for ${controlId}`}
        data-testid={`status-select-${controlId}`}
        value={value}
        onChange={(event) => onChange(event.target.value as ControlStatus)}
        className={`appearance-none rounded-lg border font-medium transition focus:outline-none focus:ring-2 cursor-pointer ${style.select} ${
          size === "sm" ? "py-1.5 pl-6 pr-7 text-xs" : "py-2 pl-7 pr-8 text-sm"
        }`}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option} value={option} className="bg-white text-slate-900">
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-2 h-3.5 w-3.5 opacity-70"
      />
    </div>
  );
}
