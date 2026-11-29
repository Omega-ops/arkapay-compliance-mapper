import type {
  Control,
  ControlFilters,
  ControlStatus,
  Framework,
  FrameworkReadiness,
} from "@/types/compliance";

export const STATUS_WEIGHT: Record<ControlStatus, number> = {
  Implemented: 100,
  Partial: 50,
  Gap: 0,
};

export const STATUS_OPTIONS: ControlStatus[] = ["Implemented", "Partial", "Gap"];

/**
 * Calculates live readiness percentage (Implemented=100%, Partial=50%, Gap=0%)
 * and mapped/open-gap counts for each compliance framework.
 */
export function calculateFrameworkReadiness(
  frameworks: Framework[],
  controls: Control[],
): FrameworkReadiness[] {
  return frameworks.map((framework) => {
    const mapped = controls.filter((control) => Boolean(control.mappings[framework.id]));
    let implementedCount = 0;
    let partialCount = 0;
    let gapCount = 0;
    let scoreSum = 0;

    for (const control of mapped) {
      scoreSum += STATUS_WEIGHT[control.status];
      if (control.status === "Implemented") implementedCount += 1;
      else if (control.status === "Partial") partialCount += 1;
      else gapCount += 1;
    }

    const percentage = mapped.length > 0 ? Math.round(scoreSum / mapped.length) : 0;

    return {
      framework,
      percentage,
      mappedCount: mapped.length,
      implementedCount,
      partialCount,
      gapCount,
    };
  });
}

/**
 * Computes overall control posture summary across all controls.
 */
export function getOverallReadinessSummary(controls: Control[]) {
  const total = controls.length;
  let implemented = 0;
  let partial = 0;
  let gap = 0;
  let scoreSum = 0;

  for (const control of controls) {
    scoreSum += STATUS_WEIGHT[control.status];
    if (control.status === "Implemented") implemented += 1;
    else if (control.status === "Partial") partial += 1;
    else gap += 1;
  }

  return {
    total,
    implemented,
    partial,
    gap,
    percentage: total > 0 ? Math.round(scoreSum / total) : 0,
  };
}

/**
 * Filters controls by framework, regional regulatory branch, status, and keyword search.
 */
export function filterControls(
  controls: Control[],
  frameworks: Framework[],
  filters: ControlFilters,
): Control[] {
  const query = filters.query.trim().toLowerCase();
  const regionalFrameworkIds =
    filters.region === "ALL"
      ? null
      : frameworks
          .filter((framework) => framework.region === filters.region)
          .map((framework) => framework.id);

  return controls.filter((control) => {
    if (filters.framework !== "ALL" && !control.mappings[filters.framework]) {
      return false;
    }

    if (
      regionalFrameworkIds &&
      !regionalFrameworkIds.some((frameworkId) => Boolean(control.mappings[frameworkId]))
    ) {
      return false;
    }

    if (filters.status !== "ALL" && control.status !== filters.status) {
      return false;
    }

    if (query.length > 0) {
      const searchable = [control.id, control.title, control.owner, control.system]
        .join(" ")
        .toLowerCase();
      if (!searchable.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Applies a simulated status transition to a control, updating dueDate and remediation
 * notes when a gap/partial control is resolved, or restoring baseline fields when reverted.
 */
export function applyControlStatusChange(
  controls: Control[],
  baselineControls: Control[],
  controlId: string,
  nextStatus: ControlStatus,
): Control[] {
  const baselineById = new Map(baselineControls.map((control) => [control.id, control]));

  return controls.map((control) => {
    if (control.id !== controlId) return control;

    const baseline = baselineById.get(controlId);
    if (!baseline) {
      return { ...control, status: nextStatus };
    }

    if (nextStatus === baseline.status) {
      return {
        ...control,
        status: baseline.status,
        dueDate: baseline.dueDate,
        remediation: baseline.remediation,
      };
    }

    if (nextStatus === "Implemented") {
      return {
        ...control,
        status: "Implemented",
        dueDate: "Completed",
        remediation: `Resolved in simulation (was ${baseline.status}). Previous action item: ${baseline.remediation}`,
      };
    }

    return {
      ...control,
      status: nextStatus,
      dueDate: baseline.dueDate === "Completed" ? "Pending Target Date" : baseline.dueDate,
      remediation: baseline.remediation,
    };
  });
}

function getResolutionStateLabel(control: Control, baselineStatus?: ControlStatus): string {
  if (control.status === "Implemented") {
    if (baselineStatus && baselineStatus !== "Implemented") {
      return `Resolved (was ${baselineStatus})`;
    }
    return "Verified";
  }
  if (control.status === "Partial") {
    return "In Progress (Partial)";
  }
  return "Open Gap";
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r?\n/g, " ");
  if (/[",]/.test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
}

/**
 * Serializes the provided (filtered) controls into an RFC-4180 compliant CSV report
 * reflecting live status changes, resolution state, due dates, and remediation updates.
 */
export function generateGapReportCsv(
  controls: Control[],
  frameworks: Framework[],
  baselineControls: Control[] = [],
): string {
  const headers = [
    "Control ID",
    "Title",
    "Domain",
    "Status",
    "Resolution State",
    "Owner",
    "System",
    "Due Date",
    "Mapped Frameworks & Clauses",
    "Remediation Plan",
  ];

  const frameworkNameMap = new Map(frameworks.map((framework) => [framework.id, framework.name]));
  const baselineStatusMap = new Map(baselineControls.map((control) => [control.id, control.status]));

  const rows = controls.map((control) => {
    const clauses = Object.entries(control.mappings)
      .map(([id, clause]) => {
        const label = frameworkNameMap.get(id as Framework["id"]) ?? id;
        return `${label}: ${clause}`;
      })
      .join(" | ");

    return [
      control.id,
      control.title,
      control.domain,
      control.status,
      getResolutionStateLabel(control, baselineStatusMap.get(control.id)),
      control.owner,
      control.system,
      control.dueDate,
      clauses,
      control.remediation,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  return [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
}
