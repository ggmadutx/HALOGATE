import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Eye,
  FileText,
  Scale,
  ShieldAlert,
  Sparkles,
  Building2,
  Download,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import type { TexasTraigaReport, TexasTcdpaAssessment, AiImpactAssessment } from "@shared/schema";
import TexasTraigaSheet from "./sheets/TexasTraigaSheet";
import TexasTcdpaSheet from "./sheets/TexasTcdpaSheet";
import { LegalReviewGate } from "@/components/compliance/LegalReviewGate";

export default function TexasSection() {
  const { toast } = useToast();
  const [traigaSheetOpen, setTraigaSheetOpen] = useState(false);
  const [tcdpaSheetOpen, setTcdpaSheetOpen] = useState(false);
  const [selectedTraiga, setSelectedTraiga] = useState<TexasTraigaReport | null>(null);
  const [selectedTcdpa, setSelectedTcdpa] = useState<TexasTcdpaAssessment | null>(null);

  // Export Gate State
  const [gateOpen, setGateOpen] = useState(false);
  const [exportTarget, setExportTarget] = useState<{
    id: string;
    name: string;
    type: "traiga" | "tcdpa";
  } | null>(null);

  const { data: traigas = [], isLoading: loadingTraiga } = useQuery<TexasTraigaReport[]>({
    queryKey: ["/api/jurisdictional/texas-traiga"],
  });

  const { data: tcdpas = [], isLoading: loadingTcdpa } = useQuery<TexasTcdpaAssessment[]>({
    queryKey: ["/api/jurisdictional/texas-tcdpa"],
  });

  const { data: aiias = [] } = useQuery<AiImpactAssessment[]>({
    queryKey: ["/api/ai-impact-assessments"],
  });

  const handleExportRequest = (id: string, name: string, type: "traiga" | "tcdpa") => {
    setExportTarget({ id, name, type });
    setGateOpen(true);
  };

  const handleExportConfirm = (attestationId: string) => {
    setGateOpen(false);
    if (!exportTarget) return;

    const endpoint =
      exportTarget.type === "traiga"
        ? `/api/compliance-export/export/texas-traiga/${exportTarget.id}`
        : `/api/compliance-export/export/texas-tcdpa/${exportTarget.id}`;

    window.location.href = endpoint;

    toast({
      title: "Export Started",
      description: `Your authorized ${exportTarget.type.toUpperCase()} document is being generated.`,
    });
  };

  return (
    <div className="space-y-6 px-4 sm:px-6">
      <Tabs defaultValue="traiga" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="traiga">TRAIGA (AI Gov)</TabsTrigger>
          <TabsTrigger value="tcdpa">TCDPA (Privacy)</TabsTrigger>
        </TabsList>

        <TabsContent value="traiga">
          <Card className="border-l-4 border-l-orange-600">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-orange-600" />
                  Texas TRAIGA — AI Governance Report
                </CardTitle>
                <CardDescription>
                  Texas Gov. Code 2054.603. Mandatory reporting for entities doing business with
                  Texas state agencies.
                </CardDescription>
              </div>
              <Button
                onClick={() => {
                  setSelectedTraiga(null);
                  setTraigaSheetOpen(true);
                }}
                size="sm"
                data-testid="button-new-traiga"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Report
              </Button>
            </CardHeader>
            <CardContent>
              {loadingTraiga ? (
                <Skeleton className="h-32 w-full" />
              ) : traigas.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">No TRAIGA reports found.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>System Name</TableHead>
                      <TableHead>Texas Agency</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {traigas.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="font-medium">{t.projectName || "Untitled"}</TableCell>
                        <TableCell>{t.stateAgencyName || "N/A"}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{(t.status || "draft").toUpperCase()}</Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedTraiga(t);
                              setTraigaSheetOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" /> View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-orange-600 border-orange-200 hover:bg-orange-50"
                            onClick={() => handleExportRequest(t.id, t.projectName, "traiga")}
                          >
                            <Download className="h-4 w-4 mr-2" /> Export
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tcdpa">
          <Card className="border-l-4 border-l-blue-600">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-xl flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-blue-600" />
                  Texas TCDPA — Data Protection Assessment
                </CardTitle>
                <CardDescription>
                  Texas Bus. & Com. Code Ch. 541. Mandatory for large processors of Texas resident
                  data.
                </CardDescription>
              </div>
              <Button
                onClick={() => {
                  setSelectedTcdpa(null);
                  setTcdpaSheetOpen(true);
                }}
                size="sm"
                data-testid="button-new-tcdpa"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Assessment
              </Button>
            </CardHeader>
            <CardContent>
              {loadingTcdpa ? (
                <Skeleton className="h-32 w-full" />
              ) : tcdpas.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">No TCDPA assessments found.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project Name</TableHead>
                      <TableHead>Data Subjects</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tcdpas.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="font-medium">{t.projectName}</TableCell>
                        <TableCell>{t.residentCount || "N/A"}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{(t.status || "draft").toUpperCase()}</Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedTcdpa(t);
                              setTcdpaSheetOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" /> View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-blue-600 border-blue-200 hover:bg-blue-50"
                            onClick={() => handleExportRequest(t.id, t.projectName, "tcdpa")}
                          >
                            <Download className="h-4 w-4 mr-2" /> Export
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <TexasTraigaSheet
        open={traigaSheetOpen}
        onClose={() => setTraigaSheetOpen(false)}
        existing={selectedTraiga}
        aiias={aiias}
      />

      <TexasTcdpaSheet
        open={tcdpaSheetOpen}
        onClose={() => setTcdpaSheetOpen(false)}
        existing={selectedTcdpa}
      />

      <LegalReviewGate
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onConfirm={handleExportConfirm}
        assessmentType={exportTarget?.type === "traiga" ? "texas-traiga" : "texas-tcdpa"}
        assessmentId={exportTarget?.id || ""}
        assessmentName={exportTarget?.name || "Texas Assessment"}
      />
    </div>
  );
}
