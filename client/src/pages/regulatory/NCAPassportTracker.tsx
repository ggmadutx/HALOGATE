import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Globe,
  Shield,
  FileText,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Send,
  Building2,
  MapPin,
  Bell,
  ChevronRight,
  Plus,
  Download,
  Eye,
  Flag,
  Landmark,
} from "lucide-react";
import { format, differenceInDays } from "date-fns";

type PassportStatus = "authorized" | "pending" | "not_applied" | "notified";

interface NCACountry {
  id: string;
  country: string;
  countryCode: string;
  nca: string;
  ncaFullName: string;
  status: PassportStatus;
  transitionDeadline: string;
  applicationDate?: string;
  notificationDate?: string;
  authorizationDate?: string;
  notes?: string;
}

interface PassportNotification {
  id: string;
  countryCode: string;
  country: string;
  nca: string;
  sentDate: string;
  receivedDate?: string;
  status: "sent" | "received" | "acknowledged" | "rejected";
  reference: string;
}

interface DocumentRequirement {
  id: string;
  countryCode: string;
  country: string;
  documentType: string;
  description: string;
  required: boolean;
  submitted: boolean;
  deadline?: string;
}

interface DeadlineEvent {
  id: string;
  country: string;
  countryCode: string;
  eventType: "transition" | "notification" | "submission" | "renewal";
  date: string;
  description: string;
}

const STATUS_COLORS: Record<PassportStatus, { bg: string; text: string }> = {
  authorized: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  pending: { bg: "bg-yellow-500/10 dark:bg-yellow-500/20", text: "text-yellow-700 dark:text-yellow-400" },
  not_applied: { bg: "bg-muted", text: "text-muted-foreground" },
  notified: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
};

