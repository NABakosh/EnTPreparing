import { cn } from "@/lib/utils";

/** Полоска прогресса «карандашом»: синяя рамка и штриховка чернилами. Подпись — для экранных дикторов. */
export function Bar({ value, label, className }: { value: number; label: string; className?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-label={label} className={cn("h-3 w-full overflow-hidden rounded-[3px] border-2 border-ink", className)}>
      <div className="hatch h-full text-ink" style={{ width: `${v}%` }} />
    </div>
  );
}
