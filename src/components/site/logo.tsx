import Link from "next/link";
import { BRAND, SITE_LOGO, SITE_SHORT } from "@/config/site";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-3 rounded-lg font-heading font-extrabold text-foreground focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">
      {SITE_LOGO ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={SITE_LOGO} alt="" width={36} height={36} className="size-10 rounded-[10px] object-cover" />
      ) : (
        <span
          aria-hidden
          className="grid size-10 -rotate-[4deg] place-items-center rounded-[10px] bg-primary font-hand text-[1.3rem] leading-none font-bold text-primary-foreground transition-transform group-hover:rotate-0 motion-reduce:transition-none"
        >
          {SITE_SHORT}
        </span>
      )}
      <span className="hidden text-[1.05rem] leading-tight tracking-tight whitespace-nowrap min-[400px]:inline sm:text-[1.2rem]">{BRAND}</span>
    </Link>
  );
}