const SEED_NCA_DATA: NCACountry[] = [
  {
    id: "1",
    country: "Germany",
    countryCode: "DE",
    nca: "BaFin",
    ncaFullName: "Federal Financial Supervisory Authority",
    status: "authorized",
    transitionDeadline: "2025-12-31",
    applicationDate: "2024-06-15",
    notificationDate: "2024-07-01",
    authorizationDate: "2024-09-15",
    notes: "Primary authorization issued. Full MiCA license granted.",
  },
  {
    id: "2",
    country: "France",
    countryCode: "FR",
    nca: "AMF",
    ncaFullName: "Autorit\u00e9 des march\u00e9s financiers",
    status: "notified",
    transitionDeadline: "2026-06-30",
    notificationDate: "2024-10-01",
    notes: "Passport notification sent. Awaiting confirmation.",
  },
  {
    id: "3",
    country: "Netherlands",
    countryCode: "NL",
    nca: "AFM",
    ncaFullName: "Autoriteit Financi\u00eble Markten",
    status: "pending",
    transitionDeadline: "2025-07-01",
    applicationDate: "2024-11-01",
    notes: "Application under review.",
  },
  {
    id: "4",
    country: "Ireland",
    countryCode: "IE",
    nca: "CBI",
    ncaFullName: "Central Bank of Ireland",
    status: "authorized",
    transitionDeadline: "2025-12-31",
    applicationDate: "2024-05-01",
    notificationDate: "2024-05-15",
    authorizationDate: "2024-08-01",
  },
  {
    id: "5",
    country: "Spain",
    countryCode: "ES",
    nca: "CNMV",
    ncaFullName: "Comisi\u00f3n Nacional del Mercado de Valores",
    status: "notified",
    transitionDeadline: "2026-01-15",
    notificationDate: "2024-09-15",
  },
  {
    id: "6",
    country: "Italy",
    countryCode: "IT",
    nca: "CONSOB",
    ncaFullName: "Commissione Nazionale per le Societ\u00e0 e la Borsa",
    status: "pending",
    transitionDeadline: "2025-12-31",
    applicationDate: "2024-10-20",
  },
  {
    id: "7",
    country: "Portugal",
    countryCode: "PT",
    nca: "CMVM",
    ncaFullName: "Comiss\u00e3o do Mercado de Valores Mobili\u00e1rios",
    status: "not_applied",
    transitionDeadline: "2025-12-31",
  },
  {
    id: "8",
    country: "Belgium",
    countryCode: "BE",
    nca: "FSMA",
    ncaFullName: "Financial Services and Markets Authority",
    status: "notified",
    transitionDeadline: "2025-12-31",
    notificationDate: "2024-11-01",
  },
  {
    id: "9",
    country: "Austria",
    countryCode: "AT",
    nca: "FMA",
    ncaFullName: "Finanzmarktaufsicht",
    status: "not_applied",
    transitionDeadline: "2025-12-31",
  },
  {
    id: "10",
    country: "Luxembourg",
    countryCode: "LU",
    nca: "CSSF",
    ncaFullName: "Commission de Surveillance du Secteur Financier",
    status: "authorized",
    transitionDeadline: "2025-12-31",
    applicationDate: "2024-04-01",
    notificationDate: "2024-04-15",
    authorizationDate: "2024-07-01",
  },
  {
    id: "11",
    country: "Sweden",
    countryCode: "SE",
    nca: "FI",
    ncaFullName: "Finansinspektionen",
    status: "pending",
    transitionDeadline: "2025-12-31",
    applicationDate: "2024-09-01",
  },
  {
    id: "12",
    country: "Denmark",
    countryCode: "DK",
    nca: "DFSA",
    ncaFullName: "Danish Financial Supervisory Authority",
    status: "not_applied",
    transitionDeadline: "2025-12-31",
  },
  {
    id: "13",
    country: "Finland",
    countryCode: "FI",
    nca: "FIN-FSA",
    ncaFullName: "Finnish Financial Supervisory Authority",
    status: "not_applied",
    transitionDeadline: "2025-12-31",
  },
  {
    id: "14",
    country: "Poland",
    countryCode: "PL",
    nca: "KNF",
    ncaFullName: "Komisja Nadzoru Finansowego",
    status: "not_applied",
    transitionDeadline: "2026-06-30",
  },
  {
    id: "15",
    country: "Czech Republic",
    countryCode: "CZ",
    nca: "CNB",
    ncaFullName: "Czech National Bank",
    status: "notified",
    transitionDeadline: "2025-12-31",
    notificationDate: "2024-10-15",
  },
  {
    id: "16",
    country: "Greece",
    countryCode: "GR",
    nca: "HCMC",
    ncaFullName: "Hellenic Capital Market Commission",
    status: "not_applied",
    transitionDeadline: "2026-06-30",
  },
  {
    id: "17",
    country: "Hungary",
    countryCode: "HU",
    nca: "MNB",
    ncaFullName: "Magyar Nemzeti Bank",
    status: "not_applied",
    transitionDeadline: "2025-12-31",
  },
  {
    id: "18",
    country: "Romania",
    countryCode: "RO",
    nca: "ASF",
    ncaFullName: "Autoritatea de Supraveghere Financiar\u0103",
    status: "not_applied",
    transitionDeadline: "2026-06-30",
  },
  {
    id: "19",
    country: "Croatia",
    countryCode: "HR",
    nca: "HANFA",
    ncaFullName: "Croatian Financial Services Supervisory Agency",
    status: "not_applied",
    transitionDeadline: "2025-12-31",
  },
  {
    id: "20",
    country: "Slovakia",
    countryCode: "SK",
    nca: "NBS",
    ncaFullName: "N\u00e1rodn\u00e1 banka Slovenska",
    status: "not_applied",
    transitionDeadline: "2025-12-31",
  },
  {
    id: "21",
    country: "Slovenia",
    countryCode: "SI",
    nca: "ATVP",
    ncaFullName: "Securities Market Agency",
    status: "not_applied",
    transitionDeadline: "2025-12-31",
  },
  {
    id: "22",
    country: "Bulgaria",
    countryCode: "BG",
    nca: "FSC",
    ncaFullName: "Financial Supervision Commission",
    status: "not_applied",
    transitionDeadline: "2026-06-30",
  },
  {
    id: "23",
    country: "Cyprus",
    countryCode: "CY",
    nca: "CySEC",
    ncaFullName: "Cyprus Securities and Exchange Commission",
    status: "pending",
    transitionDeadline: "2025-12-31",
    applicationDate: "2024-08-15",
  },
  {
    id: "24",
    country: "Malta",
    countryCode: "MT",
    nca: "MFSA",
    ncaFullName: "Malta Financial Services Authority",
    status: "authorized",
    transitionDeadline: "2025-12-31",
    applicationDate: "2024-03-01",
    notificationDate: "2024-03-15",
    authorizationDate: "2024-06-01",
  },
  {
    id: "25",
    country: "Estonia",
    countryCode: "EE",
    nca: "FI",
    ncaFullName: "Finantsinspektsioon",
    status: "notified",
    transitionDeadline: "2025-12-31",
    notificationDate: "2024-10-01",
  },
  {
    id: "26",
    country: "Latvia",
    countryCode: "LV",
    nca: "FKTK",
    ncaFullName: "Financial and Capital Market Commission",
    status: "not_applied",
    transitionDeadline: "2025-12-31",
  },
  {
    id: "27",
    country: "Lithuania",
    countryCode: "LT",
    nca: "LB",
    ncaFullName: "Lietuvos bankas",
    status: "not_applied",
    transitionDeadline: "2025-12-31",
  },
];

