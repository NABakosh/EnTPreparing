import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-32 w-full rounded-2xl border-2 border-border" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-40 rounded-2xl border-2 border-border" />
        <Skeleton className="h-40 rounded-2xl border-2 border-border" />
      </div>
    </div>
  );
}
