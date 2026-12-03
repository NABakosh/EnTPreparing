"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { NavItem } from "./nav-config";

function isActive(pathname: string, href: string, all: NavItem[]) {
  if (pathname === href) return true;
  const self = all.find((i) => i.href === href);
  if (self?.also?.some((p) => pathname.startsWith(p))) return true;
  if (all.some((i) => i.href !== href && i.also?.some((p) => pathname.startsWith(p)))) return false;
  if (!pathname.startsWith(href + "/")) return false;
  // не подсвечивать корневой пункт, если есть более точный
  return !all.some((i) => i.href !== href && i.href.startsWith(href) && (pathname === i.href || pathname.startsWith(i.href + "/")));
}

export function AppNav({ items, variant }: { items: NavItem[]; variant: "side" | "top" }) {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const all = [...items, { href: "/account", label: "account", icon: "user" }];
  return (
    <ul className={variant === "side" ? "space-y-0.5" : "flex gap-1.5 overflow-x-auto px-0.5 pt-0.5 pb-1 [scrollbar-width:none]"}>
      {all.map((i) => {
        const active = isActive(pathname, i.href, all);
        return (
          <li key={i.href} className={variant === "top" ? "shrink-0" : undefined}>
            <Link
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center rounded-lg transition-colors focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none",
                variant === "side" ? "px-3.5 py-[11px] text-[0.95rem]" : "h-10 border px-3.5 text-sm whitespace-nowrap",
                /* активный пункт выделен жёлтым маркером */
                active
                  ? "border-transparent bg-marker font-bold text-note-ink"
                  : cn("font-medium text-foreground hover:bg-secondary", variant === "top" && "border-border bg-card"),
              )}
            >
              {t(i.label)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
