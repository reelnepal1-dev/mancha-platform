import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";

import { T } from "@/components/i18n";
import { PrintButton } from "@/components/PrintButton";
import { getAllPartners, PARTNER_PLACEHOLDER, qrTarget } from "@/lib/partners";

export const dynamicParams = false;

// QR stands exist for every partner in partners.json, active or not, so a stand can be printed before launch.
export function generateStaticParams() {
  const partners = getAllPartners();
  return partners.length ? partners.map((p) => ({ slug: p.slug })) : [{ slug: PARTNER_PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/partners/[slug]/qr">): Promise<Metadata> {
  const { slug } = await params;
  const p = getAllPartners().find((x) => x.slug === slug);
  return { title: p ? `QR stand — ${p.name}` : "QR stand", robots: { index: false, follow: false } };
}

const PRINT_CSS = `
@page { size: A6 portrait; margin: 0; }
@media print {
  html, body { background: #fff !important; }
  body * { visibility: hidden !important; }
  #qr-stand, #qr-stand * { visibility: visible !important; }
  #qr-stand { position: fixed !important; left: 0; top: 0; margin: 0 !important; box-shadow: none !important; border-radius: 0 !important; }
}
#qr-stand { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
#qr-stand svg { width: 100%; height: 100%; display: block; }
`;

export default async function PartnerQrPage({ params }: PageProps<"/partners/[slug]/qr">) {
  const { slug } = await params;
  const p = getAllPartners().find((x) => x.slug === slug);
  if (!p) notFound();

  const url = qrTarget(p.slug);
  const svg = await QRCode.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 0, color: { dark: "#07070A", light: "#FFFFFF" } });

  return (
    <div className="space-y-6">
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href={p.active ? `/partners/${p.slug}/` : "/partners/"} className="text-sm text-primary"><T k="partners.back" /></Link>
          <p className="mt-1 max-w-md text-sm text-muted"><T k="partners.qrHelp" /></p>
        </div>
        <PrintButton />
      </div>

      {/* A6 stand: 105 × 148 mm */}
      <div
        id="qr-stand"
        className="mx-auto flex flex-col overflow-hidden rounded-xl bg-[#ffffff] text-[#07070A] shadow-2xl shadow-black/60"
        style={{ width: "105mm", height: "148mm" }}
      >
        <div className="bg-brand flex items-center gap-[3mm] px-[7mm] py-[5mm] text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.svg" alt="" style={{ width: "11mm", height: "11mm" }} />
          <span className="leading-none">
            <span className="block font-display text-[22pt] font-bold tracking-tight">mancha</span>
            <span className="block text-[9pt] font-semibold opacity-90">मञ्च · what&apos;s on in Nepal · नेपालमा के छ</span>
          </span>
        </div>
        <div className="flex flex-1 flex-col items-center justify-between px-[7mm] pb-[6mm] pt-[5mm] text-center">
          <div className="leading-tight">
            <p className="font-display text-[17pt] font-bold tracking-tight">What&apos;s on stage this week?</p>
            <p className="mt-[1mm] text-[15pt] font-bold" lang="ne">यो हप्ता के हेर्ने?</p>
          </div>
          <div className="rounded-[3mm] p-[2.5mm] ring-[1.2mm] ring-[#C6F432]" style={{ width: "58mm", height: "58mm" }}>
            <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: svg }} />
          </div>
          <p className="text-[8.5pt] font-semibold text-[#3f3f46]">Scan for plays, gigs &amp; events · नाटक र कार्यक्रम हेर्न स्क्यान गर्नुहोस्</p>
          <div className="w-full border-t border-dashed border-[#d4d4d8] pt-[3mm]">
            <p className="text-[7.5pt] font-semibold uppercase tracking-[0.18em] text-[#71717a]">Partner · साझेदार</p>
            <p className="font-display text-[14pt] font-bold leading-tight">{p.name}</p>
            {p.name_ne && <p className="text-[10pt] font-semibold text-[#3f3f46]" lang="ne">{p.name_ne}</p>}
          </div>
        </div>
      </div>
      <p className="text-center text-xs text-muted">{url}</p>
    </div>
  );
}
