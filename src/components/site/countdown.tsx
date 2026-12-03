"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 60000));
  return { days: Math.floor(total / 1440), hours: Math.floor((total % 1440) / 60), minutes: total % 60 };
}

const UNITS = [
  { k: "days", tone: "bg-st-lilac -rotate-2" },
  { k: "hours", tone: "bg-st-sky rotate-1" },
  { k: "minutes", tone: "bg-st-butter -rotate-1" },
] as const;

/** Обратный отсчёт до ҰБТ: подпись от руки и три стикера с цифрами. */
export function Countdown({ target, dateLabel }: { target: string; dateLabel: string }) {
  const t = useTranslations("landing");
  const targetMs = Date.parse(target);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  const passed = now !== null && targetMs <= now;
  const p = parts(now === null ? 0 : targetMs - now);
  return (
    <div>
      <h2 className="font-hand text-[2rem] leading-none font-bold text-pen">{t("countdownTitle")}</h2>
      {passed ? (
        <p className="mt-5 text-lg font-bold">{t("countdownPassed")}</p>
      ) : (
        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4" aria-live="polite">
          {UNITS.map(({ k, tone }) => (
            <div key={k} className={cn("sticker px-1 py-3 text-center motion-reduce:rotate-0 sm:py-4", tone)}>
              <div className="font-heading text-4xl leading-none font-black tabular-nums sm:text-5xl">
                {now === null ? "–" : String(p[k]).padStart(2, "0")}
              </div>
              <div className="mt-1.5 text-sm font-bold">{t(k)}</div>
            </div>
          ))}
        </div>
      )}
      <p className="mt-5 text-sm font-semibold text-muted-foreground">{t("countdownDate", { date: dateLabel })}</p>
    </div>
  );
}
