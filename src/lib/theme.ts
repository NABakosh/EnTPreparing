/**
 * Светлая / тёмная тема. Выбор хранится в localStorage («theme»), без выбора — как в системе.
 * Атрибут data-theme на <html> ставит инлайн-скрипт до первой отрисовки (без вспышки светлой темы).
 */
export type Theme = "light" | "dark";

const KEY = "theme";
const EVENT = "themechange";
const MQ = "(prefers-color-scheme: dark)";

/** Выполняется в <head> до отрисовки страницы. */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${KEY}");var d=t?t==="dark":matchMedia("${MQ}").matches;document.documentElement.setAttribute("data-theme",d?"dark":"light")}catch(e){}})()`;

function stored(): Theme | null {
  try {
    const t = localStorage.getItem(KEY);
    return t === "dark" || t === "light" ? t : null;
  } catch {
    return null;
  }
}

/** Тема, которую сейчас нужно показывать: выбор пользователя или системная. */
export function resolveTheme(): Theme {
  return stored() ?? (window.matchMedia(MQ).matches ? "dark" : "light");
}

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {}
  applyTheme(theme);
  window.dispatchEvent(new Event(EVENT));
}

/** Подписка для useSyncExternalStore: смена темы пользователем или системой (если выбора нет). */
export function subscribeTheme(cb: () => void) {
  const mq = window.matchMedia(MQ);
  const onSystem = () => {
    if (stored()) return;
    applyTheme(resolveTheme());
    cb();
  };
  window.addEventListener(EVENT, cb);
  mq.addEventListener("change", onSystem);
  return () => {
    window.removeEventListener(EVENT, cb);
    mq.removeEventListener("change", onSystem);
  };
}

export function currentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}
