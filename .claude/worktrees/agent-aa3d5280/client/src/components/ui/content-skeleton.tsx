import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface ContentSkeletonProps {
  cards?: number;
  rows?: number;
  columns?: number;
  className?: string;
}

export function ContentSkeleton({
  cards = 3,
  rows = 5,
  columns = 4,
  className,
}: ContentSkeletonProps) {
  return (
    <div className={className || "space-y-4"} data-testid="loading-skeleton">
      <div className={`grid grid-cols-1 ${cards <= 3 ? "md:grid-cols-3" : "md:grid-cols-4"} gap-4`}>
        {Array.from({ length: cards }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-5 w-10 mb-2" />
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-4">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex gap-4 py-3">
              {Array.from({ length: columns }).map((_, j) => (
                <Skeleton key={j} className="h-4 w-24" />
              ))}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
