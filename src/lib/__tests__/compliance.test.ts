import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyControlStatusChange,
  calculateFrameworkReadiness,
  filterControls,
  generateGapReportCsv,
  getOverallReadinessSummary,
} from "@/lib/compliance";
import type { ComplianceDataset, ControlFilters } from "@/types/compliance";

const datasetPath = path.join(process.cwd(), "data", "controls.json");
const dataset = JSON.parse(fs.readFileSync(datasetPath, "utf-8")) as ComplianceDataset;

const DEFAULT_FILTERS: ControlFilters = {
  framework: "ALL",
  region: "ALL",
  status: "ALL",
  query: "",
};

describe("compliance readiness & filtering", () => {
  it("computes baseline readiness percentages across all 5 frameworks", () => {
    const readiness = calculateFrameworkReadiness(dataset.frameworks, dataset.controls);
    const byId = Object.fromEntries(readiness.map((item) => [item.framework.id, item]));

    expect(byId.SOC2).toMatchObject({ percentage: 64, mappedCount: 7, gapCount: 1, partialCount: 3 });
    expect(byId.ISO27001).toMatchObject({ percentage: 57, mappedCount: 7, gapCount: 2, partialCount: 2 });
    expect(byId.DPDP).toMatchObject({ percentage: 50, mappedCount: 5, gapCount: 1, partialCount: 3 });
    expect(byId.MAS_PDPA).toMatchObject({ percentage: 56, mappedCount: 8, gapCount: 2, partialCount: 3 });
    expect(byId.GDPR).toMatchObject({ percentage: 70, mappedCount: 5, gapCount: 0, partialCount: 3 });
  });

  it("recalculates framework readiness immediately when a Gap control becomes Implemented", () => {
    const updatedControls = dataset.controls.map((control) =>
      control.id === "ARK-IAM-02" ? { ...control, status: "Implemented" as const } : control,
    );

    const readiness = calculateFrameworkReadiness(dataset.frameworks, updatedControls);
    const byId = Object.fromEntries(readiness.map((item) => [item.framework.id, item]));

    expect(byId.SOC2).toMatchObject({ percentage: 79, gapCount: 0 });
    expect(byId.ISO27001).toMatchObject({ percentage: 71, gapCount: 1 });
    expect(byId.DPDP).toMatchObject({ percentage: 70, gapCount: 0 });
    expect(byId.MAS_PDPA).toMatchObject({ percentage: 69, gapCount: 1 });
    expect(byId.GDPR).toMatchObject({ percentage: 70, gapCount: 0 });
  });

  it("computes overall readiness summary", () => {
    expect(getOverallReadinessSummary(dataset.controls)).toEqual({
      total: 8,
      implemented: 3,
      partial: 3,
      gap: 2,
      percentage: 56,
    });
  });

  it("filters controls by framework, region, status, and keyword", () => {
    expect(
      filterControls(dataset.controls, dataset.frameworks, {
        ...DEFAULT_FILTERS,
        framework: "GDPR",
      }).map((c) => c.id),
    ).toEqual(["ARK-IAM-01", "ARK-ENC-01", "ARK-PRV-02", "ARK-VUL-01", "ARK-INC-01"]);

    expect(
      filterControls(dataset.controls, dataset.frameworks, {
        ...DEFAULT_FILTERS,
        region: "India (Bengaluru)",
      }).map((c) => c.id),
    ).toEqual(["ARK-IAM-02", "ARK-ENC-01", "ARK-PRV-02", "ARK-OPS-01", "ARK-INC-01"]);

    expect(
      filterControls(dataset.controls, dataset.frameworks, {
        ...DEFAULT_FILTERS,
        status: "Gap",
      }).map((c) => c.id),
    ).toEqual(["ARK-IAM-02", "ARK-PRV-01"]);

    expect(
      filterControls(dataset.controls, dataset.frameworks, {
        ...DEFAULT_FILTERS,
        query: "Neha Verma",
      }).map((c) => c.id),
    ).toEqual(["ARK-IAM-02"]);

    expect(
      filterControls(dataset.controls, dataset.frameworks, {
        ...DEFAULT_FILTERS,
        query: "PagerDuty",
      }).map((c) => c.id),
    ).toEqual(["ARK-INC-01"]);
  });

  it("generates an RFC-4180 escaped CSV report and updates resolution state as gaps are resolved", () => {
    const gapsOnly = filterControls(dataset.controls, dataset.frameworks, {
      ...DEFAULT_FILTERS,
      status: "Gap",
    });
    const initialCsv = generateGapReportCsv(gapsOnly, dataset.frameworks, dataset.controls);
    const initialLines = initialCsv.split("\r\n");

    expect(initialLines).toHaveLength(3);
    expect(initialLines[0]).toContain(
      "Control ID,Title,Domain,Status,Resolution State,Owner,System,Due Date",
    );
    expect(initialLines[1]).toContain("ARK-IAM-02");
    expect(initialLines[1]).toContain(",Gap,Open Gap,");
    expect(initialLines[1]).toContain('"Okta, GitHub Enterprise & Google Workspace"');
    expect(initialLines[2]).toContain("ARK-PRV-01");

    const resolvedControls = applyControlStatusChange(
      dataset.controls,
      dataset.controls,
      "ARK-IAM-02",
      "Implemented",
    );
    const updatedAllCsv = generateGapReportCsv(
      resolvedControls,
      dataset.frameworks,
      dataset.controls,
    );
    const iam02Line = updatedAllCsv.split("\r\n").find((line) => line.startsWith("ARK-IAM-02"));

    expect(iam02Line).toContain(",Implemented,Resolved (was Gap),");
    expect(iam02Line).toContain(",Completed,");
    expect(iam02Line).toContain("Resolved in simulation (was Gap).");

    const remainingGaps = filterControls(resolvedControls, dataset.frameworks, {
      ...DEFAULT_FILTERS,
      status: "Gap",
    });
    expect(remainingGaps.map((c) => c.id)).toEqual(["ARK-PRV-01"]);

    const revertedControls = applyControlStatusChange(
      resolvedControls,
      dataset.controls,
      "ARK-IAM-02",
      "Gap",
    );
    const revertedIam02 = revertedControls.find((c) => c.id === "ARK-IAM-02");
    expect(revertedIam02?.dueDate).toBe("2027-01-15");
    expect(revertedIam02?.remediation).toContain("SOC 2 Type I exception");
  });
});
