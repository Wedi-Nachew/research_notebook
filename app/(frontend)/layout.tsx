import type { Metadata } from "next";
import { Manrope, Noto_Sans_Ethiopic } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoSansEthiopic = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  variable: "--font-ethiopic",
  display: "swap",
});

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
    <html
      lang="en"
      className={`h-full antialiased ${manrope.variable} ${notoSansEthiopic.variable}`}
    >
      <body className="min-h-full bg-[var(--bg)] text-[var(--text)]">
        {children}
      </body>
    </html>
  );
}