const SEED_NOTIFICATIONS: PassportNotification[] = [
  {
    id: "1",
    countryCode: "FR",
    country: "France",
    nca: "AMF",
    sentDate: "2024-10-01",
    status: "sent",
    reference: "PASS-FR-2024-001",
  },
  {
    id: "2",
    countryCode: "ES",
    country: "Spain",
    nca: "CNMV",
    sentDate: "2024-09-15",
    receivedDate: "2024-09-18",
    status: "acknowledged",
    reference: "PASS-ES-2024-001",
  },
  {
    id: "3",
    countryCode: "BE",
    country: "Belgium",
    nca: "FSMA",
    sentDate: "2024-11-01",
    status: "sent",
    reference: "PASS-BE-2024-001",
  },
  {
    id: "4",
    countryCode: "CZ",
    country: "Czech Republic",
    nca: "CNB",
    sentDate: "2024-10-15",
    receivedDate: "2024-10-18",
    status: "received",
    reference: "PASS-CZ-2024-001",
  },
  {
    id: "5",
    countryCode: "EE",
    country: "Estonia",
    nca: "FI",
    sentDate: "2024-10-01",
    status: "sent",
    reference: "PASS-EE-2024-001",
  },
];

const SEED_DOCUMENT_REQUIREMENTS: DocumentRequirement[] = [
  {
    id: "1",
    countryCode: "DE",
    country: "Germany",
    documentType: "MiCA Authorization Certificate",
    description: "Original authorization certificate from home NCA",
    required: true,
    submitted: true,
  },
  {
    id: "2",
    countryCode: "DE",
    country: "Germany",
    documentType: "Business Plan",
    description: "Detailed business plan for German operations",
    required: true,
    submitted: true,
  },
  {
    id: "3",
    countryCode: "FR",
    country: "France",
    documentType: "Translation of License",
    description: "French translation of MiCA authorization",
    required: true,
    submitted: true,
  },
  {
    id: "4",
    countryCode: "FR",
    country: "France",
    documentType: "AML/CFT Procedures",
    description: "Anti-money laundering procedures adapted for France",
    required: true,
    submitted: false,
    deadline: "2025-01-15",
  },
  {
    id: "5",
    countryCode: "NL",
    country: "Netherlands",
    documentType: "Governance Documentation",
    description: "Corporate governance framework and board composition",
    required: true,
    submitted: true,
  },
  {
    id: "6",
    countryCode: "NL",
    country: "Netherlands",
    documentType: "Capital Requirements",
    description: "Proof of capital adequacy meeting MiCA thresholds",
    required: true,
    submitted: false,
    deadline: "2025-02-01",
  },
  {
    id: "7",
    countryCode: "IT",
    country: "Italy",
    documentType: "Italian Consumer Protection Policy",
    description: "Consumer protection measures for Italian clients",
    required: true,
    submitted: false,
    deadline: "2025-01-30",
  },
  {
    id: "8",
    countryCode: "ES",
    country: "Spain",
    documentType: "Spanish Language Support Plan",
    description: "Customer support capability in Spanish",
    required: false,
    submitted: true,
  },
];

