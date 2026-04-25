import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ClipboardList,
  Download,
  BarChart3,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from "lucide-react";
import type { SecurityQuestionnaire } from "@shared/schema";
import { asArray } from "@/lib/utils";

const statusVariant = (status: string | null) => {
  switch (status) {
    case "completed":
      return "default";
    case "in_progress":
      return "secondary";
    case "not_started":
      return "outline";
    default:
      return "outline";
  }
};

const maturityColor = (level: string | null) => {
  switch (level) {
    case "optimizing":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200";
    case "managed":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    case "defined":
      return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200";
    case "developing":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case "nascent":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    default:
      return "";
  }
};

export default function QuestionnaireManagement() {
  const {
    data: questionnairesData,
    isLoading,
    isError,
  } = useQuery<SecurityQuestionnaire[]>({
    queryKey: ["/api/security-questionnaires"],
  });
  const questionnaires = asArray<SecurityQuestionnaire>(questionnairesData);

  const totalCount = questionnaires.length;
  const completedCount = questionnaires.filter((q) => q.status === "completed").length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const avgScore =
    totalCount > 0
      ? Math.round(questionnaires.reduce((sum, q) => sum + (q.overallScore || 0), 0) / totalCount)
      : 0;

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="questionnaire-management-loading">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid gap-4 md:grid-cols-3">
          {" "}
          <Skeleton className="h-28" /> <Skeleton className="h-28" />{" "}
          <Skeleton className="h-28" />{" "}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="questionnaire-management-page">
      {" "}
      <div>
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="text-page-title"
        >
          {" "}
          <ClipboardList className="h-6 w-6" /> Questionnaire Management
        </h1>{" "}
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Security questionnaires across all tenants
        </p>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-3">
        {" "}
        <Card data-testid="card-total-questionnaires">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Questionnaires</CardTitle>{" "}
            <ClipboardList className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-count">
              {totalCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">{completedCount} completed</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-avg-score">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>{" "}
            <BarChart3 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-avg-score">
              {avgScore}%
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">Across all submissions</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-completion-rate">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-completion-rate">
              {completionRate}%
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">
              {completedCount} of {totalCount} completed
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-questionnaires-table">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>All Questionnaires</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}{" "}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              {" "}
              <AlertTriangle className="h-10 w-10 text-amber-500 mb-3" />{" "}
              <p className="text-sm font-medium">Failed to load questionnaires</p>{" "}
            </div>
          ) : questionnaires.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              {" "}
              <ClipboardList className="h-10 w-10 text-muted-foreground mb-3" />{" "}
              <p className="text-muted-foreground">No questionnaires submitted yet</p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Company Name</TableHead> <TableHead>Industry</TableHead>{" "}
                  <TableHead>Overall Score</TableHead> <TableHead>Maturity Level</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Date</TableHead>{" "}
                  <TableHead className="text-right">Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {questionnaires.map((q) => (
                  <TableRow key={q.id} data-testid={`row-questionnaire-${q.id}`}>
                    {" "}
                    <TableCell className="font-medium" data-testid={`text-company-${q.id}`}>
                      {" "}
                      {q.companyName || "—"}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-industry-${q.id}`}>
                      {" "}
                      {q.industry || "—"}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-score-${q.id}`}>
                      {" "}
                      {q.overallScore != null ? (
                        <span
                          className={
                            q.overallScore >= 80
                              ? "text-emerald-600 dark:text-emerald-400 font-medium"
                              : q.overallScore >= 60
                                ? "text-amber-600 dark:text-amber-400 font-medium"
                                : "text-red-600 dark:text-red-400 font-medium"
                          }
                        >
                          {" "}
                          {q.overallScore}%
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-maturity-${q.id}`}>
                      {" "}
                      {q.maturityLevel ? (
                        <Badge className={maturityColor(q.maturityLevel)}> {q.maturityLevel}</Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-status-${q.id}`}>
                      {" "}
                      <Badge variant={statusVariant(q.status)}>
                        {" "}
                        {q.status === "in_progress"
                          ? "In Progress"
                          : q.status === "not_started"
                            ? "Not Started"
                            : q.status === "completed"
                              ? "Completed"
                              : q.status}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-date-${q.id}`}>
                      {" "}
                      <div className="flex items-center gap-1 text-muted-foreground text-sm">
                        {" "}
                        <Clock className="h-3 w-3" />{" "}
                        {q.completedAt
                          ? new Date(q.completedAt).toLocaleDateString()
                          : q.createdAt
                            ? new Date(q.createdAt).toLocaleDateString()
                            : "—"}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-right">
                      {" "}
                      {q.status === "completed" && (
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          data-testid={`button-download-${q.id}`}
                        >
                          <a
                            href={`/api/security-questionnaires/${q.id}/download`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {" "}
                            <Download className="h-4 w-4 mr-1" /> Download Report
                          </a>
                        </Button>
                      )}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
