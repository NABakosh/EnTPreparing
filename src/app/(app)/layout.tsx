import { getTranslations } from "next-intl/server";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { AppNav } from "@/components/app/app-nav";
import { NAV } from "@/components/app/nav-config";
import { PasswordPrompt } from "@/components/app/password-prompt";
import { LocaleSwitcher } from "@/components/site/locale-switcher";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Button } from "@/components/ui/button";
import { requirePageUser } from "@/server/auth/current";
import { homeFor } from "@/server/auth/session";

/* Высота шапки: 66 px (lg) и 126 px с лентой меню (мобильные). Липкие панели внутри страниц
   (таймер экзамена, массовые действия) используют отступы top-[138px] lg:top-[78px]. */
export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requirePageUser();
  const t = await getTranslations();
  const items = NAV[user.role];
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        {t("common.skipToContent")}
      </a>
      <header className="sticky top-0 z-40 border-b-2 border-line bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-4">
          <Logo href={homeFor(user.role)} />
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <div className="mr-1 hidden text-right text-xs leading-tight md:block">
              <div className="font-extrabold">{user.fullName}</div>
              <div className="font-hand text-base leading-none font-bold text-pen">{t(`nav.roles.${user.role}`)}</div>
            </div>
            <LocaleSwitcher />
            <ThemeToggle />
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="icon" aria-label={t("common.logout")} title={t("common.logout")}>
                <LogOut aria-hidden />
              </Button>
            </form>
          </div>
        </div>
        <nav className="mx-auto max-w-7xl px-3 pb-3 sm:px-4 lg:hidden" aria-label={t("common.menu")}>
          <AppNav items={items} variant="top" />
        </nav>
      </header>
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-7 px-4 py-6 sm:py-8">
        <nav className="hidden w-60 shrink-0 lg:block" aria-label={t("common.menu")}>
          <div className="sheet sticky top-[82px] p-2"><AppNav items={items} variant="side" /></div>
        </nav>
        <main id="main" className="min-w-0 flex-1">
          {user.mustChangePassword && <PasswordPrompt />}
          {children}
        </main>
      </div>
    </div>
  );
}
