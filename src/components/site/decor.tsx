import { cn } from "@/lib/utils";

/* Рисунки «от руки» на полях тетради. Только оформление — всегда aria-hidden. */

type DoodleProps = { className?: string; strokeWidth?: number };

/** Галочка ручкой — для пунктов-«дел». */
export function TickDoodle({ className, strokeWidth = 3 }: DoodleProps) {
  return (
    <svg aria-hidden viewBox="0 0 28 24" fill="none" className={cn("pointer-events-none", className)}>
      <path d="M3 13.5c2.6 1.6 4.8 4 6.6 7.3C13 12.4 17.8 6.4 25 2.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
