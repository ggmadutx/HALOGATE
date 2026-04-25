import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Shield,
  CheckCircle,
  Clock,
  AlertCircle,
  Lock,
  FileCheck,
  Database,
  FileText,
  RefreshCw,
  Copy,
  Eye,
  Fingerprint,
} from "lucide-react";
import { format } from "date-fns";

interface ZkCircuit {
  id: string;
  name: string;
  description: string;
  circuitType: string;
  version: string;
  isActive: boolean;
  publicInputsSchema: Record<string, unknown>;
  verificationKeyHash: string;
  createdAt: string;
}

interface ZkProof {
  id: string;
  proofType: string;
  circuitId: string;
  publicInputs: Record<string, unknown>;
  verificationStatus: string;
  createdAt: string;
  verifiedAt: string | null;
  expiresAt: string | null;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  generating: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  generated: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  verified: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  expired: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

const proofTypeDescriptions: Record<
  string,
  { name: string; description: string; icon: typeof Shield }
> = {
  compliance_attestation: {
    name: "Compliance Attestation",
    description: "Prove control implementation without revealing internal details",
    icon: Shield,
  },
  data_residency: {
    name: "Data Residency",
    description: "Prove data storage location without exposing infrastructure",
    icon: Database,
  },
  control_implementation: {
    name: "Control Implementation",
    description: "Prove security controls are in place without revealing",
    icon: Lock,
  },
  audit_trail: {
    name: "Audit Trail",
    description: "Prove audit log integrity without exposing sensitive events",
    icon: FileText,
  },
};

export default function ZKComplianceProofs() {
  const [activeTab, setActiveTab] = useState("proofs");
  const [selectedProofType, setSelectedProofType] = useState<string>("");
  const [formData, setFormData] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const {
    data: circuitsData,
    isLoading: isLoadingCircuits,
    isError: isErrorCircuits,
  } = useQuery<{
    circuits: ZkCircuit[];
    count: number;
  }>({
    queryKey: ["/api/zk/proofs/circuits"],
  });

  const {
    data: proofsData,
    isLoading: isLoadingProofs,
    isError: isErrorProofs,
  } = useQuery<{
    proofs: ZkProof[];
    count: number;
  }>({
    queryKey: ["/api/zk/proofs"],
  });

  const generateProofMutation = useMutation({
    mutationFn: async (data: { proofType: string; requestData: Record<string, unknown> }) => {
      return apiRequest("/api/zk/proofs/request", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      toast({
        title: "Proof Generated",
        description: "Zero-knowledge proof generated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/zk/proofs"] });
      setFormData({});
      setSelectedProofType("");
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to generate proof", variant: "destructive" });
    },
  });

  const verifyProofMutation = useMutation({
    mutationFn: async (proofId: string) => {
      return apiRequest(`/api/zk/proofs/${proofId}/verify`, {
        method: "POST",
      });
    },
    onSuccess: () => {
      toast({ title: "Verification Complete", description: "Proof verification completed" });
      queryClient.invalidateQueries({ queryKey: ["/api/zk/proofs"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to verify proof", variant: "destructive" });
    },
  });

  const handleGenerateProof = () => {
    if (!selectedProofType) return;

    const requestData: Record<string, unknown> = { ...formData };

    if (selectedProofType === "compliance_attestation") {
      requestData.controlId = formData.controlId || "CTRL-001";
      requestData.evidenceHash = formData.evidenceHash || "0x" + Date.now().toString(16);
    } else if (selectedProofType === "data_residency") {
      requestData.regionCode = formData.regionCode || "EU-WEST";
      requestData.storageProvider = formData.storageProvider || "AWS";
    } else if (selectedProofType === "control_implementation") {
      requestData.controlId = formData.controlId || "SOC2-CC1.1";
      requestData.frameworkId = formData.frameworkId || "SOC2";
      requestData.evidenceHash = formData.evidenceHash || "0x" + Date.now().toString(16);
    } else if (selectedProofType === "audit_trail") {
      requestData.auditPeriodStart = Date.now() - 30 * 24 * 60 * 60 * 1000;
      requestData.auditPeriodEnd = Date.now();
      requestData.eventCount = parseInt(formData.eventCount || "1000", 10);
    }

    generateProofMutation.mutate({ proofType: selectedProofType, requestData });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "Copied to clipboard" });
  };

  const circuits = circuitsData?.circuits ?? [];
  const proofs = proofsData?.proofs ?? [];
  const complianceCircuits = circuits.filter((c) =>
    ["compliance_attestation", "data_residency", "control_implementation", "audit_trail"].includes(
      c.circuitType,
    ),
  );

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-zk-compliance">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-zk-compliance"
        >
          {" "}
          <Fingerprint className="h-8 w-8 text-primary" /> Zero-Knowledge Compliance Proofs
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-zk-compliance">
          Prove compliance without revealing sensitive underlying
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-circuits">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Available Circuits</p>{" "}
                <p className="text-3xl font-bold">{complianceCircuits.length}</p>{" "}
              </div>{" "}
              <Lock className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-proofs">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Generated Proofs</p>{" "}
                <p className="text-3xl font-bold">{proofs.length}</p>{" "}
              </div>{" "}
              <Shield className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-verified">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Verified</p>{" "}
                <p className="text-3xl font-bold">
                  {proofs.filter((p) => p.verificationStatus === "verified").length}
                </p>{" "}
              </div>{" "}
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-pending">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Pending</p>{" "}
                <p className="text-3xl font-bold">
                  {proofs.filter((p) => p.verificationStatus === "generated").length}
                </p>{" "}
              </div>{" "}
              <Clock className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-zk-compliance">
          {" "}
          <TabsTrigger value="proofs" data-testid="tab-proofs">
            {" "}
            <Shield className="h-4 w-4 mr-2" /> Proofs
          </TabsTrigger>{" "}
          <TabsTrigger value="generate" data-testid="tab-generate">
            {" "}
            <FileCheck className="h-4 w-4 mr-2" /> Generate
          </TabsTrigger>{" "}
          <TabsTrigger value="circuits" data-testid="tab-circuits">
            {" "}
            <Lock className="h-4 w-4 mr-2" /> Circuits
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="proofs" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5" /> Generated Compliance Proofs
              </CardTitle>{" "}
              <CardDescription>
                Zero-knowledge proofs demonstrating compliance without revealing
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingProofs ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : proofs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Shield className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No proofs generated</p>{" "}
                  <p className="text-xs mt-1">
                    Generate your first zero-knowledge compliance proof
                  </p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    {proofs.map((proof) => {
                      const typeInfo = proofTypeDescriptions[proof.proofType] || {
                        name: proof.proofType,
                        description: "Zero-knowledge proof",
                        icon: Shield,
                      };
                      const TypeIcon = typeInfo.icon;

                      return (
                        <div
                          key={proof.id}
                          className="p-4 rounded-lg border"
                          data-testid={`proof-${proof.id}`}
                        >
                          {" "}
                          <div className="flex items-start justify-between gap-2 mb-3">
                            {" "}
                            <div className="flex items-center gap-3">
                              {" "}
                              <div className="p-2 rounded-md bg-muted">
                                {" "}
                                <TypeIcon className="h-5 w-5" />{" "}
                              </div>{" "}
                              <div>
                                {" "}
                                <p className="font-medium">{typeInfo.name}</p>{" "}
                                <p className="text-xs text-muted-foreground font-mono">
                                  {" "}
                                  {proof.id.slice(0, 8)}...{proof.id.slice(-8)}
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Badge
                                className={statusColors[proof.verificationStatus]}
                                variant="outline"
                              >
                                {" "}
                                {proof.verificationStatus}
                              </Badge>{" "}
                              {proof.verificationStatus === "generated" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => verifyProofMutation.mutate(proof.id)}
                                  disabled={verifyProofMutation.isPending}
                                  data-testid={`verify-${proof.id}`}
                                >
                                  {" "}
                                  <CheckCircle className="h-4 w-4 mr-1" /> Verify
                                </Button>
                              )}
                            </div>{" "}
                          </div>{" "}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                            {" "}
                            <div>
                              {" "}
                              <p className="text-muted-foreground text-xs uppercase">
                                Created
                              </p>{" "}
                              <p>{format(new Date(proof.createdAt), "MMM d, yyyy HH:mm")}</p>{" "}
                            </div>{" "}
                            {proof.verifiedAt && (
                              <div>
                                {" "}
                                <p className="text-muted-foreground text-xs uppercase">
                                  Verified
                                </p>{" "}
                                <p>
                                  {format(new Date(proof.verifiedAt), "MMM d, yyyy HH:mm")}
                                </p>{" "}
                              </div>
                            )}
                            {proof.expiresAt && (
                              <div>
                                {" "}
                                <p className="text-muted-foreground text-xs uppercase">
                                  Expires
                                </p>{" "}
                                <p>{format(new Date(proof.expiresAt), "MMM d, yyyy")}</p>{" "}
                              </div>
                            )}
                          </div>{" "}
                          <div className="bg-muted/50 rounded-md p-3">
                            {" "}
                            <div className="flex items-center justify-between mb-2">
                              {" "}
                              <p className="text-xs uppercase text-muted-foreground font-medium">
                                Public Inputs
                              </p>{" "}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  copyToClipboard(JSON.stringify(proof.publicInputs, null, 2))
                                }
                                data-testid={`copy-inputs-${proof.id}`}
                              >
                                {" "}
                                <Copy className="h-3 w-3" />{" "}
                              </Button>{" "}
                            </div>{" "}
                            <pre className="text-xs font-mono text-muted-foreground overflow-x-auto">
                              {" "}
                              {JSON.stringify(proof.publicInputs, null, 2).slice(0, 200)}
                              {JSON.stringify(proof.publicInputs).length > 200 && "..."}
                            </pre>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="generate" className="mt-4">
          {" "}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <FileCheck className="h-5 w-5" /> Generate New Proof
                </CardTitle>{" "}
                <CardDescription>Select a proof type</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="proofType">Proof Type</Label>{" "}
                  <Select value={selectedProofType} onValueChange={setSelectedProofType}>
                    {" "}
                    <SelectTrigger id="proofType" data-testid="select-proof-type">
                      {" "}
                      <SelectValue placeholder="Select proof type" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {Object.entries(proofTypeDescriptions).map(([key, info]) => (
                        <SelectItem key={key} value={key}>
                          {" "}
                          {info.name}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                {selectedProofType === "compliance_attestation" && (
                  <>
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="controlId">Control ID</Label>{" "}
                      <Input
                        id="controlId"
                        placeholder="e.g., CTRL-001"
                        value={formData.controlId || ""}
                        onChange={(e) => setFormData({ ...formData, controlId: e.target.value })}
                        data-testid="input-control-id"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="evidenceHash">Evidence Hash</Label>{" "}
                      <Input
                        id="evidenceHash"
                        placeholder="0x..."
                        value={formData.evidenceHash || ""}
                        onChange={(e) => setFormData({ ...formData, evidenceHash: e.target.value })}
                        data-testid="input-evidence-hash"
                      />{" "}
                    </div>{" "}
                  </>
                )}
                {selectedProofType === "data_residency" && (
                  <>
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="regionCode">Region Code</Label>{" "}
                      <Select
                        value={formData.regionCode || ""}
                        onValueChange={(v) => setFormData({ ...formData, regionCode: v })}
                      >
                        {" "}
                        <SelectTrigger id="regionCode" data-testid="select-region">
                          {" "}
                          <SelectValue placeholder="Select region" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="EU-WEST">EU West</SelectItem>{" "}
                          <SelectItem value="EU-CENTRAL">EU Central</SelectItem>{" "}
                          <SelectItem value="US-EAST">US East</SelectItem>{" "}
                          <SelectItem value="US-WEST">US West</SelectItem>{" "}
                          <SelectItem value="APAC">Asia Pacific</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="storageProvider">Storage Provider</Label>{" "}
                      <Select
                        value={formData.storageProvider || ""}
                        onValueChange={(v) => setFormData({ ...formData, storageProvider: v })}
                      >
                        {" "}
                        <SelectTrigger id="storageProvider" data-testid="select-provider">
                          {" "}
                          <SelectValue placeholder="Select provider" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="AWS">AWS</SelectItem>{" "}
                          <SelectItem value="GCP">Google Cloud</SelectItem>{" "}
                          <SelectItem value="Azure">Microsoft Azure</SelectItem>{" "}
                          <SelectItem value="OnPrem">On-Premises</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </>
                )}
                {selectedProofType === "control_implementation" && (
                  <>
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="controlId">Control ID</Label>{" "}
                      <Input
                        id="controlId"
                        placeholder="e.g., SOC2-CC1.1"
                        value={formData.controlId || ""}
                        onChange={(e) => setFormData({ ...formData, controlId: e.target.value })}
                        data-testid="input-control-id-impl"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="frameworkId">Framework</Label>{" "}
                      <Select
                        value={formData.frameworkId || ""}
                        onValueChange={(v) => setFormData({ ...formData, frameworkId: v })}
                      >
                        {" "}
                        <SelectTrigger id="frameworkId" data-testid="select-framework">
                          {" "}
                          <SelectValue placeholder="Select framework" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="SOC2">SOC 2</SelectItem>{" "}
                          <SelectItem value="ISO27001">ISO 27001</SelectItem>{" "}
                          <SelectItem value="GDPR">GDPR</SelectItem>{" "}
                          <SelectItem value="NIST">NIST CSF</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </>
                )}
                {selectedProofType === "audit_trail" && (
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="eventCount">Event Count</Label>{" "}
                    <Input
                      id="eventCount"
                      type="number"
                      placeholder="e.g., 1000"
                      value={formData.eventCount || ""}
                      onChange={(e) => setFormData({ ...formData, eventCount: e.target.value })}
                      data-testid="input-event-count"
                    />{" "}
                  </div>
                )}
                <Button
                  className="w-full"
                  onClick={handleGenerateProof}
                  disabled={!selectedProofType || generateProofMutation.isPending}
                  data-testid="button-generate-proof"
                >
                  {" "}
                  {generateProofMutation.isPending ? (
                    <>
                      {" "}
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Generating...
                    </>
                  ) : (
                    <>
                      {" "}
                      <Shield className="h-4 w-4 mr-2" /> Generate Proof
                    </>
                  )}
                </Button>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Eye className="h-5 w-5" /> Proof Types
                </CardTitle>{" "}
                <CardDescription>Available zero-knowledge proof types</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-4">
                  {" "}
                  {Object.entries(proofTypeDescriptions).map(([key, info]) => {
                    const TypeIcon = info.icon;
                    return (
                      <div
                        key={key}
                        className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                          selectedProofType === key ? "border-primary bg-primary/5" : ""
                        }`}
                        onClick={() => setSelectedProofType(key)}
                        data-testid={`proof-type-${key}`}
                      >
                        {" "}
                        <div className="flex items-start gap-3">
                          {" "}
                          <div className="p-2 rounded-md bg-muted">
                            {" "}
                            <TypeIcon className="h-5 w-5" />{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="font-medium">{info.name}</p>{" "}
                            <p className="text-sm text-muted-foreground">{info.description}</p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    );
                  })}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="circuits" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Lock className="h-5 w-5" /> Available Circuits
              </CardTitle>{" "}
              <CardDescription>Zero-knowledge proof circuits available</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingCircuits ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : complianceCircuits.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Lock className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No circuits available</p>{" "}
                  <p className="text-xs mt-1">
                    Circuits will be initialized on first proof generation
                  </p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {complianceCircuits.map((circuit) => (
                      <div
                        key={circuit.id}
                        className="p-4 rounded-md border"
                        data-testid={`circuit-${circuit.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Lock className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{circuit.name}</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                v{circuit.version}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Badge variant={circuit.isActive ? "default" : "secondary"}>
                            {" "}
                            {circuit.isActive ? "Active" : "Inactive"}
                          </Badge>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground mb-2">{circuit.description}</p>{" "}
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          {" "}
                          <span className="font-mono">
                            {" "}
                            Key: {circuit.verificationKeyHash?.slice(0, 16)}...
                          </span>{" "}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(circuit.verificationKeyHash || "")}
                          >
                            {" "}
                            <Copy className="h-3 w-3" />{" "}
                          </Button>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
