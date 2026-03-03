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
        "overflow-visible h-full transition-shadow duration-200",
        href && "hover-elevate cursor-pointer hover:shadow-md"
      )}
      data-testid={testId || `stat-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <CardContent className="p-5 text-center h-full flex flex-col items-center justify-center">
        {isLoading ? (
          <>
            <Skeleton className="w-12 h-12 mx-auto mb-3 rounded-full" />
            <Skeleton className="h-8 w-16 mx-auto mb-1" />
            <Skeleton className="h-4 w-24 mx-auto" />
          </>
        ) : (
          <>
            <div className={`w-12 h-12 mx-auto mb-3 rounded-full ${bgColor} flex items-center justify-center`}>
              {Icon ? (
                <Icon className={`w-5 h-5 ${color}`} />
              ) : (
                <span className={`text-lg font-bold ${color}`}>
                  {typeof value === "number" ? value : String(value).replace(/[^0-9]/g, "") || value}
                </span>
              )}
            </div>
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-sm font-medium mt-1">{label}</div>
            {subtitle && (
              <div className="text-xs text-muted-foreground mt-0.5">{subtitle}</div>
            )}
          </>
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

  return (
    <div className={`grid ${colClasses[columns]} gap-4`}>
      {children}
    </div>
  );
}
