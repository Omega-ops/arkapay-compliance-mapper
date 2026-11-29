import { ComplianceDashboard } from "@/components/ComplianceDashboard";
import { loadComplianceDataset } from "@/lib/load-controls";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dataset = await loadComplianceDataset();
  return <ComplianceDashboard initialData={dataset} />;
}
