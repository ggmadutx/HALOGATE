import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Shield,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Building2,
  Database,
  FileText,
  Activity,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Lock,
  Users,
  Blocks,
  Bell,
  TrendingUp,
  Globe,
  ClipboardCheck,
  Calendar,
  GraduationCap,
  Eye,
  Stethoscope,
  Plus,
  Pencil,
  Trash2,
  Play,
  Search,
  ChevronRight,
  Loader2,
  Info,
  Key,
  Hash,
  UserX,
  ShieldOff,
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface BreachNotificationRule {
  id: number;
  jurisdiction: string;
  regulation: string;
  description: string;
  authorityNotificationHours: number | null;
  individualNotificationHours: number | null;
  mediaNotificationRequired: boolean;
  thresholdRecords: number | null;
  authorityName: string;
  authorityContactUrl: string | null;
  regulatoryReference: string;
  isActive: boolean;
}

interface HipaaControl {
  id: string;
  title: string;
  description: string;
  domain: string;
  status: string;
  mappedFrameworks: string[];
}

interface CrossMapping {
  hipaaControl: string;
  soc2Control: string;
  iso27001Control: string;
  coverage: number;
}

interface EphiSystem {
  id: number;
  name: string;
  systemType: string;
  description?: string;
  dataCategories: string[];
  encryptionStatus: string;
  encryptionMethod?: string;
  accessControlLevel: string;
  location?: string;
  owner?: string;
  lastRiskAssessmentDate?: string;
  nextRiskAssessmentDate?: string;
  riskScore?: number;
  userCount?: number;
  dataVolume?: string;
  backupFrequency?: string;
  disasterRecoveryTested?: boolean;
  minimumNecessaryPolicy?: boolean;
  auditLoggingEnabled?: boolean;
  status: string;
  notes?: string;
}

interface OcrFinding {
  id: number;
  simulationRunId: string;
  protocolArea: string;
  findingTitle: string;
  findingDescription: string;
  severity: string;
  cfrReference?: string;
  currentState?: string;
  requiredAction: string;
  remediationSteps?: string;
  assignedTo?: string;
  dueDate?: string;
  status: string;
  evidenceRequired?: string;
}

interface OnboardingRecord {
  id: number;
  entityType: string;
  entityName: string;
  npiNumber?: string;
  currentStep: number;
  totalSteps: number;
  stepData: any;
  riskAssessmentScore?: number;
  gapAnalysisResults?: any;
  implementationPlan?: any;
  status: string;
}

interface ReidentificationLogEntry {
  requestId: string;
  requestedBy: string;
  requestedAt: string;
  justification: string;
  sourceSystemReference: string;
}

interface PhiTokenRecord {
  id: number;
  token: string;
  originalDataType: string;
  ephiSystemId: number | null;
  ephiSystemName: string | null;
  deidentificationMethod: string;
  safeHarborIdentifiersRemoved: string[];
  expertDeterminationBasis?: string;
  createdBy: string;
  reidentificationLog: ReidentificationLogEntry[];
  lastAccessedAt?: string;
  accessCount: number;
  isActive: boolean;
  hipaaControlRef: string;
  createdAt: string;
}

interface TokenCoverage {
  totalEphiSystems: number;
  systemsWithTokens: number;
  coveragePercent: number;
  totalActiveTokens: number;
  tokensByDataType: Record<string, number>;
  tokensByMethod: { safe_harbor: number; expert_determination: number };
  safeHarborCoverage: {
    identifiersCovered: string[];
    identifiersMissing: string[];
    coveragePercent: number;
  };
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, { className: string; label: string }> = {
    implemented: {
      className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      label: "Implemented",
    },
    partial: {
      className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
      label: "Partial",
    },
    planned: {
      className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      label: "Planned",
    },
    not_started: {
      className: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
      label: "Not Started",
    },
    active: {
      className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      label: "Active",
    },
    expired: {
      className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      label: "Expired",
    },
    overdue: {
      className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      label: "Overdue",
    },
    upcoming: {
      className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      label: "Upcoming",
    },
    compliant: {
      className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      label: "Compliant",
    },
    open: {
      className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      label: "Open",
    },
    in_progress: {
      className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      label: "In Progress",
    },
    resolved: {
      className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      label: "Resolved",
    },
    remediated: {
      className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      label: "Remediated",
    },
    investigating: {
      className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
      label: "Investigating",
    },
    contained: {
      className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      label: "Contained",
    },
    closed: {
      className: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
      label: "Closed",
    },
    plan_generated: {
      className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
      label: "Plan Ready",
    },
    completed: {
      className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      label: "Completed",
    },
  };
  const v = variants[status] || variants.not_started;
  return (
    <Badge className={v.className} data-testid={`status-badge-${status}`}>
      {v.label}
    </Badge>
  );
}

function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  const circumference = 2 * Math.PI * 36;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  return (
    <div
      className="flex flex-col items-center gap-2"
      data-testid={`score-ring-${label.toLowerCase().replace(/\s/g, "-")}`}
    >
      {" "}
      <div className="relative w-20 h-20">
        {" "}
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          {" "}
          <circle
            cx="40"
            cy="40"
            r="36"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-muted/20"
          />{" "}
          <circle
            cx="40"
            cy="40"
            r="36"
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000"
          />{" "}
        </svg>{" "}
        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">
          {score}%
        </span>{" "}
      </div>{" "}
      <span className="text-xs text-muted-foreground font-medium text-center">{label}</span>{" "}
    </div>
  );
}

function PriorityIndicator({ level }: { level: "critical" | "high" | "medium" | "low" | "info" }) {
  const colors = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-green-500",
    info: "bg-blue-500",
  };
  return <span className={`inline-block w-2 h-2 rounded-full ${colors[level]}`} />;
}

const SYSTEM_TYPES = [
  "EHR",
  "Lab",
  "Pharmacy",
  "Billing",
  "Imaging",
  "Patient Portal",
  "Mobile App",
  "Database",
  "Analytics",
  "Telehealth",
  "IoMT",
  "Financial",
  "Web Application",
  "Other",
];
const DATA_CATEGORIES = [
  "Demographics",
  "Diagnoses",
  "Medications",
  "Lab Results",
  "Imaging",
  "Notes",
  "SSN",
  "Insurance",
  "Claims",
  "Vitals",
  "Appointments",
  "Messages",
  "Genetic Data",
  "Mental Health",
  "Substance Abuse",
  "HIV/AIDS",
  "De-identified Data",
  "Aggregate Reports",
];

const ONBOARDING_STEPS = [
  { step: 1, title: "Entity Classification", description: "Classify your covered entity type" },
  { step: 2, title: "ePHI Scope Mapping", description: "Identify all ePHI data flows" },
  { step: 3, title: "Workforce Roster", description: "Document workforce with ePHI access" },
  { step: 4, title: "BAA Inventory", description: "List all business associates" },
  { step: 5, title: "Risk Assessment", description: "Complete security risk questionnaire" },
  { step: 6, title: "Policy Gap Analysis", description: "Identify policy and procedure gaps" },
  { step: 7, title: "Implementation Plan", description: "Generate your 90-day action plan" },
];

const SAFE_HARBOR_18_IDENTIFIERS = [
  { id: "name", label: "Names", description: "Full name or any part of a name" },
  {
    id: "geographic_subdivision",
    label: "Geographic subdivisions",
    description: "Smaller than a state (address, city, county, zip",
  },
  {
    id: "dates_except_year",
    label: "Dates (except year)",
    description: "Admission, discharge, death dates; dates of service",
  },
  { id: "phone", label: "Telephone numbers", description: "All telephone numbers" },
  { id: "fax", label: "Fax numbers", description: "All fax numbers" },
  { id: "email", label: "Email addresses", description: "Electronic mail addresses" },
  { id: "ssn", label: "Social security numbers", description: "Full or partial SSNs" },
  { id: "mrn", label: "Medical record numbers", description: "All medical record numbers" },
  {
    id: "health_plan_id",
    label: "Health plan beneficiary numbers",
    description: "Insurance member IDs and beneficiary numbers",
  },
  {
    id: "account_number",
    label: "Account numbers",
    description: "Financial and bank account numbers",
  },
  {
    id: "certificate_license",
    label: "Certificate/license numbers",
    description: "Professional licenses, certificates",
  },
  {
    id: "device_id",
    label: "Vehicle/device identifiers",
    description: "VINs, device serial numbers, IMEIs",
  },
  { id: "url", label: "Web URLs", description: "Web Universal Resource Locators" },
  { id: "ip_address", label: "IP addresses", description: "Internet Protocol addresses" },
  {
    id: "biometric",
    label: "Biometric identifiers",
    description: "Fingerprints, voiceprints, retinal scans",
  },
  {
    id: "full_face_photo",
    label: "Full-face photos",
    description: "Full-face photographs and comparable images",
  },
  {
    id: "date_of_birth",
    label: "Date of birth",
    description: "Birth dates including year if age ≥ 90",
  },
  {
    id: "unique_identifier",
    label: "Other unique identifiers",
    description: "Any other unique identifying numbers, codes, or characteristics",
  },
] as const;

const PHI_DATA_TYPE_OPTIONS = [
  { value: "name", label: "Names" },
  { value: "geographic_subdivision", label: "Geographic Subdivisions" },
  { value: "dates_except_year", label: "Dates (except year)" },
  { value: "phone", label: "Telephone Numbers" },
  { value: "fax", label: "Fax Numbers" },
  { value: "email", label: "Email Addresses" },
  { value: "ssn", label: "Social Security Numbers" },
  { value: "mrn", label: "Medical Record Numbers" },
  { value: "health_plan_id", label: "Health Plan Beneficiary Numbers" },
  { value: "account_number", label: "Account Numbers" },
  { value: "certificate_license", label: "Certificate/License Numbers" },
  { value: "device_id", label: "Vehicle/Device Identifiers" },
  { value: "url", label: "Web URLs" },
  { value: "ip_address", label: "IP Addresses" },
  { value: "biometric", label: "Biometric Identifiers" },
  { value: "full_face_photo", label: "Full-Face Photographs" },
  { value: "date_of_birth", label: "Date of Birth" },
  { value: "unique_identifier", label: "Other Unique Identifiers" },
  { value: "custom", label: "Custom Identifier" },
];

function getInitialForm(editSystem: EphiSystem | null) {
  return {
    name: editSystem?.name || "",
    systemType: editSystem?.systemType || "EHR",
    description: editSystem?.description || "",
    dataCategories: editSystem?.dataCategories || [],
    encryptionStatus: editSystem?.encryptionStatus || "unencrypted",
    encryptionMethod: editSystem?.encryptionMethod || "",
    accessControlLevel: editSystem?.accessControlLevel || "minimal",
    location: editSystem?.location || "",
    owner: editSystem?.owner || "",
    lastRiskAssessmentDate: editSystem?.lastRiskAssessmentDate || "",
    nextRiskAssessmentDate: editSystem?.nextRiskAssessmentDate || "",
    userCount: editSystem?.userCount || 0,
    dataVolume: editSystem?.dataVolume || "",
    backupFrequency: editSystem?.backupFrequency || "daily",
    disasterRecoveryTested: editSystem?.disasterRecoveryTested || false,
    minimumNecessaryPolicy: editSystem?.minimumNecessaryPolicy || false,
    auditLoggingEnabled: editSystem?.auditLoggingEnabled || false,
    notes: editSystem?.notes || "",
  };
}

