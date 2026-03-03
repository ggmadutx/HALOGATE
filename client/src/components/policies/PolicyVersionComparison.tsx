import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import * as Diff from "diff";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { GitBranch, Calendar, User, ArrowRight, X } from "lucide-react";
import { format } from "date-fns";

interface PolicyVersion {
  id: string;
  policyId: string;
  version: string;
  previousContent?: string;
  newContent?: string;
  changeType: string;
  author: string;
  createdAt: string;
  summary?: string;
}

interface Policy {
  id: string;
  title: string;
  content?: string;
  version: string;
  updatedAt?: string;
}

interface PolicyVersionComparisonProps {
  policyId: string;
  policyTitle: string;
  currentVersion: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PolicyVersionComparison({
  policyId,
  policyTitle,
  currentVersion,
  open,
  onOpenChange,
}: PolicyVersionComparisonProps) {
  const [leftVersionId, setLeftVersionId] = useState<string>("current");
  const [rightVersionId, setRightVersionId] = useState<string>("");

  // Fetch policy (current version)
  const { data: policy, isLoading: policyLoading } = useQuery<Policy>({
    queryKey: [`/api/policies/${policyId}`],
    enabled: open,
  });

  // Fetch version history
  const { data: versions = [], isLoading: versionsLoading } = useQuery<PolicyVersion[]>({
    queryKey: [`/api/policy-version-history`, { policyId }],
    enabled: open,
  });

  // Filter versions for this specific policy
  const policyVersions = versions.filter((v) => v.policyId === policyId);

  const isLoading = policyLoading || versionsLoading;

  // Get content for a specific version
  const getVersionContent = (versionId: string): { content: string; version: string; author: string; date: string } | null => {
    if (versionId === "current" && policy) {
      return {
        content: policy.content || "",
        version: policy.version || currentVersion,
        author: "Current",
        date: policy.updatedAt || new Date().toISOString(),
      };
    }

    const version = policyVersions.find((v) => v.id === versionId);
    if (version) {
      return {
        content: version.newContent || version.previousContent || "",
        version: version.version,
        author: version.author,
        date: version.createdAt,
      };
    }

    return null;
  };

  const leftVersion = getVersionContent(leftVersionId);
  const rightVersion = getVersionContent(rightVersionId);

  // Calculate diff
  const diffLines = leftVersion && rightVersion
    ? Diff.diffLines(leftVersion.content, rightVersion.content)
    : [];

  // Calculate statistics
  const stats = diffLines.reduce(
    (acc, part) => {
      const lineCount = part.value.split("\n").length - 1;
      if (part.added) acc.added += lineCount;
      if (part.removed) acc.removed += lineCount;
      if (!part.added && !part.removed) acc.unchanged += lineCount;
      return acc;
    },
    { added: 0, removed: 0, unchanged: 0 }
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            Compare Policy Versions
          </DialogTitle>
          <DialogDescription>{policyTitle}</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <div className="flex gap-4">
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 flex-1" />
            </div>
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Version Selectors */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Base Version</label>
                <Select value={leftVersionId} onValueChange={setLeftVersionId}>
                  <SelectTrigger data-testid="select-base-version">
                    <SelectValue placeholder="Select base version" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current">
                      <div className="flex items-center gap-2">
                        <Badge variant="default">Current</Badge>
                        <span>v{currentVersion}</span>
                      </div>
                    </SelectItem>
                    {policyVersions.map((version) => (
                      <SelectItem key={version.id} value={version.id}>
                        <div className="flex items-center gap-2">
                          <span>v{version.version}</span>
                          <span className="text-xs text-muted-foreground">
                            ({format(new Date(version.createdAt), "MMM d, yyyy")})
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Compare Version</label>
                <Select value={rightVersionId} onValueChange={setRightVersionId}>
                  <SelectTrigger data-testid="select-compare-version">
                    <SelectValue placeholder="Select version to compare" />
                  </SelectTrigger>
                  <SelectContent>
                    {leftVersionId !== "current" && (
                      <SelectItem value="current">
                        <div className="flex items-center gap-2">
                          <Badge variant="default">Current</Badge>
                          <span>v{currentVersion}</span>
                        </div>
                      </SelectItem>
                    )}
                    {policyVersions
                      .filter((v) => v.id !== leftVersionId)
                      .map((version) => (
                        <SelectItem key={version.id} value={version.id}>
                          <div className="flex items-center gap-2">
                            <span>v{version.version}</span>
                            <span className="text-xs text-muted-foreground">
                              ({format(new Date(version.createdAt), "MMM d, yyyy")})
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {leftVersion && rightVersion ? (
              <>
                {/* Version Info Header */}
                <div className="grid grid-cols-2 gap-4 p-3 rounded-lg bg-muted/30 border">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">v{leftVersion.version}</Badge>
                      <span className="text-sm font-medium">Base</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <User className="h-3 w-3" />
                      {leftVersion.author}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(leftVersion.date), "PPp")}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">v{rightVersion.version}</Badge>
                      <span className="text-sm font-medium">Compare</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <User className="h-3 w-3" />
                      {rightVersion.author}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(rightVersion.date), "PPp")}
                    </div>
                  </div>
                </div>

                {/* Diff Statistics */}
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-muted-foreground">Changes:</span>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-500/10 text-green-600">
                      +{stats.added} lines
                    </Badge>
                    <Badge className="bg-red-500/10 text-red-600">
                      -{stats.removed} lines
                    </Badge>
                    <Badge variant="outline">{stats.unchanged} unchanged</Badge>
                  </div>
                </div>

                <Separator />

                {/* Diff View */}
                <ScrollArea className="h-[400px] w-full rounded-md border">
                  <div className="p-4 font-mono text-sm">
                    {diffLines.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        No differences found between these versions.
                      </div>
                    ) : (
                      diffLines.map((part, index) => {
                        const bgColor = part.added
                          ? "bg-green-500/10 border-l-4 border-green-500/50"
                          : part.removed
                          ? "bg-red-500/10 border-l-4 border-red-500/50"
                          : "bg-background";

                        const textColor = part.added
                          ? "text-green-700 dark:text-green-400"
                          : part.removed
                          ? "text-red-700 dark:text-red-400"
                          : "text-foreground";

                        const prefix = part.added ? "+ " : part.removed ? "- " : "  ";

                        return (
                          <div
                            key={index}
                            className={`${bgColor} ${textColor} px-4 py-1 whitespace-pre-wrap`}
                            data-testid={`diff-line-${part.added ? "added" : part.removed ? "removed" : "unchanged"}`}
                          >
                            {part.value.split("\n").map((line, lineIdx) => (
                              <div key={lineIdx}>
                                {line ? `${prefix}${line}` : ""}
                              </div>
                            ))}
                          </div>
                        );
                      })
                    )}
                  </div>
                </ScrollArea>
              </>
            ) : (
              <div className="text-center text-muted-foreground py-8 border rounded-lg">
                <GitBranch className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p>Select two versions to compare</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                <X className="h-4 w-4 mr-2" />
                Close
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
