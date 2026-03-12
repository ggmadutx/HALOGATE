import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Building2, Shield, CheckCircle, Clock, AlertTriangle, XCircle, Users,
  Calculator, Globe, Timer, FileCheck, Landmark, ArrowRight, Send,
  Network, Calendar, MapPin, FileText, Percent, Plus, Pencil, Trash2,
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface License {
  id: string;
  jurisdiction: string;
  countryCode: string;
  status: "active" | "pending" | "transitional" | "expired" | "revoked";
  capitalCompliance: number;
  passportingStatus: "enabled" | "pending" | "not_applicable";
  grantedDate: string | null;
  expiryDate: string | null;
  transitionalDeadline: string | null;
  licenseType: string;
}

interface FitProperAssessment {
  id: string;
  personName: string;
  role: string;
  status: "pending" | "in_progress" | "approved" | "rejected";
  submittedAt: string;
  completedAt: string | null;
  assessmentScore: number | null;
}

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  active: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  pending: { bg: "bg-yellow-500/10 dark:bg-yellow-500/20", text: "text-yellow-700 dark:text-yellow-400" },
  transitional: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  expired: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  revoked: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  in_progress: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  approved: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  rejected: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  enabled: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  not_applicable: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
  connected: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  submitted: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  not_started: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
  low: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  medium: { bg: "bg-yellow-500/10 dark:bg-yellow-500/20", text: "text-yellow-700 dark:text-yellow-400" },
  high: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

