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
import { Plus, Eye, ShieldCheck, Globe } from "lucide-react";
import { format } from "date-fns";
import type { SaudiPdplAssessment } from "@shared/schema";
import SaudiPdplSheet from "./sheets/SaudiPdplSheet";

export default function SaudiSection() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<SaudiPdplAssessment | null>(null);

  const { data: records = [], isLoading } = useQuery<SaudiPdplAssessment[]>({
    queryKey: ["/api/jurisdictional/saudi-pdpl"],
  });

  return (
    <div className="space-y-6 px-4 sm:px-6">
      <Card className="border-l-4 border-l-emerald-600">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="space-y-1">
            <CardTitle className="text-xl flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              Saudi Arabia PDPL — Personal Data Protection Law
            </CardTitle>
            <CardDescription>
              Mandatory under SDAIA regulations. Includes bilingual (Arabic/English) requirements
              for high-risk processing.
            </CardDescription>
          </div>
          <Button
            onClick={() => {
              setSelectedRecord(null);
              setSheetOpen(true);
            }}
            size="sm"
            data-testid="button-new-saudi-pdpl"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Assessment
          </Button>
        </CardHeader>
        <CardContent>
          <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800 p-4 rounded-lg flex gap-3 mb-6 text-sm text-emerald-800 dark:text-emerald-300">
            <Globe className="h-5 w-5 shrink-0" />
            <p>
              <strong>SDAIA Compliance:</strong> Documents generated in this section are prepared
              according to Saudi Data & AI Authority templates.
            </p>
          </div>

          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : records.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">No PDPL assessments found.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project Name</TableHead>
                  <TableHead>System Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.projectName}</TableCell>
                    <TableCell className="text-xs uppercase">
                      {r.aiSystemType || "GENERAL"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{(r.status || "draft").toUpperCase()}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedRecord(r);
                          setSheetOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-2" /> View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <SaudiPdplSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        existing={selectedRecord}
      />
    </div>
  );
}
