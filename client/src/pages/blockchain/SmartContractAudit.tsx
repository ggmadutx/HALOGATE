import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { OracleSecurityTab } from "./OracleSecurity";
import { ProtocolUpgradesTab } from "./ProtocolUpgrades";
import { useTabUrl } from "@/hooks/use-tab-url";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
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
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Search,
  Plus,
  AlertTriangle,
  CheckCircle,
  Shield,
  Code,
  Eye,
  ArrowRight,
} from "lucide-react";
import { format } from "date-fns";
import type { SmartContractAudit, InsertSmartContractAudit } from "@shared/schema";
import { insertSmartContractAuditSchema } from "@shared/schema";

interface Finding {
  severity: "high" | "medium" | "low";
  title: string;
  description: string;
  line?: number;
}

const SC_VALID_TABS = ["audit", "oracle-security", "protocol-upgrades"] as const;

export default function SmartContractAuditPage() {
  const [activeTab, handleTabChange] = useTabUrl("/smart-contract-audit", "audit", SC_VALID_TABS);

  const [selectedAudit, setSelectedAudit] = useState<SmartContractAudit | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();

  const {
    data: audits,
    isLoading,
    isError,
  } = useQuery<SmartContractAudit[]>({
    queryKey: ["/api/smart-contract-audits"],
  });

  const form = useForm<InsertSmartContractAudit>({
    resolver: zodResolver(insertSmartContractAuditSchema),
    defaultValues: {
      contractName: "",
      contractCode: "",
      language: "solidity",
      status: "pending",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertSmartContractAudit) => {
      return apiRequest("POST", "/api/smart-contract-audits", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/smart-contract-audits"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Audit Submitted",
        description: "The smart contract is being analyzed for privacy",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit contract for audit.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertSmartContractAudit) => {
    createMutation.mutate(data);
  };

  const getRiskBadge = (score: number | null) => {
    if (score === null) return <Badge variant="secondary">Pending</Badge>;
    if (score <= 20)
      return (
        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
          Low Risk
        </Badge>
      );
    if (score <= 50)
      return (
        <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
          Medium Risk
        </Badge>
      );
    return (
      <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
        High Risk
      </Badge>
    );
  };

  const parseFindings = (findings: any): Finding[] => {
    if (!findings) return [];
    if (Array.isArray(findings)) return findings as Finding[];
    try {
      return JSON.parse(findings) as Finding[];
    } catch {
      return [];
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Smart Contract Audit</h1>{" "}
          <p className="text-muted-foreground mt-1">Scan contracts for PII exposure risks</p>{" "}
        </div>{" "}
      </div>{" "}
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        data-testid="tabs-smart-contract-audit"
      >
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="audit" data-testid="tab-audit">
            Audit
          </TabsTrigger>{" "}
          <TabsTrigger value="oracle-security" data-testid="tab-oracle-security">
            Oracle Security
          </TabsTrigger>{" "}
          <TabsTrigger value="protocol-upgrades" data-testid="tab-protocol-upgrades">
            Protocol Upgrades
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="audit">
          {" "}
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            {" "}
            <DialogTrigger asChild>
              <Button data-testid="button-new-audit">
                {" "}
                <Plus className="h-4 w-4 mr-2" /> New Audit
              </Button>
            </DialogTrigger>{" "}
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Submit Contract for Audit</DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Paste your smart contract code to scan for privacy risks
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <Form {...form}>
                {" "}
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  {" "}
                  <div className="grid gap-4 md:grid-cols-2">
                    {" "}
                    <FormField
                      control={form.control}
                      name="contractName"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Contract Name</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., UserRegistry"
                              {...field}
                              data-testid="input-contract-name"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="language"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Language</FormLabel>{" "}
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-language">
                                {" "}
                                <SelectValue placeholder="Select language" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="solidity">Solidity</SelectItem>{" "}
                              <SelectItem value="rust">Rust (Solana)</SelectItem>{" "}
                              <SelectItem value="vyper">Vyper</SelectItem>{" "}
                            </SelectContent>{" "}
                          </Select>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                  </div>{" "}
                  <FormField
                    control={form.control}
                    name="contractCode"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Contract Code</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Textarea
                            placeholder="// Paste your smart contract code here..."
                            rows={15}
                            className="font-mono text-sm"
                            {...field}
                            data-testid="textarea-contract-code"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <div className="flex justify-end gap-2">
                    {" "}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsCreateDialogOpen(false)}
                    >
                      {" "}
                      Cancel
                    </Button>{" "}
                    <Button
                      type="submit"
                      disabled={createMutation.isPending}
                      data-testid="button-submit-audit"
                    >
                      {" "}
                      {createMutation.isPending ? "Submitting..." : "Start Audit"}
                    </Button>{" "}
                  </div>{" "}
                </form>{" "}
              </Form>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
          {/* Privacy Rules Info */}
          <Card className="border-primary/50">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5 text-primary" /> Privacy Audit Rules
              </CardTitle>{" "}
              <CardDescription>Automated scanning for potential PII exposure</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {" "}
                {[
                  {
                    rule: "No cleartext PII",
                    desc: "Variables named 'email', 'name', 'ssn' with string type",
                  },
                  { rule: "No raw addresses", desc: "Storing real-world addresses on-chain" },
                  { rule: "Hash-only storage", desc: "Verify data is hashed before storage" },
                  { rule: "Access controls", desc: "Ensure proper RBAC on sensitive functions" },
                ].map((item) => (
                  <div key={item.rule} className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <p className="font-medium text-sm">{item.rule}</p>{" "}
                    <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          {/* Audit History */}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Audit History</CardTitle>{" "}
              <CardDescription>Previous smart contract privacy audits</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : audits && audits.length > 0 ? (
                <div className="space-y-4">
                  {" "}
                  {audits.map((audit) => {
                    const findings = parseFindings(audit.findings);
                    return (
                      <Card key={audit.id} data-testid={`card-audit-${audit.id}`}>
                        {" "}
                        <CardContent className="pt-4">
                          {" "}
                          <div className="flex items-start justify-between gap-4">
                            {" "}
                            <div className="flex items-start gap-3">
                              {" "}
                              <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                                {" "}
                                <Code className="h-5 w-5 text-muted-foreground" />{" "}
                              </div>{" "}
                              <div>
                                {" "}
                                <div className="flex items-center gap-2 flex-wrap">
                                  {" "}
                                  <h4 className="font-semibold">{audit.contractName}</h4>{" "}
                                  {getRiskBadge(audit.riskScore)}
                                  <Badge variant="outline">{audit.language}</Badge>{" "}
                                </div>{" "}
                                <p className="text-sm text-muted-foreground mt-1">
                                  {" "}
                                  {findings.length} finding(s) detected
                                </p>{" "}
                                <p className="text-xs text-muted-foreground">
                                  {" "}
                                  Audited:{" "}
                                  {audit.createdAt
                                    ? format(new Date(audit.createdAt), "MMM d, yyyy")
                                    : "-"}
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedAudit(audit)}
                              data-testid={`button-view-audit-${audit.id}`}
                            >
                              {" "}
                              <Eye className="h-4 w-4 mr-1" /> View
                            </Button>{" "}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
                  <p>No audits performed yet</p>{" "}
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setIsCreateDialogOpen(true)}
                  >
                    {" "}
                    Submit your first contract
                  </Button>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          {/* Audit Detail Dialog */}
          <Dialog open={!!selectedAudit} onOpenChange={() => setSelectedAudit(null)}>
            {" "}
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle className="flex items-center gap-2">
                  {" "}
                  <Code className="h-5 w-5" /> Audit Report: {selectedAudit?.contractName}
                </DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Privacy audit findings and recommendations
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              {selectedAudit && (
                <div className="space-y-6">
                  {" "}
                  <div className="flex items-center gap-4">
                    {" "}
                    {getRiskBadge(selectedAudit.riskScore)}
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      Risk Score: {selectedAudit.riskScore ?? "Pending"}/100
                    </span>{" "}
                  </div>{" "}
                  {/* Findings */}
                  <div>
                    {" "}
                    <h4 className="font-semibold mb-3">Findings</h4>{" "}
                    {(() => {
                      const findings = parseFindings(selectedAudit.findings);
                      if (findings.length === 0) {
                        return (
                          <div className="text-center py-6 bg-green-50 dark:bg-green-900/10 rounded-md">
                            {" "}
                            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />{" "}
                            <p className="text-green-700 dark:text-green-400 font-medium">
                              {" "}
                              No privacy violations detected
                            </p>{" "}
                          </div>
                        );
                      }
                      return (
                        <div className="space-y-3">
                          {" "}
                          {findings.map((finding, index) => (
                            <Card
                              key={index}
                              className={`border-l-4 ${
                                finding.severity === "high"
                                  ? "border-l-red-500"
                                  : finding.severity === "medium"
                                    ? "border-l-amber-500"
                                    : "border-l-blue-500"
                              }`}
                            >
                              {" "}
                              <CardContent className="pt-4">
                                {" "}
                                <div className="flex items-start gap-2">
                                  {" "}
                                  <AlertTriangle
                                    className={`h-5 w-5 flex-shrink-0 ${
                                      finding.severity === "high"
                                        ? "text-red-500"
                                        : finding.severity === "medium"
                                          ? "text-amber-500"
                                          : "text-blue-500"
                                    }`}
                                  />{" "}
                                  <div>
                                    {" "}
                                    <div className="flex items-center gap-2">
                                      {" "}
                                      <p className="font-medium">{finding.title}</p>{" "}
                                      <Badge
                                        variant="outline"
                                        className={
                                          finding.severity === "high"
                                            ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
                                            : finding.severity === "medium"
                                              ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-0"
                                              : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
                                        }
                                      >
                                        {" "}
                                        {finding.severity}
                                      </Badge>{" "}
                                    </div>{" "}
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {" "}
                                      {finding.description}
                                    </p>{" "}
                                    {finding.line && (
                                      <p className="text-xs text-muted-foreground mt-1">
                                        {" "}
                                        Line: {finding.line}
                                      </p>
                                    )}
                                  </div>{" "}
                                </div>{" "}
                              </CardContent>{" "}
                            </Card>
                          ))}
                        </div>
                      );
                    })()}
                  </div>{" "}
                  {/* Contract Code */}
                  {selectedAudit.contractCode && (
                    <div>
                      {" "}
                      <h4 className="font-semibold mb-3">Contract Code</h4>{" "}
                      <pre className="p-4 bg-muted rounded-md overflow-x-auto text-sm font-mono">
                        {" "}
                        {selectedAudit.contractCode}
                      </pre>{" "}
                    </div>
                  )}
                </div>
              )}
            </DialogContent>{" "}
          </Dialog>{" "}
          {/* Related Tools */}
          <Card className="mt-6">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
              <CardDescription>
                Navigate to related smart contract security tools
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {" "}
                <Link href="/evidence-hub?tab=blockchain-verification">
                  {" "}
                  <div
                    className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                    data-testid="link-related-blockchain-audit-readiness"
                  >
                    {" "}
                    <div>
                      <p className="font-medium">Blockchain Audit Readiness</p>
                      <p className="text-sm text-muted-foreground">Audit preparation tools</p>
                    </div>{" "}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
                  </div>{" "}
                </Link>{" "}
                <Link href="/enterprise-controls">
                  {" "}
                  <div
                    className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                    data-testid="link-related-enterprise-controls"
                  >
                    {" "}
                    <div>
                      <p className="font-medium">Enterprise Controls</p>
                      <p className="text-sm text-muted-foreground">Security control management</p>
                    </div>{" "}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
                  </div>{" "}
                </Link>{" "}
                <Link href="/evidence-library">
                  {" "}
                  <div
                    className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                    data-testid="link-related-evidence-library"
                  >
                    {" "}
                    <div>
                      <p className="font-medium">Evidence Hub</p>
                      <p className="text-sm text-muted-foreground">Compliance documentation</p>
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
                      <p className="font-medium">Vulnerability Management</p>
                      <p className="text-sm text-muted-foreground">Security issue tracking</p>
                    </div>{" "}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
                  </div>{" "}
                </Link>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="oracle-security">
          {" "}
          <OracleSecurityTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="protocol-upgrades">
          {" "}
          <ProtocolUpgradesTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
