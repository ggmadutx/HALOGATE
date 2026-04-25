import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface RoundedStatCardProps {
  label: string;
  value: string | number;
  href?: string;
  icon?: LucideIcon;
  color?: string;
  bgColor?: string;
  subtitle?: string;
  testId?: string;
  isLoading?: boolean;
}

export function RoundedStatCard({
  label,
  value,
  href,
  icon: Icon,
  color = "text-primary",
  bgColor = "bg-primary/10",
  subtitle,
  testId,
  isLoading = false,
}: RoundedStatCardProps) {
  const content = (
    <Card
      className={cn(
        "overflow-visible transition-shadow duration-200",
        href && "hover-elevate cursor-pointer hover:shadow-md",
      )}
      data-testid={testId || `stat-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <CardContent className="p-4">
        {isLoading ? (
          <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-full shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full ${bgColor} flex items-center justify-center shrink-0`}
            >
              {Icon ? (
                <Icon className={`w-4 h-4 ${color}`} />
              ) : (
                <span className={`text-sm font-bold ${color}`}>
                  {typeof value === "number"
                    ? value
                    : String(value).replace(/[^0-9]/g, "") || value}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className={`text-xl font-bold leading-tight ${color}`}>{value}</div>
              <div className="text-xs font-medium text-muted-foreground truncate">{label}</div>
              {subtitle && (
                <div className="text-[10px] text-muted-foreground mt-0.5 truncate">{subtitle}</div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}

interface StatGridProps {
  children: React.ReactNode;
  columns?: 2 | 3 | 4 | 5 | 6;
}

export function StatGrid({ children, columns = 4 }: StatGridProps) {
  const colClasses = {
    2: "grid-cols-2",
    3: "grid-cols-2 sm:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-4",
    5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
    6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
  };

  return <div className={`grid ${colClasses[columns]} gap-4`}>{children}</div>;
}
