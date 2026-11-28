import type { Locale } from "@/config/site";

/**
 * Выбор поля *Kk / *Ru / *En по языку. Если нужного перевода нет — запасной язык
 * (kk → ru, ru → kk, en → ru → kk) и флаг fallback.
 */
const ORDER: Record<Locale, Locale[]> = { kk: ["kk", "ru"], ru: ["ru", "kk"], en: ["en", "ru", "kk"] };
const SUFFIX: Record<Locale, string> = { kk: "Kk", ru: "Ru", en: "En" };

export function pick<T extends Record<string, unknown>>(obj: T, base: string, locale: Locale): { text: string; fallback: boolean } {
  for (const [i, l] of ORDER[locale].entries()) {
    const v = (obj[`${base}${SUFFIX[l]}`] as string | undefined) ?? "";
    if (v.trim()) return { text: v, fallback: i > 0 };
  }
  return { text: "", fallback: false };
}

export function pickText<T extends Record<string, unknown>>(obj: T, base: string, locale: Locale): string {
  return pick(obj, base, locale).text;
}

export type LocalizedOption = { ru: string; kk: string; en?: string };
export function pickOption(o: LocalizedOption, locale: Locale): string {
  for (const l of ORDER[locale]) {
    const v = o[l];
    if (v && v.trim()) return v;
  }
  return "";
}

