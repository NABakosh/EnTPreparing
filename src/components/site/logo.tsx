import Link from "next/link";
import { BRAND, SITE_LOGO, SITE_SHORT } from "@/config/site";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-2.5 rounded-lg font-heading font-black text-foreground focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">
      {SITE_LOGO ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={SITE_LOGO} alt="" width={36} height={36} className="size-9 rounded-lg border-2 border-sticker-line object-cover" />
      ) : (
        <span
          aria-hidden
          className="grid size-9 -rotate-6 place-items-center rounded-lg border-2 border-sticker-line bg-st-butter text-[11px] font-black tracking-wide text-sticker-ink shadow-hard-sm transition-transform group-hover:rotate-0 motion-reduce:transition-none"
        >
          {SITE_SHORT}
        </span>
      )}
      <span className="hidden text-base leading-tight tracking-tight whitespace-nowrap min-[400px]:inline sm:text-lg">{BRAND}</span>
    </Link>
  );
}
