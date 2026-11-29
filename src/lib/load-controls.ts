import fs from "node:fs/promises";
import path from "node:path";
import type { ComplianceDataset } from "@/types/compliance";

/**
 * Loads ArkaPay's compliance dataset from `data/controls.json` as the single source of truth.
 */
export async function loadComplianceDataset(): Promise<ComplianceDataset> {
  const dataPath = path.join(process.cwd(), "data", "controls.json");
  const stat = await fs.stat(dataPath);

  const filePath = stat.isDirectory()
    ? path.join(dataPath, "arkapay-compliance-mapper.json")
    : dataPath;

  const raw = await fs.readFile(filePath, "utf-8");
  const parsed = JSON.parse(raw) as ComplianceDataset;

  if (!parsed?.company || !Array.isArray(parsed.frameworks) || !Array.isArray(parsed.controls)) {
    throw new Error("Invalid compliance dataset format in data/controls.json");
  }

  return parsed;
}
