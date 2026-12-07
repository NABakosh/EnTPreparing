import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

/** Мини-график «ручкой» по недельным процентам (null — неделя без достаточных данных, линия её пропускает). */
export function Sparkline({ points, className }: { points: (number | null)[]; className?: string }) {
  const W = 96;
  const H = 28;
  const P = 3;
  const n = points.length;
  const xy = points
    .map((p, i) => (p === null ? null : [n > 1 ? P + (i * (W - 2 * P)) / (n - 1) : W / 2, H - P - (p / 100) * (H - 2 * P)] as const))
    .filter((v): v is readonly [number, number] => v !== null);
  if (!xy.length) return <span aria-hidden className={cn("inline-block h-7 w-24", className)} />;
  const last = xy.at(-1)!;
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className={cn("h-7 w-24 shrink-0 overflow-visible", className)}>
      <line x1={0} x2={W} y1={H / 2} y2={H / 2} stroke="var(--border)" strokeDasharray="3 3" />
      {xy.length > 1 && <polyline points={xy.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="var(--pen)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />}
      <circle cx={last[0]} cy={last[1]} r={3} fill="var(--pen)" />
    </svg>
  );
}

/**
 * Изменение % верных (в процентных пунктах): стрелка + число + подпись для экранного диктора,
 * цвет не единственный носитель смысла.
 */
export function Delta({ value, srLabel, className }: { value: number | null; srLabel: string; className?: string }) {
  if (value === null)
    return (
      <span className={cn("text-muted-foreground", className)} title={srLabel}>
        —<span className="sr-only">{srLabel}</span>
      </span>
    );
  const Icon = value > 0 ? TrendingUp : value < 0 ? TrendingDown : Minus;
  const tone = value > 0 ? "text-success" : value < 0 ? "text-destructive" : "text-muted-foreground";
  return (
    <span className={cn("inline-flex items-center gap-1 font-semibold whitespace-nowrap tabular-nums", tone, className)}>
      <Icon aria-hidden className="size-4" strokeWidth={2.5} />
      <span aria-hidden>{value > 0 ? `+${value}%` : value < 0 ? `−${Math.abs(value)}%` : "0%"}</span>
      <span className="sr-only">{srLabel}</span>
    </span>
  );
}
