import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Research Notebook — MU FacilityCare",
  description:
    "Internal requirements-gathering workspace for MU FacilityCare interviews, questionnaire, and traceability.",
};

export default function FrontendLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
