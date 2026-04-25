import { Skeleton } from "@/components/ui/skeleton";

export function TabLoadingFallback() {
  return (
    <div
      className="space-y-6 py-6 animate-in fade-in-0 duration-300"
      data-testid="tab-loading-fallback"
    >
      <div className="space-y-2">
        <Skeleton className="h-7 w-1/4 rounded-lg" />
        <Skeleton className="h-4 w-1/2 rounded-md" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}
