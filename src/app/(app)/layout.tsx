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

/* Кабинет как тетрадь: на широком экране слева белое поле с меню и красной линией полей,
   на телефоне — шапка с лентой меню (высота ~126 px). Липкие панели внутри страниц
   (таймер экзамена, массовые действия) используют отступы top-[138px] lg:top-4. */
export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requirePageUser();
  const t = await getTranslations();
  const items = NAV[user.role];
  const logout = (
    <form action={logoutAction}>
      <Button type="submit" variant="ghost" size="icon" className="text-ink" aria-label={t("common.logout")} title={t("common.logout")}>
        <LogOut aria-hidden />
      </Button>
    </form>
  );
  return (
    <div className="flex min-h-full flex-1">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        {t("common.skipToContent")}
      </a>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r-2 border-margin bg-card px-4 py-6 lg:flex">
        <div className="px-1.5"><Logo href={homeFor(user.role)} /></div>
        <nav aria-label={t("common.menu")}>
          <AppNav items={items} variant="side" />
        </nav>
        <div className="mt-auto border-t border-dashed border-dash px-2 pt-4 text-sm">
          <p className="font-bold">{user.fullName}</p>
          <p className="mt-0.5 text-muted-foreground">{t(`nav.roles.${user.role}`)}</p>
          <div className="mt-3 flex items-center justify-between gap-1">
            <LocaleSwitcher className="-ml-2" />
            <div className="flex items-center">
              <ThemeToggle />
              {logout}
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b-2 border-margin bg-card lg:hidden">
          <div className="flex h-16 items-center gap-1 px-3 sm:gap-2 sm:px-4">
            <Logo href={homeFor(user.role)} />
            <div className="ml-auto flex items-center gap-0.5 sm:gap-1.5">
              <LocaleSwitcher />
              <ThemeToggle />
              {logout}
            </div>
          </div>
          <nav className="px-3 pb-3 sm:px-4" aria-label={t("common.menu")}>
            <AppNav items={items} variant="top" />
          </nav>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          {user.mustChangePassword && <PasswordPrompt />}
          {children}
        </main>
      </div>
    </div>
  );
}
