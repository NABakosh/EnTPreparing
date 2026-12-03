import { cn } from "@/lib/utils";

/** Нативный select: лучше всего работает на телефонах и с экранными дикторами. */
export function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-lg border-[1.5px] border-input bg-card px-3.5 text-sm font-medium outline-none hover:border-ink focus-visible:border-ink focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}
