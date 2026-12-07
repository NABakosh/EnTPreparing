import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { fmtDate, fmtDayMonth, fmtDuration, fmtWeek } from "@/lib/format";
import { DYNAMICS_WEEKS } from "@/server/services/dynamics";
import type { StudentStats } from "@/server/services/stats";
import { Bar } from "./bar";
import { PctBars, ScoreLine, WeeklyCountBars, WeeklyPctLine } from "./charts";
import { Delta, Sparkline } from "./trend";

/** Общий вид статистики ученика (ученик, учитель, родитель). linkResults — показывать ссылки на разбор. */
export async function StatsView({ stats, resultHref }: { stats: StudentStats; resultHref?: (id: string) => string }) {
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const last = stats.exams.at(-1);
  const maxExam = Math.max(140, ...stats.exams.map((e) => e.max));
  const tiles = [
    { label: t("student.lastExam"), value: last ? `${last.score} / ${last.max}` : "—", tone: "bg-st-lilac -rotate-1" },
    { label: t("student.totalTime"), value: fmtDuration(stats.totalTimeSec), tone: "bg-st-sky rotate-1" },
    { label: t("student.attemptsCount"), value: String(stats.attemptsCount), tone: "bg-st-mint -rotate-[0.6deg]" },
  ];
  const dyn = stats.dynamics;
  const weekData = dyn.weeks.map((w) => ({ label: fmtWeek(w.week, locale), pct: w.pct, total: w.total }));
  const deltaLabel = (v: number | null) =>
    v === null ? t("student.dynamics.notEnough") : v > 0 ? t("student.dynamics.up", { n: v }) : v < 0 ? t("student.dynamics.down", { n: -v }) : t("student.dynamics.same");
  const fromTo = (start: number | null, now: number | null, delta: number | null) => (now === null ? "—" : delta === null ? `${now}%` : `${start}% → ${now}%`);
  const lastActive = dyn.lastAnswerAt;
  return (
    <div className="space-y-7">
      {/* три цветных стикера с главными цифрами */}
      <ul className="grid gap-6 sm:grid-cols-3">
        {tiles.map(({ label, value, tone }) => (
          <li key={label} className={`sticker px-6 py-5 ${tone}`}>
            <div className="font-hand text-[1.5rem] leading-none">{label}</div>
            <div className="mt-2.5 text-[2.1rem] leading-none font-extrabold tabular-nums">{value}</div>
          </li>
        ))}
      </ul>

      {/* Динамика обучающегося: как меняется % верных и насколько регулярно ученик занимается */}
      <section className="sheet p-5 sm:p-7" aria-labelledby="dynamics-title">
        <h2 id="dynamics-title" className="text-[1.3rem] font-bold tracking-tight">{t("student.dynamics.title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("student.dynamics.text", { weeks: DYNAMICS_WEEKS })}</p>
        {dyn.weeks.length ? (
          <>
            <dl className="mt-5 grid gap-x-6 gap-y-4 border-y border-dashed border-dash py-4 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-muted-foreground">{t("student.dynamics.accuracy")}</dt>
                <dd className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-[1.6rem] leading-none font-extrabold text-ink tabular-nums">{fromTo(dyn.start, dyn.now, dyn.delta)}</span>
                  <Delta value={dyn.delta} srLabel={deltaLabel(dyn.delta)} />
                </dd>
                <dd className="mt-1 text-xs text-muted-foreground">{t("student.dynamics.accuracyHint")}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">{t("student.dynamics.activeWeeks")}</dt>
                <dd className="mt-1 text-[1.6rem] leading-none font-extrabold text-ink tabular-nums">{t("student.dynamics.activeWeeksValue", { active: dyn.activeWeeks, total: dyn.spanWeeks })}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">{t("student.dynamics.lastActive")}</dt>
                <dd className="mt-1 text-[1.6rem] leading-none font-extrabold text-ink">{lastActive ? fmtDayMonth(lastActive, locale) : "—"}</dd>
              </div>
            </dl>

            <h3 className="mt-6 text-base font-semibold">{t("student.dynamics.pct")}</h3>
            <WeeklyPctLine data={weekData} valueLabel={t("student.dynamics.pct")} />
            <h3 className="mt-6 text-base font-semibold">{t("student.dynamics.answers")}</h3>
            <WeeklyCountBars data={weekData} valueLabel={t("student.dynamics.answers")} />
            <table className="sr-only">
              <caption>{t("student.dynamics.title")}</caption>
              <thead><tr><th>{t("student.dynamics.week")}</th><th>{t("student.dynamics.pct")}</th><th>{t("student.dynamics.answers")}</th></tr></thead>
              <tbody>{dyn.weeks.map((w, i) => <tr key={w.week}><td>{weekData[i].label}</td><td>{w.pct === null ? "—" : `${w.pct}%`}</td><td>{w.total}</td></tr>)}</tbody>
            </table>

            {dyn.subjects.length > 0 && (
              <>
                <h3 className="mt-6 text-base font-semibold">{t("student.dynamics.bySubject")}</h3>
                <ul className="mt-2 divide-y divide-dashed divide-dash">
                  {dyn.subjects.map((sub) => (
                    <li key={sub.subjectId} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                      <span className="min-w-0 flex-1 basis-40 font-medium">{sub.name}</span>
                      <Sparkline points={sub.points} />
                      <span className="text-sm tabular-nums sm:w-24 sm:text-right">{fromTo(sub.start, sub.now, sub.delta)}</span>
                      <Delta value={sub.delta} srLabel={deltaLabel(sub.delta)} className="w-16 justify-end text-sm" />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        ) : (
          <p className="mt-4 text-muted-foreground">{t("student.dynamics.empty", { weeks: DYNAMICS_WEEKS })}</p>
        )}
      </section>

      <section className="sheet p-5 sm:p-7">
        <h2 className="mb-4 text-[1.3rem] font-bold tracking-tight">{t("student.examDynamics")}</h2>
        {stats.exams.length ? (
          <>
            <ScoreLine data={stats.exams.map((e) => ({ label: fmtDayMonth(e.date, locale), score: e.score }))} max={maxExam} valueLabel={t("student.resultTitle")} />
            <table className="sr-only">
              <caption>{t("student.examDynamics")}</caption>
              <tbody>{stats.exams.map((e) => <tr key={e.id}><td>{fmtDate(e.date, locale)}</td><td>{e.score} / {e.max}</td></tr>)}</tbody>
            </table>
          </>
        ) : (
          <p className="text-muted-foreground">{t("student.noExams")}</p>
        )}
      </section>

      {stats.subjects.length > 0 && (
        <section className="sheet p-5 sm:p-7">
          <h2 className="mb-4 text-[1.3rem] font-bold tracking-tight">{t("student.bySubject")}</h2>
          <PctBars data={stats.subjects.map((s) => ({ name: s.name, pct: s.pct }))} valueLabel={t("student.bySubject")} />
          <table className="sr-only">
            <caption>{t("student.bySubject")}</caption>
            <tbody>{stats.subjects.map((s) => <tr key={s.id}><td>{s.name}</td><td>{s.pct}%</td></tr>)}</tbody>
          </table>
        </section>
      )}

      {stats.weak.length > 0 && (
        <section className="sheet p-5 sm:p-7">
          <h2 className="mb-3 text-[1.3rem] font-bold tracking-tight">{t("student.weakTitle")}</h2>
          <ul className="space-y-3">
            {stats.weak.map((w) => (
              <li key={w.id}>
                <div className="flex justify-between gap-2 text-sm"><span><span className="font-medium">{w.title}</span> · <span className="text-muted-foreground">{w.subject}</span></span><span className="font-semibold tabular-nums">{w.pct}%</span></div>
                <Bar value={w.pct} label={w.title} className="mt-1" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {stats.topics.length > 0 && (
        <section className="sheet p-5 sm:p-7">
          <h2 className="mb-3 text-[1.3rem] font-bold tracking-tight">{t("student.byTopic")}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-muted-foreground"><th className="py-2 pr-3 text-xs font-semibold">{t("student.topicCol")}</th><th className="py-2 pr-3 text-xs font-semibold">%</th><th className="py-2 text-xs font-semibold">{t("student.answersCol")}</th></tr></thead>
              <tbody>
                {stats.topics.map((tp) => (
                  <tr key={tp.id} className="border-t border-dashed border-dash">
                    <td className="py-2 pr-3"><div className="font-medium">{tp.title}</div><div className="text-xs text-muted-foreground">{tp.subject}</div></td>
                    <td className="w-32 py-2 pr-3"><div className="flex items-center gap-2"><Bar value={tp.pct} label={tp.title} /><span className="w-10 text-right tabular-nums">{tp.pct}%</span></div></td>
                    <td className="py-2 tabular-nums">{tp.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {stats.recent.length > 0 && (
        <section className="sheet p-5 sm:p-7">
          <h2 className="mb-3 text-[1.3rem] font-bold tracking-tight">{t("student.recentTitle")}</h2>
          <ul className="divide-y divide-dashed divide-dash">
            {stats.recent.map((r) => {
              const inner = (
                <>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{t(`student.kinds.${r.kind}`)}{r.topic ? `: ${r.topic}` : ""}</div>
                    <div className="text-xs text-muted-foreground">{fmtDate(r.date, locale, true)} · {fmtDuration(r.durationSec)}</div>
                  </div>
                  <div className="text-right font-semibold tabular-nums">{r.score} / {r.max}<div className="text-xs font-normal text-muted-foreground">{r.pct}%</div></div>
                </>
              );
              return (
                <li key={r.id}>
                  {resultHref ? <Link href={resultHref(r.id)} className="flex items-center gap-3 rounded-lg py-3 decoration-pen decoration-wavy decoration-[1.5px] underline-offset-[5px] hover:underline focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">{inner}</Link> : <div className="flex items-center gap-3 py-3">{inner}</div>}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
