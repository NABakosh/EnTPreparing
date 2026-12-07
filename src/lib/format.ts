import { LOCALE_TAG, type Locale } from "@/config/site";

const TZ = "Asia/Almaty";

export function fmtDate(d: Date | string, locale: Locale, withTime = false): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString(LOCALE_TAG[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: TZ,
  });
}

export function fmtDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

/** Подпись недели по ключу YYYY-MM-DD (понедельник по времени Алматы): «26 окт.». */
export function fmtWeek(key: string, locale: Locale): string {
  return new Date(`${key}T00:00:00Z`).toLocaleDateString(LOCALE_TAG[locale], { day: "numeric", month: "short", timeZone: "UTC" });
}

/** День и месяц без года: «23 ноября», «23 қараша». */
export function fmtDayMonth(d: Date | string, locale: Locale): string {
  return (typeof d === "string" ? new Date(d) : d).toLocaleDateString(LOCALE_TAG[locale], { day: "numeric", month: "long", timeZone: TZ });
}
