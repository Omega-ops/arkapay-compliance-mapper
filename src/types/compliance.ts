export type FrameworkId = "SOC2" | "ISO27001" | "DPDP" | "MAS_PDPA" | "GDPR";

export type ControlStatus = "Implemented" | "Partial" | "Gap";

export interface CompanyProfile {
  name: string;
  regions: string[];
  products: string[];
  auditWindow: string;
}

export interface Framework {
  id: FrameworkId;
  name: string;
  region: string;
  description: string;
}

export interface Control {
  id: string;
  title: string;
  domain: string;
  status: ControlStatus;
  owner: string;
  system: string;
  description: string;
  mappings: Partial<Record<FrameworkId, string>>;
  remediation: string;
  dueDate: string;
}

export interface ComplianceDataset {
  company: CompanyProfile;
  frameworks: Framework[];
  controls: Control[];
}

export interface FrameworkReadiness {
  framework: Framework;
  percentage: number;
  mappedCount: number;
  implementedCount: number;
  partialCount: number;
  gapCount: number;
}

export interface ControlFilters {
  framework: FrameworkId | "ALL";
  region: string;
  status: ControlStatus | "ALL";
  query: string;
}
