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
import { Plus, Eye, ShieldCheck, Landmark, FileCheck, Download } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import type { NdpaComplianceAuditReturn, NdpaDtiaAssessment } from "@shared/schema";
import NdpaCarSheet from "./sheets/NdpaCarSheet";
import NdpaDtiaSheet from "./sheets/NdpaDtiaSheet";
import { LegalReviewGate } from "@/components/compliance/LegalReviewGate";

export default function NigeriaSection() {
  const { toast } = useToast();
  const [carSheetOpen, setCarSheetOpen] = useState(false);
  const [dtiaSheetOpen, setDtiaSheetOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<NdpaComplianceAuditReturn | null>(null);
  const [selectedDtia, setSelectedDtia] = useState<NdpaDtiaAssessment | null>(null);

  // Export Gate State
  const [gateOpen, setGateOpen] = useState(false);
  const [exportTarget, setExportTarget] = useState<{
    id: string;
    name: string;
    type: "car" | "dtia";
  } | null>(null);

  const { data: cars = [], isLoading: loadingCar } = useQuery<NdpaComplianceAuditReturn[]>({
    queryKey: ["/api/jurisdictional/ndpa-car"],
  });

  const { data: dtias = [], isLoading: loadingDtia } = useQuery<NdpaDtiaAssessment[]>({
    queryKey: ["/api/jurisdictional/ndpa-dtia"],
  });

  const statusVariant = (status: string | null) => {
    switch (status) {
      case "approved":
        return "default";
      case "dpco_review":
        return "outline";
      case "dpco_signed":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const handleExportRequest = (id: string, name: string, type: "car" | "dtia") => {
    setExportTarget({ id, name, type });
    setGateOpen(true);
  };

  const handleExportConfirm = (attestationId: string) => {
    setGateOpen(false);
    if (!exportTarget) return;

    const endpoint =
      exportTarget.type === "car"
        ? `/api/compliance-export/export/ndpa-car/${exportTarget.id}`
        : `/api/compliance-export/export/ndpa-dtia/${exportTarget.id}`;

    window.location.href = endpoint;

    toast({
      title: "Export Started",
      description: `Your authorized NDPA ${exportTarget.type.toUpperCase()} document is being generated.`,
    });
  };

  return (
    <div className="space-y-6 px-4 sm:px-6">
      <Tabs defaultValue="car" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="car">Audit Return (CAR)</TabsTrigger>
          <TabsTrigger value="dtia">Impact Assessment (DTIA)</TabsTrigger>
        </TabsList>

        <TabsContent value="car">
          <Card className="border-l-4 border-l-green-600">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Landmark className="h-5 w-5 text-green-600" />
                  Nigeria NDPA CAR — Compliance Audit Return
                </CardTitle>
                <CardDescription>
                  Mandatory annual filing to the NDPC. Requires Licensed DPCO review and
                  countersignature.
                </CardDescription>
              </div>
              <Button
                onClick={() => {
                  setSelectedCar(null);
                  setCarSheetOpen(true);
                }}
                size="sm"
                data-testid="button-new-ndpa-car"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Audit Return
              </Button>
            </CardHeader>
            <CardContent>
              {loadingCar ? (
                <Skeleton className="h-32 w-full" />
              ) : cars.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">No NDPA Audit Returns found.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Audit Period</TableHead>
                      <TableHead>DPCO</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cars.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.auditYear}</TableCell>
                        <TableCell className="text-xs">{c.dpcoName || "Not assigned"}</TableCell>
                        <TableCell>
                          <Badge variant={statusVariant(c.status)}>
                            {(c.status || "draft").replace("_", " ").toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedCar(c);
                              setCarSheetOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" /> View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 border-green-200 hover:bg-green-50"
                            onClick={() =>
                              handleExportRequest(c.id, `NDPA CAR ${c.auditYear}`, "car")
                            }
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

        <TabsContent value="dtia">
          <Card className="border-l-4 border-l-blue-600">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-xl flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-blue-600" />
                  Nigeria NDPA DTIA — Data Transfer Impact Assessment
                </CardTitle>
                <CardDescription>
                  Nigeria Data Protection Act. Mandatory for cross-border data transfers originating
                  from Nigeria.
                </CardDescription>
              </div>
              <Button
                onClick={() => {
                  setSelectedDtia(null);
                  setDtiaSheetOpen(true);
                }}
                size="sm"
                data-testid="button-new-ndpa-dtia"
              >
                <Plus className="h-4 w-4 mr-2" />
                New DTIA
              </Button>
            </CardHeader>
            <CardContent>
              {loadingDtia ? (
                <Skeleton className="h-32 w-full" />
              ) : dtias.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">No NDPA DTIA assessments found.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>System Name</TableHead>
                      <TableHead>Destination</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dtias.map((d) => (
                      <TableRow key={d.id}>
                        <TableCell className="font-medium">{d.projectName}</TableCell>
                        <TableCell>{d.destinationCountry}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{(d.status || "draft").toUpperCase()}</Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedDtia(d);
                              setDtiaSheetOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" /> View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-blue-600 border-blue-200 hover:bg-blue-50"
                            onClick={() => handleExportRequest(d.id, d.projectName, "dtia")}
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

      <NdpaCarSheet
        open={carSheetOpen}
        onClose={() => setCarSheetOpen(false)}
        existing={selectedCar}
      />

      <NdpaDtiaSheet
        open={dtiaSheetOpen}
        onClose={() => setDtiaSheetOpen(false)}
        existing={selectedDtia}
      />

      <LegalReviewGate
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onConfirm={handleExportConfirm}
        assessmentType={exportTarget?.type === "car" ? "ndpa-car" : "ndpa-dtia"}
        assessmentId={exportTarget?.id || ""}
        assessmentName={exportTarget?.name || "Nigeria Assessment"}
      />
    </div>
  );
}
