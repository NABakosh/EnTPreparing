import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Mail, MapPin, Phone } from "lucide-react";
import { SITE_NAME, type Locale } from "@/config/site";
import { pickText } from "@/server/lib/i18n-fields";
import { getSettings } from "@/server/services/settings";
import { Logo } from "./logo";
import { SocialLinks } from "./socials";

/* Ссылки подвала: при наведении — волнистое подчёркивание красной ручкой */
const LINK = "font-medium text-foreground decoration-pen decoration-wavy decoration-[1.5px] underline-offset-[5px] hover:text-ink hover:underline";

export async function SiteFooter() {
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const s = await getSettings();
  const address = pickText(s.contacts, "address", locale);
  const hasSocials = Object.values(s.socials).some(Boolean);
  const hasContacts = Boolean(s.contacts.phone || s.contacts.email || address);
  const links = [
    { href: "/#features", label: t("nav.advantages") },
    { href: "/#teachers", label: t("nav.teachers") },
    { href: "/#subjects", label: t("nav.subjects") },
    { href: "/#faq", label: t("nav.faq") },
    { href: "/news", label: t("nav.news") },
  ];
  return (
    <footer className="mx-auto mt-auto w-full max-w-6xl px-4">
      <div className="grid gap-9 border-t-2 border-ink py-10 sm:py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-[0.95rem] leading-6 text-muted-foreground">{t("landing.footerText")}</p>
        </div>
        <nav aria-label={t("common.menu")} className="space-y-3 text-sm">
          <h2 className="font-hand text-[1.6rem] leading-none font-bold text-pen">{t("common.menu")}</h2>
          <ul className="space-y-2">
            {links.map((l) => (
              <li key={l.href}><Link className={LINK} href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        {hasContacts && (
          <div className="space-y-3 text-sm">
            <h2 className="font-hand text-[1.6rem] leading-none font-bold text-pen">{t("landing.contacts")}</h2>
            <ul className="space-y-2">
              {s.contacts.phone && (
                <li>
                  <a className={`inline-flex items-center gap-2 ${LINK}`} href={`tel:${s.contacts.phone.replace(/[^+\d]/g, "")}`}>
                    <Phone className="size-4" aria-hidden />{s.contacts.phone}
                  </a>
                </li>
              )}
              {s.contacts.email && (
                <li>
                  <a className={`inline-flex items-center gap-2 ${LINK}`} href={`mailto:${s.contacts.email}`}>
                    <Mail className="size-4" aria-hidden />{s.contacts.email}
                  </a>
                </li>
              )}
              {address && (
                <li className="flex gap-2 text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />{address}</li>
              )}
            </ul>
          </div>
        )}
        {hasSocials && (
          <div className="space-y-3">
            <h2 className="font-hand text-[1.6rem] leading-none font-bold text-pen">{t("landing.socialsTitle")}</h2>
            <SocialLinks socials={s.socials} variant="icon" />
          </div>
        )}
      </div>
      <div className="border-t border-dashed border-dash">
        <p className="py-5 text-sm text-muted-foreground">
          {t("landing.rights", { year: new Date().getFullYear(), name: SITE_NAME[locale] })}
        </p>
      </div>
    </footer>
  );
}