function StatusBadge({ status }: { status: string | undefined }) {
  const safeStatus = status || "pending";
  const colors = STATUS_COLORS[safeStatus] || STATUS_COLORS.pending;
  const getIcon = () => {
    switch (safeStatus) {
      case "active":
      case "approved":
      case "enabled":
      case "connected":
      case "low":
        return <CheckCircle className="h-3 w-3 mr-1" />;
      case "pending":
      case "submitted":
        return <Clock className="h-3 w-3 mr-1" />;
      case "transitional":
      case "in_progress":
      case "medium":
        return <Timer className="h-3 w-3 mr-1" />;
      case "expired":
      case "revoked":
      case "rejected":
      case "high":
        return <XCircle className="h-3 w-3 mr-1" />;
      case "not_started":
      case "not_applicable":
        return <Clock className="h-3 w-3 mr-1" />;
      default: 
        return <AlertTriangle className="h-3 w-3 mr-1" />;
    }
  };
  
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`} data-testid={`badge-status-${safeStatus}`}>
      {getIcon()}
      {safeStatus.replace(/_/g, " ")}
    </Badge>
  );
}

function CountdownTimer({ deadline }: { deadline: string }) {
  const daysRemaining = differenceInDays(new Date(deadline), new Date());
  const isUrgent = daysRemaining <= 30;
  const isWarning = daysRemaining <= 90;
  
  return (
    <div className={`flex items-center gap-2 ${isUrgent ? "text-red-600 dark:text-red-400" : isWarning ? "text-yellow-600 dark:text-yellow-400" : "text-muted-foreground"}`}>
      <Timer className="h-4 w-4" />
      <span className="font-medium">
        {daysRemaining > 0 ? `${daysRemaining} days remaining` : "Deadline passed"}
      </span>
    </div>
  );
}

export default function CaspLicensing() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("licenses");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editLicense, setEditLicense] = useState<License | null>(null);
  const [formData, setFormData] = useState({ jurisdiction: "", countryCode: "", licenseType: "CASP Authorization", status: "pending", capitalCompliance: "0", passportingStatus: "not_applicable" });

  const { data: licensesData, isLoading: licensesLoading } = useQuery<{ licenses: License[]; total: number }>({
    queryKey: ["/api/casp/licenses"],
  });

  const { data: fitProperData, isLoading: fitProperLoading } = useQuery<{ assessments: FitProperAssessment[]; total: number }>({
    queryKey: ["/api/casp/fit-proper"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => apiRequest("POST", "/api/casp/licenses", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/casp/licenses"] }); setShowAddDialog(false); resetForm(); toast({ title: "License Added", description: "CASP license application tracked." }); },
    onError: () => toast({ title: "Error", description: "Failed to create license.", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: Record<string, unknown>) => apiRequest("PATCH", `/api/casp/licenses/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/casp/licenses"] }); setEditLicense(null); resetForm(); toast({ title: "License Updated" }); },
    onError: () => toast({ title: "Error", description: "Failed to update license.", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/casp/licenses/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/casp/licenses"] }); toast({ title: "License Removed" }); },
    onError: () => toast({ title: "Error", description: "Failed to delete license.", variant: "destructive" }),
  });

  function resetForm() {
    setFormData({ jurisdiction: "", countryCode: "", licenseType: "CASP Authorization", status: "pending", capitalCompliance: "0", passportingStatus: "not_applicable" });
  }

  function openEdit(license: License) {
    setEditLicense(license);
    setFormData({ jurisdiction: license.jurisdiction, countryCode: license.countryCode, licenseType: license.licenseType, status: license.status, capitalCompliance: String(license.capitalCompliance), passportingStatus: license.passportingStatus });
  }

  function handleSubmit() {
    const payload = { ...formData, capitalCompliance: Number(formData.capitalCompliance) };
    if (editLicense) {
      updateMutation.mutate({ id: editLicense.id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  const { data: esmaData, isLoading: esmaLoading } = useQuery<any>({
    queryKey: ["/api/casp-esma/esma-register"],
  });
  const { data: travelRuleData, isLoading: travelRuleLoading } = useQuery<any>({
    queryKey: ["/api/casp-esma/travel-rule"],
  });
  const { data: deadlinesData, isLoading: deadlinesLoading } = useQuery<any>({
    queryKey: ["/api/casp-esma/transitional-deadlines"],
  });

  const licenses = licensesData?.licenses || [];
  const assessments = fitProperData?.assessments || [];

  const stats = {
    totalLicenses: licenses.length,
    activeLicenses: licenses.filter(l => l.status === "active").length,
    transitional: licenses.filter(l => l.status === "transitional").length,
    passportingEnabled: licenses.filter(l => l.passportingStatus === "enabled").length,
    pendingAssessments: assessments.filter(a => a.status === "pending" || a.status === "in_progress").length,
  };

  const avgCapitalCompliance = licenses.length > 0
    ? Math.round(licenses.reduce((sum, l) => sum + l.capitalCompliance, 0) / licenses.length)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="text-page-title">CASP Licensing</h1>
          <p className="text-muted-foreground mt-1" data-testid="text-page-description">
            Crypto-Asset Service Provider licensing and EU passporting management under MiCA
          </p>
        </div>
        <Button onClick={() => { resetForm(); setEditLicense(null); setShowAddDialog(true); }} data-testid="button-add-license">
          <Plus className="h-4 w-4 mr-2" />Add License
        </Button>
      </div>

      <Dialog open={showAddDialog || !!editLicense} onOpenChange={(v) => { if (!v) { setShowAddDialog(false); setEditLicense(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editLicense ? "Edit License" : "Add CASP License"}</DialogTitle>
            <DialogDescription>Track a CASP license application or authorization.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Jurisdiction</Label><Input value={formData.jurisdiction} onChange={e => setFormData(p => ({ ...p, jurisdiction: e.target.value }))} placeholder="e.g. Germany" data-testid="input-jurisdiction" /></div>
              <div><Label>Country Code</Label><Input value={formData.countryCode} onChange={e => setFormData(p => ({ ...p, countryCode: e.target.value }))} placeholder="e.g. DE" data-testid="input-country-code" /></div>
            </div>
            <div><Label>License Type</Label><Input value={formData.licenseType} onChange={e => setFormData(p => ({ ...p, licenseType: e.target.value }))} data-testid="input-license-type" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Status</Label>
                <Select value={formData.status} onValueChange={v => setFormData(p => ({ ...p, status: v }))}>
                  <SelectTrigger data-testid="select-license-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem><SelectItem value="active">Active</SelectItem>
                    <SelectItem value="transitional">Transitional</SelectItem><SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Capital Compliance %</Label><Input type="number" min="0" max="100" value={formData.capitalCompliance} onChange={e => setFormData(p => ({ ...p, capitalCompliance: e.target.value }))} data-testid="input-capital" /></div>
            </div>
            <div><Label>Passporting</Label>
              <Select value={formData.passportingStatus} onValueChange={v => setFormData(p => ({ ...p, passportingStatus: v }))}>
                <SelectTrigger data-testid="select-passporting"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="enabled">Enabled</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="not_applicable">Not Applicable</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddDialog(false); setEditLicense(null); }} data-testid="button-cancel">Cancel</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending || !formData.jurisdiction} data-testid="button-save-license">
              {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : editLicense ? "Update" : "Add License"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4 md:grid-cols-4">
        <Card data-testid="card-stat-active">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Licenses</CardTitle>
            <Shield className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-stat-active">{stats.activeLicenses}</div>
            <p className="text-xs text-muted-foreground">of {stats.totalLicenses} total licenses</p>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-transitional">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transitional</CardTitle>
            <Timer className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-stat-transitional">{stats.transitional}</div>
            <p className="text-xs text-muted-foreground">Under transitional provisions</p>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-passporting">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Passporting</CardTitle>
            <Globe className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-stat-passporting">{stats.passportingEnabled}</div>
            <p className="text-xs text-muted-foreground">EU passporting enabled</p>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-capital">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Capital Compliance</CardTitle>
            <Landmark className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-stat-capital">{avgCapitalCompliance}%</div>
            <p className="text-xs text-muted-foreground">Average across licenses</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="licenses" data-testid="tab-licenses">
            <Building2 className="h-4 w-4 mr-2" />
            Licenses
          </TabsTrigger>
          <TabsTrigger value="fit-proper" data-testid="tab-fit-proper">
            <Users className="h-4 w-4 mr-2" />
            Fit & Proper
          </TabsTrigger>
          <TabsTrigger value="capital" data-testid="tab-capital">
            <Calculator className="h-4 w-4 mr-2" />
            Capital Requirements
          </TabsTrigger>
          <TabsTrigger value="esma-register" data-testid="tab-esma-register">
            <FileText className="h-4 w-4 mr-2" />
            ESMA Register
          </TabsTrigger>
          <TabsTrigger value="travel-rule" data-testid="tab-travel-rule">
            <Send className="h-4 w-4 mr-2" />
            Travel Rule
          </TabsTrigger>
          <TabsTrigger value="transitional" data-testid="tab-transitional">
            <Calendar className="h-4 w-4 mr-2" />
            Transitional Deadlines
          </TabsTrigger>
        </TabsList>

        <TabsContent value="licenses" className="mt-6">
          {licensesLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64" />
              ))}
            </div>
          ) : licenses.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Building2 className="h-12 w-12 mb-4 text-muted-foreground opacity-40" />
                <h3 className="font-medium mb-1">No Licenses</h3>
                <p className="text-sm text-muted-foreground">
                  CASP licenses will appear here once applications are submitted
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {licenses.map((license) => (
                <Card key={license.id} data-testid={`card-license-${license.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{license.countryCode}</span>
                        <div>
                          <CardTitle className="text-base">{license.jurisdiction}</CardTitle>
                          <CardDescription className="text-xs">{license.licenseType}</CardDescription>
                        </div>
                      </div>
                      <StatusBadge status={license.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Capital Compliance</span>
                        <span className="font-medium">{license.capitalCompliance}%</span>
                      </div>
                      <Progress value={license.capitalCompliance} className="h-2" />
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Passporting</span>
                      <StatusBadge status={license.passportingStatus} />
                    </div>

                    {license.grantedDate && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Granted</span>
                        <span>{format(new Date(license.grantedDate), "MMM d, yyyy")}</span>
                      </div>
                    )}

                    {license.transitionalDeadline && license.status === "transitional" && (
                      <div className="pt-2 border-t">
                        <CountdownTimer deadline={license.transitionalDeadline} />
                      </div>
                    )}
                    <div className="flex gap-2 pt-3 border-t mt-3">
                      <Button size="sm" variant="outline" onClick={() => openEdit(license)} data-testid={`button-edit-license-${license.id}`}><Pencil className="h-3 w-3 mr-1" />Edit</Button>
                      <Button size="sm" variant="outline" className="text-red-600" onClick={() => deleteMutation.mutate(license.id)} disabled={deleteMutation.isPending} data-testid={`button-delete-license-${license.id}`}><Trash2 className="h-3 w-3 mr-1" />Remove</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="fit-proper" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Fit & Proper Assessments
              </CardTitle>
              <CardDescription>
                Management and shareholder suitability assessments for CASP authorization
              </CardDescription>
            </CardHeader>
            <CardContent>
              {fitProperLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : assessments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mb-3 opacity-40" />
                  <p className="font-medium">No assessments</p>
                  <p className="text-sm">Fit & proper assessments will appear here</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Completed</TableHead>
                      <TableHead>Score</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assessments.map((assessment) => (
                      <TableRow key={assessment.id} data-testid={`row-assessment-${assessment.id}`}>
                        <TableCell className="font-medium">{assessment.personName}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{assessment.role}</Badge>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={assessment.status} />
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(assessment.submittedAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {assessment.completedAt 
                            ? format(new Date(assessment.completedAt), "MMM d, yyyy") 
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {assessment.assessmentScore !== null ? (
                            <span className={assessment.assessmentScore >= 70 ? "text-green-600" : "text-red-600"}>
                              {assessment.assessmentScore}%
                            </span>
                          ) : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="capital" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Capital Requirements Calculator
              </CardTitle>
              <CardDescription>
                MiCA capital requirement calculations based on service type and volume
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="font-medium">Minimum Capital Requirements</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-md border">
                      <div>
                        <p className="font-medium">Class 1 Services</p>
                        <p className="text-sm text-muted-foreground">Reception, transmission of orders</p>
                      </div>
                      <Badge variant="secondary">EUR 50,000</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-md border">
                      <div>
                        <p className="font-medium">Class 2 Services</p>
                        <p className="text-sm text-muted-foreground">Custody, exchange, execution</p>
                      </div>
                      <Badge variant="secondary">EUR 125,000</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-md border">
                      <div>
                        <p className="font-medium">Class 3 Services</p>
                        <p className="text-sm text-muted-foreground">Operating a trading platform</p>
                      </div>
                      <Badge variant="secondary">EUR 150,000</Badge>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-medium">Your Capital Status</h3>
                  <div className="p-4 rounded-md border space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Required Capital</span>
                      <span className="font-bold">EUR 125,000</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Current Capital</span>
                      <span className="font-bold text-green-600">EUR 180,000</span>
                    </div>
                    <Progress value={100} className="h-2" />
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Capital requirements met</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="esma-register" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                ESMA Register Entries
              </CardTitle>
              <CardDescription>
                European Securities and Markets Authority register filings and notifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              {esmaLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : (Array.isArray(esmaData) ? esmaData : esmaData?.entries || []).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mb-3 opacity-40" />
                  <p className="font-medium">No register entries</p>
                  <p className="text-sm">ESMA register entries will appear here</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Entry Type</TableHead>
                      <TableHead>Entity</TableHead>
                      <TableHead>NCA Authority</TableHead>
                      <TableHead>Member State</TableHead>
                      <TableHead>Format</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Next Due</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(Array.isArray(esmaData) ? esmaData : esmaData?.entries || []).map((entry: any, index: number) => (
                      <TableRow key={entry.id || index} data-testid={`row-esma-${entry.id || index}`}>
                        <TableCell className="font-medium">{entry.entryType || entry.entry_type}</TableCell>
                        <TableCell>{entry.entity}</TableCell>
                        <TableCell>{entry.ncaAuthority || entry.nca_authority || entry.nca}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {entry.memberState || entry.member_state}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{entry.format}</Badge>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={entry.status} />
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {entry.nextDue || entry.next_due
                            ? format(new Date(entry.nextDue || entry.next_due), "MMM d, yyyy")
                            : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="travel-rule" className="mt-6">
          {(() => {
            const counterparties = Array.isArray(travelRuleData) ? travelRuleData : travelRuleData?.counterparties || [];
            const totalCounterparties = counterparties.length;
            const avgCompliance = totalCounterparties > 0
              ? Math.round(counterparties.reduce((sum: number, c: any) => sum + (c.complianceRate || c.compliance_rate || 0), 0) / totalCounterparties)
              : 0;
            const connectedCount = counterparties.filter((c: any) => c.status === "connected").length;
            const totalTransfers = counterparties.reduce((sum: number, c: any) => sum + (c.totalTransfers || c.total_transfers || 0), 0);

            return (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-4">
                  <Card data-testid="card-travel-counterparties">
                    <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Counterparties</CardTitle>
                      <Network className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="text-travel-counterparties">{totalCounterparties}</div>
                    </CardContent>
                  </Card>
                  <Card data-testid="card-travel-compliance">
                    <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Avg Compliance Rate</CardTitle>
                      <Percent className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="text-travel-compliance">{avgCompliance}%</div>
                    </CardContent>
                  </Card>
                  <Card data-testid="card-travel-connected">
                    <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Connected Integrations</CardTitle>
                      <Send className="h-4 w-4 text-purple-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="text-travel-connected">{connectedCount}</div>
                    </CardContent>
                  </Card>
                  <Card data-testid="card-travel-transfers">
                    <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Transfers</CardTitle>
                      <Globe className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold" data-testid="text-travel-transfers">{totalTransfers.toLocaleString()}</div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Send className="h-5 w-5" />
                      Travel Rule Counterparties
                    </CardTitle>
                    <CardDescription>
                      FATF Travel Rule compliance tracking for crypto-asset transfers
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {travelRuleLoading ? (
                      <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                          <Skeleton key={i} className="h-12" />
                        ))}
                      </div>
                    ) : counterparties.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        <Send className="h-12 w-12 mb-3 opacity-40" />
                        <p className="font-medium">No counterparties</p>
                        <p className="text-sm">Travel rule counterparties will appear here</p>
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Counterparty</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Jurisdiction</TableHead>
                            <TableHead>Protocol</TableHead>
                            <TableHead>Transfers</TableHead>
                            <TableHead>Compliance Rate</TableHead>
                            <TableHead>Coverage</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {counterparties.map((cp: any, index: number) => {
                            const rate = cp.complianceRate || cp.compliance_rate || 0;
                            const rateColor = rate >= 95 ? "text-green-600 dark:text-green-400" : rate >= 85 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400";
                            const total = cp.totalTransfers || cp.total_transfers || 0;
                            const compliant = cp.compliantTransfers || cp.compliant_transfers || 0;
                            return (
                              <TableRow key={cp.id || index} data-testid={`row-travel-${cp.id || index}`}>
                                <TableCell className="font-medium">{cp.counterparty || cp.name}</TableCell>
                                <TableCell>
                                  <Badge variant="outline">{cp.type}</Badge>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3 text-muted-foreground" />
                                    {cp.jurisdiction}
                                  </div>
                                </TableCell>
                                <TableCell>{cp.protocol}</TableCell>
                                <TableCell>
                                  <span className="text-muted-foreground">{compliant}/{total}</span>
                                </TableCell>
                                <TableCell>
                                  <span className={`font-medium ${rateColor}`}>{rate}%</span>
                                </TableCell>
                                <TableCell>
                                  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                                    <span>O: {cp.originatorCoverage || cp.originator_coverage || "-"}</span>
                                    <span>B: {cp.beneficiaryCoverage || cp.beneficiary_coverage || "-"}</span>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <StatusBadge status={cp.status} />
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </div>
            );
          })()}
        </TabsContent>

        <TabsContent value="transitional" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Transitional Deadlines by Member State
              </CardTitle>
              <CardDescription>
                MiCA grandfathering periods and transitional deadline tracking across EU member states
              </CardDescription>
            </CardHeader>
            <CardContent>
              {deadlinesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : (Array.isArray(deadlinesData) ? deadlinesData : deadlinesData?.deadlines || []).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Calendar className="h-12 w-12 mb-3 opacity-40" />
                  <p className="font-medium">No deadlines</p>
                  <p className="text-sm">Transitional deadlines will appear here</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member State</TableHead>
                      <TableHead>Country Code</TableHead>
                      <TableHead>NCA</TableHead>
                      <TableHead>Grandfathering Deadline</TableHead>
                      <TableHead>Months</TableHead>
                      <TableHead>Application Status</TableHead>
                      <TableHead>Risk Level</TableHead>
                      <TableHead>Operating Under Grandfathering</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(Array.isArray(deadlinesData) ? deadlinesData : deadlinesData?.deadlines || []).map((dl: any, index: number) => {
                      const deadline = dl.grandfatheringDeadline || dl.grandfathering_deadline || dl.deadline;
                      const deadlinePassed = deadline ? differenceInDays(new Date(deadline), new Date()) <= 0 : true;
                      return (
                        <TableRow key={dl.id || index} data-testid={`row-deadline-${dl.id || index}`}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-muted-foreground" />
                              {dl.memberState || dl.member_state}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{dl.countryCode || dl.country_code}</Badge>
                          </TableCell>
                          <TableCell>{dl.nca}</TableCell>
                          <TableCell>
                            {deadline ? (
                              <div className="space-y-1">
                                <div>{format(new Date(deadline), "MMM d, yyyy")}</div>
                                {!deadlinePassed && <CountdownTimer deadline={deadline} />}
                              </div>
                            ) : "-"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {dl.months || dl.transitionMonths || dl.transition_months || "-"}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={dl.applicationStatus || dl.application_status || dl.status} />
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={dl.riskLevel || dl.risk_level} />
                          </TableCell>
                          <TableCell>
                            {dl.operatingUnderGrandfathering || dl.operating_under_grandfathering ? (
                              <Badge variant="outline" className="bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Yes
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-gray-500/10 dark:bg-gray-500/20 text-gray-700 dark:text-gray-400">
                                No
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Related Tools */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Explore connected compliance features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/mica-dora">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-mica-dora">
                <div><p className="font-medium">MiCA & DORA</p><p className="text-sm text-muted-foreground">EU regulatory compliance</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/enterprise-controls">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-enterprise-controls">
                <div><p className="font-medium">Enterprise Controls</p><p className="text-sm text-muted-foreground">Security control management</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/audit-center">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-audit-center">
                <div><p className="font-medium">Audit Center</p><p className="text-sm text-muted-foreground">Audit preparation & tracking</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/regulator-submissions">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-regulator-submissions">
                <div><p className="font-medium">Regulatory Filings</p><p className="text-sm text-muted-foreground">Submission management</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
