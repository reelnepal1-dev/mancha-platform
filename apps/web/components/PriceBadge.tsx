import { npr } from "@/lib/format";
import { T } from "./i18n";

type Props = { isFree: boolean; min: number | null; max: number | null };

export function PriceBadge({ isFree, min, max }: Props) {
  if (isFree) {
    return <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-black tracking-wide text-bg"><T k="free" /></span>;
  }
  const label =
    min != null && max != null && max !== min ? `${npr(min)} – ${new Intl.NumberFormat("en-IN").format(max)}` : npr(min ?? max) || "Paid";
  return <span className="rounded-full bg-ticket/15 px-2.5 py-0.5 text-[11px] font-bold text-ticket ring-1 ring-ticket/30">{label}</span>;
}
