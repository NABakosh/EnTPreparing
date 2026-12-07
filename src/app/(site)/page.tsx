import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, Phone, Plus } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { Countdown } from "@/components/site/countdown";
import { TickDoodle } from "@/components/site/decor";
import { FeedbackForm } from "@/components/site/feedback-form";
import { NewsCard } from "@/components/site/news-card";
import { SocialLinks } from "@/components/site/socials";
import { TeacherCard } from "@/components/site/teacher-card";
import type { Locale } from "@/config/site";
import { TEACHERS } from "@/config/teachers";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { pickText } from "@/server/lib/i18n-fields";
import { listSubjects } from "@/server/services/catalog";
import { latestNews } from "@/server/services/news";
import { getSettings } from "@/server/services/settings";

export const dynamic = "force-dynamic";

function Section({ id, title, note, text, children, className }: { id?: string; title: string; note?: string; text?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cn("scroll-mt-6", className)}>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id={id ? `${id}-title` : undefined} className="max-w-3xl text-[2rem] leading-tight text-ink sm:text-[2.6rem]">{title}</h2>
          {note && <p aria-hidden className="font-hand text-[1.6rem] leading-none text-pen">{note}</p>}
        </div>
        {text && <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{text}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

const FEATURES = ["free", "format", "bilingual", "explain", "stats", "family"] as const;
/* круги «от руки» немного разные, как нарисованные ручкой */
const CIRCLES = ["rounded-[50%_46%_52%_48%]", "rounded-[48%_52%_46%_50%]", "rounded-[52%_48%_50%_46%]", "rounded-[46%_50%_48%_52%]", "rounded-[50%_52%_46%_48%]", "rounded-[48%_46%_52%_50%]"];

/* Шаги — цветные стикеры на листе, финиш — синяя обложка */
const STEPS = [
  { k: "theory", note: "bg-st-peach", tilt: "-rotate-[0.8deg]" },
  { k: "tests", note: "bg-st-sky", tilt: "rotate-[0.6deg]" },
  { k: "exam", note: "bg-st-mint", tilt: "-rotate-[0.4deg]" },
  { k: "cert", note: "", tilt: "rotate-[0.9deg]" },
] as const;

export default async function LandingPage() {
  const t = await getTranslations("landing");
  const locale = (await getLocale()) as Locale;
  const [settings, news, subjects] = await Promise.all([getSettings(), latestNews(3), listSubjects()]);
  const phone = settings.contacts.phone;
  const hasSocials = Object.values(settings.socials).some(Boolean);

  return (
    <>
      {/* Первый экран: заголовок с маркером слева, лист с планом и отсчётом справа */}
      <section>
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pt-8 pb-16 sm:pt-12 lg:grid-cols-[1.2fr_1fr] lg:pb-20">
          <div className="min-w-0">
            <p className="inline-block -rotate-2 font-hand text-[1.6rem] leading-tight text-pen sm:text-[1.9rem]">{t("heroBadge")}</p>
            <h1 className="mt-3 text-[2.7rem] leading-[1.03] tracking-[-0.035em] text-ink text-balance sm:text-6xl lg:text-[4.4rem]">
              {t("heroTitleBefore")}
              <span className="marker">{t("heroTitleHighlight")}</span>
              {t("heroTitleAfter")}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground sm:text-[1.2rem]">{t("heroText")}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
              <Link href="/login" className={buttonVariants({ size: "lg", className: "h-[52px] px-7 text-[1.05rem]" })}>
                {t("heroCta")}
                <ArrowRight aria-hidden />
              </Link>
              <a href="#how" className="pen-underline rounded-sm text-[1.05rem] focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">
                {t("heroSecondary")}
              </a>
            </div>
            {(phone || hasSocials) && (
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-dashed border-dash pt-6">
                {phone && (
                  <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2 font-semibold text-ink decoration-pen decoration-wavy decoration-[1.5px] underline-offset-[5px] hover:underline">
                    <Phone className="size-4" aria-hidden />
                    {phone}
                  </a>
                )}
                {hasSocials && <SocialLinks socials={settings.socials} variant="icon" />}
              </div>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-[440px] pb-10 lg:mr-0">
            <div className="sheet tape rotate-[1.2deg] p-7 pt-9 shadow-paper sm:p-9 sm:pt-10">
              <p className="font-hand text-[2.1rem] leading-none font-bold text-ink">{t("planTitle")}</p>
              <ul className="mt-5 space-y-3.5 text-[1.05rem]">
                {STEPS.map(({ k }, i) => (
                  <li key={k} className="flex items-start gap-3.5">
                    {i < 2 ? (
                      <>
                        <TickDoodle className="mt-0.5 size-6 shrink-0 text-pen" />
                        <s className="text-muted-foreground decoration-muted-foreground/70">{t(`how.${k}.title`)}</s>
                      </>
                    ) : (
                      <>
                        <span aria-hidden className="mt-0.5 ml-0.5 size-5 shrink-0 rounded-[4px] border-2 border-ink" />
                        <span>{t(`how.${k}.title`)}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-6 border-t border-dashed border-dash pt-5">
                <Countdown target={settings.ubtDate} dateLabel={fmtDate(settings.ubtDate, locale)} />
              </div>
            </div>
            <p aria-hidden className="absolute right-0 bottom-0 -rotate-[4deg] font-hand text-[1.6rem] leading-none text-pen">{t("progressSaved")}</p>
          </div>
        </div>
      </section>

      {/* Преимущества: пункты с номерами, обведёнными ручкой */}
      <Section id="features" title={t("featuresTitle")} note={t("featuresNote")}>
        <ol className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((k, i) => (
            <li key={k} className="flex gap-4.5">
              <span aria-hidden className={cn("grid size-[50px] shrink-0 place-items-center border-2 border-pen font-hand text-[1.75rem] font-bold text-pen", CIRCLES[i])}>
                {i + 1}
              </span>
              <div>
                <h3 className="mt-1 text-xl font-bold">{t(`features.${k}.title`)}</h3>
                <p className="mt-1.5 leading-7 text-muted-foreground">{t(`features.${k}.text`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* Как это работает: три цветных стикера и синяя «обложка» в конце */}
      <Section id="how" title={t("howTitle")}>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {STEPS.map(({ k, note, tilt }, i) => {
            const last = i === STEPS.length - 1;
            return (
              <li key={k} className={cn("p-6", tilt, last ? "bg-notebook text-notebook-foreground" : cn("sticker", note))}>
                <p aria-hidden className={cn("font-hand text-[2.5rem] leading-none font-bold", last ? "text-marker" : "text-pen")}>
                  {last ? t("finish") : t("step", { n: i + 1 })}
                </p>
                <h3 className="mt-3.5 text-xl font-bold">{t(`how.${k}.title`)}</h3>
                <p className={cn("mt-1.5 leading-6", last ? "text-notebook-muted" : "text-muted-foreground")}>{t(`how.${k}.text`)}</p>
              </li>
            );
          })}
        </ol>
      </Section>

      {/* Преподаватели: фото-«полароиды» на скотче, по клику — полное резюме */}
      <Section id="teachers" title={t("teachersTitle")} note={t("teachersNote")} text={t("teachersText")}>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          {TEACHERS.map((teacher, i) => (
            <TeacherCard key={teacher.slug} teacher={teacher} text={teacher.text[locale]} readLabel={t("teachersRead")} className={["-rotate-1", "rotate-[0.8deg]", "-rotate-[0.5deg]"][i % 3]} />
          ))}
        </div>
      </Section>

      {/* Предметы: оглавление тетради */}
      <section id="subjects" aria-labelledby="subjects-title" className="scroll-mt-6">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[1fr_1.9fr] lg:gap-12">
          <div>
            <h2 id="subjects-title" className="text-[2rem] leading-tight text-ink sm:text-[2.6rem]">{t("subjectsTitle")}</h2>
            <p className="mt-3 max-w-sm text-lg leading-7 text-muted-foreground">{t("subjectsText")}</p>
            <p aria-hidden className="mt-6 hidden -rotate-2 font-hand text-[1.6rem] leading-none text-pen lg:block">{t("subjectsNote")}</p>
          </div>
          <ul className="sheet px-5 py-4 sm:px-8 sm:py-6">
            {subjects.map((s) => (
              <li key={s.id} className="flex items-baseline gap-3 py-2.5 sm:text-[1.1rem]">
                <span className={s.mandatory ? "font-semibold" : undefined}>{pickText(s, "name", locale)}</span>
                <span aria-hidden className="min-w-6 flex-1 border-b-2 border-dotted border-dash" />
                <span className={cn("shrink-0 text-sm", s.mandatory ? "font-bold text-pen" : "text-muted-foreground")}>
                  {s.mandatory ? t("mandatory") : t("profile")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ИИ-ментор: синяя обложка с листком-памяткой */}
      <section aria-labelledby="mentor-title">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <div className="grid gap-10 bg-notebook p-7 text-notebook-foreground sm:p-10 lg:grid-cols-[1.25fr_1fr] lg:p-12">
            <div>
              <h2 id="mentor-title" className="text-[2rem] leading-tight sm:text-[2.6rem]">{t("mentorTitle")}</h2>
              <p className="mt-4 max-w-xl text-lg leading-8 text-notebook-muted">{t("mentorText")}</p>
            </div>
            <ul className="sticker tape space-y-4 self-center bg-st-butter p-6 pt-8 text-[1.05rem] lg:rotate-1">
              {(["sources", "lang", "honest"] as const).map((k) => (
                <li key={k} className="flex items-start gap-3 font-semibold">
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

      {/* Частые вопросы: один лист, вопросы разделены пунктиром */}
      {settings.faq.length > 0 && (
        <Section id="faq" title={t("faqTitle")}>
          <Accordion className="sheet max-w-3xl px-5 sm:px-8">
            {settings.faq.map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="border-dashed border-dash not-last:border-b">
                <AccordionTrigger className="items-center gap-4 py-5 text-base font-bold hover:no-underline sm:text-lg **:data-[slot=accordion-trigger-icon]:hidden">
                  {pickText(f, "q", locale)}
                  <Plus aria-hidden className="ml-auto size-5 shrink-0 text-pen transition-transform group-aria-expanded/accordion-trigger:rotate-45" strokeWidth={2.5} />
                </AccordionTrigger>
                <AccordionContent>
                  <p className="pb-5 text-base leading-7 whitespace-pre-line text-muted-foreground">{pickText(f, "a", locale)}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>
      )}

      {/* Обратная связь: лист с формой и стикеры с контактами */}
      <section id="feedback" aria-labelledby="feedback-title" className="scroll-mt-6">
        <div className={cn("mx-auto grid max-w-6xl items-start gap-10 px-4 py-12 sm:py-16", (hasSocials || phone) && "lg:grid-cols-[1.5fr_1fr]")}>
          <div className="sheet p-6 sm:p-10">
            <h2 id="feedback-title" className="text-[2rem] leading-tight text-ink sm:text-[2.6rem]">{t("feedbackTitle")}</h2>
            <p className="mt-3 max-w-md text-lg text-muted-foreground">{t("feedbackText")}</p>
            <div className="mt-8"><FeedbackForm /></div>
          </div>
          {(hasSocials || phone) && (
            <div className="space-y-8 lg:pt-12">
              {hasSocials && (
                <div className="sticker -rotate-1 bg-st-sky p-6">
                  <p className="font-hand text-[1.75rem] leading-none font-bold">{t("socialsTitle")}</p>
                  <div className="mt-4"><SocialLinks socials={settings.socials} variant="pill" /></div>
                </div>
              )}
              {phone && (
                <div className="sticker rotate-1 bg-st-butter p-6">
                  <p className="font-hand text-[1.75rem] leading-none font-bold">{t("contacts")}</p>
                  <a
                    href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                    className="mt-3 inline-flex items-center gap-2 text-lg font-bold underline decoration-[1.5px] underline-offset-4"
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
