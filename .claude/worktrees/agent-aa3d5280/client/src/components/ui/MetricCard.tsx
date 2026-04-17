import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  trend?: number;
  trendLabel?: string;
  icon?: React.ReactNode;
}

export function MetricCard({ title, value, trend, trendLabel, icon }: MetricCardProps) {
  const getTrendIcon = () => {
    if (trend === undefined) return null;
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-emerald-500" />;
    if (trend < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  const getTrendColor = () => {
    if (trend === undefined) return "";
    if (trend > 0) return "text-emerald-500";
    if (trend < 0) return "text-red-500";
    return "text-muted-foreground";
  };

  return (
    <Card 
      className="hover-elevate overflow-hidden" 
      data-testid={`card-metric-${title.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <CardContent className="p-5 text-center">
        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-primary/10 flex items-center justify-center">
          {icon ? (
            <div className="text-primary">{icon}</div>
          ) : (
            <span className="text-lg font-bold text-primary">
              {typeof value === "number" ? value : String(value).replace(/[^0-9]/g, "") || value}
            </span>
          )}
        </div>
        <div className="text-2xl font-bold tracking-tight" data-testid="text-metric-value">
          {value}
        </div>
        <div className="text-sm font-medium text-muted-foreground mt-1">{title}</div>
        {(trend !== undefined || trendLabel) && (
          <div className="flex items-center justify-center gap-1 mt-1.5">
            {getTrendIcon()}
            <span className={`text-xs font-semibold ${getTrendColor()}`}>
              {trend !== undefined && `${trend > 0 ? "+" : ""}${trend}%`}
              {trendLabel && ` ${trendLabel}`}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
