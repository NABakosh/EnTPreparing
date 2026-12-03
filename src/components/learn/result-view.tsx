import { getLocale, getTranslations } from "next-intl/server";
import { CheckCircle2, XCircle } from "lucide-react";
import type { Locale } from "@/config/site";
import { fmtDate, fmtDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { attemptResult } from "@/server/services/attempts";
import { Bar } from "./bar";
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
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="sheet p-6 text-center sm:p-8">
        <p className="text-sm font-semibold text-muted-foreground">{t(`student.kinds.${a.kind}`)} · {a.finishedAt ? fmtDate(a.finishedAt, locale, true) : ""}</p>
        {/* балл обведён красной ручкой, как оценка учителя */}
        <p className="mt-5 text-6xl font-black tabular-nums">
          <span className="pen-circle">{a.score}</span>
          <span className="text-2xl font-extrabold text-muted-foreground"> / {a.maxScore}</span>
        </p>
        <p className="mt-3 font-hand text-[2rem] leading-none font-bold text-pen">{pct}%</p>
        <p className="mt-3 text-sm font-semibold text-muted-foreground">
          {t("student.correctCount", { correct: a.correctCount, total: a.total })} · {t("student.time", { time: fmtDuration(a.durationSec ?? 0) })}
        </p>
        {a.kind === "TOPIC" && (
          <p role="status" className={cn("mt-5 inline-flex items-center gap-2 rounded-lg border-2 px-4 py-2 font-extrabold", passed ? "border-success bg-success/10 text-success" : "border-warning bg-warning/10 text-warning")}>
            {passed ? <CheckCircle2 className="size-5" aria-hidden /> : <XCircle className="size-5" aria-hidden />}
            {passed ? t("student.passed") : t("student.notPassed", { pct: threshold })}
          </p>
        )}
        {actions && <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">{actions}</div>}
      </section>

      {result.sections.length > 1 && (
        <section className="sheet p-5 sm:p-7">
          <h2 className="mb-4 text-lg font-extrabold">{t("student.subjectsCol")}</h2>
          <ul className="space-y-3">
            {result.sections.map((s) => (
              <li key={s.key}>
                <div className="flex justify-between gap-2 text-sm"><span className="font-bold">{s.name}</span><span className="font-extrabold tabular-nums">{s.score} / {s.max}</span></div>
                <Bar value={s.max ? (s.score / s.max) * 100 : 0} label={s.name} className="mt-1.5" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-black">{t("student.review")}</h2>
        {result.questions.map((q, i) => (
          <details key={q.id} className="group sheet-row" open={!q.isCorrect && result.questions.length <= 20}>
            <summary className="flex cursor-pointer items-start gap-3 p-4">
              {q.isCorrect ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-label={t("student.correct")} /> : <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-label={t("student.wrong")} />}
              <span className="min-w-0 flex-1">
                <span className="text-sm font-bold text-muted-foreground">{i + 1}. </span>
                <span className="line-clamp-2 font-semibold group-open:line-clamp-none">{q.text.replace(/[`*#>]/g, "").split("\n").filter(Boolean).at(-1)}</span>
              </span>
              <span className="text-sm font-extrabold tabular-nums">{q.points}/{q.maxPoints}</span>
            </summary>
            <div className="space-y-3 border-t-2 border-dashed p-4">
              <Markdown>{q.text}</Markdown>
              <OptionList name={`r-${q.id}`} options={q.options} type={q.type} selected={q.selected} correct={q.correct} disabled />
              {!q.selected.length && <p className="text-sm text-muted-foreground">{t("student.noAnswer")}</p>}
              {q.explanation && (
                <div className="rounded-r-lg border-l-4 border-pen bg-muted p-3 text-sm">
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
