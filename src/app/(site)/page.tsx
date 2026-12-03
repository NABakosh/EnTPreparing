import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, Phone, Plus } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { Countdown } from "@/components/site/countdown";
import { ArrowDoodle, StarDoodle, TickDoodle } from "@/components/site/decor";
import { FeedbackForm } from "@/components/site/feedback-form";
import { NewsCard } from "@/components/site/news-card";
import { SocialLinks } from "@/components/site/socials";
import type { Locale } from "@/config/site";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { pickText } from "@/server/lib/i18n-fields";
import { listSubjects } from "@/server/services/catalog";
import { latestNews } from "@/server/services/news";
import { getSettings } from "@/server/services/settings";

export const dynamic = "force-dynamic";

function Section({ id, title, text, children, className }: { id?: string; title: string; text?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cn("scroll-mt-20", className)}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <h2 id={id ? `${id}-title` : undefined} className="max-w-3xl text-3xl leading-tight font-black sm:text-[2.6rem]">{title}</h2>
        {text && <p className="mt-3 max-w-2xl text-muted-foreground">{text}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

/* Карточки преимуществ: стикеры чередуются с белыми листами */
const FEATURES = [
  { k: "free", card: "sticker bg-st-butter" },
  { k: "format", card: "sheet" },
  { k: "bilingual", card: "sticker bg-st-sky" },
  { k: "explain", card: "sheet" },
  { k: "stats", card: "sticker bg-st-mint" },
  { k: "family", card: "sheet" },
] as const;

const STEPS = [
  { k: "theory", dot: "bg-st-peach", tilt: "lg:-rotate-1" },
  { k: "tests", dot: "bg-st-lilac", tilt: "lg:rotate-1" },
  { k: "exam", dot: "bg-st-sky", tilt: "lg:-rotate-[0.6deg]" },
  { k: "cert", dot: "bg-st-butter", tilt: "lg:rotate-[1.2deg]" },
] as const;

export default async function LandingPage() {
  const t = await getTranslations("landing");
  const locale = (await getLocale()) as Locale;
  const [settings, news, subjects] = await Promise.all([getSettings(), latestNews(3), listSubjects()]);
  const phone = settings.contacts.phone;
  const hasSocials = Object.values(settings.socials).some(Boolean);

  return (
    <>
      {/* Первый экран: заголовок с маркером слева, лист с обратным отсчётом и стикеры справа */}
      <section>
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pt-10 pb-16 sm:pt-16 lg:grid-cols-[1.12fr_1fr] lg:gap-16 lg:pb-24">
          <div>
            <p className="inline-block -rotate-2 font-hand text-[1.65rem] leading-tight font-bold text-pen sm:text-[1.9rem]">{t("heroBadge")}</p>
            <h1 className="mt-3 text-[2.6rem] leading-[1.05] font-black sm:text-6xl lg:text-[4.1rem]">
              {t("heroTitleBefore")}
              <span className="marker">{t("heroTitleHighlight")}</span>
              {t("heroTitleAfter")}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">{t("heroText")}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
              <Link href="/login" className={buttonVariants({ size: "lg" })}>
                {t("heroCta")}
                <ArrowRight aria-hidden />
              </Link>
              <a href="#how" className="pen-underline rounded-sm text-base font-extrabold focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">
                {t("heroSecondary")}
              </a>
            </div>
            {(phone || hasSocials) && (
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 border-t-2 border-dashed border-border pt-6">
                {phone && (
                  <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2 font-bold decoration-pen decoration-2 underline-offset-4 hover:underline">
                    <Phone className="size-4" aria-hidden />
                    {phone}
                  </a>
                )}
                {hasSocials && <SocialLinks socials={settings.socials} variant="icon" />}
              </div>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-md pt-4 lg:max-w-none lg:pl-6">
            <div className="sheet tape relative rotate-1 p-6 pt-8 motion-reduce:rotate-0 sm:p-8 sm:pt-10">
              <Countdown target={settings.ubtDate} dateLabel={fmtDate(settings.ubtDate, locale)} />
            </div>
            <p className="sticker absolute -top-3 -left-2 max-w-[60%] -rotate-6 bg-st-mint px-3 py-1.5 text-sm font-extrabold sm:-left-6 lg:left-0">
              {t("features.free.title")}
            </p>
            <p className="sticker relative mt-6 ml-auto w-fit max-w-[80%] rotate-2 bg-st-peach px-4 py-2 text-sm font-extrabold sm:-mt-4 sm:-mr-3">
              {t("features.format.title")}
            </p>
            <StarDoodle className="absolute -top-8 right-1 hidden size-12 text-pen sm:block" />
          </div>
        </div>
      </section>

      {/* Преимущества */}
      <Section id="features" title={t("featuresTitle")}>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ k, card }, i) => (
            <li key={k} className={cn("p-6", card)}>
              <span aria-hidden className="pen-circle ml-1.5 font-hand text-[1.9rem] leading-none font-bold text-pen">{i + 1}</span>
              <h3 className="mt-4 text-xl font-extrabold">{t(`features.${k}.title`)}</h3>
              <p className="mt-2 text-[0.95rem] leading-6 text-muted-foreground">{t(`features.${k}.text`)}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Как это работает: четыре листа, последний — обложка */}
      <Section id="how" title={t("howTitle")}>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ k, dot, tilt }, i) => {
            const last = i === STEPS.length - 1;
            return (
              <li
                key={k}
                className={cn(
                  "p-6 motion-reduce:rotate-0",
                  tilt,
                  last ? "rounded-2xl border-2 border-sticker-line bg-notebook text-notebook-foreground shadow-hard" : "sheet",
                )}
              >
                <span aria-hidden className={cn("grid size-12 place-items-center rounded-full border-2 border-sticker-line text-xl font-black text-sticker-ink shadow-hard-sm", dot)}>
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-extrabold">{t(`how.${k}.title`)}</h3>
                <p className={cn("mt-1.5 text-sm leading-6", last ? "text-notebook-muted" : "text-muted-foreground")}>{t(`how.${k}.text`)}</p>
              </li>
            );
          })}
        </ol>
      </Section>

      {/* Предметы: оглавление тетради */}
      <section id="subjects" aria-labelledby="subjects-title" className="scroll-mt-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:py-20 lg:grid-cols-[1fr_1.75fr] lg:gap-16">
          <div>
            <h2 id="subjects-title" className="text-3xl leading-tight font-black sm:text-[2.6rem]">{t("subjectsTitle")}</h2>
            <p className="mt-3 max-w-sm text-muted-foreground">{t("subjectsText")}</p>
            <ArrowDoodle className="mt-8 hidden w-28 rotate-12 text-pen lg:block" />
          </div>
          <ul className="sheet px-5 py-4 sm:px-8 sm:py-6">
            {subjects.map((s) => (
              <li key={s.id} className="flex items-baseline gap-3 py-2.5">
                <span className={cn("sm:text-[1.05rem]", s.mandatory ? "font-extrabold" : "font-semibold")}>{pickText(s, "name", locale)}</span>
                <span aria-hidden className="min-w-6 flex-1 border-b-2 border-dotted border-border" />
                <span className={cn("shrink-0 text-xs font-extrabold tracking-wide uppercase", s.mandatory ? "text-pen" : "text-muted-foreground")}>
                  {s.mandatory ? t("mandatory") : t("profile")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ИИ-ментор: большой сиреневый стикер с запиской */}
      <section aria-labelledby="mentor-title">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <div className="sticker grid gap-10 rounded-2xl bg-st-lilac p-7 sm:p-10 lg:grid-cols-[1.25fr_1fr] lg:p-12">
            <div>
              <h2 id="mentor-title" className="text-3xl leading-tight font-black sm:text-[2.6rem]">{t("mentorTitle")}</h2>
              <p className="mt-4 max-w-xl text-base leading-7 sm:text-lg sm:leading-8">{t("mentorText")}</p>
            </div>
            <ul className="sticker tape space-y-4 self-center bg-st-paper p-6 pt-8 lg:rotate-1 motion-reduce:rotate-0">
              {(["sources", "lang", "honest"] as const).map((k) => (
                <li key={k} className="flex items-start gap-3 font-bold">
                  <TickDoodle className="mt-0.5 size-5 shrink-0 text-pen" />
                  {t(`mentorPoints.${k}`)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Новости */}
      {news.length > 0 && (
        <Section id="news" title={t("newsTitle")}>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {news.map((n) => (
              <NewsCard key={n.id} news={n} locale={locale} />
            ))}
          </div>
          <div className="mt-10">
            <Link href="/news" className={buttonVariants({ variant: "outline", size: "lg" })}>
              {t("allNews")}
              <ArrowRight aria-hidden />
            </Link>
          </div>
        </Section>
      )}

      {/* Частые вопросы */}
      {settings.faq.length > 0 && (
        <Section id="faq" title={t("faqTitle")}>
          <Accordion className="max-w-3xl gap-4">
            {settings.faq.map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="sheet px-5 not-last:border-b-2 sm:px-6">
                <AccordionTrigger className="items-center gap-4 py-5 text-base font-extrabold hover:no-underline sm:text-lg **:data-[slot=accordion-trigger-icon]:hidden">
                  {pickText(f, "q", locale)}
                  <span
                    aria-hidden
                    className="ml-auto grid size-8 shrink-0 place-items-center rounded-lg border-2 border-sticker-line bg-st-butter text-sticker-ink shadow-hard-sm transition-transform group-aria-expanded/accordion-trigger:rotate-45"
                  >
                    <Plus className="size-4" strokeWidth={3} />
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <p className="pb-4 text-[0.95rem] leading-7 whitespace-pre-line text-muted-foreground">{pickText(f, "a", locale)}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>
      )}

      {/* Обратная связь: лист с формой и стикеры с контактами */}
      <section id="feedback" aria-labelledby="feedback-title" className="scroll-mt-20">
        <div className={cn("mx-auto grid max-w-6xl items-start gap-10 px-4 py-14 sm:py-20", (hasSocials || phone) && "lg:grid-cols-[1.5fr_1fr]")}>
          <div className="sheet p-6 sm:p-10">
            <h2 id="feedback-title" className="text-3xl leading-tight font-black sm:text-[2.6rem]">{t("feedbackTitle")}</h2>
            <p className="mt-3 max-w-md text-muted-foreground">{t("feedbackText")}</p>
            <div className="mt-8"><FeedbackForm /></div>
          </div>
          {(hasSocials || phone) && (
            <div className="space-y-8 lg:pt-12">
              {hasSocials && (
                <div className="sticker tape -rotate-1 bg-st-sky p-6 pt-8 motion-reduce:rotate-0">
                  <p className="font-hand text-[1.75rem] leading-none font-bold">{t("socialsTitle")}</p>
                  <div className="mt-4"><SocialLinks socials={settings.socials} variant="pill" /></div>
                </div>
              )}
              {phone && (
                <div className="sticker rotate-1 bg-st-butter p-6 motion-reduce:rotate-0">
                  <p className="font-hand text-[1.75rem] leading-none font-bold">{t("contacts")}</p>
                  <a
                    href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                    className="mt-3 inline-flex items-center gap-2 text-lg font-extrabold underline decoration-2 underline-offset-4"
                  >
                    <Phone className="size-5" aria-hidden />
                    {phone}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
