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
import { Plus, Eye, ShieldAlert, Lock } from "lucide-react";
import { format } from "date-fns";
import type { ChinaCacAssessment } from "@shared/schema";
import ChinaCacSheet from "./sheets/ChinaCacSheet";

export default function ChinaSection() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ChinaCacAssessment | null>(null);

  const { data: records = [], isLoading } = useQuery<ChinaCacAssessment[]>({
    queryKey: ["/api/jurisdictional/china-cac"],
  });

  return (
    <div className="space-y-6 px-4 sm:px-6">
      <Card className="border-l-4 border-l-red-600">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="space-y-1">
            <CardTitle className="text-xl flex items-center gap-2">
              <Lock className="h-5 w-5 text-red-600" />
              China CAC — Security Assessment
            </CardTitle>
            <CardDescription>
              PIPL & Data Security Law. Mandatory security assessments for data exports and
              high-importance data processing.
            </CardDescription>
          </div>
          <Button
            onClick={() => {
              setSelectedRecord(null);
              setSheetOpen(true);
            }}
            size="sm"
            data-testid="button-new-china-cac"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Assessment
          </Button>
        </CardHeader>
        <CardContent>
          <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 p-4 rounded-lg flex gap-3 mb-6 text-sm text-red-800 dark:text-red-300">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <p>
              <strong>CAC Filing:</strong> These forms follow the "Measures for Security Assessment
              of Cross-Border Data Transfers" issued by Cyberspace Administration of China.
            </p>
          </div>

          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : records.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">No CAC assessments found.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project Name</TableHead>
                  <TableHead>Data Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.projectName}</TableCell>
                    <TableCell className="text-xs uppercase">{r.dataType || "GENERAL"}</TableCell>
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

      <ChinaCacSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        existing={selectedRecord}
      />
    </div>
  );
}
