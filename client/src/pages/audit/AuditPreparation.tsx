import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  ClipboardCheck,
  Shield,
  FileCheck,
  Calendar as CalendarIcon,
  CheckCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Building2,
  Lock,
  Heart,
  Globe,
  Settings,
  FolderOpen,
  GraduationCap,
  FileText,
  Users,
  ArrowRight,
  Check,
  Package,
} from "lucide-react";

interface ReadinessCategory {
  name: string;
  items: {
    id: string;
    name: string;
    status: "complete" | "partial" | "missing";
    percentage: number;
  }[];
  totalComplete: number;
  totalItems: number;
  percentage: number;
}

interface ReadinessData {
  auditType: string;
  overallReadiness: number;
  categories: ReadinessCategory[];
  evidenceItems: {
    id: string;
    name: string;
    type: string;
    status: "available" | "missing" | "expired";
    lastUpdated?: string;
  }[];
}

interface AuditSchedule {
  auditStartDate: Date | null;
  auditEndDate: Date | null;
  auditorName: string;
  auditorCompany: string;
  auditorEmail: string;
  notes: string;
}

const AUDIT_TYPES = [
  {
    id: "soc2",
    name: "SOC 2",
    description:
      "Demonstrates trust in your service organization's controls — required by enterprise clients and investors",
    icon: Shield,
  },
  {
    id: "iso27001",
    name: "ISO 27001",
    description:
      "International standard for information security management — proves systematic risk management to global partners",
    icon: Lock,
  },
  {
    id: "hipaa",
    name: "HIPAA",
    description:
      "US healthcare data protection — required if you process or store protected health information (PHI)",
    icon: Heart,
  },
  {
    id: "gdpr",
    name: "GDPR",
    description:
      "EU data protection regulation — mandatory if you process personal data of EU residents",
    icon: Globe,
  },
  {
    id: "certik",
    name: "CertiK Audit",
    description:
      "Industry-leading smart contract security audit — identifies vulnerabilities before deployment to mainnet",
    icon: Shield,
    isBlockchain: true,
  },
  {
    id: "hacken",
    name: "Hacken Audit",
    description:
      "Blockchain security audit combining expert review with community bug bounty for comprehensive coverage",
    icon: Shield,
    isBlockchain: true,
  },
  {
    id: "quantstamp",
    name: "Quantstamp Audit",
    description:
      "Specialized Ethereum and DeFi protocol security — trusted by leading DeFi projects for vulnerability assessment",
    icon: Shield,
    isBlockchain: true,
  },
  {
    id: "openzeppelin",
    name: "OpenZeppelin Audit",
    description:
      "Smart contract audit with battle-tested library recommendations — reduces risk through proven code patterns",
    icon: Shield,
    isBlockchain: true,
  },
  {
    id: "hashlock",
    name: "Hashlock Audit",
    description:
      "Web3 security with VARA and DORA compliance expertise — ideal for regulated crypto operations in the EU and UAE",
    icon: Shield,
    isBlockchain: true,
  },
  {
    id: "custom",
    name: "Custom Audit",
    description:
      "Configure a custom audit type for frameworks not listed above, or internal audit programs",
    icon: Settings,
  },
];

const WIZARD_STEPS = [
  {
    id: 1,
    title: "Select Audit Type",
    description:
      "Choose the framework or standard you're preparing for — this determines the controls and evidence we'll check",
  },
  {
    id: 2,
    title: "Review Readiness",
    description:
      "See which controls are in place and which evidence is missing — so you know exactly what to address before the audit",
  },
  {
    id: 3,
    title: "Evidence Package",
    description:
      "Select and bundle the evidence documents the auditor will need — policies, logs, screenshots, and test results",
  },
  {
    id: 4,
    title: "Schedule Audit",
    description:
      "Set the audit timeline and provide auditor contact details — we'll coordinate reminders and preparation deadlines",
  },
  {
    id: 5,
    title: "Review & Submit",
    description:
      "Final review of your audit package — confirm everything is complete before submitting to your auditor",
  },
];

