"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Cloud, CloudOff, Loader2, Timer } from "lucide-react";
import { finishAttemptAction } from "@/app/actions/learning";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Markdown } from "./markdown";
import { OptionList } from "./option-list";

export type ExamQuestion = { id: string; section: string; type: "SINGLE" | "MULTIPLE"; text: string; options: string[]; isDemo: boolean; kkMissing: boolean };
type Section = { key: string; name: string };

const AUTOSAVE_MS = 5000;

function fmtLeft(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}:${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function ExamRunner({
  attemptId,
  questions,
  sections,
  initialAnswers,
  deadline,
  serverNow,
}: {
  attemptId: string;
  questions: ExamQuestion[];
  sections: Section[];
  initialAnswers: Record<string, number[]>;
  deadline: string;
  serverNow: string;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [answers, setAnswers] = useState(initialAnswers);
  const [idx, setIdx] = useState(0);
  const [flags, setFlags] = useState<Set<string>>(new Set());
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [finishing, startFinish] = useTransition();
  const dirty = useRef<Record<string, number[]>>({});
  const finishedRef = useRef(false);
  // смещение часов клиента относительно сервера
  const [offset] = useState(() => Date.parse(serverNow) - Date.now());
  const deadlineMs = Date.parse(deadline);
  const [left, setLeft] = useState(() => deadlineMs - (Date.parse(serverNow)));
  const flagsKey = `exam-flags-${attemptId}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(flagsKey);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- восстановление из localStorage после монтирования
      if (raw) setFlags(new Set(JSON.parse(raw) as string[]));
    } catch {}
  }, [flagsKey]);

  const inflight = useRef<Promise<boolean> | null>(null);
  const flushOnce = useCallback(async (): Promise<boolean> => {
    const patch = dirty.current;
    if (!Object.keys(patch).length) return true;
    dirty.current = {};
    setSaveState("saving");
    try {
      const res = await fetch(`/api/exam/${attemptId}/answers`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers: patch }),
        keepalive: true,
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        if (data.error === "time_over" || data.error === "attempt_finished") {
          finishedRef.current = true;
          router.replace(`/student/result/${attemptId}`);
          return false;
        }
        throw new Error(data.error ?? "save");
      }
      setSaveState("saved");
      return true;
    } catch {
      dirty.current = { ...patch, ...dirty.current };
      setSaveState("error");
      return false;
    }
  }, [attemptId, router]);

  /** Сохранения идут строго по одному, чтобы не перезаписать друг друга. */
  const flush = useCallback(async (): Promise<boolean> => {
    while (inflight.current) await inflight.current;
    const p = flushOnce();
    inflight.current = p;
    try {
      return await p;
    } finally {
      inflight.current = null;
    }
  }, [flushOnce]);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    startFinish(async () => {
      const saved = await flush();
      if (!saved && !finishedRef.current) {
        // не завершаем, пока ответы не сохранены (кроме истечения времени — сервер сам примет последние сохранённые)
        if (Date.now() + offset < deadlineMs) {
          toast.error(t("exam.saveError"));
          return;
        }
      }
      if (finishedRef.current) return;
      const res = await finishAttemptAction(attemptId);
      if (res.ok) {
        finishedRef.current = true;
        try { localStorage.removeItem(flagsKey); } catch {}
        router.replace(`/student/result/${attemptId}`);
      } else toast.error(t(`errors.${res.error}`));
    });
  }, [attemptId, flagsKey, flush, router, t, offset, deadlineMs]);

  // таймер + автозавершение
  useEffect(() => {
    const id = setInterval(() => {
      const l = deadlineMs - (Date.now() + offset);
      setLeft(l);
      if (l <= 0 && !finishedRef.current) {
        toast.info(t("exam.timeUp"));
        finish();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [deadlineMs, offset, finish, t]);

  // автосохранение
  useEffect(() => {
    const id = setInterval(() => void flush(), AUTOSAVE_MS);
    const onHide = () => { if (document.visibilityState === "hidden") void flush(); };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("online", flush);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("online", flush);
    };
  }, [flush]);

  const q = questions[idx];
  const setAnswer = (sel: number[]) => {
    setAnswers((a) => ({ ...a, [q.id]: sel }));
    dirty.current[q.id] = sel;
    setSaveState("saving");
  };
  const toggleFlag = () => {
    setFlags((f) => {
      const n = new Set(f);
      if (n.has(q.id)) n.delete(q.id);
      else n.add(q.id);
      try { localStorage.setItem(flagsKey, JSON.stringify([...n])); } catch {}
      return n;
    });
  };
  const answeredCount = questions.filter((x) => answers[x.id]?.length).length;
  const sectionName = sections.find((s) => s.key === q.section)?.name ?? "";
  const lowTime = left < 10 * 60_000;

  return (
    <div className="space-y-5">
      {/* Синяя полоса, как обложка тетради: таймер, сохранение, завершение */}
      <div className="sticky top-[138px] z-30 flex flex-wrap items-center gap-x-5 gap-y-2 bg-notebook px-4 py-3 text-notebook-foreground shadow-paper sm:px-6 lg:top-4">
        <div className="min-w-0">
          <p className="font-hand text-[1.5rem] leading-none text-marker">{t("exam.title")}</p>
          <p className="mt-0.5 text-sm text-notebook-muted">{t("exam.answered", { count: answeredCount, total: questions.length })}</p>
        </div>
        <div
          className={cn("flex items-center gap-2.5 text-[1.75rem] leading-none font-extrabold tabular-nums sm:mx-auto sm:text-[2rem]", lowTime && "rounded-lg bg-st-rose px-2.5 py-1 text-note-ink")}
          role="timer"
          aria-label={t("exam.timeLeft")}
        >
          <Timer className={cn("size-6", lowTime ? "text-note-ink" : "text-marker")} aria-hidden />
          {fmtLeft(left)}
        </div>
        <div className="ml-auto flex items-center gap-4">
          <span className="hidden items-center gap-1.5 text-sm text-notebook-muted sm:flex" aria-live="polite">
            {saveState === "saving" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : saveState === "error" ? <CloudOff className="size-4 text-st-peach" aria-hidden /> : <Cloud className="size-4" aria-hidden />}
            {saveState === "saving" ? t("exam.saving") : saveState === "error" ? t("exam.saveError") : t("exam.saved")}
          </span>
          <Button variant="secondary" onClick={() => setConfirmOpen(true)} disabled={finishing}>{t("exam.finish")}</Button>
        </div>
        <span className="flex w-full items-center gap-1.5 text-xs text-notebook-muted sm:hidden" aria-hidden>
          {saveState === "saving" ? t("exam.saving") : saveState === "error" ? t("exam.saveError") : t("exam.saved")}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          {/* Разделы — закладки над листом */}
          <div className="-mb-px flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
            {sections.map((s) => {
              const first = questions.findIndex((x) => x.section === s.key);
              const inSec = questions.filter((x) => x.section === s.key);
              const done = inSec.filter((x) => answers[x.id]?.length).length;
              const current = q.section === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setIdx(first)}
                  aria-current={current ? "true" : undefined}
                  className={cn(
                    "relative shrink-0 rounded-t-lg border border-b-0 px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none",
                    current ? "z-10 border-2 border-b-0 border-ink bg-card text-ink" : "border-border bg-secondary text-foreground/80 hover:text-foreground",
                  )}
                >
                  {s.name} <span className={cn("ml-1 tabular-nums", current ? "text-pen" : "text-muted-foreground")}>{done}/{inSec.length}</span>
                </button>
              );
            })}
          </div>
          <article className="sheet space-y-6 rounded-none border-2 border-ink p-5 sm:p-9">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="font-bold text-muted-foreground">
                {t("student.question", { n: idx + 1, total: questions.length })} <span className="font-normal">· {sectionName}</span>
              </p>
              <p className="font-hand text-[1.4rem] leading-none text-pen">{q.type === "MULTIPLE" ? t("student.multipleHint") : t("student.singleHint")}</p>
            </div>
            {q.isDemo && <Badge variant="outline">{t("student.demoBadge")}</Badge>}
            {q.kkMissing && <p className="text-sm font-semibold text-warning">{t("common.kkMissing")}</p>}
            <div id={`eq-${q.id}`}><Markdown className="text-xl leading-snug font-bold text-ink sm:text-[1.5rem] [&_p]:my-2">{q.text}</Markdown></div>
            <OptionList name={`eq-${q.id}`} labelledBy={`eq-${q.id}`} options={q.options} type={q.type} selected={answers[q.id] ?? []} onChange={setAnswer} disabled={finishing} />
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button variant="outline" size="lg" onClick={() => setIdx(idx - 1)} disabled={idx === 0}><ArrowLeft aria-hidden />{t("common.prev")}</Button>
              <Button
                variant="outline"
                size="lg"
                className={cn("border-dashed", flags.has(q.id) && "border-pen text-pen")}
                onClick={toggleFlag}
                aria-pressed={flags.has(q.id)}
              >
                {flags.has(q.id) ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
                <span className="hidden sm:inline">{flags.has(q.id) ? t("exam.unflag") : t("exam.flag")}</span>
              </Button>
              {idx < questions.length - 1 ? (
                <Button size="lg" className="ml-auto" onClick={() => setIdx(idx + 1)}>{t("common.next")}<ArrowRight aria-hidden /></Button>
              ) : (
                <Button size="lg" className="ml-auto" onClick={() => setConfirmOpen(true)}>{t("exam.finish")}</Button>
              )}
            </div>
          </article>
        </div>

        <aside className="sheet space-y-4 self-start p-5 lg:mt-[45px]" aria-label={t("exam.questionsNav")}>
          <h2 className="font-bold tracking-normal">{t("exam.questionsNav")}</h2>
          <div className="max-h-[50vh] space-y-4 overflow-y-auto lg:max-h-[60vh]">
            {sections.map((s) => (
              <div key={s.key}>
                <div className="mb-2 text-sm font-semibold text-muted-foreground">{s.name}</div>
                <div className="grid grid-cols-8 gap-2 p-1 sm:grid-cols-10 lg:grid-cols-6">
                  {questions.map((x, i) =>
                    x.section !== s.key ? null : (
                      <button
                        key={x.id}
                        type="button"
                        onClick={() => setIdx(i)}
                        aria-label={`${t("student.question", { n: i + 1, total: questions.length })}${flags.has(x.id) ? ` · ${t("exam.flagged")}` : ""}`}
                        aria-current={i === idx ? "step" : undefined}
                        className={cn(
                          "h-9 rounded-lg text-sm font-semibold tabular-nums focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none",
                          i === idx
                            ? "border-2 border-pen bg-st-butter text-note-ink"
                            : answers[x.id]?.length
                              ? "bg-primary text-primary-foreground"
                              : "border-[1.5px] border-input bg-card hover:border-ink",
                          flags.has(x.id) && "outline-2 outline-offset-2 outline-pen outline-dashed",
                        )}
                      >
                        {i + 1}
                      </button>
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-3.5 rounded-[3px] bg-primary" aria-hidden />{t("exam.legendAnswered")}</span>
            <span className="flex items-center gap-1.5"><span className="size-3.5 rounded-[3px] border-[1.5px] border-dashed border-pen" aria-hidden />{t("exam.legendFlagged")}</span>
            <span className="flex items-center gap-1.5"><span className="size-3.5 rounded-[3px] border-[1.5px] border-input" aria-hidden />{t("exam.legendEmpty")}</span>
          </div>
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogTitle>{t("exam.confirmTitle")}</DialogTitle>
          <DialogDescription>{t("exam.confirmText", { answered: answeredCount, total: questions.length })}</DialogDescription>
          {answeredCount < questions.length && <p className="text-sm font-semibold text-destructive">{t("exam.confirmUnanswered", { count: questions.length - answeredCount })}</p>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>{t("exam.confirmNo")}</Button>
            <Button onClick={finish} disabled={finishing}>{finishing ? t("common.loading") : t("exam.confirmYes")}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
