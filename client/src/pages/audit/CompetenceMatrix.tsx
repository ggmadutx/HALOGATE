import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Search,
  Users,
  GraduationCap,
  Award,
  AlertTriangle,
  Pencil,
  Trash2,
  Link2,
  ShieldCheck,
  Target,
  CheckCircle,
  XCircle,
} from "lucide-react";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";

const PROFICIENCY_LEVELS = ["Expert", "Advanced", "Intermediate", "Basic"];
const STATUSES = ["Active", "Under Review", "Gap Identified", "Development Plan"];

const PROFICIENCY_COLORS: Record<string, string> = {
  Expert: "bg-green-500/10 text-green-700 dark:text-green-400",
  Advanced: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Intermediate: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Basic: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
};

const emptyForm = {
  personnelName: "",
  role: "",
  competenceArea: "",
  qualification: "",
  proficiencyLevel: "Intermediate",
  lastAssessmentDate: "",
  nextAssessmentDate: "",
  trainingCompleted: "",
  gapIdentified: "",
  developmentPlan: "",
  status: "Active",
};

function parseGaps(entry: any): string[] {
  const gap = entry.gapIdentified || entry.gaps;
  if (Array.isArray(gap)) return gap.filter((g: string) => g && g.trim());
  if (typeof gap === "string") {
    try {
      const p = JSON.parse(gap);
      if (Array.isArray(p)) return p;
    } catch {}
    return gap.split("\n").filter((g) => g.trim());
  }
  return [];
}

function getExpiryStatus(nextAssessmentDate: string): { label: string; className: string } {
  if (!nextAssessmentDate) return { label: "Unknown", className: "bg-muted text-muted-foreground" };
  const next = new Date(nextAssessmentDate);
  const now = new Date();
  const diffMs = next.getTime() - now.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  if (diffDays < 0)
    return { label: "Expired", className: "bg-red-500/10 text-red-700 dark:text-red-400" };
  if (diffDays <= 60)
    return {
      label: "Expiring Soon",
      className: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
    };
  return { label: "Valid", className: "bg-green-500/10 text-green-700 dark:text-green-400" };
}

export function CompetenceMatrixTab() {
  return <CompetenceMatrix showHeader={false} />;
}