const getCategoryIcon = (name: string | null | undefined) => {
  switch ((name || "").toLowerCase()) {
    case "policies":
      return FileText;
    case "controls":
      return Shield;
    case "training":
      return GraduationCap;
    case "evidence":
      return FolderOpen;
    default:
      return FileCheck;
  }
};

function AuditPreparationInner({ showHeader = true }: { showHeader?: boolean }) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAuditType, setSelectedAuditType] = useState<string | null>(null);
  const [selectedEvidence, setSelectedEvidence] = useState<Set<string>>(new Set());
  const [schedule, setSchedule] = useState<AuditSchedule>({
    auditStartDate: null,
    auditEndDate: null,
    auditorName: "",
    auditorCompany: "",
    auditorEmail: "",
    notes: "",
  });

  const {
    data: readinessData,
    isLoading: readinessLoading,
    isError: readinessError,
  } = useQuery<ReadinessData>({
    queryKey: ["/api/audit-prep/readiness", selectedAuditType],
    enabled: !!selectedAuditType && currentStep >= 2,
  });

  const createPackageMutation = useMutation({
    mutationFn: async (data: { auditType: string; evidenceIds: string[] }) => {
      return apiRequest("POST", "/api/audit-prep/package", data);
    },
    onSuccess: () => {
      toast({ title: "Evidence package created successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create evidence package",
        description: error?.message,
        variant: "destructive",
      });
    },
  });

  const scheduleMutation = useMutation({
    mutationFn: async (data: {
      auditType: string;
      evidenceIds: string[];
      schedule: AuditSchedule;
    }) => {
      return apiRequest("POST", "/api/audit-prep/schedule", {
        ...data,
        schedule: {
          ...data.schedule,
          auditStartDate: data.schedule.auditStartDate?.toISOString(),
          auditEndDate: data.schedule.auditEndDate?.toISOString(),
        },
      });
    },
    onSuccess: () => {
      toast({ title: "Audit scheduled successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/audit-prep"] });
      setCurrentStep(1);
      setSelectedAuditType(null);
      setSelectedEvidence(new Set());
      setSchedule({
        auditStartDate: null,
        auditEndDate: null,
        auditorName: "",
        auditorCompany: "",
        auditorEmail: "",
        notes: "",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to schedule audit",
        description: error?.message,
        variant: "destructive",
      });
    },
  });

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    if (!selectedAuditType) return;
    scheduleMutation.mutate({
      auditType: selectedAuditType,
      evidenceIds: Array.from(selectedEvidence),
      schedule,
    });
  };

  const toggleEvidence = (evidenceId: string) => {
    const newSelected = new Set(selectedEvidence);
    if (newSelected.has(evidenceId)) {
      newSelected.delete(evidenceId);
    } else {
      newSelected.add(evidenceId);
    }
    setSelectedEvidence(newSelected);
  };

  const selectAllEvidence = () => {
    if (!readinessData) return;
    const availableEvidence = readinessData.evidenceItems
      .filter((e) => e.status === "available")
      .map((e) => e.id);
    setSelectedEvidence(new Set(availableEvidence));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return !!selectedAuditType;
      case 2:
        return true;
      case 3:
        return selectedEvidence.size > 0;
      case 4:
        return schedule.auditStartDate && schedule.auditorName && schedule.auditorEmail;
      case 5:
        return true;
      default:
        return false;
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8 gap-2">
      {" "}
      {WIZARD_STEPS.map((step, index) => (
        <div key={step.id} className="flex items-center">
          {" "}
          <div
            className={cn(
              "flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors",
              currentStep > step.id
                ? "bg-green-500 text-white"
                : currentStep === step.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground",
            )}
            data-testid={`step-indicator-${step.id}`}
          >
            {" "}
            {currentStep > step.id ? <Check className="h-4 w-4" /> : step.id}
          </div>{" "}
          {index < WIZARD_STEPS.length - 1 && (
            <div
              className={cn("w-12 h-0.5 mx-1", currentStep > step.id ? "bg-green-500" : "bg-muted")}
            />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      {" "}
      <div className="text-center mb-6">
        {" "}
        <h2 className="text-xl font-semibold">Select Audit Type</h2>{" "}
        <p className="text-muted-foreground">Choose the compliance framework for your audit</p>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {" "}
        {AUDIT_TYPES.map((auditType) => {
          const Icon = auditType.icon;
          const isSelected = selectedAuditType === auditType.id;
          return (
            <Card
              key={auditType.id}
              className={cn(
                "cursor-pointer transition-all",
                isSelected ? "ring-2 ring-primary" : "hover-elevate",
              )}
              onClick={() => setSelectedAuditType(auditType.id)}
              data-testid={`audit-type-${auditType.id}`}
            >
              {" "}
              <CardContent className="p-6">
                {" "}
                <div className="flex items-start gap-4">
                  {" "}
                  <div
                    className={cn(
                      "p-3 rounded-lg",
                      isSelected ? "bg-primary/10 text-primary" : "bg-muted",
                    )}
                  >
                    {" "}
                    <Icon className="h-6 w-6" />{" "}
                  </div>{" "}
                  <div className="flex-1">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <h3 className="font-semibold">{auditType.name}</h3>{" "}
                      {isSelected && <CheckCircle className="h-4 w-4 text-primary" />}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground mt-1">
                      {" "}
                      {auditType.description}
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          );
        })}
      </div>{" "}
    </div>
  );

  const renderStep2 = () => {
    if (readinessLoading) {
      return (
        <div className="space-y-4">
          {" "}
          <Skeleton className="h-8 w-48" />{" "}
          <div className="grid gap-4 md:grid-cols-2">
            {" "}
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>{" "}
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {" "}
        <div className="text-center mb-6">
          {" "}
          <h2 className="text-xl font-semibold">Review Readiness Checklist</h2>{" "}
          <p className="text-muted-foreground">
            {" "}
            Current status of your controls and evidence for{" "}
            {AUDIT_TYPES.find((t) => t.id === selectedAuditType)?.name}
          </p>{" "}
        </div>{" "}
        <Card className="mb-6">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center justify-between mb-4">
              {" "}
              <div>
                {" "}
                <h3 className="font-semibold">Overall Readiness</h3>{" "}
                <p className="text-sm text-muted-foreground">
                  {" "}
                  Your organization's audit preparation status
                </p>{" "}
              </div>{" "}
              <div className="text-3xl font-bold text-primary">
                {" "}
                {readinessData?.overallReadiness || 0}%
              </div>{" "}
            </div>{" "}
            <Progress
              value={readinessData?.overallReadiness || 0}
              className="h-3"
              data-testid="overall-readiness-progress"
            />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <div className="grid gap-4 md:grid-cols-2">
          {" "}
          {readinessData?.categories.map((category) => {
            const Icon = getCategoryIcon(category.name);
            return (
              <Card key={category.name} data-testid={`category-${category.name.toLowerCase()}`}>
                {" "}
                <CardHeader className="pb-2">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Icon className="h-5 w-5 text-muted-foreground" />{" "}
                    <CardTitle className="text-base">{category.name}</CardTitle>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="flex items-center justify-between mb-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      {category.totalComplete} of {category.totalItems} complete
                    </span>{" "}
                    <span className="font-semibold">{category.percentage}%</span>{" "}
                  </div>{" "}
                  <Progress value={category.percentage} className="h-2" />{" "}
                  <div className="mt-3 space-y-2">
                    {" "}
                    {category.items.slice(0, 3).map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="truncate flex-1">{item.name}</span>{" "}
                        <Badge
                          variant={
                            item.status === "complete"
                              ? "default"
                              : item.status === "partial"
                                ? "secondary"
                                : "outline"
                          }
                          className={cn(
                            "ml-2",
                            item.status === "complete" &&
                              "bg-green-500/10 text-green-700 dark:text-green-400",
                            item.status === "missing" &&
                              "bg-red-500/10 text-red-700 dark:text-red-400",
                          )}
                        >
                          {" "}
                          {item.status === "complete"
                            ? "Complete"
                            : item.status === "partial"
                              ? "Partial"
                              : "Missing"}
                        </Badge>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            );
          })}
        </div>{" "}
      </div>
    );
  };

  const renderStep3 = () => {
    if (readinessLoading) {
      return (
        <div className="space-y-4">
          {" "}
          <Skeleton className="h-8 w-48" />{" "}
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      );
    }

    const availableCount =
      readinessData?.evidenceItems.filter((e) => e.status === "available").length || 0;
    const selectedCount = selectedEvidence.size;

    return (
      <div className="space-y-6">
        {" "}
        <div className="text-center mb-6">
          {" "}
          <h2 className="text-xl font-semibold">Generate Evidence Package</h2>{" "}
          <p className="text-muted-foreground">
            Select the evidence documents to include in your
          </p>{" "}
        </div>{" "}
        <Card className="mb-4">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center justify-between flex-wrap gap-2">
              {" "}
              <div className="flex items-center gap-4">
                {" "}
                <Package className="h-5 w-5 text-muted-foreground" />{" "}
                <span className="text-sm">
                  {" "}
                  <strong>{selectedCount}</strong> of <strong>{availableCount}</strong> available
                  items selected
                </span>{" "}
              </div>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={selectAllEvidence}
                data-testid="button-select-all-evidence"
              >
                {" "}
                Select All Available
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <div className="space-y-2">
          {" "}
          {readinessData?.evidenceItems.map((item) => (
            <Card
              key={item.id}
              className={cn("transition-all", item.status !== "available" && "opacity-50")}
              data-testid={`evidence-item-${item.id}`}
            >
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-4">
                  {" "}
                  <Checkbox
                    checked={selectedEvidence.has(item.id)}
                    onCheckedChange={() => toggleEvidence(item.id)}
                    disabled={item.status !== "available"}
                    data-testid={`checkbox-evidence-${item.id}`}
                  />{" "}
                  <div className="flex-1">
                    {" "}
                    <div className="flex items-center gap-2 flex-wrap">
                      {" "}
                      <span className="font-medium">{item.name}</span>{" "}
                      <Badge variant="outline" className="text-xs">
                        {" "}
                        {item.type}
                      </Badge>{" "}
                    </div>{" "}
                    {item.lastUpdated && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {" "}
                        Last updated: {item.lastUpdated}
                      </p>
                    )}
                  </div>{" "}
                  <Badge
                    className={cn(
                      item.status === "available" &&
                        "bg-green-500/10 text-green-700 dark:text-green-400",
                      item.status === "missing" && "bg-red-500/10 text-red-700 dark:text-red-400",
                      item.status === "expired" &&
                        "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
                    )}
                  >
                    {" "}
                    {item.status === "available" ? (
                      <>
                        <CheckCircle className="h-3 w-3 mr-1" /> Available
                      </>
                    ) : item.status === "expired" ? (
                      <>
                        <AlertCircle className="h-3 w-3 mr-1" /> Expired
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3 w-3 mr-1" /> Missing
                      </>
                    )}
                  </Badge>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>{" "}
      </div>
    );
  };

  const renderStep4 = () => (
    <div className="space-y-6">
      {" "}
      <div className="text-center mb-6">
        {" "}
        <h2 className="text-xl font-semibold">Schedule Audit Dates</h2>{" "}
        <p className="text-muted-foreground">Set the audit period and provide</p>{" "}
      </div>{" "}
      <div className="grid gap-6 md:grid-cols-2">
        {" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base">Audit Period</CardTitle>{" "}
            <CardDescription>
              Select the start and end dates for your audit engagement — this helps coordinate
              preparation timelines
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Start Date</Label>{" "}
              <Popover>
                {" "}
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !schedule.auditStartDate && "text-muted-foreground",
                    )}
                    data-testid="input-audit-start-date"
                  >
                    {" "}
                    <CalendarIcon className="mr-2 h-4 w-4" />{" "}
                    {schedule.auditStartDate ? (
                      format(schedule.auditStartDate, "PPP")
                    ) : (
                      <span>Select start date</span>
                    )}
                  </Button>
                </PopoverTrigger>{" "}
                <PopoverContent className="w-auto p-0" align="start">
                  {" "}
                  <Calendar
                    mode="single"
                    selected={schedule.auditStartDate || undefined}
                    onSelect={(date) => setSchedule({ ...schedule, auditStartDate: date || null })}
                    initialFocus
                  />{" "}
                </PopoverContent>{" "}
              </Popover>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>End Date</Label>{" "}
              <Popover>
                {" "}
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !schedule.auditEndDate && "text-muted-foreground",
                    )}
                    data-testid="input-audit-end-date"
                  >
                    {" "}
                    <CalendarIcon className="mr-2 h-4 w-4" />{" "}
                    {schedule.auditEndDate ? (
                      format(schedule.auditEndDate, "PPP")
                    ) : (
                      <span>Select end date</span>
                    )}
                  </Button>
                </PopoverTrigger>{" "}
                <PopoverContent className="w-auto p-0" align="start">
                  {" "}
                  <Calendar
                    mode="single"
                    selected={schedule.auditEndDate || undefined}
                    onSelect={(date) => setSchedule({ ...schedule, auditEndDate: date || null })}
                    disabled={(date) =>
                      schedule.auditStartDate ? date < schedule.auditStartDate : false
                    }
                    initialFocus
                  />{" "}
                </PopoverContent>{" "}
              </Popover>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base">Auditor Information</CardTitle>{" "}
            <CardDescription>
              Details about the auditing party — we'll use this to coordinate communications and
              share the evidence package
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="auditorName">Auditor Name</Label>{" "}
              <Input
                id="auditorName"
                placeholder="Enter auditor's name"
                value={schedule.auditorName}
                onChange={(e) => setSchedule({ ...schedule, auditorName: e.target.value })}
                data-testid="input-auditor-name"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="auditorCompany">Audit Firm</Label>{" "}
              <Input
                id="auditorCompany"
                placeholder="Enter audit firm name"
                value={schedule.auditorCompany}
                onChange={(e) => setSchedule({ ...schedule, auditorCompany: e.target.value })}
                data-testid="input-auditor-company"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="auditorEmail">Contact Email</Label>{" "}
              <Input
                id="auditorEmail"
                type="email"
                placeholder="auditor@example.com"
                value={schedule.auditorEmail}
                onChange={(e) => setSchedule({ ...schedule, auditorEmail: e.target.value })}
                data-testid="input-auditor-email"
              />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-base">Additional Notes</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Textarea
            placeholder="Add any special requirements or notes for the audit..."
            value={schedule.notes}
            onChange={(e) => setSchedule({ ...schedule, notes: e.target.value })}
            className="min-h-[100px]"
            data-testid="input-audit-notes"
          />{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );

  const renderStep5 = () => {
    const selectedAudit = AUDIT_TYPES.find((t) => t.id === selectedAuditType);
    const Icon = selectedAudit?.icon || Shield;

    return (
      <div className="space-y-6">
        {" "}
        <div className="text-center mb-6">
          {" "}
          <h2 className="text-xl font-semibold">Review & Submit</h2>{" "}
          <p className="text-muted-foreground">Confirm your audit preparation details</p>{" "}
        </div>{" "}
        <div className="grid gap-6 md:grid-cols-2">
          {" "}
          <Card data-testid="summary-audit-type">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <Icon className="h-5 w-5" /> Audit Type
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-lg font-semibold">{selectedAudit?.name}</div>{" "}
              <p className="text-sm text-muted-foreground"> {selectedAudit?.description}</p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="summary-readiness">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <ClipboardCheck className="h-5 w-5" /> Readiness Score
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-3xl font-bold text-primary">
                {" "}
                {readinessData?.overallReadiness || 0}%
              </div>{" "}
              <Progress value={readinessData?.overallReadiness || 0} className="h-2 mt-2" />{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="summary-evidence">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <Package className="h-5 w-5" /> Evidence Package
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-lg font-semibold">
                {" "}
                {selectedEvidence.size} documents selected
              </div>{" "}
              <p className="text-sm text-muted-foreground">
                {" "}
                Ready to be included in audit package
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="summary-schedule">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <CalendarIcon className="h-5 w-5" /> Schedule
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-2">
              {" "}
              {schedule.auditStartDate && (
                <div className="flex items-center justify-between text-sm">
                  {" "}
                  <span className="text-muted-foreground">Start:</span>{" "}
                  <span>{format(schedule.auditStartDate, "PPP")}</span>{" "}
                </div>
              )}
              {schedule.auditEndDate && (
                <div className="flex items-center justify-between text-sm">
                  {" "}
                  <span className="text-muted-foreground">End:</span>{" "}
                  <span>{format(schedule.auditEndDate, "PPP")}</span>{" "}
                </div>
              )}
              {schedule.auditorName && (
                <div className="flex items-center justify-between text-sm">
                  {" "}
                  <span className="text-muted-foreground">Auditor:</span>{" "}
                  <span>{schedule.auditorName}</span>{" "}
                </div>
              )}
              {schedule.auditorCompany && (
                <div className="flex items-center justify-between text-sm">
                  {" "}
                  <span className="text-muted-foreground">Firm:</span>{" "}
                  <span>{schedule.auditorCompany}</span>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        {schedule.notes && (
          <Card data-testid="summary-notes">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-base">Additional Notes</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {" "}
                {schedule.notes}
              </p>{" "}
            </CardContent>{" "}
          </Card>
        )}
      </div>
    );
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      case 5:
        return renderStep5();
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div className="flex items-center gap-3">
          {" "}
          <ClipboardCheck className="h-8 w-8 text-primary" />{" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold">Audit Preparation Wizard</h1>{" "}
            <p className="text-muted-foreground">Step-by-step guide to prepare for your</p>{" "}
          </div>{" "}
        </div>
      )}
      <Card>
        {" "}
        <CardContent className="p-6">
          {" "}
          {renderStepIndicator()}
          <div className="mb-2">
            {" "}
            <h3 className="font-medium text-center">
              {" "}
              Step {currentStep}: {WIZARD_STEPS[currentStep - 1].title}
            </h3>{" "}
            <p className="text-sm text-muted-foreground text-center">
              {" "}
              {WIZARD_STEPS[currentStep - 1].description}
            </p>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <div className="min-h-[400px]">{renderCurrentStep()}</div>{" "}
      <Card>
        {" "}
        <CardContent className="p-4">
          {" "}
          <div className="flex items-center justify-between flex-wrap gap-4">
            {" "}
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
              data-testid="button-wizard-back"
            >
              {" "}
              <ChevronLeft className="h-4 w-4 mr-2" /> Back
            </Button>{" "}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {" "}
              Step {currentStep} of {WIZARD_STEPS.length}
            </div>{" "}
            {currentStep < 5 ? (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                data-testid="button-wizard-next"
              >
                {" "}
                Next
                <ChevronRight className="h-4 w-4 ml-2" />{" "}
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={scheduleMutation.isPending}
                data-testid="button-wizard-submit"
              >
                {" "}
                {scheduleMutation.isPending ? (
                  <>Submitting...</>
                ) : (
                  <>
                    {" "}
                    <CheckCircle className="h-4 w-4 mr-2" /> Submit Audit Preparation
                  </>
                )}
              </Button>
            )}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

export function AuditPreparationContent() {
  return <AuditPreparationInner showHeader={false} />;
}

export default function AuditPreparation() {
  return <AuditPreparationInner />;
}
