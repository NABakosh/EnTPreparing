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
    { href: "/#subjects", label: t("nav.subjects") },
    { href: "/#faq", label: t("nav.faq") },
    { href: "/news", label: t("nav.news") },
  ];
  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-3 sm:gap-3 sm:px-4">
        <Logo />
        <nav className="mx-auto hidden items-center gap-1 lg:flex" aria-label={t("common.menu")}>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-2 text-[0.95rem] font-bold text-foreground/80 decoration-pen decoration-2 underline-offset-[7px] transition-colors hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 lg:ml-0">
          <LocaleSwitcher />
          <ThemeToggle />
          {user ? (
            <Link href={homeFor(user.role)} className={buttonVariants({ className: "px-3 sm:px-4" })}>
              <LayoutDashboard aria-hidden />
              <span className="hidden sm:inline">{t("nav.dashboard")}</span>
              <span className="sr-only sm:hidden">{t("nav.dashboard")}</span>
            </Link>
          ) : (
            <Link href="/login" className={buttonVariants({ className: "px-3 sm:px-4" })}>
              <LogIn aria-hidden className="hidden sm:block" />
              <span>{t("common.login")}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
