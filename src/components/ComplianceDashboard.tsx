"use client";

import { useMemo, useState } from "react";
import { ControlMatrixTable } from "@/components/ControlMatrixTable";
import { ExecutiveHeader } from "@/components/ExecutiveHeader";
import { FilterBar } from "@/components/FilterBar";
import { FrameworkScorecards } from "@/components/FrameworkScorecards";
import { RemediationDrawer } from "@/components/RemediationDrawer";
import {
  applyControlStatusChange,
  calculateFrameworkReadiness,
  filterControls,
  generateGapReportCsv,
  getOverallReadinessSummary,
} from "@/lib/compliance";
import type {
  ComplianceDataset,
  Control,
  ControlFilters,
  ControlStatus,
} from "@/types/compliance";

const INITIAL_FILTERS: ControlFilters = {
  framework: "ALL",
  region: "ALL",
  status: "ALL",
  query: "",
};

interface ComplianceDashboardProps {
  initialData: ComplianceDataset;
}

export function ComplianceDashboard({ initialData }: ComplianceDashboardProps) {
  const [controls, setControls] = useState<Control[]>(initialData.controls);
  const [filters, setFilters] = useState<ControlFilters>(INITIAL_FILTERS);
  const [selectedControlId, setSelectedControlId] = useState<string | null>(null);

  const baselineStatuses = useMemo(
    () => new Map(initialData.controls.map((control) => [control.id, control.status])),
    [initialData.controls],
  );

  const simulatedChangeCount = useMemo(
    () =>
      controls.reduce(
        (count, control) =>
          baselineStatuses.get(control.id) !== control.status ? count + 1 : count,
        0,
      ),
    [controls, baselineStatuses],
  );

  const readiness = useMemo(
    () => calculateFrameworkReadiness(initialData.frameworks, controls),
    [initialData.frameworks, controls],
  );

  const overallSummary = useMemo(
    () => getOverallReadinessSummary(controls),
    [controls],
  );

  const filteredControls = useMemo(
    () => filterControls(controls, initialData.frameworks, filters),
    [controls, initialData.frameworks, filters],
  );

  const filteredOpenGapCount = useMemo(
    () => filteredControls.filter((control) => control.status === "Gap").length,
    [filteredControls],
  );

  const selectedControl = useMemo(
    () => controls.find((control) => control.id === selectedControlId) ?? null,
    [controls, selectedControlId],
  );

  const handleStatusChange = (controlId: string, nextStatus: ControlStatus) => {
    setControls((prev) =>
      applyControlStatusChange(prev, initialData.controls, controlId, nextStatus),
    );
  };

  const handleResetSimulation = () => {
    setControls(initialData.controls);
  };

  const handleExportCsv = () => {
    const csv = generateGapReportCsv(
      filteredControls,
      initialData.frameworks,
      initialData.controls,
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);

    const link = document.createElement("a");
    link.href = url;
    link.download = `arkapay-compliance-gap-report-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <ExecutiveHeader
        company={initialData.company}
        overallSummary={overallSummary}
        simulatedChangeCount={simulatedChangeCount}
        onResetSimulation={handleResetSimulation}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <FrameworkScorecards
          readiness={readiness}
          activeFramework={filters.framework}
          onSelectFramework={(framework) =>
            setFilters((prev) => ({ ...prev, framework }))
          }
        />

        <FilterBar
          frameworks={initialData.frameworks}
          regions={initialData.company.regions}
          filters={filters}
          totalCount={controls.length}
          filteredCount={filteredControls.length}
          filteredOpenGapCount={filteredOpenGapCount}
          simulatedChangeCount={simulatedChangeCount}
          onFilterChange={setFilters}
          onExportCsv={handleExportCsv}
        />

        <ControlMatrixTable
          controls={filteredControls}
          frameworks={initialData.frameworks}
          activeFramework={filters.framework}
          selectedControlId={selectedControlId}
          onStatusChange={handleStatusChange}
          onSelectControl={setSelectedControlId}
          onClearFilters={() => setFilters(INITIAL_FILTERS)}
        />
      </main>

      <RemediationDrawer
        control={selectedControl}
        frameworks={initialData.frameworks}
        onClose={() => setSelectedControlId(null)}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
