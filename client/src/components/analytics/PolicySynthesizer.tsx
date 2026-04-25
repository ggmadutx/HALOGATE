import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  FileCode,
  Sparkles,
  RefreshCw,
  Globe,
  Server,
  Database,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Send,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PolicyDraft {
  id: string;
  title: string;
  type: "privacy_policy" | "sub_processor_list" | "incident_response" | "data_retention" | "aup";
  status: "generated" | "reviewed" | "published";
  dataSourcesUsed: string[];
  coverageScore: number;
  lastUpdated: string;
  changeTrigger?: string;
  sections: number;
  frameworks: string[];
}

const POLICY_DRAFTS: PolicyDraft[] = [
  {
    id: "pol-1",
    title: "Privacy Policy",
    type: "privacy_policy",
    status: "generated",
    dataSourcesUsed: [
      "Data Inventory (23 records)",
      "AWS Ireland (eu-west-1)",
      "Supabase US (us-east-1)",
      "Stripe EU",
    ],
    coverageScore: 94,
    lastUpdated: "Auto-generated 2 hours ago",
    changeTrigger: "New CRM integration (HubSpot) detected - Sub-processor list updated",
    sections: 12,
    frameworks: ["GDPR", "NDPA", "POPIA"],
  },
  {
    id: "pol-2",
    title: "Sub-Processor List",
    type: "sub_processor_list",
    status: "generated",
    dataSourcesUsed: ["Vendor Registry (18 vendors)", "Integration Catalog", "DPA Repository"],
    coverageScore: 100,
    lastUpdated: "Auto-updated 6 hours ago",
    changeTrigger: "HubSpot added as new data processor - Privacy Notice draft updated",
    sections: 4,
    frameworks: ["GDPR Art. 28", "POPIA § 21"],
  },
  {
    id: "pol-3",
    title: "Incident Response Plan",
    type: "incident_response",
    status: "reviewed",
    dataSourcesUsed: [
      "Org Structure",
      "Incident History (14 events)",
      "Communication Channels",
      "Regulatory Contacts",
    ],
    coverageScore: 88,
    lastUpdated: "Reviewed 1 day ago",
    sections: 8,
    frameworks: ["GDPR Art. 33-34", "DORA Art. 17", "NDPA Reg. 4.1(7)"],
  },
  {
    id: "pol-4",
    title: "Data Retention Schedule",
    type: "data_retention",
    status: "published",
    dataSourcesUsed: ["Data Inventory", "Legal Basis Registry", "Jurisdictional Requirements"],
    coverageScore: 91,
    lastUpdated: "Published 5 days ago",
    sections: 6,
    frameworks: ["GDPR Art. 5(1)(e)", "POPIA § 14"],
  },
];

function getStatusBadge(status: string) {
  switch (status) {
    case "published":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
        >
          <CheckCircle2 className="w-2.5 h-2.5 mr-1" />
          Published
        </Badge>
      );
    case "reviewed":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        >
          <Eye className="w-2.5 h-2.5 mr-1" />
          Reviewed
        </Badge>
      );
    case "generated":
      return (
        <Badge
          variant="outline"
          className="text-[10px] bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800"
        >
          <Sparkles className="w-2.5 h-2.5 mr-1" />
          AI Generated
        </Badge>
      );
    default:
      return null;
  }
}

export function PolicySynthesizerCard() {
  const [drafts, setDrafts] = useState(POLICY_DRAFTS);
  const [expandedDraft, setExpandedDraft] = useState<string | null>(null);

  const pendingReview = drafts.filter((d) => d.status === "generated").length;
  const published = drafts.filter((d) => d.status === "published").length;

  const handlePublishEverywhere = (draftId: string) => {
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === draftId
          ? { ...d, status: "published" as const, lastUpdated: "Published just now" }
          : d,
      ),
    );
  };

  return (
    <Card className="overflow-hidden rounded-2xl" data-testid="card-policy-synthesizer">
      <CardHeader className="pb-3 border-b bg-gradient-to-r from-indigo-50/50 to-violet-50/30 dark:from-indigo-950/20 dark:to-violet-950/10">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <FileCode className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Policy Synthesizer
            <Badge variant="outline" className="text-[10px] font-normal ml-1">
              Policy-as-Code
            </Badge>
          </CardTitle>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                data-testid="button-regenerate-policies"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Regenerate from current data</TooltipContent>
          </Tooltip>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Policies auto-generated from your actual data inventory, integrations, and tech stack.
          <strong className="text-amber-600 dark:text-amber-400 ml-1">
            {pendingReview} pending review
          </strong>
          ,
          <strong className="text-emerald-600 dark:text-emerald-400 ml-1">
            {published} published
          </strong>
        </p>
      </CardHeader>
      <CardContent className="pt-3 space-y-2">
        {drafts.map((draft) => {
          const isExpanded = expandedDraft === draft.id;

          return (
            <div
              key={draft.id}
              className={cn(
                "p-3 rounded-xl border cursor-pointer transition-all hover:border-primary/20",
                isExpanded && "border-primary/30 bg-muted/20",
              )}
              onClick={() => setExpandedDraft(isExpanded ? null : draft.id)}
              data-testid={`policy-draft-${draft.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <FileCode className="w-4 h-4 text-indigo-500" />
                  <span className="font-medium text-sm">{draft.title}</span>
                  {getStatusBadge(draft.status)}
                  {draft.changeTrigger && (
                    <Badge
                      variant="outline"
                      className="text-[9px] bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                    >
                      <AlertTriangle className="w-2 h-2 mr-0.5" />
                      Update needed
                    </Badge>
                  )}
                </div>
                <ChevronRight
                  className={cn(
                    "w-4 h-4 transition-transform text-muted-foreground",
                    isExpanded && "rotate-90",
                  )}
                />
              </div>
              <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
                <span>{draft.sections} sections</span>
                <span>Coverage: {draft.coverageScore}%</span>
                <span>{draft.lastUpdated}</span>
              </div>

              {isExpanded && (
                <div className="mt-3 pt-3 border-t space-y-3">
                  {draft.changeTrigger && (
                    <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
                      <p className="text-xs text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        {draft.changeTrigger}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-medium mb-1.5">Data Sources Used</p>
                    <div className="flex flex-wrap gap-1.5">
                      {draft.dataSourcesUsed.map((source, idx) => (
                        <Badge key={idx} variant="outline" className="text-[10px] font-normal">
                          {source.includes("AWS") ? (
                            <Server className="w-2.5 h-2.5 mr-1" />
                          ) : source.includes("Data") ? (
                            <Database className="w-2.5 h-2.5 mr-1" />
                          ) : (
                            <Globe className="w-2.5 h-2.5 mr-1" />
                          )}
                          {source}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium mb-1.5">Applicable Frameworks</p>
                    <div className="flex flex-wrap gap-1.5">
                      {draft.frameworks.map((fw) => (
                        <Badge key={fw} variant="outline" className="text-[10px]">
                          {fw}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    {draft.status !== "published" && (
                      <Button
                        size="sm"
                        variant="default"
                        className="h-6 text-[10px] px-3"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePublishEverywhere(draft.id);
                        }}
                        data-testid={`button-publish-${draft.id}`}
                      >
                        <Send className="w-3 h-3 mr-1" />
                        Publish Everywhere
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 text-[10px] px-3"
                      data-testid={`button-preview-${draft.id}`}
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Preview
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
