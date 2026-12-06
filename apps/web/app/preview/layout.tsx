import type { Metadata, Viewport } from "next";
import { Fraunces, Mukta, Rozha_One } from "next/font/google";

import { BOOT_SCRIPT, StageShell } from "@/components/preview/StageShell";

import "./living-stage.css";

// Preview only: never indexed, not in the sitemap.
const rozha = Rozha_One({ weight: "400", subsets: ["devanagari", "latin"], variable: "--font-rozha", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz", "SOFT"] });
const mukta = Mukta({ weight: ["400", "600", "700"], subsets: ["devanagari", "latin"], variable: "--font-mukta", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Preview · The Living Stage (जीवित मञ्च)", template: "%s · Living Stage preview" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export const viewport: Viewport = { themeColor: "#0B0A0D", viewportFit: "cover" };

export default function PreviewLayout({ children }: LayoutProps<"/preview">) {
  return (
    <div className={`${rozha.variable} ${fraunces.variable} ${mukta.variable} ls-fonts`}>
      <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      <StageShell>{children}</StageShell>
    </div>
  );
}
