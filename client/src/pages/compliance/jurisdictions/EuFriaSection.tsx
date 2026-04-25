import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Eye,
  FileText,
  Scale,
  Brain,
  ShieldAlert,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";
import type {
  EuFriaAssessment,
  AiImpactAssessment,
  DataProtectionImpactAssessment,
} from "@shared/schema";
import EuFriaSheet from "./sheets/EuFriaSheet";
import { LegalReviewGate } from "@/components/compliance/LegalReviewGate";

export default function EuFriaSection() {
  const { toast } = useToast();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<EuFriaAssessment | null>(null);

  // Export Gate State
  const [gateOpen, setGateOpen] = useState(false);
  const [assessmentToExport, setAssessmentToExport] = useState<{ id: string; name: string } | null>(
    null,
  );

  const { data: records = [], isLoading } = useQuery<EuFriaAssessment[]>({
    queryKey: ["/api/jurisdictional/eu-fria"],
  });

  const { data: aiias = [] } = useQuery<AiImpactAssessment[]>({
    queryKey: ["/api/ai-impact-assessments"],
  });

  const { data: dpias = [] } = useQuery<DataProtectionImpactAssessment[]>({
    queryKey: ["/api/data-protection-impact-assessments"],
  });

  const statusVariant = (status: string | null) => {
    switch (status) {
      case "approved":
        return "default";
      case "in_review":
        return "outline";
      case "rejected":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const handleExportRequest = (record: EuFriaAssessment) => {
    setAssessmentToExport({ id: record.id, name: record.projectName || "EU FRIA Assessment" });
    setGateOpen(true);
  };

  const handleExportConfirm = (attestationId: string) => {
    setGateOpen(false);
    // Trigger actual .docx generation
    window.location.href = `/api/compliance-export/export/eu-ai-act-fria/${assessmentToExport?.id}`;

    toast({
      title: "Export Started",
      description: "Your authorized EU FRIA document is being generated.",
    });
  };

  return (
    <div className="space-y-6 px-4 sm:px-6">
      <Card className="border-l-4 border-l-blue-600">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="space-y-1">
            <CardTitle className="text-xl flex items-center gap-2">
              <Scale className="h-5 w-5 text-blue-600" />
              EU FRIA — Fundamental Rights Impact Assessment
            </CardTitle>
            <CardDescription>
              Mandatory under Art. 27 EU AI Act for public bodies and high-risk AI deployers.
            </CardDescription>
          </div>
          <Button
            onClick={() => {
              setSelectedRecord(null);
              setSheetOpen(true);
            }}
            size="sm"
            data-testid="button-new-fria"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Assessment
          </Button>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 p-4 rounded-lg flex gap-3 mb-6">
            <Sparkles className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-blue-900 dark:text-blue-300">
                Automated Narrative Pre-population
              </p>
              <p className="text-blue-700 dark:text-blue-400 mt-1">
                HaloGate can automatically pre-populate your FRIA by pulling system descriptions
                from AIIA and data processing impacts from DPIA records.
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-lg bg-muted/20">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground">No FRIA assessments found.</p>
              <Button variant="link" onClick={() => setSheetOpen(true)} className="mt-2">
                Create your first EU FRIA
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>System Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Pre-populated</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">
                      {record.aiiaName || "Untitled System"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(record.status)}>
                        {(record.status || "draft").replace("_", " ").toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {record.prePopulated ? (
                        <Badge
                          variant="outline"
                          className="text-blue-600 border-blue-200 bg-blue-50"
                        >
                          <Sparkles className="h-3 w-3 mr-1" />
                          YES
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">Manual</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {record.createdAt ? format(new Date(record.createdAt), "MMM d, yyyy") : "N/A"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedRecord(record);
                          setSheetOpen(true);
                        }}
                        data-testid={`button-view-fria-${record.id}`}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="ml-2 border-blue-200 text-blue-700 hover:bg-blue-50"
                        onClick={() => handleExportRequest(record)}
                        data-testid={`button-export-fria-${record.id}`}
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Brain className="h-4 w-4 text-primary" />
              Source: AI Impact Assessments (AIIA)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Total AIIA records available for pre-population:{" "}
              <span className="font-bold text-foreground">{aiias.length}</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-500" />
              Source: Data Protection Impact Assessments (DPIA)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Total DPIA records available for pre-population:{" "}
              <span className="font-bold text-foreground">{dpias.length}</span>
            </p>
          </CardContent>
        </Card>
      </div>

      <EuFriaSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        existing={selectedRecord}
        aiias={aiias}
        dpias={dpias}
      />

      {assessmentToExport && (
        <LegalReviewGate
          open={gateOpen}
          assessmentType="eu-ai-act-fria"
          assessmentId={assessmentToExport.id}
          assessmentName={assessmentToExport.name}
          onConfirm={handleExportConfirm}
          onClose={() => setGateOpen(false)}
        />
      )}
    </div>
  );
}
