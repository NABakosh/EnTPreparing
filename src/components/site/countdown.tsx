"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 60000));
  return { days: Math.floor(total / 1440), hours: Math.floor((total % 1440) / 60), minutes: total % 60 };
}

const UNITS = ["days", "hours", "minutes"] as const;

/** Обратный отсчёт до ҰБТ, как запись в тетради: подпись от руки и крупные цифры чернилами. */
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
      <h2 className="font-hand text-[1.6rem] leading-none font-bold text-muted-foreground">{t("countdownTitle")}</h2>
      {passed ? (
        <p className="mt-3 text-lg font-bold text-ink">{t("countdownPassed")}</p>
      ) : (
        <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1" aria-live="polite">
          {UNITS.map((k) => (
            <span key={k} className="whitespace-nowrap">
              <span className="text-[2.4rem] leading-none font-extrabold text-ink tabular-nums">{now === null ? "–" : p[k]}</span>{" "}
              <span className="text-[0.95rem] text-muted-foreground">{t(k)}</span>
            </span>
          ))}
        </p>
      )}
      <p className="mt-2 text-sm text-muted-foreground">{t("countdownDate", { date: dateLabel })}</p>
    </div>
  );
}
