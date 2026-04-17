import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  User,
  Calendar,
  MapPin,
  FileText,
  Hash,
  Info,
} from "lucide-react";
import type { AuditLog } from "@shared/schema";

function getActionBadgeClass(action: string): string {
  switch (action.toLowerCase()) {
    case "create":
    case "login":
      return "bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30";
    case "view":
    case "export":
      return "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30";
    case "update":
      return "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/30";
    case "delete":
    case "logout":
      return "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30";
    default:
      return "";
  }
}

interface AuditEventDetailProps {
  log: AuditLog | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AuditEventDetail({ log, open, onOpenChange }: AuditEventDetailProps) {
  if (!log) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Audit Event Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center gap-3 flex-wrap">
            <Badge
              variant="outline"
              className={`capitalize ${getActionBadgeClass(log.action)}`}
            >
              {log.action}
            </Badge>
            <span className="text-sm text-muted-foreground">
              on <span className="capitalize">{log.resourceType.replace(/_/g, " ")}</span>
            </span>
          </div>

          <Separator />

          <div className="grid gap-4">
            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Timestamp</p>
                <p className="text-sm text-muted-foreground">
                  {log.createdAt
                    ? format(new Date(log.createdAt), "MMMM d, yyyy 'at' HH:mm:ss")
                    : "Unknown"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">User</p>
                <p className="text-sm text-muted-foreground">
                  {log.userName || "System"}
                </p>
                {log.userId && (
                  <p className="text-xs text-muted-foreground font-mono mt-1">
                    ID: {log.userId}
                  </p>
                )}
              </div>
            </div>

            {log.ipAddress && (
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">IP Address</p>
                  <p className="text-sm text-muted-foreground font-mono">
                    {log.ipAddress}
                  </p>
                </div>
              </div>
            )}

            {(log.resourceId || log.resourceName) && (
              <div className="flex items-start gap-3">
                <Hash className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Resource</p>
                  {log.resourceName && (
                    <p className="text-sm text-muted-foreground">
                      {log.resourceName}
                    </p>
                  )}
                  {log.resourceId && (
                    <p className="text-xs text-muted-foreground font-mono mt-1">
                      ID: {log.resourceId}
                    </p>
                  )}
                </div>
              </div>
            )}

            {(() => {
              const details = log.details;
              if (!details || typeof details !== 'object' || Object.keys(details as object).length === 0) {
                return null;
              }
              const detailsStr = JSON.stringify(details, null, 2);
              return (
                <div className="flex items-start gap-3">
                  <Info className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium mb-2">Details</p>
                    <ScrollArea className="h-40 rounded-md border">
                      <pre className="p-3 text-xs font-mono text-muted-foreground whitespace-pre-wrap break-all">
                        {detailsStr}
                      </pre>
                    </ScrollArea>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
