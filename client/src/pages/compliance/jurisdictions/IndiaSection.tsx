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
import { Plus, Eye, Scale, Info } from "lucide-react";
import { format } from "date-fns";
import type { IndiaDpdpaAssessment } from "@shared/schema";
import IndiaDpdpaSheet from "./sheets/IndiaDpdpaSheet";

export default function IndiaSection() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<IndiaDpdpaAssessment | null>(null);

  const { data: records = [], isLoading } = useQuery<IndiaDpdpaAssessment[]>({
    queryKey: ["/api/jurisdictional/india-dpdpa"],
  });

  return (
    <div className="space-y-6 px-4 sm:px-6">
      <Card className="border-l-4 border-l-orange-500">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="space-y-1">
            <CardTitle className="text-xl flex items-center gap-2">
              <Scale className="h-5 w-5 text-orange-500" />
              India DPDPA — Digital Personal Data Protection
            </CardTitle>
            <CardDescription>
              Mandatory for Significant Data Fiduciaries. Covers consent management and grievance
              redressal requirements.
            </CardDescription>
          </div>
          <Button
            onClick={() => {
              setSelectedRecord(null);
              setSheetOpen(true);
            }}
            size="sm"
            data-testid="button-new-india-dpdpa"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Assessment
          </Button>
        </CardHeader>
        <CardContent>
          <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 p-4 rounded-lg flex gap-3 mb-6 text-sm text-orange-800 dark:text-orange-300">
            <Info className="h-5 w-5 shrink-0" />
            <p>
              <strong>DPDPA Readiness:</strong> These assessments focus on compliance with the
              Digital Personal Data Protection Act, 2023.
            </p>
          </div>

          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : records.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">No DPDPA assessments found.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project Name</TableHead>
                  <TableHead>Fiduciary Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.projectName}</TableCell>
                    <TableCell className="text-xs uppercase">
                      {r.fiduciaryType || "GENERAL"}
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

      <IndiaDpdpaSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        existing={selectedRecord}
      />
    </div>
  );
}
