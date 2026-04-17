import { Badge } from "@/components/ui/badge";

type Classification = "public" | "internal" | "confidential" | "secret";

interface ClassificationBadgeProps {
  classification: Classification;
}

const classificationStyles: Record<Classification, string> = {
  public: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  internal: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  confidential: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  secret: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

export function ClassificationBadge({ classification }: ClassificationBadgeProps) {
  return (
    <Badge 
      variant="outline" 
      className={`${classificationStyles[classification]} border-0`}
      data-testid={`badge-classification-${classification}`}
    >
      {classification.charAt(0).toUpperCase() + classification.slice(1)}
    </Badge>
  );
}