const SEED_DEADLINE_EVENTS: DeadlineEvent[] = [
  {
    id: "1",
    country: "Netherlands",
    countryCode: "NL",
    eventType: "transition",
    date: "2025-07-01",
    description: "MiCA transition deadline for AFM",
  },
  {
    id: "2",
    country: "Germany",
    countryCode: "DE",
    eventType: "transition",
    date: "2025-12-31",
    description: "MiCA transition deadline for BaFin",
  },
  {
    id: "3",
    country: "France",
    countryCode: "FR",
    eventType: "transition",
    date: "2026-06-30",
    description: "MiCA transition deadline for AMF",
  },
  {
    id: "4",
    country: "France",
    countryCode: "FR",
    eventType: "submission",
    date: "2025-01-15",
    description: "AML/CFT documentation deadline",
  },
  {
    id: "5",
    country: "Netherlands",
    countryCode: "NL",
    eventType: "submission",
    date: "2025-02-01",
    description: "Capital requirements documentation deadline",
  },
  {
    id: "6",
    country: "Italy",
    countryCode: "IT",
    eventType: "submission",
    date: "2025-01-30",
    description: "Consumer protection policy submission",
  },
  {
    id: "7",
    country: "Spain",
    countryCode: "ES",
    eventType: "transition",
    date: "2026-01-15",
    description: "MiCA transition deadline for CNMV",
  },
];