export default function CompetenceMatrix({ showHeader = true }: { showHeader?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [attestingIds, setAttestingIds] = useState<Set<number>>(new Set());
  const { toast } = useToast();

  const {
    data: entries,
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/competence-matrix"],
  });

  const { data: attestations } = useQuery<any[]>({
    queryKey: ["/api/blockchain-attestations"],
  });

  const attestedSourceIds = useMemo(() => {
    if (!attestations) return new Set<string>();
    return new Set(
      attestations
        .filter((a: any) => a.sourceType === "competence_assessment")
        .map((a: any) => a.sourceId),
    );
  }, [attestations]);

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/audit-certification/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/competence-matrix"] }),
  });

  useEffect(() => {
    if (entries && Array.isArray(entries) && entries.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [entries]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/competence-matrix", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/competence-matrix"] });
      closeDialog();
      toast({ title: "Competence entry created successfully" });
    },
    onError: () => toast({ title: "Failed to create entry", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("PATCH", `/api/competence-matrix/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/competence-matrix"] });
      closeDialog();
      toast({ title: "Competence entry updated successfully" });
    },
    onError: () => toast({ title: "Failed to update entry", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/competence-matrix/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/competence-matrix"] });
      toast({ title: "Competence entry deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete entry", variant: "destructive" }),
  });

  const handleAttest = async (entry: any) => {
    try {
      setAttestingIds((prev) => new Set(prev).add(entry.id));
      const res = await apiRequest("POST", "/api/blockchain-attestations", {
        sourceType: "competence_assessment",
        sourceId: entry.id.toString(),
        sourceTitle: `${entry.personnelName || entry.userName} - ${entry.competenceArea}`,
        network: "ethereum_sepolia",
      });
      const attestation = res as any;
      await apiRequest("POST", `/api/blockchain-attestations/${attestation.id}/anchor`);
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations"] });
      toast({ title: "Assessment attested on blockchain" });
    } catch {
      toast({ title: "Failed to attest assessment", variant: "destructive" });
    } finally {
      setAttestingIds((prev) => {
        const next = new Set(prev);
        next.delete(entry.id);
        return next;
      });
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditing(null);
    setForm({ ...emptyForm });
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      personnelName: item.personnelName || item.userName || "",
      role: item.role || "",
      competenceArea: item.competenceArea || "",
      qualification: item.qualification || "",
      proficiencyLevel: item.proficiencyLevel || "Intermediate",
      lastAssessmentDate: item.lastAssessmentDate || "",
      nextAssessmentDate: item.nextAssessmentDate || "",
      trainingCompleted: Array.isArray(item.completedTraining)
        ? item.completedTraining.join("\n")
        : item.trainingCompleted || "",
      gapIdentified: Array.isArray(item.gaps) ? item.gaps.join("\n") : item.gapIdentified || "",
      developmentPlan: item.developmentPlan || "",
      status: item.status || "Active",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editing) {
      updateMutation.mutate({ ...form, id: editing.id });
    } else {
      createMutation.mutate(form);
    }
  };

  const filtered =
    entries?.filter(
      (e) =>
        e.personnelName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.competenceArea?.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const certConfig = getCertificationConfig("competence-matrix");

  const total = entries?.length || 0;
  const experts = entries?.filter((e) => e.proficiencyLevel === "Expert").length || 0;
  const gaps =
    entries?.filter((e) => {
      const gap = e.gapIdentified || e.gaps;
      if (Array.isArray(gap)) return gap.length > 0;
      if (typeof gap === "string") return gap.trim() !== "";
      return false;
    }).length || 0;
  const uniquePersonnel = new Set(entries?.map((e) => e.personnelName) || []).size;

  const trainingRecords = useMemo(() => {
    if (!entries) return [];
    const records: {
      personnelName: string;
      role: string;
      course: string;
      assessmentDate: string;
    }[] = [];
    entries.forEach((entry) => {
      const training = entry.trainingCompleted || entry.completedTraining || "";
      let lines: string[] = [];
      if (Array.isArray(training)) {
        lines = training.map((l: string) => String(l).trim()).filter((l: string) => l.length > 0);
      } else if (typeof training === "string") {
        try {
          const parsed = JSON.parse(training);
          if (Array.isArray(parsed)) {
            lines = parsed.map((l: any) => String(l).trim()).filter((l: string) => l.length > 0);
          } else {
            lines = training
              .split("\n")
              .map((l: string) => l.trim())
              .filter((l: string) => l.length > 0);
          }
        } catch {
          lines = training
            .split("\n")
            .map((l: string) => l.trim())
            .filter((l: string) => l.length > 0);
        }
      }
      lines.forEach((course: string) => {
        records.push({
          personnelName: entry.personnelName,
          role: entry.role,
          course,
          assessmentDate: entry.lastAssessmentDate || "",
        });
      });
    });
    return records;
  }, [entries]);

  const uniqueTrainingCourses = useMemo(
    () => new Set(trainingRecords.map((r) => r.course)).size,
    [trainingRecords],
  );
  const personnelWithTraining = useMemo(
    () => new Set(trainingRecords.map((r) => r.personnelName)).size,
    [trainingRecords],
  );
  const trainingCompletionRate =
    total > 0 ? Math.round((personnelWithTraining / uniquePersonnel) * 100) : 0;

  const certifications = useMemo(() => {
    if (!entries) return [];
    const certs: {
      personnelName: string;
      qualification: string;
      nextAssessmentDate: string;
      expiryStatus: { label: string; className: string };
    }[] = [];
    entries.forEach((entry) => {
      if (entry.qualification && entry.qualification.trim()) {
        certs.push({
          personnelName: entry.personnelName,
          qualification: entry.qualification.trim(),
          nextAssessmentDate: entry.nextAssessmentDate || "",
          expiryStatus: getExpiryStatus(entry.nextAssessmentDate),
        });
      }
    });
    return certs;
  }, [entries]);

  const certsByType = useMemo(() => {
    const grouped: Record<string, typeof certifications> = {};
    certifications.forEach((c) => {
      const key = c.qualification;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(c);
    });
    return grouped;
  }, [certifications]);

  const gapEntries = useMemo(
    () => entries?.filter((e) => parseGaps(e).length > 0) || [],
    [entries],
  );
  const gapWithPlan = useMemo(
    () => gapEntries.filter((e) => e.developmentPlan && e.developmentPlan.trim() !== "").length,
    [gapEntries],
  );
  const gapClosureRate =
    gapEntries.length > 0 ? Math.round((gapWithPlan / gapEntries.length) * 100) : 100;
  const competenceCoverage = total > 0 ? Math.round(((total - gaps) / total) * 100) : 100;

  const roleCoverage = useMemo(() => {
    if (!entries) return [];
    const roleMap: Record<string, { hasExpertAdvanced: boolean; levels: string[] }> = {};
    entries.forEach((entry) => {
      const role = entry.role || "Unknown";
      if (!roleMap[role]) roleMap[role] = { hasExpertAdvanced: false, levels: [] };
      roleMap[role].levels.push(entry.proficiencyLevel);
      if (entry.proficiencyLevel === "Expert" || entry.proficiencyLevel === "Advanced") {
        roleMap[role].hasExpertAdvanced = true;
      }
    });
    return Object.entries(roleMap).map(([role, data]) => ({
      role,
      hasExpertAdvanced: data.hasExpertAdvanced,
      levels: [...new Set(data.levels)],
      personnelCount: data.levels.length,
    }));
  }, [entries]);

  if (isLoading) {
    return (
      <div
        className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}
        data-testid="loading-skeleton"
      >
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showHeader && <PageBreadcrumb className="mb-4" />}
      {showHeader && certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met:
              i === 0
                ? total >= 1
                : i === 1
                  ? total >= 1
                  : i === 2
                    ? gaps >= 1 || total >= 3
                    : i === 3
                      ? total >= 3
                      : total >= 5,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={entries?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Competence Matrix
          </h1>{" "}
          <p className="text-muted-foreground">Track personnel competencies for ISO 27001</p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-competence">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-personnel-competence">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Personnel</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uniquePersonnel}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-experts-competence">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Experts</CardTitle>
            <Award className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{experts}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-gaps-competence">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gaps Identified</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">{gaps}</div>
          </CardContent>
        </Card>{" "}
      </div>{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div className="relative flex-1 min-w-[200px]">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search competencies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-competence"
          />{" "}
        </div>{" "}
        <Button
          onClick={() => {
            setForm({ ...emptyForm });
            setIsDialogOpen(true);
          }}
          data-testid="button-add-competence"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add Entry
        </Button>{" "}
      </div>{" "}
      <Card>
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Competence Area</TableHead> <TableHead>Qualification</TableHead>
              <TableHead>Proficiency</TableHead> <TableHead>Last Assessment</TableHead>
              <TableHead>Next Assessment</TableHead>
              <TableHead>Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                  No competence entries found
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((entry: any) => (
                <TableRow key={entry.id} data-testid={`row-competence-${entry.id}`}>
                  {" "}
                  <TableCell className="font-medium">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {entry.personnelName}
                      {attestedSourceIds.has(entry.id?.toString()) && (
                        <Link2
                          className="h-4 w-4 text-green-600 dark:text-green-400"
                          data-testid={`icon-attested-${entry.id}`}
                        />
                      )}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell>{entry.role}</TableCell> <TableCell>{entry.competenceArea}</TableCell>{" "}
                  <TableCell>{entry.qualification}</TableCell>{" "}
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={PROFICIENCY_COLORS[entry.proficiencyLevel] || ""}
                    >
                      {entry.proficiencyLevel}
                    </Badge>
                  </TableCell>{" "}
                  <TableCell>{entry.lastAssessmentDate}</TableCell>{" "}
                  <TableCell>{entry.nextAssessmentDate}</TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-1">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Edit"
                        onClick={() => openEdit(entry)}
                        data-testid={`button-edit-competence-${entry.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete"
                        onClick={() => deleteMutation.mutate(entry.id)}
                        data-testid={`button-delete-competence-${entry.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>{" "}
                      {!attestedSourceIds.has(entry.id?.toString()) && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleAttest(entry)}
                          disabled={attestingIds.has(entry.id)}
                          data-testid={`button-attest-competence-${entry.id}`}
                        >
                          {" "}
                          <ShieldCheck className="h-4 w-4" />{" "}
                        </Button>
                      )}
                    </div>{" "}
                  </TableCell>{" "}
                </TableRow>
              ))
            )}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      <Card data-testid="card-training-records">
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
          {" "}
          <CardTitle className="text-lg font-semibold">Training Records</CardTitle>{" "}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {" "}
            <span data-testid="text-unique-courses">
              Unique Courses: {uniqueTrainingCourses}
            </span>{" "}
            <span data-testid="text-completion-rate">
              Completion Rate: {trainingCompletionRate}%
            </span>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Personnel Name</TableHead> <TableHead>Role</TableHead>{" "}
                <TableHead>Training Course</TableHead> <TableHead>Completion Status</TableHead>{" "}
                <TableHead>Assessment Date</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {trainingRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                    No training records found
                  </TableCell>
                </TableRow>
              ) : (
                trainingRecords.map((record, idx) => (
                  <TableRow key={idx} data-testid={`row-training-${idx}`}>
                    {" "}
                    <TableCell className="font-medium">{record.personnelName}</TableCell>{" "}
                    <TableCell>{record.role}</TableCell> <TableCell>{record.course}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant="outline"
                        className="bg-green-500/10 text-green-700 dark:text-green-400"
                      >
                        {" "}
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Completed
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>{record.assessmentDate}</TableCell>{" "}
                  </TableRow>
                ))
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-certifications">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg font-semibold">Certification Tracking</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          {Object.keys(certsByType).length === 0 ? (
            <p className="text-muted-foreground text-center py-6">No certifications found</p>
          ) : (
            Object.entries(certsByType).map(([certType, certs]) => (
              <div
                key={certType}
                className="space-y-2"
                data-testid={`cert-group-${certType.replace(/\s+/g, "-").toLowerCase()}`}
              >
                {" "}
                <div className="flex flex-wrap items-center gap-2">
                  {" "}
                  <Award className="h-4 w-4 text-muted-foreground" />{" "}
                  <span className="font-medium">{certType}</span>{" "}
                  <Badge variant="outline">
                    {certs.length} holder{certs.length !== 1 ? "s" : ""}
                  </Badge>{" "}
                </div>{" "}
                <div className="ml-6 space-y-1">
                  {" "}
                  {certs.map((cert, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center gap-2 text-sm"
                      data-testid={`cert-entry-${certType.replace(/\s+/g, "-").toLowerCase()}-${idx}`}
                    >
                      {" "}
                      <span>{cert.personnelName}</span>{" "}
                      <Badge variant="outline" className={cert.expiryStatus.className}>
                        {" "}
                        {cert.expiryStatus.label}
                      </Badge>{" "}
                      {cert.nextAssessmentDate && (
                        <span className="text-muted-foreground">
                          Next: {cert.nextAssessmentDate}
                        </span>
                      )}
                    </div>
                  ))}
                </div>{" "}
              </div>
            ))
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-gap-remediation">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg font-semibold">Gap Remediation Dashboard</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {" "}
            <div className="space-y-1">
              {" "}
              <p className="text-sm text-muted-foreground">Gaps Identified</p>{" "}
              <p className="text-2xl font-bold" data-testid="text-gaps-count">
                {gapEntries.length} / {total}
              </p>{" "}
            </div>{" "}
            <div className="space-y-1">
              {" "}
              <p className="text-sm text-muted-foreground">Gap Closure Rate</p>{" "}
              <p className="text-2xl font-bold" data-testid="text-gap-closure-rate">
                {gapClosureRate}%
              </p>{" "}
            </div>{" "}
            <div className="space-y-1">
              {" "}
              <p className="text-sm text-muted-foreground">Competence Coverage</p>{" "}
              <p className="text-2xl font-bold" data-testid="text-competence-coverage">
                {competenceCoverage}%
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {" "}
              <span className="text-sm font-medium">Overall Competence Coverage</span>{" "}
              <span className="text-sm text-muted-foreground">{competenceCoverage}%</span>{" "}
            </div>{" "}
            <div
              className="w-full bg-muted rounded-full h-3"
              data-testid="progress-competence-coverage"
            >
              {" "}
              <div
                className="h-3 rounded-full transition-all"
                style={{
                  width: `${competenceCoverage}%`,
                  backgroundColor:
                    competenceCoverage >= 80
                      ? "hsl(var(--chart-2))"
                      : competenceCoverage >= 50
                        ? "hsl(var(--chart-4))"
                        : "hsl(var(--destructive))",
                }}
              />{" "}
            </div>{" "}
          </div>{" "}
          {gapEntries.length > 0 && (
            <div className="space-y-2">
              {" "}
              <h4 className="text-sm font-medium">Identified Gaps & Remediation Plans</h4>{" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Personnel</TableHead> <TableHead>Competence Area</TableHead>{" "}
                    <TableHead>Gap</TableHead> <TableHead>Remediation Plan</TableHead>{" "}
                    <TableHead>Status</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {gapEntries.map((entry: any) => (
                    <TableRow key={entry.id} data-testid={`row-gap-${entry.id}`}>
                      {" "}
                      <TableCell className="font-medium">{entry.personnelName}</TableCell>{" "}
                      <TableCell>{entry.competenceArea}</TableCell>{" "}
                      <TableCell className="max-w-[200px] truncate">
                        {parseGaps(entry).join(", ")}
                      </TableCell>{" "}
                      <TableCell className="max-w-[200px] truncate">
                        {" "}
                        {entry.developmentPlan && entry.developmentPlan.trim() ? (
                          entry.developmentPlan
                        ) : (
                          <span className="text-muted-foreground italic">No plan defined</span>
                        )}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {entry.developmentPlan && entry.developmentPlan.trim() ? (
                          <Badge
                            variant="outline"
                            className="bg-green-500/10 text-green-700 dark:text-green-400"
                          >
                            {" "}
                            <Target className="h-3 w-3 mr-1" />
                            Plan Set
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-red-500/10 text-red-700 dark:text-red-400"
                          >
                            {" "}
                            <XCircle className="h-3 w-3 mr-1" />
                            Needs Plan
                          </Badge>
                        )}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-role-coverage">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg font-semibold">Role Coverage Matrix</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>ISMS Role</TableHead> <TableHead>Personnel Count</TableHead>{" "}
                <TableHead>Proficiency Levels</TableHead>{" "}
                <TableHead>Expert/Advanced Coverage</TableHead> <TableHead>Status</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {roleCoverage.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                    No roles found
                  </TableCell>
                </TableRow>
              ) : (
                roleCoverage.map((r, idx) => (
                  <TableRow key={r.role} data-testid={`row-role-${idx}`}>
                    {" "}
                    <TableCell className="font-medium">{r.role}</TableCell>{" "}
                    <TableCell>{r.personnelCount}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex flex-wrap gap-1">
                        {" "}
                        {r.levels.map((level) => (
                          <Badge
                            key={level}
                            variant="outline"
                            className={PROFICIENCY_COLORS[level] || ""}
                          >
                            {" "}
                            {level}
                          </Badge>
                        ))}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {r.hasExpertAdvanced ? (
                        <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                      )}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {r.hasExpertAdvanced ? (
                        <Badge
                          variant="outline"
                          className="bg-green-500/10 text-green-700 dark:text-green-400"
                        >
                          Adequate
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-red-500/10 text-red-700 dark:text-red-400"
                        >
                          {" "}
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Needs Attention
                        </Badge>
                      )}
                    </TableCell>{" "}
                  </TableRow>
                ))
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
      >
        {" "}
        <DialogContent
          className="max-w-2xl max-h-[80vh] overflow-y-auto"
          data-testid="dialog-add-competence"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editing ? "Edit Competence Entry" : "Add Competence Entry"}
            </DialogTitle>{" "}
            <DialogDescription>Track personnel skills and competencies</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              <Label>Personnel Name</Label>
              <Input
                value={form.personnelName}
                onChange={(e) => setForm({ ...form, personnelName: e.target.value })}
                data-testid="input-personnel-name"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Role</Label>
              <Input
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                data-testid="input-role"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Competence Area</Label>
              <Input
                value={form.competenceArea}
                onChange={(e) => setForm({ ...form, competenceArea: e.target.value })}
                data-testid="input-competence-area"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Qualification</Label>
              <Input
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                data-testid="input-qualification"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Proficiency Level</Label>{" "}
              <Select
                value={form.proficiencyLevel}
                onValueChange={(v) => setForm({ ...form, proficiencyLevel: v })}
              >
                <SelectTrigger data-testid="select-proficiency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROFICIENCY_LEVELS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Status</Label>{" "}
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Last Assessment Date</Label>
              <Input
                type="date"
                value={form.lastAssessmentDate}
                onChange={(e) => setForm({ ...form, lastAssessmentDate: e.target.value })}
                data-testid="input-last-assessment"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Next Assessment Date</Label>
              <Input
                type="date"
                value={form.nextAssessmentDate}
                onChange={(e) => setForm({ ...form, nextAssessmentDate: e.target.value })}
                data-testid="input-next-assessment"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Training Completed</Label>
              <Textarea
                value={form.trainingCompleted}
                onChange={(e) => setForm({ ...form, trainingCompleted: e.target.value })}
                placeholder="List completed training, one per line"
                data-testid="input-training-completed"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Gap Identified</Label>
              <Textarea
                value={form.gapIdentified}
                onChange={(e) => setForm({ ...form, gapIdentified: e.target.value })}
                data-testid="input-gap-identified"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Development Plan</Label>
              <Textarea
                value={form.developmentPlan}
                onChange={(e) => setForm({ ...form, developmentPlan: e.target.value })}
                data-testid="input-development-plan"
              />
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-submit"
            >
              {" "}
              {editing ? "Update" : "Create"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
