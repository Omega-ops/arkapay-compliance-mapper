# ArkaPay Cross-Framework Compliance Mapper & Gap Analyzer

An executive Governance, Risk, and Compliance (GRC) web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Lucide React** for **ArkaPay Technologies**.

It uses [`data/controls.json`](data/controls.json) as the single source of truth to map ArkaPay's technical and privacy controls across five global and regional regulatory frameworks, calculate live audit readiness ahead of **SOC 2 Type II Fieldwork in 90 Days**, simulate closing audit gaps in real time, and export updated CSV gap reports.

---

## How ArkaPay Harmonizes Controls Across India, Singapore, and the EU

ArkaPay Technologies operates across three regulatory hubs—**India (Bengaluru)**, **Singapore (APAC Hub)**, and **EU (Tallinn)**—serving three core products: **ArkaCheckout**, **ArkaShield AI**, and **ArkaKYC**.

Rather than maintaining separate, duplicated control checklists for each auditor or jurisdiction, ArkaPay models **one canonical control catalog** (`ARK-*` controls in [`data/controls.json`](data/controls.json)) and maps each control to every applicable regulatory clause:

| Framework ID | Standard / Regulation | Jurisdictional Scope | Examples of Harmonized Controls |
| --- | --- | --- | --- |
| `SOC2` | SOC 2 Type II (AICPA Trust Services Criteria) | Global | `ARK-IAM-01` (CC6.1), `ARK-IAM-02` (CC6.2), `ARK-OPS-01` (A1.2), `ARK-INC-01` (CC7.4) |
| `ISO27001` | ISO/IEC 27001:2022 | Global | `ARK-IAM-01` (A.8.5), `ARK-ENC-01` (A.8.24), `ARK-PRV-01` (A.8.11), `ARK-VUL-01` (A.8.8) |
| `DPDP` | India DPDP Act & Consent Manager Rules | India (Bengaluru) | `ARK-PRV-02` (Sec. 6 & 12 Consent/Erasure), `ARK-ENC-01` (Sec. 8(5)), `ARK-INC-01` (Sec. 8(6)) |
| `MAS_PDPA` | Singapore MAS Notice on Cyber Hygiene, TRM & PDPA | Singapore (APAC Hub) | `ARK-PRV-01` (PDPA NRIC Guidelines), `ARK-OPS-01` (MAS TRM 11.2), `ARK-INC-01` (PDPA Sec. 26D) |
| `GDPR` | EU General Data Protection Regulation | EU (Tallinn) | `ARK-IAM-01` (Art. 32(1)(b)), `ARK-PRV-02` (Art. 7 & 17), `ARK-INC-01` (Art. 33 72h DPA) |

### Cross-Jurisdictional Harmonization in Practice
- **Test Once, Satisfy Many (`ARK-ENC-01`, `ARK-INC-01`):** Implementing SSE-KMS encryption across ArkaKYC and ArkaShield AI S3 staging/production buckets (`ARK-ENC-01`) or maintaining a unified multi-jurisdiction breach playbook covering CERT-In (6 hrs), PDPC/MAS (3 calendar days), and EU DPA (72 hrs) (`ARK-INC-01`) simultaneously advances readiness across all 5 frameworks.
- **Targeted Regional Controls (`ARK-PRV-01`):** Controls specific to a single jurisdiction—such as deprecating Singapore NRIC authentication in legacy merchant portals before the Jan 1, 2027 deadline—map selectively to `ISO27001` and `MAS_PDPA` without cluttering `DPDP` or `GDPR` views.
- **Region Filter Behavior:** Filtering the dashboard by a branch (`India (Bengaluru)`, `Singapore (APAC Hub)`, or `EU (Tallinn)`) matches controls mapped to that region's regulatory framework (`DPDP`, `MAS_PDPA`, or `GDPR`), isolating jurisdictional scope cleanly from global baselines (`SOC2` and `ISO27001`).

---

## GRC Architecture

### Data Flow & Component Architecture

```mermaid
flowchart TD
    JSON["data/controls.json\n(Single Source of Truth)"] --> Loader["src/lib/load-controls.ts\nloadComplianceDataset()"]
    Loader --> Page["src/app/page.tsx\nServer Component"]
    Page --> Dashboard["src/components/ComplianceDashboard.tsx\nClient State & Simulation"]
    Dashboard --> Header["ExecutiveHeader.tsx\nProfile, 90-Day Badge & Reset"]
    Dashboard --> Scorecards["FrameworkScorecards.tsx\n5 Live Readiness Cards"]
    Dashboard --> FilterBar["FilterBar.tsx\nMulti-Filter & CSV Export"]
    Dashboard --> Table["ControlMatrixTable.tsx\nInteractive Status Simulation"]
    Dashboard --> Drawer["RemediationDrawer.tsx\nClause Mappings & Action Plan"]
    Table -- "applyControlStatusChange()" --> Dashboard
    FilterBar -- "generateGapReportCsv()" --> CSV["Updated Audit Gap CSV"]
```

### Readiness Scoring Model
Each framework's compliance percentage is calculated dynamically from all controls mapped to that framework in [`src/lib/compliance.ts`](src/lib/compliance.ts):

- **Implemented** = `100` points
- **Partial** = `50` points
- **Gap** = `0` points

$$\text{Framework Readiness \%} = \text{round}\left(\frac{\sum \text{Weight of Mapped Controls}}{\text{Mapped Control Count}}\right)$$

