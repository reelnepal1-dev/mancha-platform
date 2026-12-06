import type { Metadata } from "next";

import { MePanel } from "@/components/preview/MePanel";

export const metadata: Metadata = { title: "Me" };

export default function PreviewMePage() {
  return <MePanel />;
}
