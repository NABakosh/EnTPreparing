import { getLocale, getTranslations } from "next-intl/server";
import { CheckCircle2, XCircle } from "lucide-react";
import type { Locale } from "@/config/site";
import { fmtDate, fmtDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { attemptResult } from "@/server/services/attempts";
import { Markdown } from "./markdown";
import { OptionList } from "./option-list";

type Result = NonNullable<Awaited<ReturnType<typeof attemptResult>>>;

export async function ResultView({ result, threshold, actions }: { result: Result; threshold: number; actions?: React.ReactNode }) {
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const a = result.attempt;
  const pct = a.maxScore ? Math.round((a.score / a.maxScore) * 100) : 0;
  const passed = pct >= threshold;
  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <div className={cn("grid items-start gap-7", result.sections.length > 1 && "lg:grid-cols-[1.15fr_1fr]")}>
        <section className="sheet p-6 sm:p-9">
          <p className="text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
            {t(`student.kinds.${a.kind}`)}{a.finishedAt ? ` · ${fmtDate(a.finishedAt, locale, true)}` : ""}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-9 gap-y-5 pl-4">
            {/* балл обведён красной ручкой, как оценка учителя */}
            <p className="pen-circle font-hand text-[4.5rem] leading-none font-bold text-pen tabular-nums">{a.score}</p>
            <div className="space-y-1">
              <p className="text-[1.35rem] leading-tight font-extrabold text-ink">{t("student.score", { score: a.score, max: a.maxScore })}</p>
              <p className="text-muted-foreground">{t("student.correctCount", { correct: a.correctCount, total: a.total })}</p>
              <p className="text-muted-foreground">{t("student.time", { time: fmtDuration(a.durationSec ?? 0) })}</p>
            </div>
          </div>
          <p className="mt-6 -rotate-1 font-hand text-[1.9rem] leading-none text-pen">{pct}%</p>
          {a.kind === "TOPIC" && (
            <p role="status" className={cn("mt-5 inline-flex items-center gap-2 rounded-md border-2 border-dashed px-4 py-2 font-bold", passed ? "border-success text-success" : "border-warning text-warning")}>
              {passed ? <CheckCircle2 className="size-5" aria-hidden /> : <XCircle className="size-5" aria-hidden />}
              {passed ? t("student.passed") : t("student.notPassed", { pct: threshold })}
            </p>
          )}
          {actions && <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div>}
        </section>

        {result.sections.length > 1 && (
          <section className="sheet p-6 sm:p-8">
            <h2 className="mb-3 text-[1.3rem] font-bold tracking-tight">{t("student.subjectsCol")}</h2>
            <ul>
              {result.sections.map((s) => (
                <li key={s.key} className="flex items-baseline justify-between gap-3 border-b border-dashed border-dash py-3.5">
                  <span>{s.name}</span>
                  <span className="font-bold whitespace-nowrap tabular-nums">{s.score} / {s.max}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <section className="space-y-4">
        <h2 className="text-[1.6rem] text-ink">{t("student.review")}</h2>
        {result.questions.map((q, i) => (
          <details key={q.id} className="group sheet-row" open={!q.isCorrect && result.questions.length <= 20}>
            <summary className="flex cursor-pointer items-start gap-3 p-4">
              {q.isCorrect ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-label={t("student.correct")} /> : <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-label={t("student.wrong")} />}
              <span className="w-7 shrink-0 pt-px text-sm font-bold text-muted-foreground tabular-nums">{i + 1}.</span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-semibold group-open:line-clamp-none">{q.text.replace(/[`*#>]/g, "").split("\n").filter(Boolean).at(-1)}</span>
              </span>
              <span className="text-sm font-bold tabular-nums">{q.points}/{q.maxPoints}</span>
            </summary>
            <div className="space-y-3 border-t border-dashed border-dash p-4">
              <Markdown>{q.text}</Markdown>
              <OptionList name={`r-${q.id}`} options={q.options} type={q.type} selected={q.selected} correct={q.correct} disabled />
              {!q.selected.length && <p className="text-sm text-muted-foreground">{t("student.noAnswer")}</p>}
              {q.explanation && (
                <div className="border-l-2 border-pen bg-background py-3 pr-3 pl-4 text-sm">
                  <span className="font-semibold">{t("student.explanation")}: </span>
                  <Markdown className="text-sm [&_p]:my-1">{q.explanation}</Markdown>
                </div>
              )}
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}
