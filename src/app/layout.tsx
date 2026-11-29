import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ArkaPay Cross-Framework Compliance Mapper & Gap Analyzer",
  description:
    "Executive GRC dashboard mapping ArkaPay Technologies controls across SOC 2 Type II, ISO/IEC 27001:2022, India DPDP Act, Singapore MAS & PDPA, and EU GDPR.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-indigo-100 selection:text-indigo-900">
        {children}
      </body>
    </html>
  );
}
