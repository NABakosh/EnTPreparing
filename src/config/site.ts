/** Название сайта — одно на всех языках, меняется здесь в одном месте. */
export const BRAND = "ENT Preparing";
export const SITE_NAME = {
  kk: BRAND,
  ru: BRAND,
  en: BRAND,
} as const;

/** Надпись на значке логотипа (рукописный шрифт Caveat, есть казахские буквы). */
export const SITE_SHORT = "ҰБТ";

/** Путь к картинке-логотипу в public/ (например "/logo.png"). null — текстовый логотип. */
export const SITE_LOGO: string | null = null;

/** Подписант сертификата (официальные реквизиты на казахском, как в образце школы). */
export const CERTIFICATE_SIGNER = {
  position: ["И.Қ. Мандоки атындағы № 154 жалпы білім", "беретін мектептің директоры"],
  name: "К.К. АЛМАСБАЕВА",
};

export const LOCALES = ["kk", "ru", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "kk";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

/** Подпись языка в переключателе */
export const LOCALE_LABEL: Record<Locale, string> = { kk: "ҚАЗ", ru: "РУС", en: "ENG" };

/** BCP 47 для Intl */
export const LOCALE_TAG: Record<Locale, string> = { kk: "kk-KZ", ru: "ru-RU", en: "en-GB" };
