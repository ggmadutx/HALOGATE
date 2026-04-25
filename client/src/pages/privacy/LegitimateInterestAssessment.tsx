import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Scale,
  Shield,
  AlertTriangle,
  CheckCircle,
  Eye,
  Target,
  Users,
  XCircle,
  Search,
  Filter,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";

interface Alternative {
  alternative: string;
  whyNotChosen: string;
}

interface Safeguard {
  safeguard: string;
  effectivenessRating: string;
}

interface LegitimateInterestAssessmentType {
  id: string;
  orgProfileId: string | null;
  assessmentNumber: string;
  processingActivityName: string;
  processingDescription: string | null;
  legitimateInterest: string;
  interestType: string | null;
  interestBeneficiary: string | null;
  necessityAnalysis: string;
  alternativesConsidered: Alternative[] | null;
  isProcessingNecessary: boolean | null;
  dataSubjectCategories: string | null;
  dataCategories: string | null;
  reasonableExpectations: string | null;
  impactOnDataSubjects: string | null;
  impactSeverity: string | null;
  safeguards: Safeguard[] | null;
  balancingConclusion: string | null;
  interestsOverrideRights: boolean | null;
  optOutMechanism: string | null;
  optOutAccessibility: string | null;
  assessmentOutcome: string | null;
  conditions: string | null;
  assessedBy: string | null;
  assessedAt: string | null;
  approvedBy: string | null;
  approvalDate: string | null;
  reviewTriggers: string[] | null;
  nextReviewDate: string | null;
  status: string | null;
  createdAt: string;
  updatedAt: string | null;
}

const statusColors: Record<string, string> = {
  draft: "secondary",
  in_progress: "default",
  completed: "default",
  approved: "default",
  approved_with_conditions: "default",
  rejected: "destructive",
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  in_progress: "In Progress",
  completed: "Completed",
  approved: "Approved",
  approved_with_conditions: "Approved with Conditions",
  rejected: "Rejected",
};

const outcomeColors: Record<string, string> = {
  approved: "default",
  approved_with_conditions: "default",
  rejected: "destructive",
};

const outcomeLabels: Record<string, string> = {
  approved: "Approved",
  approved_with_conditions: "Approved with Conditions",
  rejected: "Rejected",
};

const INTEREST_TYPES = [
  { value: "commercial", label: "Commercial" },
  { value: "security", label: "Security" },
  { value: "legal", label: "Legal" },
  { value: "public_benefit", label: "Public Benefit" },
];

const INTEREST_BENEFICIARIES = [
  { value: "organization", label: "Organization" },
  { value: "third_party", label: "Third Party" },
  { value: "wider_public", label: "Wider Public" },
];

const IMPACT_SEVERITIES = [
  { value: "minimal", label: "Minimal", color: "bg-green-500" },
  { value: "moderate", label: "Moderate", color: "bg-yellow-500" },
  { value: "significant", label: "Significant", color: "bg-orange-500" },
  { value: "severe", label: "Severe", color: "bg-red-500" },
];

const OPT_OUT_ACCESSIBILITY = [
  { value: "easy", label: "Easy" },
  { value: "moderate", label: "Moderate" },
  { value: "difficult", label: "Difficult" },
];

const EFFECTIVENESS_RATINGS = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const ASSESSMENT_OUTCOMES = [
  { value: "approved", label: "Approved - Legitimate Interests Apply" },
  { value: "approved_with_conditions", label: "Approved with Conditions" },
  { value: "rejected", label: "Rejected - Cannot Rely on Legitimate Interests" },
];

