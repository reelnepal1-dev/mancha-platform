import { T } from "./i18n";

type Props = { href: string | null | undefined; labelKey?: string; className?: string };

/** External booking redirect. */
export function BookButton({ href, labelKey = "btn.bookTicket", className = "" }: Props) {
  if (!href) {
    return (
      <span
        className={`inline-flex cursor-not-allowed items-center justify-center rounded-full bg-white/5 px-5 py-2.5 text-sm font-semibold text-muted ring-1 ring-white/10 ${className}`}
      >
        <T k="btn.notOpen" />
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-ticket/30 transition hover:scale-[1.03] hover:brightness-110 active:scale-95 ${className}`}
    >
      🎟 <T k={labelKey} />
      <span aria-hidden>↗</span>
    </a>
  );
}