function StatusBadge({ status }: { status: PassportStatus }) {
  const colors = STATUS_COLORS[status];
  const label = status.replace(/_/g, " ");
  
  const getIcon = () => {
    switch (status) {
      case "authorized":
        return <CheckCircle className="h-3 w-3 mr-1" />;
      case "pending":
        return <Clock className="h-3 w-3 mr-1" />;
      case "notified":
        return <Bell className="h-3 w-3 mr-1" />;
      default:
        return <XCircle className="h-3 w-3 mr-1" />;
    }
  };

  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} capitalize`}
      data-testid={`badge-status-${status}`}
    >
      {getIcon()}
      {label}
    </Badge>
  );
}

function NotificationStatusBadge({ status }: { status: string }) {
  const colors: Record<string, { bg: string; text: string }> = {
    sent: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
    received: { bg: "bg-yellow-500/10 dark:bg-yellow-500/20", text: "text-yellow-700 dark:text-yellow-400" },
    acknowledged: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
    rejected: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  };
  const c = colors[status] || colors.sent;
  return (
    <Badge variant="outline" className={`${c.bg} ${c.text} capitalize`} data-testid={`badge-notification-${status}`}>
      {status}
    </Badge>
  );
}

export default function NCAPassportTracker() {
  const [selectedCountry, setSelectedCountry] = useState<NCACountry | null>(null);
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<PassportStatus | "all">("all");
  const [notificationDialogOpen, setNotificationDialogOpen] = useState(false);
  const [applicationDialogOpen, setApplicationDialogOpen] = useState(false);

  const primaryAuthorization = SEED_NCA_DATA.find(c => c.id === "1");

  const filteredCountries = SEED_NCA_DATA.filter(country => {
    if (statusFilter !== "all" && country.status !== statusFilter) return false;
    return true;
  });

  const authorizedCount = SEED_NCA_DATA.filter(c => c.status === "authorized").length;
  const pendingCount = SEED_NCA_DATA.filter(c => c.status === "pending").length;
  const notifiedCount = SEED_NCA_DATA.filter(c => c.status === "notified").length;
  const notAppliedCount = SEED_NCA_DATA.filter(c => c.status === "not_applied").length;

  const upcomingDeadlines = SEED_DEADLINE_EVENTS
    .filter(e => new Date(e.date) > new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const getDaysUntil = (dateStr: string) => {
    return differenceInDays(new Date(dateStr), new Date());
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            EU Passporting & NCA Tracker
          </h1>
          <p className="text-muted-foreground">
            Track MiCA authorization passporting across all 27 EU member states
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Dialog open={notificationDialogOpen} onOpenChange={setNotificationDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-send-notification">
                <Send className="h-4 w-4 mr-2" />
                Send Notification
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Send Passport Notification</DialogTitle>
                <DialogDescription>
                  Notify an NCA of your intention to passport services
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Target Country</Label>
                  <Select>
                    <SelectTrigger data-testid="select-notification-country">
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {SEED_NCA_DATA.filter(c => c.status === "not_applied").map(country => (
                        <SelectItem key={country.id} value={country.countryCode}>
                          {country.country} ({country.nca})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Notification Reference</Label>
                  <Input placeholder="e.g., PASS-XX-2024-001" data-testid="input-notification-reference" />
                </div>
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea placeholder="Additional information..." data-testid="textarea-notification-notes" />
                </div>
                <Button className="w-full" data-testid="button-submit-notification" onClick={() => { toast({ title: "Notification Sent", description: "Passport notification has been submitted to the selected NCA." }); setNotificationDialogOpen(false); }}>
                  Send Notification
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={applicationDialogOpen} onOpenChange={setApplicationDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-application">
                <Plus className="h-4 w-4 mr-2" />
                New Application
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Start Passport Application</DialogTitle>
                <DialogDescription>
                  Begin the passporting process for a new EU member state
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Target Country</Label>
                  <Select>
                    <SelectTrigger data-testid="select-application-country">
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {SEED_NCA_DATA.filter(c => c.status === "not_applied").map(country => (
                        <SelectItem key={country.id} value={country.countryCode}>
                          {country.country} ({country.nca})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Target Start Date</Label>
                  <Input type="date" data-testid="input-application-date" />
                </div>
                <div className="space-y-2">
                  <Label>Business Justification</Label>
                  <Textarea placeholder="Reason for passporting to this jurisdiction..." data-testid="textarea-application-justification" />
                </div>
                <Button className="w-full" data-testid="button-submit-application" onClick={() => { toast({ title: "Application Started", description: "Passport application process has been initiated." }); setApplicationDialogOpen(false); }}>
                  Start Application
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {primaryAuthorization && (
        <Card data-testid="card-primary-authorization">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-md bg-green-500/10 flex items-center justify-center">
                  <Shield className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <CardTitle className="flex items-center gap-2" data-testid="text-primary-nca">
                    Primary Authorization: {primaryAuthorization.nca}
                    <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400">
                      Home NCA
                    </Badge>
                  </CardTitle>
                  <CardDescription>{primaryAuthorization.ncaFullName} - {primaryAuthorization.country}</CardDescription>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Authorized Since</div>
                <div className="font-medium" data-testid="text-authorization-date">
                  {primaryAuthorization.authorizationDate ? format(new Date(primaryAuthorization.authorizationDate), "MMM d, yyyy") : "N/A"}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 rounded-md bg-green-500/10">
                <div className="text-2xl font-bold text-green-700 dark:text-green-400" data-testid="stat-authorized">
                  {authorizedCount}
                </div>
                <div className="text-sm text-muted-foreground">Authorized</div>
              </div>
              <div className="p-3 rounded-md bg-blue-500/10">
                <div className="text-2xl font-bold text-blue-700 dark:text-blue-400" data-testid="stat-notified">
                  {notifiedCount}
                </div>
                <div className="text-sm text-muted-foreground">Notified</div>
              </div>
              <div className="p-3 rounded-md bg-yellow-500/10">
                <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-400" data-testid="stat-pending">
                  {pendingCount}
                </div>
                <div className="text-sm text-muted-foreground">Pending</div>
              </div>
              <div className="p-3 rounded-md bg-muted">
                <div className="text-2xl font-bold text-muted-foreground" data-testid="stat-not-applied">
                  {notAppliedCount}
                </div>
                <div className="text-sm text-muted-foreground">Not Applied</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="countries" className="space-y-4">
        <TabsList>
          <TabsTrigger value="countries" data-testid="tab-countries">
            <Globe className="h-4 w-4 mr-2" />
            EU Countries
          </TabsTrigger>
          <TabsTrigger value="notifications" data-testid="tab-notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="documents" data-testid="tab-documents">
            <FileText className="h-4 w-4 mr-2" />
            Documents
          </TabsTrigger>
          <TabsTrigger value="deadlines" data-testid="tab-deadlines">
            <Calendar className="h-4 w-4 mr-2" />
            Deadlines
          </TabsTrigger>
        </TabsList>

        <TabsContent value="countries" className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as PassportStatus | "all")}>
              <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="authorized">Authorized</SelectItem>
                <SelectItem value="notified">Notified</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="not_applied">Not Applied</SelectItem>
              </SelectContent>
            </Select>
            <div className="text-sm text-muted-foreground">
              Showing {filteredCountries.length} of {SEED_NCA_DATA.length} countries
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredCountries.map((country) => (
              <Card
                key={country.id}
                className="hover-elevate cursor-pointer"
                onClick={() => setSelectedCountry(country)}
                data-testid={`card-country-${country.countryCode}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Flag className="h-4 w-4 text-muted-foreground" />
                      <CardTitle className="text-base">{country.country}</CardTitle>
                    </div>
                    <StatusBadge status={country.status} />
                  </div>
                  <CardDescription className="text-xs">{country.nca}</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-xs text-muted-foreground mb-1">Transition Deadline</div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-medium">
                      {format(new Date(country.transitionDeadline), "MMM d, yyyy")}
                    </div>
                    {getDaysUntil(country.transitionDeadline) > 0 && getDaysUntil(country.transitionDeadline) <= 90 && (
                      <Badge variant="outline"  className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400">
                        {getDaysUntil(country.transitionDeadline)}d left
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Dialog open={!!selectedCountry} onOpenChange={() => setSelectedCountry(null)}>
            <DialogContent className="max-w-lg">
              {selectedCountry && (
                <>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Flag className="h-5 w-5" />
                      {selectedCountry.country}
                      <StatusBadge status={selectedCountry.status} />
                    </DialogTitle>
                    <DialogDescription>
                      {selectedCountry.ncaFullName} ({selectedCountry.nca})
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">Transition Deadline</div>
                        <div className="font-medium">
                          {format(new Date(selectedCountry.transitionDeadline), "MMM d, yyyy")}
                        </div>
                      </div>
                      {selectedCountry.applicationDate && (
                        <div>
                          <div className="text-sm text-muted-foreground">Application Date</div>
                          <div className="font-medium">
                            {format(new Date(selectedCountry.applicationDate), "MMM d, yyyy")}
                          </div>
                        </div>
                      )}
                      {selectedCountry.notificationDate && (
                        <div>
                          <div className="text-sm text-muted-foreground">Notification Sent</div>
                          <div className="font-medium">
                            {format(new Date(selectedCountry.notificationDate), "MMM d, yyyy")}
                          </div>
                        </div>
                      )}
                      {selectedCountry.authorizationDate && (
                        <div>
                          <div className="text-sm text-muted-foreground">Authorized</div>
                          <div className="font-medium">
                            {format(new Date(selectedCountry.authorizationDate), "MMM d, yyyy")}
                          </div>
                        </div>
                      )}
                    </div>
                    {selectedCountry.notes && (
                      <div>
                        <div className="text-sm text-muted-foreground mb-1">Notes</div>
                        <p className="text-sm">{selectedCountry.notes}</p>
                      </div>
                    )}
                    <Separator />
                    <div className="flex gap-2 flex-wrap">
                      {selectedCountry.status === "not_applied" && (
                        <Button data-testid="button-detail-start-application" onClick={() => { setSelectedCountry(null); setApplicationDialogOpen(true); }}>
                          <Plus className="h-4 w-4 mr-1" />
                          Start Application
                        </Button>
                      )}
                      {selectedCountry.status === "not_applied" && (
                        <Button variant="outline" data-testid="button-detail-send-notification" onClick={() => { setSelectedCountry(null); setNotificationDialogOpen(true); }}>
                          <Send className="h-4 w-4 mr-1" />
                          Send Notification
                        </Button>
                      )}
                      <Button variant="outline" data-testid="button-view-documents" onClick={() => toast({ title: "Documents", description: `${selectedCountry?.documents?.length || 0} documents available for ${selectedCountry?.country || "this jurisdiction"}.` })}>
                        <FileText className="h-4 w-4 mr-1" />
                        View Documents
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Tracking</CardTitle>
              <CardDescription>Track passport notifications sent to NCAs across the EU</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Country</TableHead>
                    <TableHead>NCA</TableHead>
                    <TableHead>Sent Date</TableHead>
                    <TableHead>Received</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SEED_NOTIFICATIONS.map((notification) => (
                    <TableRow key={notification.id} data-testid={`row-notification-${notification.id}`}>
                      <TableCell className="font-medium">{notification.country}</TableCell>
                      <TableCell>{notification.nca}</TableCell>
                      <TableCell>{format(new Date(notification.sentDate), "MMM d, yyyy")}</TableCell>
                      <TableCell>
                        {notification.receivedDate
                          ? format(new Date(notification.receivedDate), "MMM d, yyyy")
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <NotificationStatusBadge status={notification.status} />
                      </TableCell>
                      <TableCell className="font-mono text-xs">{notification.reference}</TableCell>
                      <TableCell className="text-right">
                        <Button size="icon" variant="ghost" data-testid={`button-view-notification-${notification.id}`} onClick={() => toast({ title: notification.country, description: `Ref: ${notification.reference} — Status: ${notification.status}` })}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Document Requirements by Jurisdiction</CardTitle>
              <CardDescription>Track required documents for each EU member state</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Country</TableHead>
                    <TableHead>Document Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Required</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SEED_DOCUMENT_REQUIREMENTS.map((doc) => (
                    <TableRow key={doc.id} data-testid={`row-document-${doc.id}`}>
                      <TableCell className="font-medium">{doc.country}</TableCell>
                      <TableCell>{doc.documentType}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{doc.description}</TableCell>
                      <TableCell>
                        {doc.required ? (
                          <Badge variant="outline" >Required</Badge>
                        ) : (
                          <Badge variant="outline"  className="bg-muted text-muted-foreground">Optional</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {doc.submitted ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-muted-foreground" />
                        )}
                      </TableCell>
                      <TableCell>
                        {doc.deadline ? (
                          <span className={getDaysUntil(doc.deadline) <= 30 ? "text-yellow-600 dark:text-yellow-400" : ""}>
                            {format(new Date(doc.deadline), "MMM d, yyyy")}
                          </span>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="icon" variant="ghost" data-testid={`button-upload-document-${doc.id}`} onClick={() => { const blob = new Blob([`Document: ${doc.name}\nType: ${doc.type}\nStatus: ${doc.status}`], { type: "text/plain" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${doc.name.replace(/\s+/g, "_")}.txt`; a.click(); URL.revokeObjectURL(url); }}>
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deadlines" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Upcoming Deadlines
                </CardTitle>
                <CardDescription>Critical dates for passport applications and transitions</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {upcomingDeadlines.map((event) => {
                      const daysUntil = getDaysUntil(event.date);
                      const isUrgent = daysUntil <= 30;
                      const isWarning = daysUntil <= 90 && daysUntil > 30;

                      return (
                        <div
                          key={event.id}
                          className={`p-3 rounded-md border ${
                            isUrgent
                              ? "border-red-500/30 bg-red-500/5"
                              : isWarning
                              ? "border-yellow-500/30 bg-yellow-500/5"
                              : "border-border"
                          }`}
                          data-testid={`deadline-event-${event.id}`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2">
                              <Flag className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{event.country}</span>
                            </div>
                            <Badge
                              variant="outline"
                              
                              className={
                                isUrgent
                                  ? "bg-red-500/10 text-red-700 dark:text-red-400"
                                  : isWarning
                                  ? "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
                                  : ""
                              }
                            >
                              {daysUntil} days
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground mb-1">{event.description}</div>
                          <div className="text-sm font-medium">
                            {format(new Date(event.date), "MMMM d, yyyy")}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Landmark className="h-5 w-5" />
                  Transition Deadlines by Country
                </CardTitle>
                <CardDescription>MiCA transition deadlines across EU member states</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-2">
                    {SEED_NCA_DATA
                      .sort((a, b) => new Date(a.transitionDeadline).getTime() - new Date(b.transitionDeadline).getTime())
                      .map((country) => {
                        const daysUntil = getDaysUntil(country.transitionDeadline);
                        const progress = Math.max(0, Math.min(100, 100 - (daysUntil / 365) * 100));

                        return (
                          <div key={country.id} className="p-2 rounded-md hover-elevate" data-testid={`deadline-country-${country.countryCode}`}>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{country.country}</span>
                                <span className="text-xs text-muted-foreground">({country.nca})</span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {format(new Date(country.transitionDeadline), "MMM d, yyyy")}
                              </div>
                            </div>
                            <Progress value={progress} className="h-1.5" />
                          </div>
                        );
                      })}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