Baseline readiness from [`data/controls.json`](data/controls.json):
- **SOC 2 Type II (`SOC2`):** `64%` (`7` mapped · `1` open gap · `3` partial)
- **ISO/IEC 27001:2022 (`ISO27001`):** `57%` (`7` mapped · `2` open gaps · `2` partial)
- **India DPDP Act (`DPDP`):** `50%` (`5` mapped · `1` open gap · `3` partial)
- **Singapore MAS & PDPA (`MAS_PDPA`):** `56%` (`8` mapped · `2` open gaps · `3` partial)
- **EU GDPR (`GDPR`):** `70%` (`5` mapped · `0` open gaps · `3` partial)

### Live Gap Simulation & Updated CSV Gap Report
All status edits run in memory against the [`data/controls.json`](data/controls.json) baseline so page refreshes always restore the authoritative dataset, while in-session simulations update every downstream view immediately:
1. Changing a control's status in the table or remediation drawer calls `applyControlStatusChange()`:
   - Transitioning a `Gap` or `Partial` control to `Implemented` updates its `dueDate` to `"Completed"` and annotates its `remediation` note (`Resolved in simulation (was <status>). Previous action item: ...`).
   - Reverting to `Gap`, `Partial`, or its original baseline status restores the original target `dueDate` and `remediation` text.
2. All 5 **Framework Readiness Scorecards** and the header's **Overall Readiness** summary recalculate immediately.
3. The **Export Gap Report (CSV)** button displays a live count of remaining open gaps in the current filtered view (`data-testid="export-gap-count"`), and `generateGapReportCsv()` exports RFC-4180 escaped rows with a `Resolution State` column (`Open Gap`, `In Progress (Partial)`, `Resolved (was Gap)`, `Resolved (was Partial)`, or `Verified`), updated `Status`, `Due Date`, `Mapped Frameworks & Clauses`, and `Remediation Plan`.

---

## Core Features

1. **Executive Header:** Displays ArkaPay Technologies' regional branches, in-scope products, overall readiness breakdown, a simulated-changes reset button, and the **SOC 2 Type II Fieldwork in 90 Days** countdown badge.
2. **Live Framework Readiness Scorecards:** Five interactive summary cards (`SOC2`, `ISO27001`, `DPDP`, `MAS_PDPA`, `GDPR`) showing live readiness percentages, progress bars, mapped control counts, and open gap counts. Clicking a card toggles that framework filter.
3. **Interactive Multi-Filter Bar:** Filter simultaneously by Framework, Region, Status (`Implemented`, `Partial`, `Gap`), and keyword search across Control ID, title, owner, or system.
4. **Interactive Control Matrix Table:** Displays Control ID, target due date, title, domain, RACI owner, affected systems, mapped framework badges, and an inline status selector dropdown (`Emerald` / `Amber` / `Rose`).
5. **Slide-Out Remediation Drawer:** Clicking any control row opens a side drawer (`Escape` or backdrop click to close) displaying the full control description, affected AWS/technical systems, RACI owner, target due date, cross-framework clause citations, and remediation action plan.
6. **Export Audit Gap Report (CSV):** Downloads an up-to-date CSV reflecting the currently filtered controls and any live gap resolutions.

---

## Project Structure

```text
arkapay-compliance-mapper/
├── data/
│   └── controls.json                  # Single source of truth (company, frameworks, controls)
├── src/
│   ├── app/
│   │   ├── globals.css                # Tailwind CSS v4 base styles & light-mode theme
│   │   ├── layout.tsx                 # Root layout & executive metadata
│   │   └── page.tsx                   # Server Component loading data/controls.json
│   ├── components/
│   │   ├── ComplianceDashboard.tsx    # Client dashboard state, simulation & CSV export
│   │   ├── ControlMatrixTable.tsx     # Interactive control matrix & inline status selector
│   │   ├── ExecutiveHeader.tsx        # Company profile, branches, products & audit badge
│   │   ├── FilterBar.tsx              # Multi-filter controls & CSV export trigger
│   │   ├── FrameworkScorecards.tsx    # 5 live framework readiness scorecards
│   │   ├── RemediationDrawer.tsx      # Slide-out control details & remediation plan
│   │   └── StatusBadge.tsx            # Semantic status styles, icons & StatusSelect
│   ├── lib/
│   │   ├── __tests__/
│   │   │   └── compliance.test.ts     # Vitest unit tests for scoring, filtering & CSV
│   │   ├── compliance.ts              # Readiness math, filtering, transitions & CSV builder
│   │   └── load-controls.ts           # Server-side JSON dataset loader
│   └── types/
│       └── compliance.ts              # TypeScript domain definitions
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── vitest.config.ts
```

---

## Setup & Local Development

### Prerequisites
- **Node.js** `>= 20` (tested on Node `v26.13.1`)
- **npm** `>= 10` (tested on npm `11.20.0`)

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Run Unit Tests & Type Checking
```bash
npx tsc --noEmit
npm test
```

### 4. Build & Start for Production
```bash
npm run build
npm start
```

> **Note:** `dev` and `build` scripts invoke Next.js with `--webpack` (`next dev --webpack` / `next build --webpack`) for reliable PostCSS/Tailwind CSS v4 compilation across sandboxed and local macOS environments.

Alternatively, you can access the app here:
https://arkapay-compliance-mapper.vercel.app

Demo Video:
https://youtu.be/7bYPeRFFFYQ
