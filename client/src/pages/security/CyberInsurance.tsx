import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Shield,
  DollarSign,
  Calendar,
  AlertTriangle,
  FileText,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { asArray } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface InsurancePolicy {
  id: string;
  policyType:
    | "cyber_liability"
    | "errors_omissions"
    | "data_breach"
    | "general_liability"
    | "directors_officers";
  policyNumber: string;
  carrier: string;
  coverageAmount: string;
  deductible: string;
  premium: string;
  effectiveDate: string;
  expirationDate: string;
  securityRequirements: string[] | null;
  complianceRequirementsMet: boolean;
  renewalDate: string | null;
  renewalReminderSent: boolean;
  policyDocumentUrl: string | null;
  applicationUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

const policyTypeLabels = {
  cyber_liability: "Cyber Liability",
  errors_omissions: "Errors & Omissions",
  data_breach: "Data Breach",
  general_liability: "General Liability",
  directors_officers: "Directors & Officers",
};

export default function CyberInsurance() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: policiesData,
    isLoading,
    isError,
  } = useQuery<InsurancePolicy[]>({
    queryKey: ["/api/insurance/policies"],
  });
  const policies = asArray<InsurancePolicy>(policiesData);

  const createMutation = useMutation({
    mutationFn: async (data: Partial<InsurancePolicy>) => {
      const res = await apiRequest("POST", "/api/insurance/policies", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insurance/policies"] });
      toast({ title: "Policy created" });
      setIsCreateOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: { id: string } & Partial<InsurancePolicy>) => {
      const res = await apiRequest("PATCH", `/api/insurance/policies/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insurance/policies"] });
      toast({ title: "Policy updated" });
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const securityReqs = formData.get("securityRequirements") as string;
    const data = {
      policyType: formData.get("policyType"),
      policyNumber: formData.get("policyNumber"),
      carrier: formData.get("carrier"),
      coverageAmount: formData.get("coverageAmount"),
      deductible: formData.get("deductible"),
      premium: formData.get("premium"),
      effectiveDate: formData.get("effectiveDate"),
      expirationDate: formData.get("expirationDate"),
      securityRequirements: securityReqs ? securityReqs.split(",").map((s) => s.trim()) : [],
      complianceRequirementsMet: formData.get("complianceRequirementsMet") === "true",
      renewalDate: formData.get("renewalDate") || null,
      policyDocumentUrl: formData.get("policyDocumentUrl") || null,
      applicationUrl: formData.get("applicationUrl") || null,
    };
    createMutation.mutate(data);
  };

  // Calculate statistics
  const today = new Date();
  const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const ninetyDaysFromNow = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);

  const expiringPolicies = policies.filter(
    (p) => new Date(p.expirationDate) <= ninetyDaysFromNow && new Date(p.expirationDate) > today,
  );
  const expiredPolicies = policies.filter((p) => new Date(p.expirationDate) <= today);
  const totalCoverage = policies.reduce((sum, p) => sum + parseFloat(p.coverageAmount || "0"), 0);
  const totalPremiums = policies.reduce((sum, p) => sum + parseFloat(p.premium || "0"), 0);

  const stats = {
    totalPolicies: policies.length,
    activePolicies: policies.filter((p) => new Date(p.expirationDate) > today).length,
    expiringPolicies: expiringPolicies.length,
    expiredPolicies: expiredPolicies.length,
    totalCoverage,
    totalPremiums,
  };

  const getDaysUntilExpiration = (expirationDate: string) => {
    const expiry = new Date(expirationDate);
    const diff = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getExpirationBadge = (expirationDate: string) => {
    const days = getDaysUntilExpiration(expirationDate);
    if (days < 0) return <Badge variant="destructive">Expired</Badge>;
    if (days <= 30) return <Badge variant="destructive">{days} days left</Badge>;
    if (days <= 90) return <Badge variant="default">{days} days left</Badge>;
    return <Badge variant="secondary">{days} days left</Badge>;
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex justify-between items-center">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold">Cyber Insurance</h1>{" "}
          <p className="text-muted-foreground">
            Manage insurance policies and compliance requirements
          </p>{" "}
        </div>{" "}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button>Add Policy</Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Add Insurance Policy</DialogTitle>{" "}
            </DialogHeader>{" "}
            <form onSubmit={handleCreate} className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <Label htmlFor="policyType">Policy Type</Label>{" "}
                  <Select name="policyType" required>
                    {" "}
                    <SelectTrigger>
                      {" "}
                      <SelectValue placeholder="Select type" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="cyber_liability">Cyber Liability</SelectItem>{" "}
                      <SelectItem value="errors_omissions">Errors & Omissions</SelectItem>{" "}
                      <SelectItem value="data_breach">Data Breach</SelectItem>{" "}
                      <SelectItem value="general_liability">General Liability</SelectItem>{" "}
                      <SelectItem value="directors_officers">Directors & Officers</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label htmlFor="policyNumber">Policy Number</Label>{" "}
                  <Input
                    id="policyNumber"
                    name="policyNumber"
                    placeholder="POL-2026-12345"
                    required
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <Label htmlFor="carrier">Insurance Carrier</Label>{" "}
                <Input
                  id="carrier"
                  name="carrier"
                  placeholder="Coalition, Cowbell, At-Bay, etc."
                  required
                />{" "}
              </div>{" "}
              <div className="grid grid-cols-3 gap-4">
                {" "}
                <div>
                  {" "}
                  <Label htmlFor="coverageAmount">Coverage Amount ($)</Label>{" "}
                  <Input
                    id="coverageAmount"
                    name="coverageAmount"
                    type="number"
                    placeholder="1000000"
                    required
                  />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label htmlFor="deductible">Deductible ($)</Label>{" "}
                  <Input
                    id="deductible"
                    name="deductible"
                    type="number"
                    placeholder="50000"
                    required
                  />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label htmlFor="premium">Annual Premium ($)</Label>{" "}
                  <Input
                    id="premium"
                    name="premium"
                    type="number"
                    placeholder="25000"
                    required
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <Label htmlFor="effectiveDate">Effective Date</Label>{" "}
                  <Input id="effectiveDate" name="effectiveDate" type="date" required />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label htmlFor="expirationDate">Expiration Date</Label>{" "}
                  <Input id="expirationDate" name="expirationDate" type="date" required />{" "}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <Label htmlFor="securityRequirements">
                  {" "}
                  Security Requirements (comma-separated)
                </Label>{" "}
                <Input
                  id="securityRequirements"
                  name="securityRequirements"
                  placeholder="MFA, EDR, Backup, Encryption"
                />{" "}
                <p className="text-xs text-muted-foreground mt-1">
                  Example: MFA, EDR, Daily Backups, Encryption
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <Label htmlFor="complianceRequirementsMet">Compliance Requirements Met?</Label>{" "}
                <Select name="complianceRequirementsMet" required>
                  {" "}
                  <SelectTrigger>
                    {" "}
                    <SelectValue placeholder="Select" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="true">Yes</SelectItem>{" "}
                    <SelectItem value="false">No</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div>
                {" "}
                <Label htmlFor="renewalDate">Renewal Date</Label>{" "}
                <Input id="renewalDate" name="renewalDate" type="date" />{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <Label htmlFor="policyDocumentUrl">Policy Document URL</Label>{" "}
                  <Input
                    id="policyDocumentUrl"
                    name="policyDocumentUrl"
                    type="url"
                    placeholder="https://"
                  />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label htmlFor="applicationUrl">Application URL</Label>{" "}
                  <Input
                    id="applicationUrl"
                    name="applicationUrl"
                    type="url"
                    placeholder="https://"
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex justify-end gap-2">
                {" "}
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                  {" "}
                  Cancel
                </Button>{" "}
                <Button type="submit">Create Policy</Button>{" "}
              </div>{" "}
            </form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Policies</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{stats.totalPolicies}</div>{" "}
            <p className="text-xs text-muted-foreground"> {stats.activePolicies} active</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Coverage</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {" "}
              ${(stats.totalCoverage / 1000000).toFixed(1)}M
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              ${stats.totalPremiums.toLocaleString()} annual premium
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>{" "}
            <Calendar className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-orange-600">{stats.expiringPolicies}</div>{" "}
            <p className="text-xs text-muted-foreground">Within 90 days</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Expired</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-red-600">{stats.expiredPolicies}</div>{" "}
            <p className="text-xs text-muted-foreground">Need renewal</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Policies Table */}
      <Tabs defaultValue="all" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="all">All Policies</TabsTrigger>{" "}
          <TabsTrigger value="active">Active</TabsTrigger>{" "}
          <TabsTrigger value="expiring">Expiring Soon</TabsTrigger>{" "}
          <TabsTrigger value="cyber">Cyber Liability</TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="all">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Insurance Policies</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoading ? (
                <p className="text-center text-muted-foreground">Loading...</p>
              ) : policies.length === 0 ? (
                <p className="text-center text-muted-foreground">No policies found</p>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Policy</TableHead> <TableHead>Type</TableHead>{" "}
                      <TableHead>Carrier</TableHead> <TableHead>Coverage</TableHead>{" "}
                      <TableHead>Premium</TableHead> <TableHead>Expiration</TableHead>{" "}
                      <TableHead>Compliance</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {policies.map((policy) => (
                      <TableRow key={policy.id}>
                        {" "}
                        <TableCell className="font-medium">
                          {" "}
                          {policy.policyNumber}
                          {policy.policyDocumentUrl && (
                            <a
                              href={policy.policyDocumentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-2"
                            >
                              {" "}
                              <FileText className="h-3 w-3 inline" />{" "}
                            </a>
                          )}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline">
                            {" "}
                            {policyTypeLabels[policy.policyType]}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>{policy.carrier}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          ${(parseFloat(policy.coverageAmount) / 1000000).toFixed(1)}M
                        </TableCell>{" "}
                        <TableCell>${parseFloat(policy.premium).toLocaleString()}</TableCell>{" "}
                        <TableCell>{getExpirationBadge(policy.expirationDate)}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          {policy.complianceRequirementsMet ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-orange-600" />
                          )}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="active">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Active Policies</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {policies.filter((p) => new Date(p.expirationDate) > today).length === 0 ? (
                <p className="text-center text-muted-foreground">No active policies</p>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Policy</TableHead> <TableHead>Type</TableHead>{" "}
                      <TableHead>Carrier</TableHead> <TableHead>Coverage</TableHead>{" "}
                      <TableHead>Expires</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {policies
                      .filter((p) => new Date(p.expirationDate) > today)
                      .map((policy) => (
                        <TableRow key={policy.id}>
                          {" "}
                          <TableCell className="font-medium">{policy.policyNumber}</TableCell>{" "}
                          <TableCell>{policyTypeLabels[policy.policyType]}</TableCell>{" "}
                          <TableCell>{policy.carrier}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            ${(parseFloat(policy.coverageAmount) / 1000000).toFixed(1)}M
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {new Date(policy.expirationDate).toLocaleDateString()}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="expiring">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Expiring Within 90 Days</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {expiringPolicies.length === 0 ? (
                <p className="text-center text-muted-foreground">No policies expiring soon</p>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Policy</TableHead> <TableHead>Type</TableHead>{" "}
                      <TableHead>Carrier</TableHead> <TableHead>Days Until Expiration</TableHead>{" "}
                      <TableHead>Action</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {expiringPolicies.map((policy) => (
                      <TableRow key={policy.id}>
                        {" "}
                        <TableCell className="font-medium">{policy.policyNumber}</TableCell>{" "}
                        <TableCell>{policyTypeLabels[policy.policyType]}</TableCell>{" "}
                        <TableCell>{policy.carrier}</TableCell>{" "}
                        <TableCell>{getExpirationBadge(policy.expirationDate)}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              toast({
                                title: "Renewal Initiated",
                                description: `${policy.carrier}policy renewal process started`,
                              })
                            }
                          >
                            {" "}
                            Renew
                          </Button>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="cyber">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Cyber Liability Policies</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {policies.filter((p) => p.policyType === "cyber_liability").length === 0 ? (
                <p className="text-center text-muted-foreground">No cyber liability policies</p>
              ) : (
                <div className="space-y-4">
                  {" "}
                  {policies
                    .filter((p) => p.policyType === "cyber_liability")
                    .map((policy) => (
                      <Card key={policy.id}>
                        {" "}
                        <CardHeader>
                          {" "}
                          <CardTitle className="text-lg">
                            {policy.policyNumber} - {policy.carrier}
                          </CardTitle>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-2">
                          {" "}
                          <div className="grid grid-cols-3 gap-4">
                            {" "}
                            <div>
                              {" "}
                              <p className="text-sm text-muted-foreground">Coverage</p>{" "}
                              <p className="font-medium">
                                {" "}
                                ${(parseFloat(policy.coverageAmount) / 1000000).toFixed(1)}M
                              </p>{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="text-sm text-muted-foreground">Deductible</p>{" "}
                              <p className="font-medium">
                                ${parseFloat(policy.deductible).toLocaleString()}
                              </p>{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="text-sm text-muted-foreground">Premium</p>{" "}
                              <p className="font-medium">
                                ${parseFloat(policy.premium).toLocaleString()}/yr
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          {policy.securityRequirements &&
                            policy.securityRequirements.length > 0 && (
                              <div>
                                {" "}
                                <p className="text-sm text-muted-foreground mb-2">
                                  Security Requirements:
                                </p>{" "}
                                <div className="flex flex-wrap gap-2">
                                  {" "}
                                  {policy.securityRequirements.map((req, idx) => (
                                    <Badge key={idx} variant="secondary">
                                      {" "}
                                      {req}
                                    </Badge>
                                  ))}
                                </div>{" "}
                              </div>
                            )}
                          <div className="flex items-center gap-2 pt-2">
                            {" "}
                            {policy.complianceRequirementsMet ? (
                              <Badge variant="default" className="gap-1">
                                {" "}
                                <CheckCircle2 className="h-3 w-3" /> Compliance Met
                              </Badge>
                            ) : (
                              <Badge variant="destructive" className="gap-1">
                                {" "}
                                <AlertTriangle className="h-3 w-3" /> Action Required
                              </Badge>
                            )}
                            {getExpirationBadge(policy.expirationDate)}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>
                    ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>
            Navigate to related risk management and insurance tools
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            <Link href="/incident-command">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-incident-command"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Incident Command</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Coordinate incident response and track breach notifications
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/vulnerability-management">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-vulnerability-management"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Vulnerability Management</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Track and prioritize security vulnerabilities for remediation
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/vendor-management?tab=third-party">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-third-party-risk"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Third-Party Risk</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Assess and monitor vendor compliance and security posture
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/maturity-assessment">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-maturity-assessment"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Compliance Analytics</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Benchmark your compliance maturity against industry peers
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
