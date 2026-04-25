import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  GraduationCap,
  Award,
  Users,
  BookOpen,
  Search,
  Star,
  Clock,
  CheckCircle,
  Building2,
  Shield,
  FileText,
  Trophy,
} from "lucide-react";

interface CertifiedAuditor {
  id: string;
  name: string;
  firm: string;
  certificationLevel: "associate" | "professional" | "expert" | "master";
  specializations: string[];
  rating: number;
  auditsCompleted: number;
  certifiedSince: string;
  active: boolean;
}

interface TrainingModule {
  id: string;
  name: string;
  category:
    | "blockchain_fundamentals"
    | "compliance_frameworks"
    | "audit_methodology"
    | "advanced_topics";
  duration: string;
  credits: number;
  passingScore: number;
  enrolledCount: number;
  completionRate: number;
}

interface CertificationStats {
  certifiedAuditors: number;
  trainingModules: number;
  auditsCompleted: number;
}

const levelColors = {
  associate: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  professional: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  expert: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  master: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
};

const categoryLabels = {
  blockchain_fundamentals: "Blockchain Fundamentals",
  compliance_frameworks: "Compliance Frameworks",
  audit_methodology: "Audit Methodology",
  advanced_topics: "Advanced Topics",
};

const categoryColors = {
  blockchain_fundamentals: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  compliance_frameworks: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  audit_methodology: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  advanced_topics: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {" "}
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            star <= rating ? "text-amber-500 fill-amber-500" : "text-gray-300"
          }`}
        />
      ))}
      <span className="text-sm text-muted-foreground ml-1">({rating.toFixed(1)})</span>{" "}
    </div>
  );
}

function AuditorCertificationInner() {
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [specializationFilter, setSpecializationFilter] = useState<string>("all");

  const {
    data: auditorsData,
    isLoading: isLoadingAuditors,
    isError: isErrorAuditors,
  } = useQuery<{
    auditors: CertifiedAuditor[];
    stats: CertificationStats;
  }>({
    queryKey: ["/api/auditor-cert/auditors"],
  });

  const {
    data: trainingData,
    isLoading: isLoadingTraining,
    isError: isErrorTraining,
  } = useQuery<{
    modules: TrainingModule[];
  }>({
    queryKey: ["/api/auditor-cert/training"],
  });

  const auditors = auditorsData?.auditors ?? [];
  const stats = auditorsData?.stats ?? {
    certifiedAuditors: 0,
    trainingModules: 0,
    auditsCompleted: 0,
  };
  const modules = trainingData?.modules ?? [];

  const allSpecializations = [...new Set(auditors.flatMap((a) => a.specializations))];

  const filteredAuditors = auditors.filter((auditor) => {
    const matchesSearch =
      auditor.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      auditor.firm?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = levelFilter === "all" || auditor.certificationLevel === levelFilter;
    const matchesSpecialization =
      specializationFilter === "all" || auditor.specializations.includes(specializationFilter);
    return matchesSearch && matchesLevel && matchesSpecialization;
  });

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {" "}
        <Card data-testid="stat-certified-auditors">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Certified Auditors</p>{" "}
                <p className="text-3xl font-bold">{stats.certifiedAuditors}</p>{" "}
              </div>{" "}
              <Users className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-training-modules">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Training Modules</p>{" "}
                <p className="text-3xl font-bold">{stats.trainingModules}</p>{" "}
              </div>{" "}
              <BookOpen className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-audits-completed">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Audits Completed</p>{" "}
                <p className="text-3xl font-bold">{stats.auditsCompleted.toLocaleString()}</p>{" "}
              </div>{" "}
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Award className="h-5 w-5" /> Certified Auditors Directory
              </CardTitle>{" "}
              <CardDescription>
                Find blockchain compliance auditors by specialization
              </CardDescription>{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex flex-wrap gap-4 mt-4">
            {" "}
            <div className="relative flex-1 min-w-[200px]">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search by name or firm..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-auditors"
              />{" "}
            </div>{" "}
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              {" "}
              <SelectTrigger className="w-[180px]" data-testid="select-level">
                {" "}
                <SelectValue placeholder="Certification Level" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Levels</SelectItem>{" "}
                <SelectItem value="associate">Associate</SelectItem>{" "}
                <SelectItem value="professional">Professional</SelectItem>{" "}
                <SelectItem value="expert">Expert</SelectItem>{" "}
                <SelectItem value="master">Master</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={specializationFilter} onValueChange={setSpecializationFilter}>
              {" "}
              <SelectTrigger className="w-[200px]" data-testid="select-specialization">
                {" "}
                <SelectValue placeholder="Specialization" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Specializations</SelectItem>{" "}
                {allSpecializations.map((spec) => (
                  <SelectItem key={spec} value={spec}>
                    {spec}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoadingAuditors ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : filteredAuditors.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Users className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No auditors found</p>{" "}
              <p className="text-xs mt-1">Try adjusting your search or filters</p>{" "}
            </div>
          ) : (
            <ScrollArea className="h-[400px]">
              {" "}
              <div className="space-y-3">
                {" "}
                {filteredAuditors.map((auditor) => (
                  <div
                    key={auditor.id}
                    className="p-4 rounded-md border"
                    data-testid={`auditor-${auditor.id}`}
                  >
                    {" "}
                    <div className="flex items-start justify-between gap-4">
                      {" "}
                      <div className="flex-1">
                        {" "}
                        <div className="flex items-center gap-2 mb-1">
                          {" "}
                          <p className="font-medium">{auditor.name}</p>{" "}
                          <Badge
                            className={levelColors[auditor.certificationLevel]}
                            variant="outline"
                          >
                            {" "}
                            <Trophy className="h-3 w-3 mr-1" /> {auditor.certificationLevel}
                          </Badge>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          {" "}
                          <Building2 className="h-4 w-4" /> <span>{auditor.firm}</span>{" "}
                        </div>{" "}
                        <StarRating rating={auditor.rating} />{" "}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {" "}
                          {auditor.specializations.map((spec) => (
                            <Badge key={spec} variant="secondary" className="text-xs">
                              {" "}
                              {spec}
                            </Badge>
                          ))}
                        </div>{" "}
                      </div>{" "}
                      <div className="text-right">
                        {" "}
                        <div className="text-sm text-muted-foreground">Audits</div>{" "}
                        <div className="text-2xl font-bold">{auditor.auditsCompleted}</div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </ScrollArea>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <BookOpen className="h-5 w-5" /> Training Modules
          </CardTitle>{" "}
          <CardDescription>
            Certification curriculum and continuing education courses
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoadingTraining ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : modules.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <BookOpen className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No training modules available</p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Module</TableHead> <TableHead>Category</TableHead>{" "}
                  <TableHead>Duration</TableHead> <TableHead>Credits</TableHead>{" "}
                  <TableHead>Passing Score</TableHead> <TableHead>Enrolled</TableHead>{" "}
                  <TableHead>Completion Rate</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {modules.map((module) => (
                  <TableRow key={module.id} data-testid={`module-${module.id}`}>
                    {" "}
                    <TableCell className="font-medium">{module.name}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge className={categoryColors[module.category]} variant="outline">
                        {" "}
                        {categoryLabels[module.category]}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        <Clock className="h-4 w-4 text-muted-foreground" /> {module.duration}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant="secondary">{module.credits} CPE</Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>{module.passingScore}%</TableCell>{" "}
                    <TableCell>{module.enrolledCount.toLocaleString()}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Progress value={module.completionRate} className="h-2 w-16" />{" "}
                        <span className="text-sm">{module.completionRate}%</span>{" "}
                      </div>{" "}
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

export function AuditorCertificationContent() {
  return <AuditorCertificationInner />;
}

export default function AuditorCertification() {
  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-auditor-certification">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-auditor-certification"
        >
          {" "}
          <GraduationCap className="h-8 w-8 text-primary" /> Auditor Certification Program
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-auditor-certification">
          Blockchain compliance audit expertise certification
        </p>{" "}
      </div>{" "}
      <AuditorCertificationInner />{" "}
    </div>
  );
}
