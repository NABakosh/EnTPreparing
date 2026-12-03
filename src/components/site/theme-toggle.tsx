"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Moon, Sun } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { applyTheme, currentTheme, resolveTheme, setTheme, subscribeTheme, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const serverTheme = (): Theme => "light";

export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);
}

/** В режиме разработки React при повторном монтировании сбрасывает атрибуты <html> — возвращаем тему до отрисовки. */
export function ThemeSync() {
  useLayoutEffect(() => applyTheme(resolveTheme()), []);
  return null;
}

/** Кнопка «Тёмная тема»: нажата — ночь, отжата — день. Иконка переключается через CSS, без мигания при загрузке. */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("common");
  const dark = useTheme() === "dark";
  return (
    <button
      type="button"
      aria-pressed={dark}
      aria-label={t("darkTheme")}
      title={t("darkTheme")}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "text-ink", className)}
    >
      <Moon className="dark:hidden" aria-hidden />
      <Sun className="hidden dark:block" aria-hidden />
    </button>
  );
}
