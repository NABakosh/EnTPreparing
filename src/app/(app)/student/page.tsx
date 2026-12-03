import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { PlayCircle } from "lucide-react";
import { Panel } from "@/components/app/page-header";
import { Bar } from "@/components/learn/bar";
import { ProfilePicker } from "@/components/learn/profile-picker";
import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/config/site";
import { fmtDate } from "@/lib/format";
import { requirePageUser } from "@/server/auth/current";
import { pickText } from "@/server/lib/i18n-fields";
import { activeExam } from "@/server/services/attempts";
import { subjectsWithProgress } from "@/server/services/learning";
import { pairOptions } from "@/server/services/pairs";
import { getSettings } from "@/server/services/settings";
import { studentStats } from "@/server/services/stats";

export default async function StudentDashboard() {
  const user = await requirePageUser("STUDENT");
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const [subjects, settings, stats, pairs, exam] = await Promise.all([
    subjectsWithProgress(user.id),
    getSettings(),
    studentStats(user, user.id, locale),
    pairOptions(locale),
    activeExam(user.id),
  ]);
  // eslint-disable-next-line react-hooks/purity -- серверный рендер, «сейчас» нужно один раз
  const days = Math.max(0, Math.ceil((Date.parse(settings.ubtDate) - Date.now()) / 86400_000));
  const firstName = user.fullName.split(/\s+/)[1] ?? user.fullName;
  const program = subjects.filter((s) => s.inProgram);

  return (
    <div className="space-y-9">
      <div className="flex flex-wrap items-start gap-x-10 gap-y-8">
        <div className="min-w-0 flex-[1_1_420px]">
          <h1 className="text-[2.3rem] leading-tight text-ink sm:text-[2.9rem]">{t("student.hello", { name: firstName })}</h1>
          <p className="mt-2 font-hand text-[1.6rem] leading-snug text-pen sm:text-[1.75rem]">{t("student.dashboardText")}</p>
          <div className="mt-6 flex flex-wrap gap-3.5">
            {exam ? (
              <>
                <Link href={`/student/exam/${exam.id}`} className={buttonVariants({ size: "lg" })}><PlayCircle aria-hidden /> {t("student.continueExam")}</Link>
                <Link href="/student/learn" className={buttonVariants({ variant: "outline", size: "lg" })}>{t("nav.learn")}</Link>
              </>
            ) : (
              <>
                <Link href="/student/learn" className={buttonVariants({ size: "lg" })}>{t("nav.learn")}</Link>
                <Link href="/student/exam" className={buttonVariants({ variant: "outline", size: "lg" })}>{t("nav.exam")}</Link>
              </>
            )}
          </div>
        </div>
        {/* жёлтый стикер с отсчётом до ҰБТ */}
        <div className="sticker flex-[0_1_280px] rotate-2 bg-st-butter px-6 py-5">
          <div className="font-hand text-[1.55rem] leading-none">{t("student.toUbt")}</div>
          <div className="mt-2 text-[2.9rem] leading-none font-extrabold tracking-tight tabular-nums">{t("student.daysLeft", { count: days })}</div>
          <div className="mt-2 text-[0.95rem] text-muted-foreground">{fmtDate(settings.ubtDate, locale)}</div>
        </div>
      </div>

      {!user.profilePairId ? (
        <Panel title={t("student.chooseProfile")}>
          <p className="mb-4 text-sm text-muted-foreground">{t("student.chooseProfileText")}</p>
          <ProfilePicker pairs={pairs} current={null} />
        </Panel>
      ) : null}

      <div className="grid items-start gap-7 lg:grid-cols-2">
        <Panel title={t("student.progressTitle")}>
          <ul className="space-y-[18px]">
            {(program.length ? program : subjects).map((s) => (
              <li key={s.id}>
                <Link href={`/student/learn/${s.id}`} className="group block rounded-lg focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold transition-colors group-hover:text-pen">{pickText(s, "name", locale)}</span>
                    <span className="shrink-0 text-[0.95rem] text-muted-foreground">{t("student.topicsDone", { done: s.done, total: s.total })}</span>
                  </div>
                  <Bar value={s.total ? (s.done / s.total) * 100 : 0} label={pickText(s, "name", locale)} className="mt-2" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={t("student.weakTitle")}>
          {stats.weak.length ? (
            <ul className="border-b border-dashed border-dash">
              {stats.weak.map((w) => (
                <li key={w.id} className="border-t border-dashed border-dash">
                  <Link href={`/student/topic/${w.id}`} className="group flex items-center justify-between gap-4 rounded-lg py-3 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">
                    <span>
                      <span className="font-semibold transition-colors group-hover:text-pen">{w.title}</span>
                      <span className="block text-sm text-muted-foreground">{w.subject}</span>
                    </span>
                    {/* процент обведён красной ручкой, как оценка в тетради */}
                    <span className="pen-circle mr-3 shrink-0 font-hand text-[1.6rem] leading-none font-bold text-pen">{w.pct}%</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t("student.weakEmpty")}</p>
          )}
        </Panel>
      </div>
      {user.profilePairId && (
        <Panel title={t("student.profile")}>
          <ProfilePicker pairs={pairs} current={user.profilePairId} />
        </Panel>
      )}
    </div>
  );
}