function EphiSystemDialog({
  open,
  onOpenChange,
  editSystem,
  onSave,
  saving,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editSystem: EphiSystem | null;
  onSave: (data: any) => void;
  saving: boolean;
}) {
  const [form, setForm] = useState(getInitialForm(editSystem));

  useEffect(() => {
    if (open) setForm(getInitialForm(editSystem));
  }, [open, editSystem]);

  const toggleCategory = (cat: string) => {
    setForm((prev) => ({
      ...prev,
      dataCategories: prev.dataCategories.includes(cat)
        ? prev.dataCategories.filter((c) => c !== cat)
        : [...prev.dataCategories, cat],
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle data-testid="dialog-title-ephi">
            {editSystem ? "Edit ePHI System" : "Add ePHI System"}
          </DialogTitle>{" "}
        </DialogHeader>{" "}
        <div className="space-y-4">
          {" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div>
              {" "}
              <Label htmlFor="name">System Name *</Label>{" "}
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Primary EHR System"
                data-testid="input-ephi-name"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="systemType">System Type *</Label>{" "}
              <Select
                value={form.systemType}
                onValueChange={(v) => setForm((prev) => ({ ...prev, systemType: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-ephi-type">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {SYSTEM_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <div>
            {" "}
            <Label htmlFor="description">Description</Label>{" "}
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of system purpose"
              data-testid="input-ephi-description"
            />{" "}
          </div>{" "}
          <div>
            {" "}
            <Label>ePHI Data Categories</Label>{" "}
            <div className="flex flex-wrap gap-2 mt-1">
              {" "}
              {DATA_CATEGORIES.map((cat) => (
                <Badge
                  key={cat}
                  variant={form.dataCategories.includes(cat) ? "default" : "outline"}
                  className="cursor-pointer select-none"
                  onClick={() => toggleCategory(cat)}
                  data-testid={`toggle-category-${cat.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {" "}
                  {cat}
                </Badge>
              ))}
            </div>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div>
              {" "}
              <Label>Encryption Status</Label>{" "}
              <Select
                value={form.encryptionStatus}
                onValueChange={(v) => setForm((prev) => ({ ...prev, encryptionStatus: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-encryption">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="encrypted">Fully Encrypted</SelectItem>{" "}
                  <SelectItem value="partial">Partially Encrypted</SelectItem>{" "}
                  <SelectItem value="unencrypted">Unencrypted</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div>
              {" "}
              <Label>Access Control Level</Label>{" "}
              <Select
                value={form.accessControlLevel}
                onValueChange={(v) => setForm((prev) => ({ ...prev, accessControlLevel: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-access-level">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="strict">Strict (MFA + RBAC)</SelectItem>{" "}
                  <SelectItem value="moderate">Moderate (RBAC)</SelectItem>{" "}
                  <SelectItem value="minimal">Minimal</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div>
              {" "}
              <Label htmlFor="owner">System Owner</Label>{" "}
              <Input
                id="owner"
                value={form.owner}
                onChange={(e) => setForm((prev) => ({ ...prev, owner: e.target.value }))}
                placeholder="Responsible person or team"
                data-testid="input-ephi-owner"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="location">Location</Label>{" "}
              <Input
                id="location"
                value={form.location}
                onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                placeholder="e.g. AWS us-east-1"
                data-testid="input-ephi-location"
              />{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div>
              {" "}
              <Label htmlFor="lastAssessment">Last Risk Assessment</Label>{" "}
              <Input
                id="lastAssessment"
                type="date"
                value={form.lastRiskAssessmentDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, lastRiskAssessmentDate: e.target.value }))
                }
                data-testid="input-last-assessment"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="backupFrequency">Backup Frequency</Label>{" "}
              <Select
                value={form.backupFrequency}
                onValueChange={(v) => setForm((prev) => ({ ...prev, backupFrequency: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-backup">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="continuous">Continuous</SelectItem>{" "}
                  <SelectItem value="hourly">Hourly</SelectItem>{" "}
                  <SelectItem value="daily">Daily</SelectItem>{" "}
                  <SelectItem value="weekly">Weekly</SelectItem>{" "}
                  <SelectItem value="none">None</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-3 border rounded-lg p-3">
            {" "}
            <Label className="text-sm font-medium">Security Controls</Label>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Checkbox
                checked={form.auditLoggingEnabled}
                onCheckedChange={(v) => setForm((prev) => ({ ...prev, auditLoggingEnabled: !!v }))}
                data-testid="checkbox-audit-logging"
              />{" "}
              <span className="text-sm">Audit logging enabled (164.312(b))</span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Checkbox
                checked={form.minimumNecessaryPolicy}
                onCheckedChange={(v) =>
                  setForm((prev) => ({ ...prev, minimumNecessaryPolicy: !!v }))
                }
                data-testid="checkbox-min-necessary"
              />{" "}
              <span className="text-sm">Minimum necessary policy enforced (164.502(b))</span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Checkbox
                checked={form.disasterRecoveryTested}
                onCheckedChange={(v) =>
                  setForm((prev) => ({ ...prev, disasterRecoveryTested: !!v }))
                }
                data-testid="checkbox-dr-tested"
              />{" "}
              <span className="text-sm">Disaster recovery tested (164.308(a)(7))</span>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <DialogFooter>
          {" "}
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-ephi"
          >
            Cancel
          </Button>{" "}
          <Button
            onClick={() => onSave(form)}
            disabled={saving || !form.name || !form.systemType}
            data-testid="button-save-ephi"
          >
            {" "}
            {saving && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
            {editSystem ? "Update System" : "Add System"}
          </Button>{" "}
        </DialogFooter>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

function EphiSystemsTab() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editSystem, setEditSystem] = useState<EphiSystem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  // Tokenization state
  const [tokenizeDialogOpen, setTokenizeDialogOpen] = useState(false);
  const [tokenizeSystemId, setTokenizeSystemId] = useState<string>("");
  const [deidentMethod, setDeidentMethod] = useState<"safe_harbor" | "expert_determination">(
    "safe_harbor",
  );
  const [selectedIdentifiers, setSelectedIdentifiers] = useState<string[]>([]);
  const [selectedDataType, setSelectedDataType] = useState<string>("name");
  const [expertBasis, setExpertBasis] = useState<string>("");
  const [tokenCount, setTokenCount] = useState<number>(1);
  const [reidentifyDialogOpen, setReidentifyDialogOpen] = useState(false);
  const [auditLogDialogOpen, setAuditLogDialogOpen] = useState(false);
  const [selectedToken, setSelectedToken] = useState<PhiTokenRecord | null>(null);
  const [reidentJustification, setReidentJustification] = useState<string>("");
  const [showInactive, setShowInactive] = useState(false);
  const [vaultExpanded, setVaultExpanded] = useState(false);

  const {
    data: systems = [],
    isLoading,
    isError,
  } = useQuery<EphiSystem[]>({
    queryKey: ["/api/healthcare-governance/ephi-systems"],
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/healthcare-governance/ephi-systems", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/ephi-systems"] });
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/dashboard"] });
      setDialogOpen(false);
      toast({ title: "ePHI system added", description: "Risk score calculated automatically." });
    },
    onError: () => toast({ title: "Failed to add system", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      apiRequest("PATCH", `/api/healthcare-governance/ephi-systems/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/ephi-systems"] });
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/dashboard"] });
      setDialogOpen(false);
      setEditSystem(null);
      toast({ title: "ePHI system updated" });
    },
    onError: () => toast({ title: "Failed to update system", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      apiRequest("DELETE", `/api/healthcare-governance/ephi-systems/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/ephi-systems"] });
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/dashboard"] });
      setDeleteConfirm(null);
      toast({ title: "ePHI system removed" });
    },
    onError: () => toast({ title: "Failed to delete system", variant: "destructive" }),
  });

  const handleSave = (data: any) => {
    if (editSystem) {
      updateMutation.mutate({ id: editSystem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  // Tokenization queries & mutations
  const { data: tokens = [], refetch: refetchTokens } = useQuery<PhiTokenRecord[]>({
    queryKey: ["/api/healthcare-governance/phi-tokens", showInactive],
    queryFn: () =>
      fetch(`/api/healthcare-governance/phi-tokens?isActive=${!showInactive}`).then((r) =>
        r.json(),
      ),
  });

  const { data: coverage, refetch: refetchCoverage } = useQuery<TokenCoverage>({
    queryKey: ["/api/healthcare-governance/phi-tokenization/coverage"],
  });

  const { data: auditLog = [] } = useQuery<ReidentificationLogEntry[]>({
    queryKey: ["/api/healthcare-governance/phi-tokens", selectedToken?.id, "audit-log"],
    queryFn: () =>
      selectedToken
        ? fetch(`/api/healthcare-governance/phi-tokens/${selectedToken.id}/audit-log`).then((r) =>
            r.json(),
          )
        : Promise.resolve([]),
    enabled: !!selectedToken && auditLogDialogOpen,
  });

  const tokenizeMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/healthcare-governance/phi-tokenize", data),
    onSuccess: async () => {
      await refetchTokens();
      await refetchCoverage();
      setTokenizeDialogOpen(false);
      setSelectedIdentifiers([]);
      setExpertBasis("");
      setTokenCount(1);
      setVaultExpanded(true);
      toast({ title: "PHI token generated", description: "Registered in de-identification vault" });
    },
    onError: () => toast({ title: "Tokenization failed", variant: "destructive" }),
  });

  const reidentifyMutation = useMutation({
    mutationFn: ({ id, justification }: { id: number; justification: string }) =>
      apiRequest("POST", `/api/healthcare-governance/phi-tokens/${id}/reidentify`, {
        justification,
      }),
    onSuccess: async (res: any) => {
      const data = await res.json();
      await refetchTokens();
      setReidentifyDialogOpen(false);
      setReidentJustification("");
      toast({
        title: "Re-identification request logged",
        description: `Request ID:${data.requestId}. Contact${data.sourceSystemName}`,
      });
    },
    onError: () => toast({ title: "Re-identification failed", variant: "destructive" }),
  });

  const deactivateTokenMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/healthcare-governance/phi-tokens/${id}`),
    onSuccess: async () => {
      await refetchTokens();
      await refetchCoverage();
      toast({ title: "Token deactivated", description: "Audit trail preserved." });
    },
    onError: () => toast({ title: "Deactivation failed", variant: "destructive" }),
  });

  const toggleIdentifier = (id: string) =>
    setSelectedIdentifiers((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );

  const handleTokenize = () => {
    if (!tokenizeSystemId) {
      toast({ title: "Select an ePHI system", variant: "destructive" });
      return;
    }
    tokenizeMutation.mutate({
      ephiSystemId: parseInt(tokenizeSystemId),
      originalDataType: selectedDataType,
      deidentificationMethod: deidentMethod,
      safeHarborIdentifiersRemoved:
        deidentMethod === "safe_harbor" ? selectedIdentifiers : undefined,
      expertDeterminationBasis: deidentMethod === "expert_determination" ? expertBasis : undefined,
      count: tokenCount,
    });
  };

  const dataTypeLabel = (type: string) =>
    PHI_DATA_TYPE_OPTIONS.find((o) => o.value === type)?.label || type;

  const riskColor = (score?: number) => {
    if (!score) return "text-muted-foreground";
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 50) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  if (isLoading) return <Skeleton className="h-64" />;

  return (
    <>
      {" "}
      <Card data-testid="card-ephi-inventory">
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <Database className="h-5 w-5 text-blue-500" /> ePHI System Inventory
              </CardTitle>{" "}
              <CardDescription>Full inventory of systems</CardDescription>{" "}
            </div>{" "}
            <Button
              size="sm"
              onClick={() => {
                setEditSystem(null);
                setDialogOpen(true);
              }}
              data-testid="button-add-ephi"
            >
              {" "}
              <Plus className="h-4 w-4 mr-1.5" /> Add System
            </Button>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {systems.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <Database className="h-10 w-10 mx-auto mb-3 opacity-40" />{" "}
              <p className="font-medium">No ePHI systems documented yet</p>{" "}
              <p className="text-sm mt-1">
                Add your first system to begin building your ePHI inventory for HIPAA compliance.
              </p>{" "}
              <Button
                size="sm"
                className="mt-4"
                onClick={() => {
                  setEditSystem(null);
                  setDialogOpen(true);
                }}
                data-testid="button-add-first-ephi"
              >
                {" "}
                <Plus className="h-4 w-4 mr-1.5" /> Add Your First System
              </Button>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>System</TableHead> <TableHead>Type</TableHead>{" "}
                  <TableHead>PHI Categories</TableHead> <TableHead>Encryption</TableHead>{" "}
                  <TableHead>Access</TableHead> <TableHead>Risk Score</TableHead>{" "}
                  <TableHead className="text-right">Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {systems.map((system) => (
                  <TableRow key={system.id} data-testid={`row-ephi-${system.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      <div>
                        {" "}
                        <span className="font-medium">{system.name}</span>{" "}
                        {system.owner && (
                          <p className="text-xs text-muted-foreground">{system.owner}</p>
                        )}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {system.systemType}
                      </Badge>
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex flex-wrap gap-1 max-w-[180px]">
                        {" "}
                        {system.dataCategories.slice(0, 3).map((cat) => (
                          <Badge key={cat} variant="secondary" className="text-[10px]">
                            {cat}
                          </Badge>
                        ))}
                        {system.dataCategories.length > 3 && (
                          <Badge variant="secondary" className="text-[10px]">
                            +{system.dataCategories.length - 3}
                          </Badge>
                        )}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {system.encryptionStatus === "encrypted" ? (
                        <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
                          <Lock className="h-3.5 w-3.5" /> Encrypted
                        </span>
                      ) : system.encryptionStatus === "partial" ? (
                        <span className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400 text-sm">
                          <AlertTriangle className="h-3.5 w-3.5" /> Partial
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-600 dark:text-red-400 text-sm">
                          <XCircle className="h-3.5 w-3.5" /> None
                        </span>
                      )}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        className={
                          system.accessControlLevel === "strict"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                            : system.accessControlLevel === "moderate"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                        }
                      >
                        {system.accessControlLevel}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <span
                        className={`font-bold ${riskColor(system.riskScore)}`}
                        data-testid={`text-risk-score-${system.id}`}
                      >
                        {" "}
                        {system.riskScore ?? "—"}/100
                      </span>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-right">
                      {" "}
                      <div className="flex items-center justify-end gap-1">
                        {" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs px-2"
                          onClick={() => {
                            setTokenizeSystemId(String(system.id));
                            setTokenizeDialogOpen(true);
                            setVaultExpanded(true);
                          }}
                          data-testid={`button-tokenize-${system.id}`}
                        >
                          {" "}
                          <Key className="h-3.5 w-3.5 mr-1 text-purple-500" /> De-ID
                        </Button>{" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditSystem(system);
                            setDialogOpen(true);
                          }}
                          data-testid={`button-edit-ephi-${system.id}`}
                        >
                          {" "}
                          <Pencil className="h-3.5 w-3.5" />{" "}
                        </Button>{" "}
                        {deleteConfirm === system.id ? (
                          <div className="flex items-center gap-1">
                            {" "}
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => deleteMutation.mutate(system.id)}
                              data-testid={`button-confirm-delete-${system.id}`}
                            >
                              {" "}
                              {deleteMutation.isPending ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                "Delete"
                              )}
                            </Button>{" "}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteConfirm(null)}
                            >
                              Cancel
                            </Button>{" "}
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteConfirm(system.id)}
                            data-testid={`button-delete-ephi-${system.id}`}
                          >
                            {" "}
                            <Trash2 className="h-3.5 w-3.5 text-red-500" />{" "}
                          </Button>
                        )}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <EphiSystemDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditSystem(null);
        }}
        editSystem={editSystem}
        onSave={handleSave}
        saving={createMutation.isPending || updateMutation.isPending}
      />{" "}
      {/* ── PHI De-identification & Tokenization ───────────────────────── */}
      <Card data-testid="card-phi-deident">
        {" "}
        <CardHeader
          className="cursor-pointer select-none"
          onClick={() => setVaultExpanded((v) => !v)}
        >
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <Key className="h-5 w-5 text-purple-500" />{" "}
                <CardTitle className="text-base">PHI De-identification & Token Vault</CardTitle>{" "}
                <Badge variant="outline" className="text-[10px] font-mono">
                  §164.514(b)
                </Badge>{" "}
              </div>{" "}
              <div className="flex items-center gap-3 ml-2">
                {" "}
                {coverage && (
                  <>
                    {" "}
                    <span className="text-xs text-muted-foreground">
                      {coverage.totalActiveTokens} active tokens
                    </span>{" "}
                    <span className="text-xs text-muted-foreground">·</span>{" "}
                    <span className="text-xs text-muted-foreground">
                      {coverage.coveragePercent}% systems covered
                    </span>{" "}
                    <span className="text-xs text-muted-foreground">·</span>{" "}
                    <span className="text-xs text-muted-foreground">
                      {coverage.safeHarborCoverage.identifiersCovered.length}/18 Safe Harbor
                      identifiers
                    </span>{" "}
                  </>
                )}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  setTokenizeSystemId("");
                  setTokenizeDialogOpen(true);
                }}
                data-testid="btn-open-tokenize"
              >
                {" "}
                <Plus className="h-3.5 w-3.5 mr-1" /> Generate Token
              </Button>{" "}
              <ChevronRight
                className={`h-4 w-4 text-muted-foreground transition-transform ${vaultExpanded ? "rotate-90" : ""}`}
              />{" "}
            </div>{" "}
          </div>{" "}
          {!vaultExpanded && (
            <CardDescription className="mt-1">Track de-identification of PHI</CardDescription>
          )}
        </CardHeader>{" "}
        {vaultExpanded && (
          <CardContent className="space-y-5">
            {" "}
            {/* Coverage summary row */}
            <div className="grid grid-cols-3 gap-3">
              {" "}
              <div className="p-3 rounded-lg border bg-muted/30 text-center">
                {" "}
                <p className="text-xl font-bold">{coverage?.coveragePercent ?? 0}%</p>{" "}
                <p className="text-xs text-muted-foreground mt-0.5">ePHI System Coverage</p>{" "}
                <Progress value={coverage?.coveragePercent ?? 0} className="mt-2 h-1.5" />{" "}
              </div>{" "}
              <div className="p-3 rounded-lg border bg-muted/30 text-center">
                {" "}
                <p className="text-xl font-bold">{coverage?.totalActiveTokens ?? 0}</p>{" "}
                <p className="text-xs text-muted-foreground mt-0.5">Active Tokens</p>{" "}
                <p className="text-xs text-muted-foreground">
                  {coverage?.tokensByMethod.safe_harbor ?? 0} Safe Harbor ·{" "}
                  {coverage?.tokensByMethod.expert_determination ?? 0} Expert Det.
                </p>{" "}
              </div>{" "}
              <div className="p-3 rounded-lg border bg-muted/30 text-center">
                {" "}
                <p className="text-xl font-bold">
                  {coverage?.safeHarborCoverage.identifiersCovered.length ?? 0}/18
                </p>{" "}
                <p className="text-xs text-muted-foreground mt-0.5">Safe Harbor Identifiers</p>{" "}
                <Progress
                  value={coverage?.safeHarborCoverage.coveragePercent ?? 0}
                  className="mt-2 h-1.5"
                />{" "}
              </div>{" "}
            </div>{" "}
            {/* 18-identifier checklist */}
            <div>
              {" "}
              <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
                {" "}
                <ShieldOff className="h-4 w-4 text-purple-500" /> Safe Harbor §164.514(b)(2) — 18
                Identifier Checklist
              </p>{" "}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                {" "}
                {SAFE_HARBOR_18_IDENTIFIERS.map((identifier, i) => {
                  const covered =
                    coverage?.safeHarborCoverage.identifiersCovered.includes(identifier.id) ??
                    false;
                  return (
                    <div
                      key={identifier.id}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-sm ${covered ? "border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/10" : "border-muted bg-muted/20"}`}
                      data-testid={`identifier-row-${identifier.id}`}
                    >
                      {" "}
                      {covered ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      )}
                      <span className="text-xs">
                        {i + 1}. {identifier.label}
                      </span>{" "}
                    </div>
                  );
                })}
              </div>{" "}
            </div>{" "}
            {/* Token vault table */}
            <div>
              {" "}
              <div className="flex items-center justify-between mb-2">
                {" "}
                <p className="text-sm font-medium flex items-center gap-1.5">
                  {" "}
                  <Hash className="h-4 w-4 text-blue-500" /> Token Vault
                </p>{" "}
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                  {" "}
                  <input
                    type="checkbox"
                    checked={showInactive}
                    onChange={(e) => setShowInactive(e.target.checked)}
                    className="rounded"
                  />{" "}
                  Show inactive
                </label>{" "}
              </div>{" "}
              {tokens.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground">
                  {" "}
                  <Key className="h-8 w-8 mx-auto mb-2 opacity-30" />{" "}
                  <p className="text-sm">No tokens generated yet.</p>{" "}
                  <p className="text-xs mt-1">
                    Use "Tokenize PHI" on any ePHI system row, or click "Generate Token" above.
                  </p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Token</TableHead> <TableHead>Data Type</TableHead>{" "}
                      <TableHead>ePHI System</TableHead> <TableHead>Method</TableHead>{" "}
                      <TableHead>Accesses</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {tokens.map((token) => (
                      <TableRow
                        key={token.id}
                        className={!token.isActive ? "opacity-50" : ""}
                        data-testid={`row-token-${token.id}`}
                      >
                        {" "}
                        <TableCell>
                          <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                            {token.token.substring(0, 20)}…
                          </code>
                        </TableCell>{" "}
                        <TableCell className="text-xs">
                          {dataTypeLabel(token.originalDataType)}
                        </TableCell>{" "}
                        <TableCell className="text-xs">{token.ephiSystemName || "—"}</TableCell>{" "}
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {token.deidentificationMethod === "safe_harbor"
                              ? "Safe Harbor"
                              : "Expert Det."}
                          </Badge>
                        </TableCell>{" "}
                        <TableCell className="text-center text-sm">{token.accessCount}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge
                            className={
                              token.isActive
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                                : "bg-gray-100 text-gray-600"
                            }
                          >
                            {" "}
                            {token.isActive ? "Active" : "Inactive"}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-1">
                            {" "}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-xs"
                              onClick={() => {
                                setSelectedToken(token);
                                setAuditLogDialogOpen(true);
                              }}
                            >
                              {" "}
                              <Eye className="h-3.5 w-3.5 mr-1" />
                              Log
                            </Button>{" "}
                            {token.isActive && (
                              <>
                                {" "}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 px-2 text-xs"
                                  onClick={() => {
                                    setSelectedToken(token);
                                    setReidentifyDialogOpen(true);
                                  }}
                                >
                                  {" "}
                                  <UserX className="h-3.5 w-3.5 mr-1" />
                                  Re-ID
                                </Button>{" "}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 px-2 text-xs text-destructive hover:text-destructive"
                                  onClick={() => deactivateTokenMutation.mutate(token.id)}
                                >
                                  {" "}
                                  <Trash2 className="h-3.5 w-3.5" />{" "}
                                </Button>{" "}
                              </>
                            )}
                          </div>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </div>{" "}
          </CardContent>
        )}
      </Card>{" "}
      {/* ── Tokenize Dialog ─────────────────────────────────────────────── */}
      <Dialog open={tokenizeDialogOpen} onOpenChange={setTokenizeDialogOpen}>
        {" "}
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Key className="h-5 w-5 text-blue-500" /> Generate PHI Token
            </DialogTitle>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="p-3 rounded-lg border border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-900/10 text-sm text-blue-800 dark:text-blue-300 flex gap-2">
              {" "}
              <Info className="h-4 w-4 shrink-0 mt-0.5" />{" "}
              <span>
                No PHI values are transmitted or stored. This records that your system has been
                de-identified for this identifier type.
              </span>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>ePHI System</Label>{" "}
              <Select value={tokenizeSystemId} onValueChange={setTokenizeSystemId}>
                {" "}
                <SelectTrigger>
                  <SelectValue placeholder="Select ePHI system..." />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {systems.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.name} ({s.systemType})
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Identifier Type</Label>{" "}
              <Select value={selectedDataType} onValueChange={setSelectedDataType}>
                {" "}
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {PHI_DATA_TYPE_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>De-identification Method</Label>{" "}
              <div className="grid grid-cols-2 gap-3">
                {" "}
                {(["safe_harbor", "expert_determination"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`p-3 rounded-lg border text-sm text-left transition-colors ${deidentMethod === m ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-muted hover:border-muted-foreground/50"}`}
                    onClick={() => setDeidentMethod(m)}
                  >
                    {" "}
                    <p className="font-medium">
                      {m === "safe_harbor" ? "Safe Harbor" : "Expert Determination"}
                    </p>{" "}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {m === "safe_harbor"
                        ? "§164.514(b)(2) — Remove all 18 identifiers"
                        : "§164.514(b)(1) — Statistical/scientific certification"}
                    </p>{" "}
                  </button>
                ))}
              </div>{" "}
            </div>{" "}
            {deidentMethod === "safe_harbor" && (
              <div className="space-y-2">
                {" "}
                <Label>Identifiers Removed from this System</Label>{" "}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto border rounded-lg p-3">
                  {" "}
                  {SAFE_HARBOR_18_IDENTIFIERS.map((id) => (
                    <label key={id.id} className="flex items-center gap-2 text-sm cursor-pointer">
                      {" "}
                      <Checkbox
                        checked={selectedIdentifiers.includes(id.id)}
                        onCheckedChange={() => toggleIdentifier(id.id)}
                      />{" "}
                      <span>{id.label}</span>{" "}
                    </label>
                  ))}
                </div>{" "}
                {selectedIdentifiers.length > 0 && (
                  <p className="text-xs text-green-600 dark:text-green-400">
                    {selectedIdentifiers.length} of 18 selected
                  </p>
                )}
              </div>
            )}
            {deidentMethod === "expert_determination" && (
              <div className="space-y-2">
                {" "}
                <Label>Expert Certification Basis</Label>{" "}
                <Textarea
                  placeholder="Describe the statistical methodology, expert qualifications"
                  value={expertBasis}
                  onChange={(e) => setExpertBasis(e.target.value)}
                  rows={3}
                />{" "}
              </div>
            )}
            <div className="space-y-2">
              {" "}
              <Label>Number of tokens (1–100)</Label>{" "}
              <Input
                type="number"
                min={1}
                max={100}
                value={tokenCount}
                onChange={(e) =>
                  setTokenCount(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))
                }
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setTokenizeDialogOpen(false)}>
              Cancel
            </Button>{" "}
            <Button
              onClick={handleTokenize}
              disabled={tokenizeMutation.isPending || !tokenizeSystemId}
            >
              {" "}
              {tokenizeMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
              ) : (
                <Key className="h-4 w-4 mr-1.5" />
              )}
              Generate {tokenCount > 1 ? `${tokenCount} Tokens` : "Token"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* ── Re-identification Dialog ─────────────────────────────────────── */}
      <Dialog open={reidentifyDialogOpen} onOpenChange={setReidentifyDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              <UserX className="h-5 w-5 text-orange-500" />
              Request Re-identification
            </DialogTitle>{" "}
          </DialogHeader>{" "}
          {selectedToken && (
            <div className="space-y-4">
              {" "}
              <div className="p-3 rounded-lg border border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-900/10 text-sm text-orange-800 dark:text-orange-300 flex gap-2">
                {" "}
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />{" "}
                <span>
                  Request permanently logged. You will be directed to the authorized source system —
                  PHI is never returned through this interface.
                </span>{" "}
              </div>{" "}
              <div className="text-sm space-y-1">
                {" "}
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-28">Data Type:</span>
                  {dataTypeLabel(selectedToken.originalDataType)}
                </div>{" "}
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-28">Source System:</span>
                  {selectedToken.ephiSystemName || "—"}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>
                  Business Justification <span className="text-destructive">*</span>
                </Label>{" "}
                <Textarea
                  placeholder="Describe the authorized business purpose requiring access"
                  value={reidentJustification}
                  onChange={(e) => setReidentJustification(e.target.value)}
                  rows={3}
                />{" "}
              </div>{" "}
            </div>
          )}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setReidentifyDialogOpen(false)}>
              Cancel
            </Button>{" "}
            <Button
              variant="destructive"
              onClick={() =>
                selectedToken &&
                reidentifyMutation.mutate({
                  id: selectedToken.id,
                  justification: reidentJustification,
                })
              }
              disabled={reidentifyMutation.isPending || reidentJustification.length < 10}
            >
              {" "}
              {reidentifyMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
              ) : (
                <UserX className="h-4 w-4 mr-1.5" />
              )}
              Submit Request
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* ── Audit Log Dialog ─────────────────────────────────────────────── */}
      <Dialog open={auditLogDialogOpen} onOpenChange={setAuditLogDialogOpen}>
        {" "}
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Re-identification Audit Log
            </DialogTitle>{" "}
          </DialogHeader>{" "}
          {selectedToken && (
            <div className="space-y-3">
              {" "}
              <p className="text-sm text-muted-foreground">
                <code className="font-mono bg-muted px-1.5 py-0.5 rounded">
                  {selectedToken.token.substring(0, 28)}…
                </code>{" "}
                · {dataTypeLabel(selectedToken.originalDataType)} · {selectedToken.ephiSystemName}
              </p>{" "}
              {auditLog.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground">
                  {" "}
                  <Eye className="h-8 w-8 mx-auto mb-2 opacity-30" />{" "}
                  <p className="text-sm">No re-identification requests on record.</p>{" "}
                </div>
              ) : (
                auditLog.map((entry, i) => (
                  <div key={i} className="p-3 rounded-lg border bg-muted/30 space-y-1.5 text-sm">
                    {" "}
                    <div className="flex justify-between">
                      <code className="text-xs font-mono text-muted-foreground">
                        {entry.requestId}
                      </code>
                      <span className="text-xs text-muted-foreground">
                        {new Date(entry.requestedAt).toLocaleString()}
                      </span>
                    </div>{" "}
                    <div>
                      <span className="text-muted-foreground">Requested by:</span>{" "}
                      {entry.requestedBy}
                    </div>{" "}
                    <div>
                      <span className="text-muted-foreground">Justification:</span>{" "}
                      {entry.justification}
                    </div>{" "}
                    <div className="text-xs text-muted-foreground border-t pt-1.5">
                      {entry.sourceSystemReference}
                    </div>{" "}
                  </div>
                ))
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAuditLogDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </>
  );
}

function OcrAuditSimTab() {
  const { toast } = useToast();
  const [simResult, setSimResult] = useState<any>(null);
  const [expandedFinding, setExpandedFinding] = useState<number | null>(null);

  const { data: existingFindings = [] } = useQuery<OcrFinding[]>({
    queryKey: ["/api/healthcare-governance/ocr-findings"],
  });

  const simulateMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/healthcare-governance/ocr-audit-simulate"),
    onSuccess: async (res) => {
      const data = await res.json();
      setSimResult(data);
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/ocr-findings"] });
      toast({
        title: "OCR Audit Simulation Complete",
        description: `${data.summary.totalFindings}finding(s) generated`,
      });
    },
    onError: () => toast({ title: "Simulation failed", variant: "destructive" }),
  });

  const updateFindingMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      apiRequest("PATCH", `/api/healthcare-governance/ocr-findings/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/ocr-findings"] });
      toast({ title: "Finding updated" });
    },
    onError: () => toast({ title: "Failed to update finding", variant: "destructive" }),
  });

  const latestRunId = existingFindings.length > 0 ? existingFindings[0].simulationRunId : null;
  const latestFindings = latestRunId
    ? existingFindings.filter((f) => f.simulationRunId === latestRunId)
    : [];

  const displayFindings =
    simResult?.protocolResults?.flatMap((p: any) => p.findings) || latestFindings;

  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
  const sortedFindings = [...displayFindings].sort(
    (a: any, b: any) =>
      (severityOrder[a.severity as keyof typeof severityOrder] ?? 5) -
      (severityOrder[b.severity as keyof typeof severityOrder] ?? 5),
  );

  return (
    <div className="space-y-4">
      {" "}
      <Card data-testid="card-ocr-sim">
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <Search className="h-5 w-5 text-red-500" /> OCR Audit Simulation
              </CardTitle>{" "}
              <CardDescription>Simulate an HHS Office for Civil Rights audit</CardDescription>{" "}
            </div>{" "}
            <Button
              onClick={() => simulateMutation.mutate()}
              disabled={simulateMutation.isPending}
              data-testid="button-run-simulation"
            >
              {" "}
              {simulateMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
              ) : (
                <Play className="h-4 w-4 mr-1.5" />
              )}
              Run Simulation
            </Button>{" "}
          </div>{" "}
        </CardHeader>{" "}
        {(simResult || latestFindings.length > 0) && (
          <CardContent>
            {" "}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              {" "}
              {[
                { label: "Total Findings", value: sortedFindings.length, color: "text-foreground" },
                {
                  label: "Critical",
                  value: sortedFindings.filter((f: any) => f.severity === "critical").length,
                  color: "text-red-600 dark:text-red-400",
                },
                {
                  label: "High",
                  value: sortedFindings.filter((f: any) => f.severity === "high").length,
                  color: "text-orange-600 dark:text-orange-400",
                },
                {
                  label: "Medium",
                  value: sortedFindings.filter((f: any) => f.severity === "medium").length,
                  color: "text-yellow-600 dark:text-yellow-400",
                },
                {
                  label: "Open",
                  value: sortedFindings.filter((f: any) => f.status === "open").length,
                  color: "text-blue-600 dark:text-blue-400",
                },
              ].map((s) => (
                <div key={s.label} className="p-3 rounded-lg border text-center">
                  {" "}
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>{" "}
                  <p className="text-xs text-muted-foreground">{s.label}</p>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>
        )}
      </Card>{" "}
      {sortedFindings.length > 0 && (
        <Card data-testid="card-ocr-findings">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base">Audit Findings</CardTitle>{" "}
            <CardDescription>Each finding maps to a specific 45 CFR</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-3">
              {" "}
              {sortedFindings.map((finding: any) => (
                <div
                  key={finding.id}
                  className={`border rounded-lg transition-colors ${finding.severity === "critical" ? "border-red-200 dark:border-red-800" : ""}`}
                  data-testid={`card-finding-${finding.id}`}
                >
                  {" "}
                  <div
                    className="p-4 cursor-pointer"
                    onClick={() =>
                      setExpandedFinding(expandedFinding === finding.id ? null : finding.id)
                    }
                  >
                    {" "}
                    <div className="flex items-start justify-between gap-3">
                      {" "}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        {" "}
                        <PriorityIndicator level={finding.severity as any} />{" "}
                        <div className="min-w-0">
                          {" "}
                          <div className="flex items-center gap-2 flex-wrap">
                            {" "}
                            <span className="text-sm font-medium">{finding.findingTitle}</span>{" "}
                            {finding.cfrReference && (
                              <Badge variant="outline" className="text-[10px] font-mono px-1.5">
                                {finding.cfrReference}
                              </Badge>
                            )}
                          </div>{" "}
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {finding.findingDescription}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 shrink-0">
                        {" "}
                        <StatusBadge status={finding.status} />{" "}
                        <ChevronRight
                          className={`h-4 w-4 transition-transform ${expandedFinding === finding.id ? "rotate-90" : ""}`}
                        />{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  {expandedFinding === finding.id && (
                    <div className="px-4 pb-4 border-t pt-3 space-y-3">
                      {" "}
                      {finding.currentState && (
                        <div>
                          {" "}
                          <p className="text-xs font-medium text-muted-foreground uppercase">
                            Current State
                          </p>{" "}
                          <p className="text-sm">{finding.currentState}</p>{" "}
                        </div>
                      )}
                      <div>
                        {" "}
                        <p className="text-xs font-medium text-muted-foreground uppercase">
                          Required Action
                        </p>{" "}
                        <p className="text-sm">{finding.requiredAction}</p>{" "}
                      </div>{" "}
                      {finding.remediationSteps && (
                        <div>
                          {" "}
                          <p className="text-xs font-medium text-muted-foreground uppercase">
                            Remediation Steps
                          </p>{" "}
                          <div className="text-sm whitespace-pre-line">
                            {finding.remediationSteps}
                          </div>{" "}
                        </div>
                      )}
                      {finding.evidenceRequired && (
                        <div>
                          {" "}
                          <p className="text-xs font-medium text-muted-foreground uppercase">
                            Evidence Required
                          </p>{" "}
                          <p className="text-sm">{finding.evidenceRequired}</p>{" "}
                        </div>
                      )}
                      <div className="flex items-center gap-3 pt-2">
                        {" "}
                        {finding.status === "open" && (
                          <>
                            {" "}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                updateFindingMutation.mutate({
                                  id: finding.id,
                                  data: { status: "in_progress" },
                                })
                              }
                              data-testid={`button-start-finding-${finding.id}`}
                            >
                              {" "}
                              Start Remediation
                            </Button>{" "}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                updateFindingMutation.mutate({
                                  id: finding.id,
                                  data: { status: "resolved" },
                                })
                              }
                              data-testid={`button-resolve-finding-${finding.id}`}
                            >
                              {" "}
                              Mark Resolved
                            </Button>{" "}
                          </>
                        )}
                        {finding.status === "in_progress" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              updateFindingMutation.mutate({
                                id: finding.id,
                                data: { status: "remediated" },
                              })
                            }
                            data-testid={`button-remediate-finding-${finding.id}`}
                          >
                            {" "}
                            <CheckCircle2 className="h-4 w-4 mr-1.5" /> Mark Remediated
                          </Button>
                        )}
                        {finding.dueDate && (
                          <span className="text-xs text-muted-foreground">
                            Due: {finding.dueDate}
                          </span>
                        )}
                      </div>{" "}
                    </div>
                  )}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {sortedFindings.length === 0 && !simulateMutation.isPending && (
        <Card>
          {" "}
          <CardContent className="py-12 text-center text-muted-foreground">
            {" "}
            <Search className="h-10 w-10 mx-auto mb-3 opacity-40" />{" "}
            <p className="font-medium">No audit simulation results yet</p>{" "}
            <p className="text-sm mt-1">
              Run a simulation to identify compliance gaps against OCR audit protocol areas.
            </p>{" "}
            <p className="text-xs mt-2">
              Tip: Add ePHI systems first for more accurate results.
            </p>{" "}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}

function CoveredEntityOnboardingTab() {
  const { toast } = useToast();

  const {
    data: onboarding,
    isLoading,
    isError,
  } = useQuery<OnboardingRecord | null>({
    queryKey: ["/api/healthcare-governance/covered-entity-onboarding"],
  });

  const [startForm, setStartForm] = useState({
    entityType: "hospital",
    entityName: "",
    npiNumber: "",
  });
  const [stepAnswers, setStepAnswers] = useState<Record<string, any>>({});

  const createMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest("POST", "/api/healthcare-governance/covered-entity-onboarding", data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/healthcare-governance/covered-entity-onboarding"],
      });
      toast({ title: "Onboarding started" });
    },
    onError: () => toast({ title: "Failed to start onboarding", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      apiRequest("PATCH", `/api/healthcare-governance/covered-entity-onboarding/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/healthcare-governance/covered-entity-onboarding"],
      });
    },
    onError: () => toast({ title: "Failed to save step", variant: "destructive" }),
  });

  const generatePlanMutation = useMutation({
    mutationFn: (id: number) =>
      apiRequest(
        "POST",
        `/api/healthcare-governance/covered-entity-onboarding/${id}/generate-plan`,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/healthcare-governance/covered-entity-onboarding"],
      });
      toast({ title: "Implementation plan generated" });
    },
    onError: () => toast({ title: "Failed to generate plan", variant: "destructive" }),
  });

  const saveStep = (step: number, data: Record<string, any>) => {
    if (!onboarding) return;
    const nextStep = step < 7 ? step + 1 : step;
    updateMutation.mutate({
      id: onboarding.id,
      data: {
        currentStep: nextStep,
        stepData: { steps: { [step]: data } },
        ...(step === 5 ? { riskAssessmentScore: data.riskScore } : {}),
        ...(step === 6 ? { gapAnalysisResults: data } : {}),
      },
    });
  };

  if (isLoading) return <Skeleton className="h-64" />;

  if (!onboarding) {
    return (
      <Card data-testid="card-onboarding-start">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-base flex items-center gap-2">
            {" "}
            <Building2 className="h-5 w-5 text-purple-500" /> Covered Entity Onboarding
          </CardTitle>{" "}
          <CardDescription>Start your guided HIPAA compliance setup</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="max-w-md space-y-4">
            {" "}
            <div>
              {" "}
              <Label>Entity Type *</Label>{" "}
              <Select
                value={startForm.entityType}
                onValueChange={(v) => setStartForm((prev) => ({ ...prev, entityType: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-entity-type">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="hospital">Hospital / Health System</SelectItem>{" "}
                  <SelectItem value="health_plan">Health Plan / Insurer</SelectItem>{" "}
                  <SelectItem value="clearinghouse">Healthcare Clearinghouse</SelectItem>{" "}
                  <SelectItem value="hybrid">Hybrid Entity</SelectItem>{" "}
                  <SelectItem value="clinic">Clinic / Provider Group</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="entityName">Organization Name *</Label>{" "}
              <Input
                id="entityName"
                value={startForm.entityName}
                onChange={(e) => setStartForm((prev) => ({ ...prev, entityName: e.target.value }))}
                placeholder="Your organization name"
                data-testid="input-entity-name"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="npiNumber">NPI Number (optional)</Label>{" "}
              <Input
                id="npiNumber"
                value={startForm.npiNumber}
                onChange={(e) => setStartForm((prev) => ({ ...prev, npiNumber: e.target.value }))}
                placeholder="10-digit NPI"
                data-testid="input-npi"
              />{" "}
            </div>{" "}
            <Button
              onClick={() => createMutation.mutate(startForm)}
              disabled={createMutation.isPending || !startForm.entityName}
              data-testid="button-start-onboarding"
            >
              {" "}
              {createMutation.isPending && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Begin Onboarding
            </Button>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const plan = onboarding.implementationPlan as any;
  const stepDataObj = (onboarding.stepData as any)?.steps || {};
  const currentStep = onboarding.currentStep;

  return (
    <div className="space-y-4">
      {" "}
      <Card data-testid="card-onboarding-progress">
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <Building2 className="h-5 w-5 text-purple-500" /> {onboarding.entityName} — HIPAA
                Onboarding
              </CardTitle>{" "}
              <CardDescription>
                {" "}
                Entity type: {onboarding.entityType.replace(/_/g, " ")} | Step {currentStep} of{" "}
                {onboarding.totalSteps}
              </CardDescription>{" "}
            </div>{" "}
            <StatusBadge status={onboarding.status} />{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="flex items-center gap-1 mb-6">
            {" "}
            {ONBOARDING_STEPS.map((s, i) => (
              <div key={s.step} className="flex items-center flex-1">
                {" "}
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold border-2 shrink-0 ${
                    s.step < currentStep
                      ? "bg-green-500 text-white border-green-500"
                      : s.step === currentStep
                        ? "bg-blue-500 text-white border-blue-500"
                        : "border-muted-foreground/30 text-muted-foreground"
                  }`}
                  data-testid={`step-indicator-${s.step}`}
                >
                  {" "}
                  {s.step < currentStep ? <CheckCircle2 className="h-4 w-4" /> : s.step}
                </div>{" "}
                {i < ONBOARDING_STEPS.length - 1 && (
                  <div
                    className={`h-0.5 flex-1 mx-1 ${s.step < currentStep ? "bg-green-500" : "bg-muted-foreground/20"}`}
                  />
                )}
              </div>
            ))}
          </div>{" "}
          <div className="text-sm">
            {" "}
            <p className="font-medium">{ONBOARDING_STEPS[currentStep - 1]?.title}</p>{" "}
            <p className="text-muted-foreground text-xs mt-0.5">
              {ONBOARDING_STEPS[currentStep - 1]?.description}
            </p>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {currentStep === 1 && (
        <Card data-testid="card-step-1">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base">Step 1: Entity Classification</CardTitle>{" "}
            <CardDescription>Confirm your HIPAA covered entity classification</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="p-4 rounded-lg bg-muted/50">
              {" "}
              <p className="text-sm">
                <strong>Selected:</strong> {onboarding.entityType.replace(/_/g, " ")}
              </p>{" "}
              {onboarding.npiNumber && (
                <p className="text-sm">
                  <strong>NPI:</strong> {onboarding.npiNumber}
                </p>
              )}
              <p className="text-sm mt-2 text-muted-foreground">
                {" "}
                {onboarding.entityType === "hospital" &&
                  "As a hospital or health system, you are a covered entity under 45 CFR 160.103. You must comply with all HIPAA Privacy, Security, and Breach Notification Rules."}
                {onboarding.entityType === "health_plan" &&
                  "As a health plan, you are a covered entity under 45 CFR 160.103. You must protect enrollee PHI and comply with all HIPAA rules."}
                {onboarding.entityType === "clearinghouse" &&
                  "As a healthcare clearinghouse, you process nonstandard health information into standard transactions. Full HIPAA compliance is required."}
                {onboarding.entityType === "hybrid" &&
                  "As a hybrid entity, only your healthcare components are subject to HIPAA. You must clearly designate which components are covered."}
                {onboarding.entityType === "clinic" &&
                  "As a healthcare provider who transmits health information electronically, you are a covered entity under HIPAA."}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="regulatedSince">Regulated Since (Year)</Label>{" "}
              <Input
                id="regulatedSince"
                type="number"
                placeholder="e.g. 2003"
                value={stepAnswers.regulatedSince || ""}
                onChange={(e) =>
                  setStepAnswers((prev) => ({ ...prev, regulatedSince: e.target.value }))
                }
                data-testid="input-regulated-since"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <Label htmlFor="bedCount">Approximate Workforce Size with ePHI Access</Label>{" "}
              <Input
                id="bedCount"
                type="number"
                placeholder="e.g. 250"
                value={stepAnswers.workforceSize || ""}
                onChange={(e) =>
                  setStepAnswers((prev) => ({ ...prev, workforceSize: e.target.value }))
                }
                data-testid="input-workforce-size"
              />{" "}
            </div>{" "}
            <Button
              onClick={() => saveStep(1, { entityType: onboarding.entityType, ...stepAnswers })}
              disabled={updateMutation.isPending}
              data-testid="button-next-step-1"
            >
              {" "}
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Continue to ePHI Scope Mapping <ChevronRight className="h-4 w-4 ml-1" />{" "}
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {currentStep === 2 && (
        <Card data-testid="card-step-2">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base">Step 2: ePHI Scope Mapping</CardTitle>{" "}
            <CardDescription>Identify your ePHI data flows and systems</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div>
              {" "}
              <Label>How many systems in your organization handle ePHI?</Label>{" "}
              <Input
                type="number"
                placeholder="e.g. 12"
                value={stepAnswers.ephiSystemCount || ""}
                onChange={(e) =>
                  setStepAnswers((prev) => ({ ...prev, ephiSystemCount: e.target.value }))
                }
                data-testid="input-ephi-count"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <Label>Primary ePHI transmission methods (select all that apply)</Label>{" "}
              <div className="flex flex-wrap gap-2 mt-1">
                {" "}
                {[
                  "Internal Network",
                  "VPN",
                  "Internet/Cloud",
                  "Email",
                  "Fax",
                  "Physical Media",
                  "Mobile Devices",
                ].map((method) => (
                  <Badge
                    key={method}
                    variant={
                      (stepAnswers.transmissionMethods || []).includes(method)
                        ? "default"
                        : "outline"
                    }
                    className="cursor-pointer"
                    onClick={() => {
                      const current = stepAnswers.transmissionMethods || [];
                      setStepAnswers((prev) => ({
                        ...prev,
                        transmissionMethods: current.includes(method)
                          ? current.filter((m: string) => m !== method)
                          : [...current, method],
                      }));
                    }}
                    data-testid={`toggle-method-${method.toLowerCase().replace(/\s/g, "-")}`}
                  >
                    {method}
                  </Badge>
                ))}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Checkbox
                checked={stepAnswers.dataFlowDiagramExists || false}
                onCheckedChange={(v) =>
                  setStepAnswers((prev) => ({ ...prev, dataFlowDiagramExists: !!v }))
                }
                data-testid="checkbox-data-flow"
              />{" "}
              <span className="text-sm">We have documented ePHI data flow diagrams</span>{" "}
            </div>{" "}
            <Button
              onClick={() => saveStep(2, stepAnswers)}
              disabled={updateMutation.isPending}
              data-testid="button-next-step-2"
            >
              {" "}
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Continue to Workforce Roster <ChevronRight className="h-4 w-4 ml-1" />{" "}
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {currentStep === 3 && (
        <Card data-testid="card-step-3">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base">Step 3: Workforce Roster</CardTitle>{" "}
            <CardDescription>Document workforce members with ePHI access</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div>
                {" "}
                <Label>Total Workforce Members</Label>{" "}
                <Input
                  type="number"
                  value={stepAnswers.totalWorkforce || ""}
                  onChange={(e) =>
                    setStepAnswers((prev) => ({ ...prev, totalWorkforce: e.target.value }))
                  }
                  data-testid="input-total-workforce"
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <Label>Members with ePHI Access</Label>{" "}
                <Input
                  type="number"
                  value={stepAnswers.ephiAccessCount || ""}
                  onChange={(e) =>
                    setStepAnswers((prev) => ({ ...prev, ephiAccessCount: e.target.value }))
                  }
                  data-testid="input-ephi-access-count"
                />{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Checkbox
                checked={stepAnswers.backgroundChecksRequired || false}
                onCheckedChange={(v) =>
                  setStepAnswers((prev) => ({ ...prev, backgroundChecksRequired: !!v }))
                }
                data-testid="checkbox-bg-checks"
              />{" "}
              <span className="text-sm">
                Background checks required for workforce with ePHI access
              </span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Checkbox
                checked={stepAnswers.terminationProcedures || false}
                onCheckedChange={(v) =>
                  setStepAnswers((prev) => ({ ...prev, terminationProcedures: !!v }))
                }
                data-testid="checkbox-termination"
              />{" "}
              <span className="text-sm">Documented access termination procedures exist</span>{" "}
            </div>{" "}
            <Button
              onClick={() => saveStep(3, stepAnswers)}
              disabled={updateMutation.isPending}
              data-testid="button-next-step-3"
            >
              {" "}
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Continue to BAA Inventory <ChevronRight className="h-4 w-4 ml-1" />{" "}
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {currentStep === 4 && (
        <Card data-testid="card-step-4">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base">Step 4: BAA Inventory</CardTitle>{" "}
            <CardDescription>List your business associates per 164.308(b)(1)</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div>
              {" "}
              <Label>Number of Business Associates</Label>{" "}
              <Input
                type="number"
                value={stepAnswers.baaCount || ""}
                onChange={(e) => setStepAnswers((prev) => ({ ...prev, baaCount: e.target.value }))}
                data-testid="input-baa-count"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <Label>Number with Current, Signed BAAs</Label>{" "}
              <Input
                type="number"
                value={stepAnswers.signedBaaCount || ""}
                onChange={(e) =>
                  setStepAnswers((prev) => ({ ...prev, signedBaaCount: e.target.value }))
                }
                data-testid="input-signed-baa-count"
              />{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Checkbox
                checked={stepAnswers.subcontractorBaas || false}
                onCheckedChange={(v) =>
                  setStepAnswers((prev) => ({ ...prev, subcontractorBaas: !!v }))
                }
                data-testid="checkbox-subcontractor"
              />{" "}
              <span className="text-sm">
                Business associates have BAAs with their subcontractors
              </span>{" "}
            </div>{" "}
            <Button
              onClick={() => saveStep(4, stepAnswers)}
              disabled={updateMutation.isPending}
              data-testid="button-next-step-4"
            >
              {" "}
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Continue to Risk Assessment <ChevronRight className="h-4 w-4 ml-1" />{" "}
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {currentStep === 5 && (
        <Card data-testid="card-step-5">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base">
              Step 5: Security Risk Assessment Questionnaire
            </CardTitle>{" "}
            <CardDescription>Answer key questions to assess your</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {[
              {
                key: "riskAnalysisConducted",
                label: "Has a comprehensive, enterprise-wide risk analysis been conducted?",
              },
              { key: "encryptionAtRest", label: "Is encryption implemented for ePHI at rest?" },
              {
                key: "encryptionInTransit",
                label: "Is encryption implemented for ePHI in transit?",
              },
              {
                key: "accessControlsImplemented",
                label: "Are role-based access controls implemented on all ePHI systems?",
              },
              {
                key: "auditLogsReviewed",
                label: "Are audit logs generated and reviewed regularly?",
              },
              {
                key: "contingencyPlanExists",
                label: "Does a documented contingency plan (backup/DR) exist?",
              },
              {
                key: "securityTrainingConducted",
                label: "Is annual workforce security training conducted?",
              },
              {
                key: "incidentResponsePlan",
                label: "Is there a documented security incident response plan?",
              },
              {
                key: "physicalSafeguards",
                label:
                  "Are physical safeguards (facility access controls, workstation security) in place?",
              },
              {
                key: "policyDocumented",
                label: "Are HIPAA policies and procedures documented and accessible?",
              },
            ].map((q) => (
              <div key={q.key} className="flex items-center gap-2">
                {" "}
                <Checkbox
                  checked={stepAnswers[q.key] || false}
                  onCheckedChange={(v) => setStepAnswers((prev) => ({ ...prev, [q.key]: !!v }))}
                  data-testid={`checkbox-${q.key}`}
                />{" "}
                <span className="text-sm">{q.label}</span>{" "}
              </div>
            ))}
            <Button
              onClick={() => {
                const yesCount = Object.values(stepAnswers).filter((v) => v === true).length;
                const riskScore = Math.round((yesCount / 10) * 100);
                saveStep(5, { ...stepAnswers, riskScore });
              }}
              disabled={updateMutation.isPending}
              data-testid="button-next-step-5"
            >
              {" "}
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Calculate Risk & Continue <ChevronRight className="h-4 w-4 ml-1" />{" "}
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {currentStep === 6 && (
        <Card data-testid="card-step-6">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base">Step 6: Policy Gap Analysis</CardTitle>{" "}
            <CardDescription>Identify</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            {onboarding.riskAssessmentScore !== null &&
              onboarding.riskAssessmentScore !== undefined && (
                <div className="p-3 rounded-lg bg-muted/50 mb-2">
                  {" "}
                  <p className="text-sm font-medium">
                    Risk Assessment Score:{" "}
                    <span
                      className={
                        onboarding.riskAssessmentScore >= 70
                          ? "text-green-600"
                          : onboarding.riskAssessmentScore >= 40
                            ? "text-yellow-600"
                            : "text-red-600"
                      }
                    >
                      {onboarding.riskAssessmentScore}/100
                    </span>
                  </p>{" "}
                </div>
              )}
            {[
              { key: "privacyPolicies", label: "Privacy policies and Notice of Privacy Practices" },
              { key: "securityPolicies", label: "Security policies and procedures" },
              { key: "accessControlPolicy", label: "Access control and authorization policies" },
              { key: "incidentResponsePolicy", label: "Security incident response procedures" },
              { key: "breachNotificationPolicy", label: "Breach notification policies" },
              { key: "contingencyPlan", label: "Contingency plan (backup, DR, emergency mode)" },
              { key: "workforceTrainingPolicy", label: "Workforce training policy" },
              { key: "sanctionPolicy", label: "Workforce sanction policy" },
              { key: "deviceMediaPolicy", label: "Device and media disposal policies" },
              { key: "facilityAccessPolicy", label: "Facility access control procedures" },
              { key: "baaTemplate", label: "Business associate agreement template" },
              { key: "minimumNecessaryPolicy", label: "Minimum necessary use/disclosure policies" },
            ].map((p) => (
              <div key={p.key} className="flex items-center gap-2">
                {" "}
                <Checkbox
                  checked={stepAnswers[p.key] || false}
                  onCheckedChange={(v) => setStepAnswers((prev) => ({ ...prev, [p.key]: !!v }))}
                  data-testid={`checkbox-gap-${p.key}`}
                />{" "}
                <span className="text-sm">{p.label}</span>{" "}
              </div>
            ))}
            <Button
              onClick={() => {
                const gaps = Object.entries(stepAnswers)
                  .filter(([, v]) => v !== true)
                  .map(([k]) => k);
                saveStep(6, { ...stepAnswers, identifiedGaps: gaps });
              }}
              disabled={updateMutation.isPending}
              data-testid="button-next-step-6"
            >
              {" "}
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Analyze Gaps & Continue <ChevronRight className="h-4 w-4 ml-1" />{" "}
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {currentStep === 7 && !plan && (
        <Card data-testid="card-step-7">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base">Step 7: Generate Implementation Plan</CardTitle>{" "}
            <CardDescription>Based on your entity type, risk</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="p-4 rounded-lg bg-muted/50 space-y-2">
              {" "}
              <p className="text-sm">
                <strong>Entity:</strong> {onboarding.entityName} (
                {onboarding.entityType.replace(/_/g, " ")})
              </p>{" "}
              {onboarding.riskAssessmentScore !== null &&
                onboarding.riskAssessmentScore !== undefined && (
                  <p className="text-sm">
                    <strong>Risk Score:</strong> {onboarding.riskAssessmentScore}/100
                  </p>
                )}
              <p className="text-sm">
                <strong>Steps Completed:</strong> 6 of 7
              </p>{" "}
            </div>{" "}
            <Button
              onClick={() => generatePlanMutation.mutate(onboarding.id)}
              disabled={generatePlanMutation.isPending}
              data-testid="button-generate-plan"
            >
              {" "}
              {generatePlanMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
              ) : (
                <FileText className="h-4 w-4 mr-1.5" />
              )}
              Generate 90-Day Implementation Plan
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {plan && (
        <Card data-testid="card-implementation-plan">
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <FileText className="h-5 w-5 text-green-500" /> 90-Day Implementation Plan
                </CardTitle>{" "}
                <CardDescription>
                  {" "}
                  {plan.totalTasks} tasks ({plan.criticalTasks} critical) | Target completion:{" "}
                  {plan.estimatedCompletionDate}
                </CardDescription>{" "}
              </div>{" "}
              <Badge
                className={
                  plan.riskLevel === "low"
                    ? "bg-green-100 text-green-800"
                    : plan.riskLevel === "medium"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                }
              >
                Risk: {plan.riskLevel}
              </Badge>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-6">
            {" "}
            {plan.phases?.map((phase: any) => (
              <div key={phase.phase} data-testid={`plan-phase-${phase.phase}`}>
                {" "}
                <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                  {" "}
                  <Badge variant="outline">{`Phase ${phase.phase}`}</Badge> {phase.title}
                </h4>{" "}
                <div className="space-y-2">
                  {" "}
                  {phase.items?.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-2.5 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                      data-testid={`plan-item-${phase.phase}-${idx}`}
                    >
                      {" "}
                      <PriorityIndicator level={item.priority} />{" "}
                      <div className="flex-1 min-w-0">
                        {" "}
                        <span className="text-sm">{item.task}</span>{" "}
                        <Badge variant="outline" className="text-[10px] font-mono ml-2 px-1.5">
                          {item.cfr}
                        </Badge>{" "}
                      </div>{" "}
                      <Badge
                        className={
                          item.priority === "critical"
                            ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                            : item.priority === "high"
                              ? "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300"
                              : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                        }
                      >
                        {item.priority}
                      </Badge>{" "}
                    </div>
                  ))}
                </div>{" "}
              </div>
            ))}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}

interface BreachIncident {
  id: string;
  incidentNumber: string;
  incidentTitle: string;
  incidentDescription?: string;
  discoveryDate: string;
  occurrenceDate?: string;
  incidentType: string;
  severity: string;
  dataCategories: string[];
  dataSubjectsAffected?: number;
  riskToRights?: string;
  riskAssessmentNotes?: string;
  authorityNotificationRequired?: boolean;
  authorityNotifiedAt?: string;
  individualNotificationRequired?: boolean;
  individualsNotifiedAt?: string;
  notificationMethod?: string;
  containmentActions?: string;
  remediationActions?: string;
  preventionMeasures?: string;
  deadlines?: {
    jurisdiction: string;
    authorityDeadline: string;
    individualDeadline: string;
    status: string;
  }[];
  status: string;
  resolvedAt?: string;
  createdAt: string;
}

function BreachNotificationsTab({ breachRules }: { breachRules: BreachNotificationRule[] }) {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showPlaybook, setShowPlaybook] = useState(false);

  const {
    data: incidents = [],
    isLoading,
    isError,
  } = useQuery<BreachIncident[]>({
    queryKey: ["/api/healthcare-governance/breach-incidents"],
  });

  const [form, setForm] = useState({
    incidentTitle: "",
    incidentDescription: "",
    discoveryDate: new Date().toISOString().split("T")[0],
    occurrenceDate: "",
    incidentType: "unauthorized_access" as string,
    severity: "medium" as string,
    dataCategories: [] as string[],
    dataSubjectsAffected: 0,
    containmentActions: "",
    riskFactorNature: "" as string,
    riskFactorUnauthorizedPerson: "" as string,
    riskFactorAcquired: "" as string,
    riskFactorMitigated: "" as string,
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) =>
      apiRequest("POST", "/api/healthcare-governance/breach-incidents", {
        ...data,
        dataSubjectsAffected: data.dataSubjectsAffected || undefined,
        riskFactorNature: data.riskFactorNature || undefined,
        riskFactorUnauthorizedPerson: data.riskFactorUnauthorizedPerson || undefined,
        riskFactorAcquired: data.riskFactorAcquired || undefined,
        riskFactorMitigated: data.riskFactorMitigated || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/breach-incidents"] });
      toast({ title: "Breach incident reported" });
      setShowForm(false);
      setForm({
        incidentTitle: "",
        incidentDescription: "",
        discoveryDate: new Date().toISOString().split("T")[0],
        occurrenceDate: "",
        incidentType: "unauthorized_access",
        severity: "medium",
        dataCategories: [],
        dataSubjectsAffected: 0,
        containmentActions: "",
        riskFactorNature: "",
        riskFactorUnauthorizedPerson: "",
        riskFactorAcquired: "",
        riskFactorMitigated: "",
      });
    },
    onError: () => toast({ title: "Failed to report incident", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PATCH", `/api/healthcare-governance/breach-incidents/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/breach-incidents"] });
      toast({ title: "Incident updated" });
    },
    onError: () => toast({ title: "Failed to update incident", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest("DELETE", `/api/healthcare-governance/breach-incidents/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/healthcare-governance/breach-incidents"] });
      toast({ title: "Incident deleted" });
    },
    onError: () => toast({ title: "Failed to delete incident", variant: "destructive" }),
  });

  const phiCategories = [
    "Demographics",
    "Diagnoses",
    "Medications",
    "Lab Results",
    "SSN",
    "Financial",
    "Insurance",
    "Mental Health",
    "Substance Abuse",
    "HIV/AIDS",
    "Genetic Data",
    "Imaging",
  ];
  const incidentTypes: Record<string, string> = {
    unauthorized_access: "Unauthorized Access",
    accidental_disclosure: "Accidental Disclosure",
    ransomware: "Ransomware",
    lost_device: "Lost/Stolen Device",
    improper_disposal: "Improper Disposal",
    hacking: "Hacking/IT Incident",
    insider_threat: "Insider Threat",
    other: "Other",
  };

  function daysUntil(dateStr: string): number {
    return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  }

  const openIncidents = incidents.filter((i) => i.status !== "closed" && i.status !== "resolved");
  const needsNotification = openIncidents.filter(
    (i) => i.authorityNotificationRequired && !i.authorityNotifiedAt,
  );

  return (
    <div className="space-y-4">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {" "}
        <Card className="p-3">
          {" "}
          <div className="flex items-center gap-2 text-sm font-medium">
            <AlertTriangle className="h-4 w-4 text-red-500" /> Open Incidents
          </div>{" "}
          <p className="text-2xl font-bold mt-1" data-testid="text-open-incidents">
            {openIncidents.length}
          </p>{" "}
        </Card>{" "}
        <Card className="p-3">
          {" "}
          <div className="flex items-center gap-2 text-sm font-medium">
            <Bell className="h-4 w-4 text-orange-500" /> Pending Notifications
          </div>{" "}
          <p className="text-2xl font-bold mt-1" data-testid="text-pending-notifications">
            {needsNotification.length}
          </p>{" "}
        </Card>{" "}
        <Card className="p-3">
          {" "}
          <div className="flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="h-4 w-4 text-green-500" /> Resolved
          </div>{" "}
          <p className="text-2xl font-bold mt-1">
            {incidents.filter((i) => i.status === "resolved" || i.status === "closed").length}
          </p>{" "}
        </Card>{" "}
        <Card className="p-3">
          {" "}
          <div className="flex items-center gap-2 text-sm font-medium">
            <Globe className="h-4 w-4 text-blue-500" /> Notification Rules
          </div>{" "}
          <p className="text-2xl font-bold mt-1" data-testid="text-breach-rules-count">
            {breachRules.length}
          </p>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-breach-incidents">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5 text-red-500" /> Breach Incident Management
              </CardTitle>{" "}
              <CardDescription>Report, assess,</CardDescription>{" "}
            </div>{" "}
            <div className="flex gap-2">
              {" "}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPlaybook(!showPlaybook)}
                data-testid="button-toggle-playbook"
              >
                {" "}
                <FileText className="h-4 w-4 mr-1" /> {showPlaybook ? "Hide" : "Show"} Playbook
              </Button>{" "}
              <Button
                size="sm"
                onClick={() => setShowForm(true)}
                data-testid="button-report-breach"
              >
                {" "}
                <Plus className="h-4 w-4 mr-1" /> Report Incident
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : incidents.length === 0 && !showForm ? (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
              <p>No breach incidents reported.</p>{" "}
              <Button
                size="sm"
                className="mt-4"
                onClick={() => setShowForm(true)}
                data-testid="button-report-first-breach"
              >
                {" "}
                <Plus className="h-4 w-4 mr-1" /> Report First Incident
              </Button>{" "}
            </div>
          ) : (
            <div className="space-y-3">
              {" "}
              {incidents.map((incident) => {
                const isExpanded = expandedId === incident.id;
                const sevColor =
                  incident.severity === "critical"
                    ? "text-red-600 dark:text-red-400"
                    : incident.severity === "high"
                      ? "text-orange-600 dark:text-orange-400"
                      : incident.severity === "medium"
                        ? "text-yellow-600 dark:text-yellow-400"
                        : "text-green-600 dark:text-green-400";
                const nearestDeadline = incident.deadlines
                  ?.filter((d) => d.status === "pending")
                  .sort(
                    (a, b) =>
                      new Date(a.authorityDeadline).getTime() -
                      new Date(b.authorityDeadline).getTime(),
                  )[0];
                const daysLeft = nearestDeadline
                  ? daysUntil(nearestDeadline.authorityDeadline)
                  : null;

                return (
                  <div
                    key={incident.id}
                    className={`border rounded-lg transition-colors ${incident.severity === "critical" ? "border-red-200 dark:border-red-800" : ""}`}
                    data-testid={`card-breach-${incident.id}`}
                  >
                    {" "}
                    <div
                      className="p-4 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : incident.id)}
                    >
                      {" "}
                      <div className="flex items-center justify-between">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {incident.incidentNumber}
                          </Badge>{" "}
                          <span className="font-medium text-sm">{incident.incidentTitle}</span>{" "}
                          <Badge
                            className={`${incident.severity === "critical" ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300" : incident.severity === "high" ? "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300" : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"}`}
                          >
                            {incident.severity}
                          </Badge>{" "}
                          <StatusBadge status={incident.status} />{" "}
                        </div>{" "}
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          {" "}
                          {incident.authorityNotificationRequired &&
                            !incident.authorityNotifiedAt &&
                            daysLeft !== null && (
                              <Badge
                                variant={daysLeft <= 10 ? "destructive" : "outline"}
                                className="text-[10px]"
                                data-testid={`badge-deadline-${incident.id}`}
                              >
                                {" "}
                                {daysLeft <= 0 ? "OVERDUE" : `${daysLeft}d to notify`}
                              </Badge>
                            )}
                          {incident.authorityNotifiedAt && (
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 text-[10px]">
                              HHS Notified
                            </Badge>
                          )}
                          {incident.dataSubjectsAffected ? (
                            <span>{incident.dataSubjectsAffected.toLocaleString()} affected</span>
                          ) : null}
                          <ChevronRight
                            className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    {isExpanded && (
                      <div className="border-t px-4 pb-4 pt-3 space-y-4">
                        {" "}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          {" "}
                          <div>
                            <span className="text-muted-foreground text-xs block">Type</span>
                            {incidentTypes[incident.incidentType] || incident.incidentType}
                          </div>{" "}
                          <div>
                            <span className="text-muted-foreground text-xs block">
                              Discovery Date
                            </span>
                            {new Date(incident.discoveryDate).toLocaleDateString()}
                          </div>{" "}
                          <div>
                            <span className="text-muted-foreground text-xs block">
                              Records Affected
                            </span>
                            {incident.dataSubjectsAffected?.toLocaleString() || "Unknown"}
                          </div>{" "}
                          <div>
                            {" "}
                            <span className="text-muted-foreground text-xs block">
                              Risk Assessment
                            </span>{" "}
                            <span
                              className={`font-semibold ${incident.riskToRights === "high" ? "text-red-600" : incident.riskToRights === "medium" ? "text-yellow-600" : incident.riskToRights === "low" ? "text-green-600" : ""}`}
                            >
                              {" "}
                              {incident.riskToRights
                                ? incident.riskToRights.charAt(0).toUpperCase() +
                                  incident.riskToRights.slice(1)
                                : "Pending"}
                            </span>{" "}
                          </div>{" "}
                        </div>{" "}
                        {incident.riskAssessmentNotes && (
                          <div className="bg-muted/50 rounded p-3 text-sm">
                            {" "}
                            <span className="font-medium text-xs block mb-1">
                              4-Factor Risk Assessment (45 CFR 164.402)
                            </span>{" "}
                            {incident.riskAssessmentNotes}
                          </div>
                        )}
                        {incident.dataCategories.length > 0 && (
                          <div>
                            {" "}
                            <span className="text-xs text-muted-foreground block mb-1">
                              PHI Categories Involved
                            </span>{" "}
                            <div className="flex flex-wrap gap-1">
                              {" "}
                              {incident.dataCategories.map((c) => (
                                <Badge key={c} variant="outline" className="text-[10px]">
                                  {c}
                                </Badge>
                              ))}
                            </div>{" "}
                          </div>
                        )}
                        {incident.deadlines && incident.deadlines.length > 0 && (
                          <div>
                            {" "}
                            <span className="text-xs font-medium block mb-2">
                              Notification Deadlines
                            </span>{" "}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {" "}
                              {incident.deadlines.map((dl, i) => {
                                const days = daysUntil(dl.authorityDeadline);
                                return (
                                  <div
                                    key={i}
                                    className="border rounded p-2 text-sm flex items-center justify-between"
                                  >
                                    {" "}
                                    <div>
                                      {" "}
                                      <span className="font-medium">{dl.jurisdiction}</span>{" "}
                                      <span className="text-xs text-muted-foreground block">
                                        Due: {new Date(dl.authorityDeadline).toLocaleDateString()}
                                      </span>{" "}
                                    </div>{" "}
                                    <Badge
                                      variant={
                                        days <= 0
                                          ? "destructive"
                                          : days <= 10
                                            ? "outline"
                                            : "secondary"
                                      }
                                      className="text-[10px]"
                                    >
                                      {" "}
                                      {days <= 0 ? "OVERDUE" : `${days} days`}
                                    </Badge>{" "}
                                  </div>
                                );
                              })}
                            </div>{" "}
                          </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {" "}
                          <div>
                            {" "}
                            <Label className="text-xs">Status</Label>{" "}
                            <Select
                              value={incident.status}
                              onValueChange={(v) =>
                                updateMutation.mutate({ id: incident.id, data: { status: v } })
                              }
                            >
                              {" "}
                              <SelectTrigger
                                className="h-8 text-xs"
                                data-testid={`select-breach-status-${incident.id}`}
                              >
                                <SelectValue />
                              </SelectTrigger>{" "}
                              <SelectContent>
                                {" "}
                                <SelectItem value="open">Open</SelectItem>{" "}
                                <SelectItem value="investigating">Investigating</SelectItem>{" "}
                                <SelectItem value="contained">Contained</SelectItem>{" "}
                                <SelectItem value="resolved">Resolved</SelectItem>{" "}
                                <SelectItem value="closed">Closed</SelectItem>{" "}
                              </SelectContent>{" "}
                            </Select>{" "}
                          </div>{" "}
                          {incident.authorityNotificationRequired &&
                            !incident.authorityNotifiedAt && (
                              <div>
                                {" "}
                                <Label className="text-xs">Mark HHS Notified</Label>{" "}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="w-full h-8 text-xs"
                                  onClick={() =>
                                    updateMutation.mutate({
                                      id: incident.id,
                                      data: { authorityNotifiedAt: new Date().toISOString() },
                                    })
                                  }
                                  data-testid={`button-notify-hhs-${incident.id}`}
                                >
                                  {" "}
                                  <Bell className="h-3 w-3 mr-1" /> Record HHS Notification
                                </Button>{" "}
                              </div>
                            )}
                          {incident.individualNotificationRequired &&
                            !incident.individualsNotifiedAt && (
                              <div>
                                {" "}
                                <Label className="text-xs">Mark Individuals Notified</Label>{" "}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="w-full h-8 text-xs"
                                  onClick={() =>
                                    updateMutation.mutate({
                                      id: incident.id,
                                      data: {
                                        individualsNotifiedAt: new Date().toISOString(),
                                        notificationMethod: "written_notice",
                                      },
                                    })
                                  }
                                  data-testid={`button-notify-individuals-${incident.id}`}
                                >
                                  {" "}
                                  <Users className="h-3 w-3 mr-1" /> Record Individual Notices
                                </Button>{" "}
                              </div>
                            )}
                        </div>{" "}
                        {incident.incidentDescription && (
                          <div className="text-sm">
                            <span className="text-xs text-muted-foreground block mb-1">
                              Description
                            </span>
                            {incident.incidentDescription}
                          </div>
                        )}
                        {incident.containmentActions && (
                          <div className="text-sm">
                            <span className="text-xs text-muted-foreground block mb-1">
                              Containment Actions
                            </span>
                            {incident.containmentActions}
                          </div>
                        )}
                        <div className="flex justify-end">
                          {" "}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-destructive"
                            onClick={() => deleteMutation.mutate(incident.id)}
                            data-testid={`button-delete-breach-${incident.id}`}
                          >
                            {" "}
                            <Trash2 className="h-3 w-3 mr-1" /> Delete
                          </Button>{" "}
                        </div>{" "}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        {" "}
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle data-testid="dialog-title-breach">Report Breach Incident</DialogTitle>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="grid grid-cols-2 gap-3">
              {" "}
              <div>
                {" "}
                <Label className="text-xs">Incident Title *</Label>{" "}
                <Input
                  value={form.incidentTitle}
                  onChange={(e) => setForm((p) => ({ ...p, incidentTitle: e.target.value }))}
                  placeholder="e.g. Unauthorized EHR access by former employee"
                  data-testid="input-breach-title"
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <Label className="text-xs">Incident Type *</Label>{" "}
                <Select
                  value={form.incidentType}
                  onValueChange={(v) => setForm((p) => ({ ...p, incidentType: v }))}
                >
                  {" "}
                  <SelectTrigger data-testid="select-breach-type">
                    <SelectValue />
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    {Object.entries(incidentTypes).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </div>{" "}
            <div>
              {" "}
              <Label className="text-xs">Description</Label>{" "}
              <Textarea
                value={form.incidentDescription}
                onChange={(e) => setForm((p) => ({ ...p, incidentDescription: e.target.value }))}
                placeholder="Describe what happened, how it was discovered"
                data-testid="input-breach-description"
              />{" "}
            </div>{" "}
            <div className="grid grid-cols-3 gap-3">
              {" "}
              <div>
                {" "}
                <Label className="text-xs">Discovery Date *</Label>{" "}
                <Input
                  type="date"
                  value={form.discoveryDate}
                  onChange={(e) => setForm((p) => ({ ...p, discoveryDate: e.target.value }))}
                  data-testid="input-breach-discovery"
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <Label className="text-xs">Occurrence Date</Label>{" "}
                <Input
                  type="date"
                  value={form.occurrenceDate}
                  onChange={(e) => setForm((p) => ({ ...p, occurrenceDate: e.target.value }))}
                  data-testid="input-breach-occurrence"
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <Label className="text-xs">Severity *</Label>{" "}
                <Select
                  value={form.severity}
                  onValueChange={(v) => setForm((p) => ({ ...p, severity: v }))}
                >
                  {" "}
                  <SelectTrigger data-testid="select-breach-severity">
                    <SelectValue />
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="low">Low</SelectItem>{" "}
                    <SelectItem value="medium">Medium</SelectItem>{" "}
                    <SelectItem value="high">High</SelectItem>{" "}
                    <SelectItem value="critical">Critical</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </div>{" "}
            <div className="grid grid-cols-2 gap-3">
              {" "}
              <div>
                {" "}
                <Label className="text-xs">Individuals Affected</Label>{" "}
                <Input
                  type="number"
                  min={0}
                  value={form.dataSubjectsAffected || ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dataSubjectsAffected: parseInt(e.target.value) || 0 }))
                  }
                  placeholder="Number of affected individuals"
                  data-testid="input-breach-affected"
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <Label className="text-xs">Containment Actions Taken</Label>{" "}
                <Input
                  value={form.containmentActions}
                  onChange={(e) => setForm((p) => ({ ...p, containmentActions: e.target.value }))}
                  placeholder="e.g. Account disabled, device recovered"
                  data-testid="input-breach-containment"
                />{" "}
              </div>{" "}
            </div>{" "}
            <div>
              {" "}
              <Label className="text-xs mb-1 block">PHI Categories Involved</Label>{" "}
              <div className="flex flex-wrap gap-1">
                {" "}
                {phiCategories.map((cat) => (
                  <Badge
                    key={cat}
                    variant={form.dataCategories.includes(cat) ? "default" : "outline"}
                    className="cursor-pointer select-none text-[10px]"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        dataCategories: p.dataCategories.includes(cat)
                          ? p.dataCategories.filter((c) => c !== cat)
                          : [...p.dataCategories, cat],
                      }))
                    }
                    data-testid={`toggle-phi-${cat.toLowerCase().replace(/[\s/]/g, "-")}`}
                  >
                    {" "}
                    {cat}
                  </Badge>
                ))}
              </div>{" "}
            </div>{" "}
            <div className="border rounded-lg p-3 space-y-3 bg-muted/30">
              {" "}
              <div className="flex items-center gap-2 text-sm font-medium">
                {" "}
                <Shield className="h-4 w-4" /> 4-Factor Risk Assessment (45 CFR 164.402)
              </div>{" "}
              <p className="text-xs text-muted-foreground">
                HIPAA requires evaluation of these four factors
              </p>{" "}
              <div className="grid grid-cols-2 gap-3">
                {" "}
                <div>
                  {" "}
                  <Label className="text-xs">1. Nature & Extent of PHI</Label>{" "}
                  <Select
                    value={form.riskFactorNature}
                    onValueChange={(v) => setForm((p) => ({ ...p, riskFactorNature: v }))}
                  >
                    {" "}
                    <SelectTrigger data-testid="select-risk-nature">
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="low">Low - No direct identifiers</SelectItem>{" "}
                      <SelectItem value="medium">Medium - Some identifiers present</SelectItem>{" "}
                      <SelectItem value="high">
                        High - SSN, financial, clinical data
                      </SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-xs">2. Unauthorized Person</Label>{" "}
                  <Select
                    value={form.riskFactorUnauthorizedPerson}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, riskFactorUnauthorizedPerson: v }))
                    }
                  >
                    {" "}
                    <SelectTrigger data-testid="select-risk-person">
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="low">Low - Another covered entity</SelectItem>{" "}
                      <SelectItem value="medium">Medium - Known third party</SelectItem>{" "}
                      <SelectItem value="high">High - Unknown/malicious actor</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-xs">3. PHI Actually Acquired/Viewed?</Label>{" "}
                  <Select
                    value={form.riskFactorAcquired}
                    onValueChange={(v) => setForm((p) => ({ ...p, riskFactorAcquired: v }))}
                  >
                    {" "}
                    <SelectTrigger data-testid="select-risk-acquired">
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="no">No - Data not accessed</SelectItem>{" "}
                      <SelectItem value="unknown">Unknown - Cannot confirm</SelectItem>{" "}
                      <SelectItem value="yes">Yes - Confirmed access/viewing</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-xs">4. Mitigation Extent</Label>{" "}
                  <Select
                    value={form.riskFactorMitigated}
                    onValueChange={(v) => setForm((p) => ({ ...p, riskFactorMitigated: v }))}
                  >
                    {" "}
                    <SelectTrigger data-testid="select-risk-mitigation">
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="high">High - Data returned/destroyed</SelectItem>{" "}
                      <SelectItem value="medium">Medium - Partial mitigation</SelectItem>{" "}
                      <SelectItem value="low">Low - No mitigation possible</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setShowForm(false)}
              data-testid="button-cancel-breach"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={() => createMutation.mutate(form)}
              disabled={createMutation.isPending || !form.incidentTitle || !form.discoveryDate}
              data-testid="button-submit-breach"
            >
              {" "}
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
              ) : (
                <AlertTriangle className="h-4 w-4 mr-1" />
              )}
              Report Incident
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {showPlaybook && (
        <Card data-testid="card-breach-playbook">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardTitle className="text-base flex items-center gap-2">
              {" "}
              <Clock className="h-5 w-5 text-red-500" /> Breach Notification Playbook
            </CardTitle>{" "}
            <CardDescription>
              Jurisdictional notification requirements under HIPAA
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-3">
              {" "}
              {breachRules.map((rule) => (
                <div
                  key={rule.id}
                  className="border rounded-lg p-3 space-y-2"
                  data-testid={`card-breach-rule-${rule.jurisdiction}`}
                >
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Globe className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="font-semibold text-sm">{rule.regulation}</span>{" "}
                      <Badge variant="outline" className="text-[10px]">
                        {rule.jurisdiction}
                      </Badge>{" "}
                    </div>{" "}
                    {rule.isActive ? (
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 text-[10px]">
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[10px]">
                        Inactive
                      </Badge>
                    )}
                  </div>{" "}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {" "}
                    <div className="text-center p-2 rounded bg-muted/50">
                      {" "}
                      <p className="text-base font-bold text-red-600 dark:text-red-400">
                        {" "}
                        {rule.authorityNotificationHours
                          ? `${Math.round(rule.authorityNotificationHours / 24)}d`
                          : "N/A"}
                      </p>{" "}
                      <p className="text-[10px] text-muted-foreground">Authority Notice</p>{" "}
                    </div>{" "}
                    <div className="text-center p-2 rounded bg-muted/50">
                      {" "}
                      <p className="text-base font-bold text-orange-600 dark:text-orange-400">
                        {" "}
                        {rule.individualNotificationHours
                          ? `${Math.round(rule.individualNotificationHours / 24)}d`
                          : "N/A"}
                      </p>{" "}
                      <p className="text-[10px] text-muted-foreground">Individual Notice</p>{" "}
                    </div>{" "}
                    <div className="text-center p-2 rounded bg-muted/50">
                      {" "}
                      <p className="text-base font-bold">
                        {" "}
                        {rule.mediaNotificationRequired ? (
                          <span className="text-red-600 dark:text-red-400">Required</span>
                        ) : (
                          <span className="text-muted-foreground">No</span>
                        )}
                      </p>{" "}
                      <p className="text-[10px] text-muted-foreground">Media Notice</p>{" "}
                    </div>{" "}
                    <div className="text-center p-2 rounded bg-muted/50">
                      {" "}
                      <p className="text-base font-bold text-blue-600 dark:text-blue-400">
                        {" "}
                        {rule.thresholdRecords ? `${rule.thresholdRecords}+` : "Any"}
                      </p>{" "}
                      <p className="text-[10px] text-muted-foreground">Record Threshold</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    {" "}
                    <span>Authority: {rule.authorityName}</span>{" "}
                    <span className="font-mono">{rule.regulatoryReference}</span>{" "}
                  </div>{" "}
                </div>
              ))}
              {breachRules.length === 0 && (
                <div className="text-center py-6 text-muted-foreground text-sm">
                  {" "}
                  <AlertTriangle className="h-6 w-6 mx-auto mb-2 opacity-50" />{" "}
                  <p>No breach notification rules configured yet.</p>{" "}
                </div>
              )}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}
export default function HealthcareGovernance() {
  const [activeTab, setActiveTab] = useState("officer-dashboard");

  const {
    data: dashboardData,
    isLoading,
    isError,
  } = useQuery<{
    breachRules: BreachNotificationRule[];
    hipaaControls: HipaaControl[];
    crossMappings: CrossMapping[];
    scores: { privacy: number; security: number; administrative: number; overall: number };
    ephiSystems: {
      name: string;
      type: string;
      dataCategories: string[];
      encryptionStatus: string;
      accessControlLevel: string;
      riskScore?: number;
    }[];
    baaVendors: {
      name: string;
      status: string;
      lastReviewDate: string;
      riskLevel: string;
      services: string;
    }[];
  }>({
    queryKey: ["/api/healthcare-governance/dashboard"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-10 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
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

  const scores = dashboardData?.scores || {
    privacy: 0,
    security: 0,
    administrative: 0,
    overall: 0,
  };
  const breachRules = dashboardData?.breachRules || [];
  const hipaaControls = dashboardData?.hipaaControls || [];
  const crossMappings = dashboardData?.crossMappings || [];
  const ephiSystems = dashboardData?.ephiSystems || [];
  const baaVendors = dashboardData?.baaVendors || [];

  const implementedControls = hipaaControls.filter((c) => c.status === "implemented").length;
  const totalControls = hipaaControls.length;
  const controlsByDomain = hipaaControls.reduce(
    (acc, c) => {
      acc[c.domain] = (acc[c.domain] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const expiredBaas = baaVendors.filter((v) => v.status === "expired").length;
  const criticalVendors = baaVendors.filter(
    (v) => v.riskLevel === "critical" || v.riskLevel === "high",
  ).length;

  const obligationItems = [
    {
      id: "risk-assessment",
      title: "Annual Risk Analysis (SRA)",
      dueDate: "2026-06-30",
      status: "upcoming" as const,
      cfr: "164.308(a)(1)(ii)(A)",
      priority: "critical" as const,
      description: "security risk assessment of all ePHI systems",
    },
    {
      id: "training-refresh",
      title: "Workforce HIPAA Training Refresh",
      dueDate: "2026-04-15",
      status: "upcoming" as const,
      cfr: "164.308(a)(5)",
      priority: "high" as const,
      description: "Annual security awareness and HIPAA training for all",
    },
    {
      id: "contingency-test",
      title: "Contingency Plan Testing",
      dueDate: "2026-05-01",
      status: "upcoming" as const,
      cfr: "164.308(a)(7)(ii)(D)",
      priority: "high" as const,
      description: "Test and revise disaster recovery and emergency mode",
    },
    {
      id: "access-review",
      title: "ePHI Access Rights Review",
      dueDate: "2026-03-31",
      status: "upcoming" as const,
      cfr: "164.308(a)(4)",
      priority: "critical" as const,
      description: "Review workforce ePHI access rights",
    },
    {
      id: "baa-review",
      title: "Business Associate Agreement Audit",
      dueDate: "2026-04-30",
      status: expiredBaas > 0 ? ("overdue" as const) : ("upcoming" as const),
      cfr: "164.308(b)(1)",
      priority: expiredBaas > 0 ? ("critical" as const) : ("medium" as const),
      description: `Review and renew BAAs for all business associates${expiredBaas > 0 ? ` (${expiredBaas} expired)` : ""}`,
    },
    {
      id: "breach-log",
      title: "Annual Breach Log Submission to HHS",
      dueDate: "2026-03-01",
      status: "compliant" as const,
      cfr: "164.408",
      priority: "medium" as const,
      description: "Submit annual log of breaches affecting fewer than",
    },
    {
      id: "policy-review",
      title: "Privacy & Security Policy Review",
      dueDate: "2026-07-15",
      status: "upcoming" as const,
      cfr: "164.316(b)(2)(iii)",
      priority: "medium" as const,
      description: "Periodic review and update of all HIPAA policies",
    },
    {
      id: "phi-inventory",
      title: "ePHI Inventory Reconciliation",
      dueDate: "2026-05-15",
      status: "upcoming" as const,
      cfr: "164.310(d)(2)(iii)",
      priority: "high" as const,
      description: "Reconcile hardware and electronic media containing ePHI with",
    },
  ];

  const workforceMetrics = {
    totalWorkforce: 247,
    trainedThisYear: 231,
    trainingComplianceRate: 94,
    sanctionEvents: 2,
    accessTerminations: 8,
    clearancesPending: 3,
    incidentReports: 5,
    lastTrainingDate: "2026-02-15",
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto" data-testid="healthcare-governance-page">
      {" "}
      <div className="flex items-center justify-between flex-wrap gap-4">
        {" "}
        <div>
          {" "}
          <div className="flex items-center gap-3 mb-1">
            {" "}
            <div className="p-2 rounded-lg bg-red-50 dark:bg-red-900/20">
              {" "}
              <Stethoscope className="h-6 w-6 text-red-600 dark:text-red-400" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
                Healthcare Compliance Officer View
              </h1>{" "}
              <p className="text-muted-foreground text-sm">
                Your HIPAA compliance command center
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Link href="/enterprise-controls?framework=HIPAA">
            {" "}
            <Button variant="outline" size="sm" data-testid="button-view-controls">
              {" "}
              <ShieldCheck className="h-4 w-4 mr-1.5" /> Controls Library
            </Button>{" "}
          </Link>{" "}
          <Link href="/incident-hub?tab=breach">
            {" "}
            <Button variant="outline" size="sm" data-testid="button-view-incidents">
              {" "}
              <Bell className="h-4 w-4 mr-1.5" /> Breach Monitor
            </Button>{" "}
          </Link>{" "}
          <Link href="/evidence-anchoring">
            {" "}
            <Button variant="outline" size="sm" data-testid="button-evidence-anchoring">
              {" "}
              <Blocks className="h-4 w-4 mr-1.5" /> Evidence Proof
            </Button>{" "}
          </Link>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-overall-score">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">HIPAA Compliance Score</p>{" "}
                <p className="text-3xl font-bold" data-testid="text-overall-score">
                  {scores.overall}%
                </p>{" "}
                <p className="text-xs text-muted-foreground mt-1">
                  {implementedControls}/{totalControls} safeguards active
                </p>{" "}
              </div>{" "}
              <ScoreRing
                score={scores.overall}
                label=""
                color={
                  scores.overall >= 80 ? "#22c55e" : scores.overall >= 60 ? "#eab308" : "#ef4444"
                }
              />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-workforce-training">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-green-50 dark:bg-green-900/20">
                {" "}
                <GraduationCap className="h-5 w-5 text-green-600 dark:text-green-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Workforce Training</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-training-rate">
                  {workforceMetrics.trainingComplianceRate}%
                </p>{" "}
                <p className="text-xs text-muted-foreground">
                  {workforceMetrics.trainedThisYear}/{workforceMetrics.totalWorkforce} trained
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-ephi-count">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                {" "}
                <Database className="h-5 w-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">ePHI Systems</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-ephi-count">
                  {ephiSystems.length}
                </p>{" "}
                <p className="text-xs text-muted-foreground">
                  {" "}
                  {ephiSystems.filter((s) => s.encryptionStatus !== "encrypted").length > 0
                    ? `${ephiSystems.filter((s) => s.encryptionStatus !== "encrypted").length} need encryption`
                    : ephiSystems.length > 0
                      ? "All encrypted"
                      : "None documented"}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-breach-readiness">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                {" "}
                <Clock className="h-5 w-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Breach Readiness</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-dashboard-breach-rules">
                  {breachRules.length}
                </p>{" "}
                <p className="text-xs text-muted-foreground">Notification rules active</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-healthcare" className="flex-wrap h-auto">
          {" "}
          <TabsTrigger value="officer-dashboard" data-testid="tab-officer-dashboard">
            {" "}
            <ClipboardCheck className="h-3.5 w-3.5 mr-1.5" /> My Obligations
          </TabsTrigger>{" "}
          <TabsTrigger value="safeguards" data-testid="tab-safeguards">
            {" "}
            <Shield className="h-3.5 w-3.5 mr-1.5" /> Safeguard Status
          </TabsTrigger>{" "}
          <TabsTrigger value="workforce" data-testid="tab-workforce">
            {" "}
            <Users className="h-3.5 w-3.5 mr-1.5" /> Workforce
          </TabsTrigger>{" "}
          <TabsTrigger value="ephi" data-testid="tab-ephi">
            {" "}
            <Database className="h-3.5 w-3.5 mr-1.5" /> ePHI Systems
          </TabsTrigger>{" "}
          <TabsTrigger value="ocr-audit" data-testid="tab-ocr-audit">
            {" "}
            <Search className="h-3.5 w-3.5 mr-1.5" /> OCR Audit Sim
          </TabsTrigger>{" "}
          <TabsTrigger value="onboarding" data-testid="tab-onboarding">
            {" "}
            <Building2 className="h-3.5 w-3.5 mr-1.5" /> Entity Onboarding
          </TabsTrigger>{" "}
          <TabsTrigger value="breach" data-testid="tab-breach">
            {" "}
            <AlertTriangle className="h-3.5 w-3.5 mr-1.5" /> Breach Playbook
          </TabsTrigger>{" "}
          <TabsTrigger value="crossmap" data-testid="tab-crossmap">
            {" "}
            <Activity className="h-3.5 w-3.5 mr-1.5" /> Cross-Framework
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="officer-dashboard" className="space-y-4 mt-4">
          {" "}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {" "}
            <Card className="lg:col-span-2" data-testid="card-obligations">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <Calendar className="h-5 w-5 text-blue-500" /> Upcoming Compliance Obligations
                </CardTitle>{" "}
                <CardDescription>Your regulatory deadlines</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-2">
                  {" "}
                  {obligationItems
                    .sort((a, b) =>
                      a.status === "overdue"
                        ? -1
                        : b.status === "overdue"
                          ? 1
                          : new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
                    )
                    .map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${item.status === "overdue" ? "border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-900/10" : "bg-card hover:bg-accent/50"}`}
                        data-testid={`row-obligation-${item.id}`}
                      >
                        {" "}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {" "}
                          <PriorityIndicator level={item.priority} />{" "}
                          <div className="min-w-0">
                            {" "}
                            <div className="flex items-center gap-2 flex-wrap">
                              {" "}
                              <span className="text-sm font-medium">{item.title}</span>{" "}
                              <Badge variant="outline" className="text-[10px] font-mono px-1.5">
                                {item.cfr}
                              </Badge>{" "}
                            </div>{" "}
                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                              {item.description}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-3 ml-3 shrink-0">
                          {" "}
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            Due {item.dueDate}
                          </span>{" "}
                          <StatusBadge status={item.status} />{" "}
                        </div>{" "}
                      </div>
                    ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <div className="space-y-4">
              {" "}
              <Card data-testid="card-officer-actions">
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-base">Quick Actions</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-2">
                  {" "}
                  <Link href="/incident-hub">
                    {" "}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      data-testid="button-report-incident"
                    >
                      {" "}
                      <AlertTriangle className="h-4 w-4 mr-2 text-red-500" /> Report Security
                      Incident
                    </Button>{" "}
                  </Link>{" "}
                  <Link href="/tprm/vendors">
                    {" "}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      data-testid="button-manage-baas"
                    >
                      {" "}
                      <Building2 className="h-4 w-4 mr-2 text-purple-500" /> Manage BAAs
                    </Button>{" "}
                  </Link>{" "}
                  <Link href="/training?topic=hipaa">
                    {" "}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      data-testid="button-workforce-training"
                    >
                      {" "}
                      <GraduationCap className="h-4 w-4 mr-2 text-green-500" /> Workforce Training
                    </Button>{" "}
                  </Link>{" "}
                  <Link href="/access-reviews">
                    {" "}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      data-testid="button-access-reviews"
                    >
                      {" "}
                      <Eye className="h-4 w-4 mr-2 text-blue-500" /> Access Reviews
                    </Button>{" "}
                  </Link>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => setActiveTab("ocr-audit")}
                    data-testid="button-run-ocr-audit"
                  >
                    {" "}
                    <Search className="h-4 w-4 mr-2 text-red-500" /> Run OCR Audit Sim
                  </Button>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => setActiveTab("onboarding")}
                    data-testid="button-entity-onboarding"
                  >
                    {" "}
                    <Building2 className="h-4 w-4 mr-2 text-purple-500" /> Entity Onboarding
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-risk-snapshot">
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-base">Risk Snapshot</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  <div className="flex items-center justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">High-risk vendors</span>{" "}
                    <Badge variant={criticalVendors > 0 ? "destructive" : "secondary"}>
                      {criticalVendors}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">Expired BAAs</span>{" "}
                    <Badge variant={expiredBaas > 0 ? "destructive" : "secondary"}>
                      {expiredBaas}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">ePHI systems tracked</span>{" "}
                    <Badge variant="secondary">{ephiSystems.length}</Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">Workforce incidents (YTD)</span>{" "}
                    <Badge variant="secondary">{workforceMetrics.incidentReports}</Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">Sanction events</span>{" "}
                    <Badge
                      variant={workforceMetrics.sanctionEvents > 0 ? "destructive" : "secondary"}
                    >
                      {workforceMetrics.sanctionEvents}
                    </Badge>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="safeguards" className="space-y-4 mt-4">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {" "}
            <Card className="md:col-span-1" data-testid="card-safeguard-scores">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">HIPAA Safeguard Scores</CardTitle>{" "}
                <CardDescription>Your coverage</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="flex justify-around">
                  {" "}
                  <ScoreRing
                    score={scores.administrative}
                    label="Administrative"
                    color="#3b82f6"
                  />{" "}
                  <ScoreRing score={scores.security} label="Technical" color="#8b5cf6" />{" "}
                  <ScoreRing score={scores.privacy} label="Physical" color="#06b6d4" />{" "}
                </div>{" "}
                <div className="mt-6 space-y-3">
                  {" "}
                  {Object.entries(controlsByDomain).map(([domain, count]) => (
                    <div key={domain} className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground capitalize">
                        {domain.replace(/_/g, " ")}
                      </span>{" "}
                      <Badge variant="secondary">{count} controls</Badge>{" "}
                    </div>
                  ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="md:col-span-2" data-testid="card-controls-status">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">HIPAA Controls Implementation</CardTitle>{" "}
                <CardDescription>Safeguard controls from 45 CFR 164.308,</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                  {" "}
                  {hipaaControls.slice(0, 20).map((control) => (
                    <div
                      key={control.id}
                      className="flex items-center justify-between p-2.5 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                      data-testid={`row-control-${control.id}`}
                    >
                      {" "}
                      <div className="flex-1 min-w-0">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <span className="text-xs font-mono text-muted-foreground">
                            {control.id}
                          </span>{" "}
                          <span className="text-sm font-medium truncate">{control.title}</span>{" "}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {control.description}
                        </p>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 ml-3 shrink-0">
                        {" "}
                        {control.mappedFrameworks.length > 0 && (
                          <div className="flex gap-1">
                            {" "}
                            {control.mappedFrameworks.slice(0, 2).map((fw) => (
                              <Badge key={fw} variant="outline" className="text-[10px] px-1.5">
                                {fw}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <StatusBadge status={control.status} />{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
                {hipaaControls.length > 20 && (
                  <Link href="/enterprise-controls?framework=HIPAA">
                    {" "}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-3"
                      data-testid="button-view-all-controls"
                    >
                      {" "}
                      View all {hipaaControls.length} controls{" "}
                      <ArrowRight className="h-3.5 w-3.5 ml-1" />{" "}
                    </Button>{" "}
                  </Link>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="workforce" className="space-y-4 mt-4">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {" "}
            <Card data-testid="card-workforce-compliance">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <GraduationCap className="h-5 w-5 text-green-500" /> Workforce Compliance Status
                </CardTitle>{" "}
                <CardDescription>
                  Training, clearance, and sanction tracking per
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-5">
                  {" "}
                  <div>
                    {" "}
                    <div className="flex items-center justify-between mb-2">
                      {" "}
                      <span className="text-sm font-medium">HIPAA Training Compliance</span>{" "}
                      <span className="text-sm font-bold">
                        {workforceMetrics.trainingComplianceRate}%
                      </span>{" "}
                    </div>{" "}
                    <Progress value={workforceMetrics.trainingComplianceRate} className="h-3" />{" "}
                    <p className="text-xs text-muted-foreground mt-1">
                      {" "}
                      {workforceMetrics.trainedThisYear} of {workforceMetrics.totalWorkforce}{" "}
                      workforce members completed training. Last session:{" "}
                      {workforceMetrics.lastTrainingDate}
                    </p>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="p-3 rounded-lg border text-center">
                      {" "}
                      <p
                        className="text-2xl font-bold text-blue-600 dark:text-blue-400"
                        data-testid="text-workforce-total"
                      >
                        {workforceMetrics.totalWorkforce}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground">Total Workforce</p>{" "}
                    </div>{" "}
                    <div className="p-3 rounded-lg border text-center">
                      {" "}
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {workforceMetrics.trainedThisYear}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground">Trained This Year</p>{" "}
                    </div>{" "}
                    <div className="p-3 rounded-lg border text-center">
                      {" "}
                      <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                        {workforceMetrics.clearancesPending}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground">Clearances Pending</p>{" "}
                    </div>{" "}
                    <div className="p-3 rounded-lg border text-center">
                      {" "}
                      <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                        {workforceMetrics.sanctionEvents}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground">Sanction Events</p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-workforce-actions">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <Users className="h-5 w-5 text-blue-500" /> Workforce Security Actions
                </CardTitle>{" "}
                <CardDescription>Recent access management</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-3">
                  {" "}
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-sm font-medium">Access Terminations (YTD)</p>{" "}
                      <p className="text-xs text-muted-foreground">
                        ePHI access revoked upon workforce separation
                      </p>{" "}
                    </div>{" "}
                    <Badge variant="secondary" className="text-lg px-3">
                      {workforceMetrics.accessTerminations}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-sm font-medium">Incident Reports (YTD)</p>{" "}
                      <p className="text-xs text-muted-foreground">
                        Security incidents reported by workforce
                      </p>{" "}
                    </div>{" "}
                    <Badge variant="secondary" className="text-lg px-3">
                      {workforceMetrics.incidentReports}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-sm font-medium">Clearance Verifications Pending</p>{" "}
                      <p className="text-xs text-muted-foreground">
                        New workforce members awaiting access authorization
                      </p>{" "}
                    </div>{" "}
                    <Badge
                      variant={workforceMetrics.clearancesPending > 0 ? "destructive" : "secondary"}
                      className="text-lg px-3"
                    >
                      {workforceMetrics.clearancesPending}
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="mt-4 flex gap-2">
                  {" "}
                  <Link href="/access-control">
                    {" "}
                    <Button variant="outline" size="sm" data-testid="button-access-control">
                      {" "}
                      <Lock className="h-4 w-4 mr-1.5" /> Access Control
                    </Button>{" "}
                  </Link>{" "}
                  <Link href="/training">
                    {" "}
                    <Button variant="outline" size="sm" data-testid="button-training-center">
                      {" "}
                      <GraduationCap className="h-4 w-4 mr-1.5" /> Training Center
                    </Button>{" "}
                  </Link>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="ephi" className="space-y-4 mt-4">
          {" "}
          <EphiSystemsTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="ocr-audit" className="space-y-4 mt-4">
          {" "}
          <OcrAuditSimTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="onboarding" className="space-y-4 mt-4">
          {" "}
          <CoveredEntityOnboardingTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="breach" className="space-y-4 mt-4">
          {" "}
          <BreachNotificationsTab breachRules={breachRules} />{" "}
        </TabsContent>{" "}
        <TabsContent value="crossmap" className="space-y-4 mt-4">
          {" "}
          <Card data-testid="card-cross-framework">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-base flex items-center gap-2">
                {" "}
                <Activity className="h-5 w-5 text-indigo-500" /> Cross-Framework Coverage: HIPAA ↔
                SOC 2 ↔ ISO 27001
              </CardTitle>{" "}
              <CardDescription>How your HIPAA safeguards map to SOC 2</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>HIPAA Safeguard</TableHead> <TableHead>SOC 2 TSC</TableHead>{" "}
                    <TableHead>ISO 27001</TableHead> <TableHead>Coverage</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {crossMappings.map((mapping, i) => (
                    <TableRow key={i} data-testid={`row-crossmap-${i}`}>
                      {" "}
                      <TableCell className="font-mono text-xs">
                        {mapping.hipaaControl}
                      </TableCell>{" "}
                      <TableCell className="font-mono text-xs">{mapping.soc2Control}</TableCell>{" "}
                      <TableCell className="font-mono text-xs">{mapping.iso27001Control}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Progress value={mapping.coverage} className="h-2 w-20" />{" "}
                          <span className="text-xs text-muted-foreground">
                            {mapping.coverage}%
                          </span>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                  {crossMappings.length === 0 && (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        {" "}
                        Cross-framework mappings will be populated from the HIPAA controls library.
                      </TableCell>{" "}
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
              <div className="mt-4 p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground">
                {" "}
                <p className="flex items-center gap-2">
                  {" "}
                  <Shield className="h-4 w-4" /> A single implemented safeguard can satisfy
                  requirements across HIPAA, SOC 2, and ISO 27001 simultaneously. This cross-mapping
                  demonstrate compliance to multiple auditors efficiently.
                </p>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