function LegitimateInterestAssessmentContent({ showHeader = true }: { showHeader?: boolean }) {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedLia, setSelectedLia] = useState<LegitimateInterestAssessmentType | null>(null);
  const [activeStep, setActiveStep] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [outcomeFilter, setOutcomeFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    processingActivityName: "",
    processingDescription: "",
    legitimateInterest: "",
    interestType: "",
    interestBeneficiary: "",
    necessityAnalysis: "",
    alternativesConsidered: [] as Alternative[],
    isProcessingNecessary: false,
    dataSubjectCategories: "",
    dataCategories: "",
    reasonableExpectations: "",
    impactOnDataSubjects: "",
    impactSeverity: "",
    safeguards: [] as Safeguard[],
    balancingConclusion: "",
    interestsOverrideRights: false,
    optOutMechanism: "",
    optOutAccessibility: "",
    assessmentOutcome: "",
    conditions: "",
  });

  const [newAlternative, setNewAlternative] = useState<Alternative>({
    alternative: "",
    whyNotChosen: "",
  });

  const [newSafeguard, setNewSafeguard] = useState<Safeguard>({
    safeguard: "",
    effectivenessRating: "medium",
  });

  const {
    data: lias,
    isLoading,
    isError,
  } = useQuery<LegitimateInterestAssessmentType[]>({
    queryKey: ["/api/enterprise/lia"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("POST", "/api/enterprise/lia", data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/lia"] });
      setIsCreateOpen(false);
      resetForm();
      toast({
        title: "LIA Created",
        description: "Legitimate Interest Assessment created successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Create LIA",
        description: error.message || "Could not create assessment.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<typeof formData & { status: string }>;
    }) => {
      const response = await apiRequest("PATCH", `/api/enterprise/lia/${id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/lia"] });
      toast({
        title: "LIA Updated",
        description: "Legitimate Interest Assessment updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Update LIA",
        description: error.message || "Could not update assessment.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      processingActivityName: "",
      processingDescription: "",
      legitimateInterest: "",
      interestType: "",
      interestBeneficiary: "",
      necessityAnalysis: "",
      alternativesConsidered: [],
      isProcessingNecessary: false,
      dataSubjectCategories: "",
      dataCategories: "",
      reasonableExpectations: "",
      impactOnDataSubjects: "",
      impactSeverity: "",
      safeguards: [],
      balancingConclusion: "",
      interestsOverrideRights: false,
      optOutMechanism: "",
      optOutAccessibility: "",
      assessmentOutcome: "",
      conditions: "",
    });
    setActiveStep(1);
  };

  const addAlternative = () => {
    if (newAlternative.alternative && newAlternative.whyNotChosen) {
      setFormData({
        ...formData,
        alternativesConsidered: [...formData.alternativesConsidered, { ...newAlternative }],
      });
      setNewAlternative({ alternative: "", whyNotChosen: "" });
    }
  };

  const removeAlternative = (index: number) => {
    setFormData({
      ...formData,
      alternativesConsidered: formData.alternativesConsidered.filter((_, i) => i !== index),
    });
  };

  const addSafeguard = () => {
    if (newSafeguard.safeguard) {
      setFormData({
        ...formData,
        safeguards: [...formData.safeguards, { ...newSafeguard }],
      });
      setNewSafeguard({ safeguard: "", effectivenessRating: "medium" });
    }
  };

  const removeSafeguard = (index: number) => {
    setFormData({
      ...formData,
      safeguards: formData.safeguards.filter((_, i) => i !== index),
    });
  };

  const handleViewLia = (lia: LegitimateInterestAssessmentType) => {
    setSelectedLia(lia);
    setIsViewOpen(true);
  };

  const getImpactSeverityColor = (severity: string | null) => {
    const item = IMPACT_SEVERITIES.find((s) => s.value === severity);
    return item?.color || "bg-gray-400";
  };

  const getImpactSeverityPercent = (severity: string | null) => {
    switch (severity) {
      case "minimal":
        return 25;
      case "moderate":
        return 50;
      case "significant":
        return 75;
      case "severe":
        return 100;
      default:
        return 0;
    }
  };

  const getStepProgress = () => {
    return (activeStep / 3) * 100;
  };

  const filteredLias = lias?.filter((lia) => {
    const matchesStatus = statusFilter === "all" || lia.status === statusFilter;
    const matchesOutcome = outcomeFilter === "all" || lia.assessmentOutcome === outcomeFilter;
    const matchesSearch =
      searchTerm === "" ||
      lia.processingActivityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lia.assessmentNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesOutcome && matchesSearch;
  });

  const renderStepIndicator = () => (
    <div className="mb-6">
      {" "}
      <div className="flex items-center justify-between mb-2">
        {" "}
        {[1, 2, 3].map((step) => (
          <div
            key={step}
            className={`flex items-center justify-center w-10 h-10 rounded-full border-2 cursor-pointer transition-colors ${
              step === activeStep
                ? "border-primary bg-primary text-primary-foreground"
                : step < activeStep
                  ? "border-primary bg-primary/20 text-primary"
                  : "border-muted-foreground/30 text-muted-foreground"
            }`}
            onClick={() => setActiveStep(step)}
            data-testid={`step-indicator-${step}`}
          >
            {" "}
            {step < activeStep ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <span className="font-semibold">{step}</span>
            )}
          </div>
        ))}
      </div>{" "}
      <Progress value={getStepProgress()} className="h-2" data-testid="progress-steps" />{" "}
      <div className="flex justify-between mt-2 text-sm text-muted-foreground">
        {" "}
        <span className={activeStep === 1 ? "text-foreground font-medium" : ""}>
          Purpose Test
        </span>{" "}
        <span className={activeStep === 2 ? "text-foreground font-medium" : ""}>
          Necessity Test
        </span>{" "}
        <span className={activeStep === 3 ? "text-foreground font-medium" : ""}>
          Balancing Test
        </span>{" "}
      </div>{" "}
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center gap-2 text-lg font-semibold mb-4">
        {" "}
        <Target className="h-5 w-5 text-primary" />{" "}
        <span>Step 1: Purpose Test - Identify the Legitimate Interest</span>{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        <Label htmlFor="processingActivityName">Processing Activity Name *</Label>{" "}
        <Input
          id="processingActivityName"
          value={formData.processingActivityName}
          onChange={(e) => setFormData({ ...formData, processingActivityName: e.target.value })}
          placeholder="e.g., Fraud Detection Analysis"
          data-testid="input-processing-activity-name"
        />{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        <Label htmlFor="processingDescription">Processing Description</Label>{" "}
        <Textarea
          id="processingDescription"
          value={formData.processingDescription}
          onChange={(e) => setFormData({ ...formData, processingDescription: e.target.value })}
          placeholder="Describe the processing activity in detail..."
          rows={3}
          data-testid="textarea-processing-description"
        />{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        <Label htmlFor="legitimateInterest">What is the Legitimate Interest? *</Label>{" "}
        <Textarea
          id="legitimateInterest"
          value={formData.legitimateInterest}
          onChange={(e) => setFormData({ ...formData, legitimateInterest: e.target.value })}
          placeholder="Describe the legitimate interest you are relying on..."
          rows={3}
          data-testid="textarea-legitimate-interest"
        />{" "}
      </div>{" "}
      <div className="grid grid-cols-2 gap-4">
        {" "}
        <div className="space-y-2">
          {" "}
          <Label htmlFor="interestType">Interest Type</Label>{" "}
          <Select
            value={formData.interestType}
            onValueChange={(value) => setFormData({ ...formData, interestType: value })}
          >
            {" "}
            <SelectTrigger data-testid="select-interest-type">
              {" "}
              <SelectValue placeholder="Select type" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              {INTEREST_TYPES.map((type) => (
                <SelectItem
                  key={type.value}
                  value={type.value}
                  data-testid={`option-interest-type-${type.value}`}
                >
                  {" "}
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
        <div className="space-y-2">
          {" "}
          <Label htmlFor="interestBeneficiary">Who Benefits?</Label>{" "}
          <Select
            value={formData.interestBeneficiary}
            onValueChange={(value) => setFormData({ ...formData, interestBeneficiary: value })}
          >
            {" "}
            <SelectTrigger data-testid="select-interest-beneficiary">
              {" "}
              <SelectValue placeholder="Select beneficiary" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              {INTEREST_BENEFICIARIES.map((beneficiary) => (
                <SelectItem
                  key={beneficiary.value}
                  value={beneficiary.value}
                  data-testid={`option-beneficiary-${beneficiary.value}`}
                >
                  {" "}
                  {beneficiary.label}
                </SelectItem>
              ))}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center gap-2 text-lg font-semibold mb-4">
        {" "}
        <Scale className="h-5 w-5 text-primary" />{" "}
        <span>Step 2: Necessity Test - Is Processing Necessary?</span>{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        <Label htmlFor="necessityAnalysis">Necessity Analysis *</Label>{" "}
        <Textarea
          id="necessityAnalysis"
          value={formData.necessityAnalysis}
          onChange={(e) => setFormData({ ...formData, necessityAnalysis: e.target.value })}
          placeholder="Explain why this processing is necessary to"
          rows={4}
          data-testid="textarea-necessity-analysis"
        />{" "}
      </div>{" "}
      <div className="space-y-4">
        {" "}
        <Label>Alternatives Considered</Label>{" "}
        <Card>
          {" "}
          <CardContent className="pt-4 space-y-4">
            {" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="alternative">Alternative Approach</Label>{" "}
                <Input
                  id="alternative"
                  value={newAlternative.alternative}
                  onChange={(e) =>
                    setNewAlternative({ ...newAlternative, alternative: e.target.value })
                  }
                  placeholder="Describe an alternative..."
                  data-testid="input-alternative"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="whyNotChosen">Why Not Chosen</Label>{" "}
                <Input
                  id="whyNotChosen"
                  value={newAlternative.whyNotChosen}
                  onChange={(e) =>
                    setNewAlternative({ ...newAlternative, whyNotChosen: e.target.value })
                  }
                  placeholder="Explain why this wasn't suitable..."
                  data-testid="input-why-not-chosen"
                />{" "}
              </div>{" "}
            </div>{" "}
            <Button
              type="button"
              variant="outline"
              onClick={addAlternative}
              data-testid="button-add-alternative"
            >
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Add Alternative
            </Button>{" "}
            {formData.alternativesConsidered.length > 0 && (
              <div className="space-y-2 mt-4">
                {" "}
                {formData.alternativesConsidered.map((alt, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-between p-3 bg-muted rounded-md gap-4"
                  >
                    {" "}
                    <div className="flex-1">
                      {" "}
                      <p className="font-medium">{alt.alternative}</p>{" "}
                      <p className="text-sm text-muted-foreground">{alt.whyNotChosen}</p>{" "}
                    </div>{" "}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeAlternative(index)}
                      data-testid={`button-remove-alternative-${index}`}
                    >
                      {" "}
                      <Trash2 className="h-4 w-4" />{" "}
                    </Button>{" "}
                  </div>
                ))}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="flex items-center space-x-2">
        {" "}
        <Checkbox
          id="isProcessingNecessary"
          checked={formData.isProcessingNecessary}
          onCheckedChange={(checked) =>
            setFormData({ ...formData, isProcessingNecessary: checked as boolean })
          }
          data-testid="checkbox-is-processing-necessary"
        />{" "}
        <Label htmlFor="isProcessingNecessary" className="text-sm font-medium">
          {" "}
          I confirm that this processing is necessary to achieve the legitimate interest
        </Label>{" "}
      </div>{" "}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center gap-2 text-lg font-semibold mb-4">
        {" "}
        <Users className="h-5 w-5 text-primary" />{" "}
        <span>Step 3: Balancing Test - Rights vs Interests</span>{" "}
      </div>{" "}
      <div className="grid grid-cols-2 gap-4">
        {" "}
        <div className="space-y-2">
          {" "}
          <Label htmlFor="dataSubjectCategories">
            Who is Affected (Data Subject Categories)
          </Label>{" "}
          <Textarea
            id="dataSubjectCategories"
            value={formData.dataSubjectCategories}
            onChange={(e) => setFormData({ ...formData, dataSubjectCategories: e.target.value })}
            placeholder="e.g., Customers, Employees, Website Visitors..."
            rows={2}
            data-testid="textarea-data-subject-categories"
          />{" "}
        </div>{" "}
        <div className="space-y-2">
          {" "}
          <Label htmlFor="dataCategories">What Data is Processed</Label>{" "}
          <Textarea
            id="dataCategories"
            value={formData.dataCategories}
            onChange={(e) => setFormData({ ...formData, dataCategories: e.target.value })}
            placeholder="e.g., Name, Email, Transaction History..."
            rows={2}
            data-testid="textarea-data-categories"
          />{" "}
        </div>{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        <Label htmlFor="reasonableExpectations">Reasonable Expectations</Label>{" "}
        <Textarea
          id="reasonableExpectations"
          value={formData.reasonableExpectations}
          onChange={(e) => setFormData({ ...formData, reasonableExpectations: e.target.value })}
          placeholder="What would data subjects reasonably expect regarding"
          rows={3}
          data-testid="textarea-reasonable-expectations"
        />{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        <Label htmlFor="impactOnDataSubjects">Impact on Data Subjects</Label>{" "}
        <Textarea
          id="impactOnDataSubjects"
          value={formData.impactOnDataSubjects}
          onChange={(e) => setFormData({ ...formData, impactOnDataSubjects: e.target.value })}
          placeholder="Describe the potential impact on data subjects..."
          rows={3}
          data-testid="textarea-impact-on-data-subjects"
        />{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        <Label htmlFor="impactSeverity">Impact Severity</Label>{" "}
        <Select
          value={formData.impactSeverity}
          onValueChange={(value) => setFormData({ ...formData, impactSeverity: value })}
        >
          {" "}
          <SelectTrigger data-testid="select-impact-severity">
            {" "}
            <SelectValue placeholder="Select severity level" />{" "}
          </SelectTrigger>{" "}
          <SelectContent>
            {" "}
            {IMPACT_SEVERITIES.map((severity) => (
              <SelectItem
                key={severity.value}
                value={severity.value}
                data-testid={`option-severity-${severity.value}`}
              >
                {" "}
                {severity.label}
              </SelectItem>
            ))}
          </SelectContent>{" "}
        </Select>{" "}
        {formData.impactSeverity && (
          <div className="mt-2">
            {" "}
            <div className="flex items-center gap-2 mb-1">
              {" "}
              <span className="text-sm text-muted-foreground">Impact Level:</span>{" "}
              <Badge variant={formData.impactSeverity === "severe" ? "destructive" : "secondary"}>
                {" "}
                {IMPACT_SEVERITIES.find((s) => s.value === formData.impactSeverity)?.label}
              </Badge>{" "}
            </div>{" "}
            <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
              {" "}
              <div
                className={`h-full transition-all ${getImpactSeverityColor(formData.impactSeverity)}`}
                style={{ width: `${getImpactSeverityPercent(formData.impactSeverity)}%` }}
              />{" "}
            </div>{" "}
          </div>
        )}
      </div>{" "}
      <div className="space-y-4">
        {" "}
        <Label>Safeguards to Protect Data Subjects</Label>{" "}
        <Card>
          {" "}
          <CardContent className="pt-4 space-y-4">
            {" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="safeguard">Safeguard</Label>{" "}
                <Input
                  id="safeguard"
                  value={newSafeguard.safeguard}
                  onChange={(e) => setNewSafeguard({ ...newSafeguard, safeguard: e.target.value })}
                  placeholder="Describe the safeguard..."
                  data-testid="input-safeguard"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="effectivenessRating">Effectiveness Rating</Label>{" "}
                <Select
                  value={newSafeguard.effectivenessRating}
                  onValueChange={(value) =>
                    setNewSafeguard({ ...newSafeguard, effectivenessRating: value })
                  }
                >
                  {" "}
                  <SelectTrigger data-testid="select-effectiveness-rating">
                    {" "}
                    <SelectValue placeholder="Select rating" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    {EFFECTIVENESS_RATINGS.map((rating) => (
                      <SelectItem key={rating.value} value={rating.value}>
                        {" "}
                        {rating.label}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </div>{" "}
            <Button
              type="button"
              variant="outline"
              onClick={addSafeguard}
              data-testid="button-add-safeguard"
            >
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Add Safeguard
            </Button>{" "}
            {formData.safeguards.length > 0 && (
              <div className="space-y-2 mt-4">
                {" "}
                {formData.safeguards.map((safeguard, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-muted rounded-md gap-4"
                  >
                    {" "}
                    <div className="flex items-center gap-3 flex-1">
                      {" "}
                      <Shield className="h-4 w-4 text-primary" />{" "}
                      <div>
                        {" "}
                        <p className="font-medium">{safeguard.safeguard}</p>{" "}
                        <p className="text-sm text-muted-foreground">
                          {" "}
                          Effectiveness:{" "}
                          {
                            EFFECTIVENESS_RATINGS.find(
                              (r) => r.value === safeguard.effectivenessRating,
                            )?.label
                          }
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeSafeguard(index)}
                      data-testid={`button-remove-safeguard-${index}`}
                    >
                      {" "}
                      <Trash2 className="h-4 w-4" />{" "}
                    </Button>{" "}
                  </div>
                ))}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        <Label htmlFor="balancingConclusion">Balancing Conclusion</Label>{" "}
        <Textarea
          id="balancingConclusion"
          value={formData.balancingConclusion}
          onChange={(e) => setFormData({ ...formData, balancingConclusion: e.target.value })}
          placeholder="Summarize your balancing test conclusion..."
          rows={4}
          data-testid="textarea-balancing-conclusion"
        />{" "}
      </div>{" "}
      <div className="flex items-center space-x-2">
        {" "}
        <Checkbox
          id="interestsOverrideRights"
          checked={formData.interestsOverrideRights}
          onCheckedChange={(checked) =>
            setFormData({ ...formData, interestsOverrideRights: checked as boolean })
          }
          data-testid="checkbox-interests-override-rights"
        />{" "}
        <Label htmlFor="interestsOverrideRights" className="text-sm font-medium">
          {" "}
          The legitimate interests override the rights and freedoms of data subjects
        </Label>{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        <Label htmlFor="optOutMechanism">Opt-Out Mechanism</Label>{" "}
        <Textarea
          id="optOutMechanism"
          value={formData.optOutMechanism}
          onChange={(e) => setFormData({ ...formData, optOutMechanism: e.target.value })}
          placeholder="Describe how data subjects can object to processing..."
          rows={2}
          data-testid="textarea-opt-out-mechanism"
        />{" "}
      </div>{" "}
      <div className="space-y-2">
        {" "}
        <Label htmlFor="optOutAccessibility">Opt-Out Accessibility</Label>{" "}
        <Select
          value={formData.optOutAccessibility}
          onValueChange={(value) => setFormData({ ...formData, optOutAccessibility: value })}
        >
          {" "}
          <SelectTrigger data-testid="select-opt-out-accessibility">
            {" "}
            <SelectValue placeholder="How easy is it to opt out?" />{" "}
          </SelectTrigger>{" "}
          <SelectContent>
            {" "}
            {OPT_OUT_ACCESSIBILITY.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {" "}
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>{" "}
        </Select>{" "}
      </div>{" "}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-base">Final Decision</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="assessmentOutcome">Assessment Outcome</Label>{" "}
            <Select
              value={formData.assessmentOutcome}
              onValueChange={(value) => setFormData({ ...formData, assessmentOutcome: value })}
            >
              {" "}
              <SelectTrigger data-testid="select-assessment-outcome">
                {" "}
                <SelectValue placeholder="Select the outcome" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                {ASSESSMENT_OUTCOMES.map((outcome) => (
                  <SelectItem
                    key={outcome.value}
                    value={outcome.value}
                    data-testid={`option-outcome-${outcome.value}`}
                  >
                    {" "}
                    {outcome.label}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          {formData.assessmentOutcome === "approved_with_conditions" && (
            <div className="space-y-2">
              {" "}
              <Label htmlFor="conditions">Conditions for Approval</Label>{" "}
              <Textarea
                id="conditions"
                value={formData.conditions}
                onChange={(e) => setFormData({ ...formData, conditions: e.target.value })}
                placeholder="Specify the conditions that must be met..."
                rows={3}
                data-testid="textarea-conditions"
              />{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );

  const renderViewDialog = () => {
    if (!selectedLia) return null;

    return (
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        {" "}
        <DialogContent className="max-w-4xl max-h-[90vh]">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Scale className="h-5 w-5" /> {selectedLia.processingActivityName}
            </DialogTitle>{" "}
            <DialogDescription> Assessment #{selectedLia.assessmentNumber}</DialogDescription>{" "}
          </DialogHeader>{" "}
          <ScrollArea className="h-[70vh] pr-4">
            {" "}
            <div className="space-y-6">
              {" "}
              <div className="flex items-center gap-4 flex-wrap">
                {" "}
                <Badge variant={statusColors[selectedLia.status || "draft"] as any}>
                  {" "}
                  {statusLabels[selectedLia.status || "draft"]}
                </Badge>{" "}
                {selectedLia.assessmentOutcome && (
                  <Badge variant={outcomeColors[selectedLia.assessmentOutcome] as any}>
                    {" "}
                    {outcomeLabels[selectedLia.assessmentOutcome]}
                  </Badge>
                )}
                <span className="text-sm text-muted-foreground">
                  {" "}
                  Created: {format(new Date(selectedLia.createdAt), "PPP")}
                </span>{" "}
              </div>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Target className="h-4 w-4" /> Step 1: Purpose Test
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div>
                    {" "}
                    <Label className="text-muted-foreground">Processing Description</Label>{" "}
                    <p className="mt-1">
                      {selectedLia.processingDescription || "Not provided"}
                    </p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <Label className="text-muted-foreground">Legitimate Interest</Label>{" "}
                    <p className="mt-1">{selectedLia.legitimateInterest}</p>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Interest Type</Label>{" "}
                      <p className="mt-1">
                        {INTEREST_TYPES.find((t) => t.value === selectedLia.interestType)?.label ||
                          "Not specified"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Beneficiary</Label>{" "}
                      <p className="mt-1">
                        {INTEREST_BENEFICIARIES.find(
                          (b) => b.value === selectedLia.interestBeneficiary,
                        )?.label || "Not specified"}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Scale className="h-4 w-4" /> Step 2: Necessity Test
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div>
                    {" "}
                    <Label className="text-muted-foreground">Necessity Analysis</Label>{" "}
                    <p className="mt-1">{selectedLia.necessityAnalysis}</p>{" "}
                  </div>{" "}
                  {selectedLia.alternativesConsidered &&
                    selectedLia.alternativesConsidered.length > 0 && (
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">
                          Alternatives Considered
                        </Label>{" "}
                        <div className="mt-2 space-y-2">
                          {" "}
                          {selectedLia.alternativesConsidered.map((alt, index) => (
                            <div key={index} className="p-3 bg-muted rounded-md">
                              {" "}
                              <p className="font-medium">{alt.alternative}</p>{" "}
                              <p className="text-sm text-muted-foreground">
                                {alt.whyNotChosen}
                              </p>{" "}
                            </div>
                          ))}
                        </div>{" "}
                      </div>
                    )}
                  <div className="flex items-center gap-2">
                    {" "}
                    {selectedLia.isProcessingNecessary ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                    <span>
                      Processing confirmed as necessary:{" "}
                      {selectedLia.isProcessingNecessary ? "Yes" : "No"}
                    </span>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Users className="h-4 w-4" /> Step 3: Balancing Test
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Data Subject Categories</Label>{" "}
                      <p className="mt-1">
                        {selectedLia.dataSubjectCategories || "Not specified"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Data Categories</Label>{" "}
                      <p className="mt-1">{selectedLia.dataCategories || "Not specified"}</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <Label className="text-muted-foreground">Reasonable Expectations</Label>{" "}
                    <p className="mt-1">
                      {selectedLia.reasonableExpectations || "Not provided"}
                    </p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <Label className="text-muted-foreground">Impact on Data Subjects</Label>{" "}
                    <p className="mt-1">
                      {selectedLia.impactOnDataSubjects || "Not provided"}
                    </p>{" "}
                  </div>{" "}
                  {selectedLia.impactSeverity && (
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Impact Severity</Label>{" "}
                      <div className="mt-2">
                        {" "}
                        <div className="flex items-center gap-2 mb-1">
                          {" "}
                          <Badge
                            variant={
                              selectedLia.impactSeverity === "severe" ? "destructive" : "secondary"
                            }
                          >
                            {" "}
                            {
                              IMPACT_SEVERITIES.find((s) => s.value === selectedLia.impactSeverity)
                                ?.label
                            }
                          </Badge>{" "}
                        </div>{" "}
                        <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                          {" "}
                          <div
                            className={`h-full ${getImpactSeverityColor(selectedLia.impactSeverity)}`}
                            style={{
                              width: `${getImpactSeverityPercent(selectedLia.impactSeverity)}%`,
                            }}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  )}
                  {selectedLia.safeguards && selectedLia.safeguards.length > 0 && (
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Safeguards</Label>{" "}
                      <div className="mt-2 space-y-2">
                        {" "}
                        {selectedLia.safeguards.map((safeguard, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-3 p-3 bg-muted rounded-md"
                          >
                            {" "}
                            <Shield className="h-4 w-4 text-primary flex-shrink-0" />{" "}
                            <div className="flex-1">
                              {" "}
                              <p className="font-medium">{safeguard.safeguard}</p>{" "}
                              <p className="text-sm text-muted-foreground">
                                {" "}
                                Effectiveness:{" "}
                                {
                                  EFFECTIVENESS_RATINGS.find(
                                    (r) => r.value === safeguard.effectivenessRating,
                                  )?.label
                                }
                              </p>{" "}
                            </div>{" "}
                            <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />{" "}
                          </div>
                        ))}
                      </div>{" "}
                    </div>
                  )}
                  <div>
                    {" "}
                    <Label className="text-muted-foreground">Balancing Conclusion</Label>{" "}
                    <p className="mt-1">{selectedLia.balancingConclusion || "Not provided"}</p>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    {selectedLia.interestsOverrideRights ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                    <span>
                      Interests override rights:{" "}
                      {selectedLia.interestsOverrideRights ? "Yes" : "No"}
                    </span>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <Label className="text-muted-foreground">Opt-Out Mechanism</Label>{" "}
                    <p className="mt-1">{selectedLia.optOutMechanism || "Not specified"}</p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <Label className="text-muted-foreground">Opt-Out Accessibility</Label>{" "}
                    <p className="mt-1">
                      {OPT_OUT_ACCESSIBILITY.find(
                        (o) => o.value === selectedLia.optOutAccessibility,
                      )?.label || "Not specified"}
                    </p>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              {selectedLia.conditions && (
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-base flex items-center gap-2">
                      {" "}
                      <AlertTriangle className="h-4 w-4 text-yellow-500" /> Conditions for Approval
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <p>{selectedLia.conditions}</p>{" "}
                  </CardContent>{" "}
                </Card>
              )}
            </div>{" "}
          </ScrollArea>{" "}
        </DialogContent>{" "}
      </Dialog>
    );
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        {showHeader && (
          <div>
            {" "}
            <h1 className="text-2xl font-bold" data-testid="text-page-title">
              Legitimate Interest Assessment
            </h1>{" "}
            <p className="text-muted-foreground">
              Article 6(1)(f) GDPR - Three-step balancing test
            </p>{" "}
          </div>
        )}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-create-lia">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> New LIA
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-4xl max-h-[90vh]">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Create Legitimate Interest Assessment</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Complete the 3-step balancing test to determine if legitimate interests can be
                relied upon.
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <ScrollArea className="h-[70vh] pr-4">
              {" "}
              {renderStepIndicator()}
              {activeStep === 1 && renderStep1()}
              {activeStep === 2 && renderStep2()}
              {activeStep === 3 && renderStep3()}
              <div className="flex justify-between mt-6 pt-4 border-t">
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveStep(Math.max(1, activeStep - 1))}
                  disabled={activeStep === 1}
                  data-testid="button-previous-step"
                >
                  {" "}
                  Previous
                </Button>{" "}
                <div className="flex gap-2">
                  {" "}
                  {activeStep < 3 ? (
                    <Button
                      type="button"
                      onClick={() => setActiveStep(Math.min(3, activeStep + 1))}
                      data-testid="button-next-step"
                    >
                      {" "}
                      Next Step
                    </Button>
                  ) : (
                    <Button
                      onClick={() => createMutation.mutate(formData)}
                      disabled={
                        createMutation.isPending ||
                        !formData.processingActivityName ||
                        !formData.legitimateInterest ||
                        !formData.necessityAnalysis
                      }
                      data-testid="button-submit-lia"
                    >
                      {" "}
                      {createMutation.isPending ? "Creating..." : "Create Assessment"}
                    </Button>
                  )}
                </div>{" "}
              </div>{" "}
            </ScrollArea>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Scale className="h-5 w-5" /> LIA Assessments
          </CardTitle>{" "}
          <CardDescription>All legitimate interest assessments</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="flex items-center gap-4 mb-4 flex-wrap">
            {" "}
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              {" "}
              <Search className="h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search assessments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
                data-testid="input-search"
              />{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Filter className="h-4 w-4 text-muted-foreground" />{" "}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                {" "}
                <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                  {" "}
                  <SelectValue placeholder="Status" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Statuses</SelectItem>{" "}
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={outcomeFilter} onValueChange={setOutcomeFilter}>
                {" "}
                <SelectTrigger className="w-[180px]" data-testid="select-outcome-filter">
                  {" "}
                  <SelectValue placeholder="Outcome" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Outcomes</SelectItem>{" "}
                  {Object.entries(outcomeLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          {isLoading ? (
            <div className="space-y-4">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredLias && filteredLias.length > 0 ? (
            <Table data-testid="table-lia-list">
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Assessment #</TableHead> <TableHead>Processing Activity</TableHead>{" "}
                  <TableHead>Interest Type</TableHead> <TableHead>Impact</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Outcome</TableHead>{" "}
                  <TableHead>Created</TableHead> <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredLias.map((lia) => (
                  <TableRow key={lia.id} data-testid={`row-lia-${lia.id}`}>
                    {" "}
                    <TableCell className="font-mono text-sm">{lia.assessmentNumber}</TableCell>{" "}
                    <TableCell className="font-medium">{lia.processingActivityName}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      {INTEREST_TYPES.find((t) => t.value === lia.interestType)?.label || "-"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {lia.impactSeverity && (
                        <Badge
                          variant={lia.impactSeverity === "severe" ? "destructive" : "secondary"}
                        >
                          {" "}
                          {IMPACT_SEVERITIES.find((s) => s.value === lia.impactSeverity)?.label}
                        </Badge>
                      )}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant={statusColors[lia.status || "draft"] as any}>
                        {" "}
                        {statusLabels[lia.status || "draft"]}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {lia.assessmentOutcome ? (
                        <Badge variant={outcomeColors[lia.assessmentOutcome] as any}>
                          {" "}
                          {outcomeLabels[lia.assessmentOutcome]}
                        </Badge>
                      ) : (
                        "-"
                      )}
                    </TableCell>{" "}
                    <TableCell className="text-muted-foreground">
                      {" "}
                      {format(new Date(lia.createdAt), "PP")}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewLia(lia)}
                        data-testid={`button-view-lia-${lia.id}`}
                      >
                        {" "}
                        <Eye className="h-4 w-4" />{" "}
                      </Button>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>
          ) : (
            <div className="text-center py-12">
              {" "}
              <Scale className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
              <h3 className="text-lg font-semibold mb-2">No LIA Assessments</h3>{" "}
              <p className="text-muted-foreground mb-4">
                Create your first Legitimate Interest Assessment
              </p>{" "}
              <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-first-lia">
                {" "}
                <Plus className="h-4 w-4 mr-2" /> Create First LIA
              </Button>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {renderViewDialog()}
    </div>
  );
}

export function LegitimateInterestTab() {
  return <LegitimateInterestAssessmentContent showHeader={false} />;
}

export default function LegitimateInterestAssessment() {
  return <LegitimateInterestAssessmentContent />;
}
