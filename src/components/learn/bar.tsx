import { cn } from "@/lib/utils";

/** Полоска прогресса «карандашом»: обводка и штриховка. Подпись — для экранных дикторов. */
export function Bar({ value, label, className }: { value: number; label: string; className?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-label={label} className={cn("h-3.5 w-full overflow-hidden rounded-full border-2 border-line bg-card", className)}>
      <div className={cn("hatch h-full", v >= 60 ? "bg-success" : v >= 30 ? "bg-chart-1" : "bg-chart-3")} style={{ width: `${v}%` }} />
    </div>
  );
}
