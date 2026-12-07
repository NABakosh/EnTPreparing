import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LogIn, LayoutDashboard } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/server/auth/current";
import { homeFor } from "@/server/auth/session";
import { Logo } from "./logo";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";

export async function SiteHeader() {
  const t = await getTranslations();
  const user = await getCurrentUser();
  const links = [
    { href: "/#features", label: t("nav.advantages") },
    { href: "/#teachers", label: t("nav.teachers") },
    { href: "/#subjects", label: t("nav.subjects") },
    { href: "/#faq", label: t("nav.faq") },
    { href: "/news", label: t("nav.news") },
  ];
  return (
    <header className="relative z-10">
      <div className="mx-auto flex h-20 max-w-6xl items-center gap-2 px-4 sm:gap-3">
        <Logo />
        <nav className="mx-auto hidden items-center gap-7 lg:flex" aria-label={t("common.menu")}>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-sm py-1 text-[0.95rem] font-medium text-foreground transition-colors hover:text-pen focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2.5 lg:ml-0">
          <LocaleSwitcher />
          <ThemeToggle />
          {user ? (
            <Link href={homeFor(user.role)} className={buttonVariants({ className: "ml-1 h-11 px-3 sm:px-5" })}>
              <LayoutDashboard aria-hidden />
              <span className="hidden sm:inline">{t("nav.dashboard")}</span>
              <span className="sr-only sm:hidden">{t("nav.dashboard")}</span>
            </Link>
          ) : (
            <Link href="/login" className={buttonVariants({ className: "ml-1 h-11 px-4 sm:px-5" })}>
              <LogIn aria-hidden className="hidden sm:block" />
              <span>{t("common.login")}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
