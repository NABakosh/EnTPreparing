import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { fmtDate, fmtDuration } from "@/lib/format";
import type { StudentStats } from "@/server/services/stats";
import { Bar } from "./bar";
import { PctBars, ScoreLine } from "./charts";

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

      <section className="sheet p-5 sm:p-7">
        <h2 className="mb-4 text-[1.3rem] font-bold tracking-tight">{t("student.examDynamics")}</h2>
        {stats.exams.length ? (
          <>
            <ScoreLine data={stats.exams.map((e) => ({ label: fmtDate(e.date, locale).replace(/\s?\d{4}.*$/, ""), score: e.score }))} max={maxExam} valueLabel={t("student.resultTitle")} />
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
