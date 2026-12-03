import { cn } from "@/lib/utils";

/* Рисунки «от руки» на полях тетради. Только оформление — всегда aria-hidden. */

type DoodleProps = { className?: string; strokeWidth?: number };

/** Изогнутая стрелка вправо. */
export function ArrowDoodle({ className, strokeWidth = 2.5 }: DoodleProps) {
  return (
    <svg aria-hidden viewBox="0 0 90 40" fill="none" className={cn("pointer-events-none", className)}>
      <path d="M5 31C24 10 55 5 82 20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
      <path d="M69 10.5 83 20.5 66.5 27" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Кривоватая звёздочка, как на полях. */
export function StarDoodle({ className, strokeWidth = 2.5 }: DoodleProps) {
  return (
    <svg aria-hidden viewBox="0 0 48 46" fill="none" className={cn("pointer-events-none", className)}>
      <path
        d="M24.5 4.5 29 17.2l13.6.6-10.8 8.4 3.9 13.3-11.4-7.8-11.6 7.5 4.2-13.1L6.4 18.4l13.7-.9z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Галочка ручкой — для пунктов-«дел». */
export function TickDoodle({ className, strokeWidth = 3 }: DoodleProps) {
  return (
    <svg aria-hidden viewBox="0 0 28 24" fill="none" className={cn("pointer-events-none", className)}>
      <path d="M3 13.5c2.6 1.6 4.8 4 6.6 7.3C13 12.4 17.8 6.4 25 2.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Волнистая линия-разделитель. */
export function WaveDoodle({ className, strokeWidth = 2.5 }: DoodleProps) {
  return (
    <svg aria-hidden viewBox="0 0 124 20" fill="none" preserveAspectRatio="none" className={cn("pointer-events-none", className)}>
      <path d="M2 10c10-8 20 8 30 0s20-8 30 0 20 8 30 0 20-8 30 0" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
