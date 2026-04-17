import { Badge } from "@/components/ui/badge";
import { Link2, Database, GitMerge } from "lucide-react";

type StorageLocation = "on_chain" | "off_chain" | "hybrid";

interface StorageLocationBadgeProps {
  location: StorageLocation;
}

const locationConfig: Record<StorageLocation, { icon: typeof Link2; label: string; className: string }> = {
  on_chain: { 
    icon: Link2, 
    label: "On-Chain", 
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" 
  },
  off_chain: { 
    icon: Database, 
    label: "Off-Chain", 
    className: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" 
  },
  hybrid: { 
    icon: GitMerge, 
    label: "Hybrid", 
    className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" 
  },
};

export function StorageLocationBadge({ location }: StorageLocationBadgeProps) {
  const config = locationConfig[location];
  const Icon = config.icon;

  return (
    <Badge 
      variant="outline" 
      className={`${config.className} border-0 gap-1`}
      data-testid={`badge-location-${location}`}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
