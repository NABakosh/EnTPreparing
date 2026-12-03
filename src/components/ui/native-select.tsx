import { cn } from "@/lib/utils";

/** Нативный select: лучше всего работает на телефонах и с экранными дикторами. */
export function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-[10px] border-2 border-input bg-card px-3.5 text-sm font-semibold outline-none hover:border-line focus-visible:border-line focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}
