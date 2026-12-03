"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { answerAction, finishAttemptAction } from "@/app/actions/learning";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Markdown } from "./markdown";
import { OptionList } from "./option-list";

export type RunQuestion = {
  id: string;
  type: "SINGLE" | "MULTIPLE";
  text: string;
  options: string[];
  isDemo: boolean;
  kkMissing: boolean;
  correct?: number[];
  explanation?: string;
};

type Checked = { correct: number[]; isCorrect: boolean; points: number; explanation: string; selected: number[] };

export function QuizRunner({ attemptId, questions, initialAnswers }: { attemptId: string; questions: RunQuestion[]; initialAnswers: Record<string, number[]> }) {
  const t = useTranslations();
  const router = useRouter();
  const [idx, setIdx] = useState(() => Math.max(0, questions.findIndex((q) => !q.correct)));
  const [sel, setSel] = useState<Record<string, number[]>>(initialAnswers);
  const [checked, setChecked] = useState<Record<string, Checked>>(() =>
    Object.fromEntries(
      questions
        .filter((q) => q.correct)
        .map((q) => {
          const s = initialAnswers[q.id] ?? [];
          const ok = s.length === q.correct!.length && s.every((x) => q.correct!.includes(x));
          return [q.id, { correct: q.correct!, isCorrect: ok, points: 0, explanation: q.explanation ?? "", selected: s }];
        }),
    ),
  );
  const [pending, start] = useTransition();
  const q = questions[idx];
  const c = checked[q.id];
  const all = questions.every((x) => checked[x.id]);

  const check = () =>
    start(async () => {
      const res = await answerAction(attemptId, q.id, sel[q.id] ?? []);
      if (res.ok) setChecked((m) => ({ ...m, [q.id]: res.data }));
      else toast.error(t(`errors.${res.error}`));
    });

  const finish = () =>
    start(async () => {
      const res = await finishAttemptAction(attemptId);
      if (res.ok) router.push(`/student/result/${attemptId}`);
      else toast.error(t(`errors.${res.error}`));
    });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <nav aria-label={t("student.question", { n: idx + 1, total: questions.length })} className="flex flex-wrap gap-2">
        {questions.map((x, i) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setIdx(i)}
            aria-current={i === idx ? "step" : undefined}
            aria-label={t("student.question", { n: i + 1, total: questions.length })}
            className={cn(
              "grid size-9 place-items-center rounded-full border-2 text-sm font-bold tabular-nums focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none",
              checked[x.id]?.isCorrect && "border-success bg-success text-background",
              checked[x.id] && !checked[x.id].isCorrect && "border-destructive bg-destructive text-background",
              !checked[x.id] && (i === idx ? "border-pen bg-card text-pen" : "border-dashed border-input bg-card text-muted-foreground hover:border-ink"),
              checked[x.id] && i === idx && "ring-2 ring-pen ring-offset-2 ring-offset-background",
            )}
          >
            {i + 1}
          </button>
        ))}
      </nav>

      <article className="sheet page-margin space-y-6 py-6 pr-5 pl-12 sm:py-10 sm:pr-10 sm:pl-16">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="font-hand text-[1.5rem] leading-none text-pen">
            {t("student.question", { n: idx + 1, total: questions.length })} · {q.type === "MULTIPLE" ? t("student.multipleHint") : t("student.singleHint")}
          </p>
          {q.isDemo && <Badge variant="outline">{t("student.demoBadge")}</Badge>}
        </div>
        {q.kkMissing && <p className="text-sm font-semibold text-warning">{t("common.kkMissing")}</p>}
        <div id={`q-${q.id}`}>
          <Markdown className="text-xl leading-snug font-bold text-ink sm:text-[1.6rem] [&_p]:my-2">{q.text}</Markdown>
        </div>
        <OptionList
          name={`q-${q.id}`}
          labelledBy={`q-${q.id}`}
          options={q.options}
          type={q.type}
          selected={c ? c.selected : (sel[q.id] ?? [])}
          onChange={(s) => setSel((m) => ({ ...m, [q.id]: s }))}
          correct={c?.correct}
          disabled={!!c || pending}
        />
        {c && (
          <div role="status" className="rounded-md border-2 border-dashed border-ink bg-background px-5 py-4">
            <p className={cn("flex items-center gap-2 font-hand text-[1.6rem] leading-none font-bold", c.isCorrect ? "text-success" : "text-destructive")}>
              {c.isCorrect ? <CheckCircle2 className="size-5" aria-hidden /> : <XCircle className="size-5" aria-hidden />}
              {c.isCorrect ? t("student.correct") : c.points > 0 ? t("student.partial") : t("student.wrong")}
            </p>
            {c.explanation && (
              <div className="mt-3">
                <p className="font-hand text-[1.4rem] leading-none font-bold text-ink">{t("student.explanation")}</p>
                <Markdown className="mt-1 text-base [&_p]:my-1">{c.explanation}</Markdown>
              </div>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button variant="outline" size="lg" onClick={() => setIdx(idx - 1)} disabled={idx === 0}>
            <ArrowLeft aria-hidden /> {t("common.prev")}
          </Button>
          {!c ? (
            <Button size="lg" onClick={check} disabled={pending || !(sel[q.id]?.length)} className="ml-auto">
              {t("student.check")}
            </Button>
          ) : idx < questions.length - 1 ? (
            <Button size="lg" onClick={() => setIdx(idx + 1)} className="ml-auto">
              {t("common.next")} <ArrowRight aria-hidden />
            </Button>
          ) : null}
        </div>
      </article>
      <div className="flex justify-end">
        <Button size="lg" variant={all ? "default" : "outline"} onClick={finish} disabled={pending}>
          {t("student.finish")}
        </Button>
      </div>
    </div>
  );
}
