import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest, fetchWithCsrf } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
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
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  FileCheck,
  Download,
  FileDown,
  Eye,
  Trash2,
  Shield,
  Key,
  AlertTriangle,
} from "lucide-react";
import { format } from "date-fns";

interface DestructionCertificate {
  id: string;
  certificateNumber: string;
  transactionId: string;
  userIdentifier: string;
  requestDate: string;
  issuanceDate: string | null;
  companyName: string;
  scopeDescription: string | null;
  dataCategories: string[] | null;
  piiVaultStatus: string | null;
  linkageStatus: string | null;
  subprocessorConfirmation: string | null;
  encryptionMethod: string | null;
  hsmLevel: string | null;
  keyDeletionTimestamp: string | null;
  keyIdentifier: string | null;
  authorizedBy: string | null;
  dpoSignature: string | null;
  notes: string | null;
  createdAt: string;
}

const statusColors: Record<string, string> = {
  DELETED: "bg-green-500",
  EMPTY: "bg-green-500",
  DISSOCIATED: "bg-green-500",
  BROKEN: "bg-green-500",
  RECEIVED: "bg-green-500",
  COMPLETE: "bg-green-500",
  PENDING: "bg-yellow-500",
};

const dataCategoryOptions = [
  "Account Information",
  "Transaction History",
  "Wallet Addresses",
  "KYC Documents",
  "Identity Verification Data",
  "Communication Records",
  "Login Credentials",
  "Session Data",
  "IP Addresses",
  "Device Fingerprints",
  "Biometric Data",
  "Financial Records",
];

export default function DestructionCertificates() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedCert, setSelectedCert] = useState<DestructionCertificate | null>(null);
  const [formData, setFormData] = useState({
    transactionId: "",
    userIdentifier: "",
    requestDate: new Date().toISOString().split("T")[0],
    companyName: "",
    scopeDescription: "",
    dataCategories: [] as string[],
    piiVaultStatus: "DELETED",
    linkageStatus: "DISSOCIATED",
    subprocessorConfirmation: "PENDING",
    encryptionMethod: "AES-256-GCM",
    hsmLevel: "FIPS 140-2 Level 3",
    keyDeletionTimestamp: "",
    keyIdentifier: "",
    dpoSignature: "",
    notes: "",
  });
  const [newCategory, setNewCategory] = useState("");

  const {
    data: certificates,
    isLoading,
    isError,
  } = useQuery<DestructionCertificate[]>({
    queryKey: ["/api/destruction-certificates"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const payload = {
        ...data,
        requestDate: new Date(data.requestDate),
        keyDeletionTimestamp: data.keyDeletionTimestamp
          ? new Date(data.keyDeletionTimestamp)
          : null,
      };
      return apiRequest("POST", "/api/destruction-certificates", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/destruction-certificates"] });
      setIsCreateOpen(false);
      resetForm();
      toast({
        title: "Certificate Created",
        description: "Data destruction certificate generated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      transactionId: "",
      userIdentifier: "",
      requestDate: new Date().toISOString().split("T")[0],
      companyName: "",
      scopeDescription: "",
      dataCategories: [],
      piiVaultStatus: "DELETED",
      linkageStatus: "DISSOCIATED",
      subprocessorConfirmation: "PENDING",
      encryptionMethod: "AES-256-GCM",
      hsmLevel: "FIPS 140-2 Level 3",
      keyDeletionTimestamp: "",
      keyIdentifier: "",
      dpoSignature: "",
      notes: "",
    });
  };

  const handleDownloadPDF = async (cert: DestructionCertificate) => {
    try {
      const certHash = Array.from(
        new TextEncoder().encode(
          cert.certificateNumber + cert.transactionId + cert.keyDeletionTimestamp,
        ),
      )
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 64);

      const response = await fetchWithCsrf("/api/erasure-certificates/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          certificateId: cert.certificateNumber,
          tenantName: cert.companyName || "Unknown Tenant",
          departmentId: cert.transactionId,
          dataAsset: cert.userIdentifier,
          dataAssetType: "db_record",
          encryptionStandard: cert.encryptionMethod || "AES-256-GCM",
          isolationLevel: cert.hsmLevel || "FIPS 140-2 Level 3",
          action: "Autonomous Key Revocation (Crypto-Shredding)",
          timestamp: cert.keyDeletionTimestamp || cert.createdAt,
          triggeringAgent: "Halogate Sentinel v2.4",
          orchestration: "AWS KMS / FIPS 140-2 HSM",
          verificationStatus:
            cert.piiVaultStatus === "DELETED" ? "VERIFIED IRRECOVERABLE" : "PENDING VERIFICATION",
          verificationMethod: "Master Key Revocation via Sovereign Key Orchestration",
          proofHash: certHash,
          orgProfileId: "current",
        }),
      });
      if (!response.ok) throw new Error("Failed to generate PDF");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `HG-REMEDIATE-${cert.certificateNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: "Certificate Downloaded",
        description: "Certificate of Functional Erasure generated as",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Could not generate the erasure certificate PDF.",
        variant: "destructive",
      });
    }
  };

  const handleAddCategory = () => {
    if (newCategory && !formData.dataCategories.includes(newCategory)) {
      setFormData((prev) => ({
        ...prev,
        dataCategories: [...prev.dataCategories, newCategory],
      }));
      setNewCategory("");
    }
  };

  const handleRemoveCategory = (category: string) => {
    setFormData((prev) => ({
      ...prev,
      dataCategories: prev.dataCategories.filter((c) => c !== category),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="loading-certificates">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>{" "}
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

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Certificate of Data Destruction
          </h1>{" "}
          <p className="text-muted-foreground">NIST SP 800-88 & GDPR Article 17 compliant</p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <GriotActionButton
            actionId="destruction.cert_summary"
            label="Summarise certificate"
            context={{ module: "destruction" }}
          />{" "}
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            {" "}
            <DialogTrigger asChild>
              <Button data-testid="button-create-certificate">
                {" "}
                <Plus className="h-4 w-4 mr-2" /> New Certificate
              </Button>
            </DialogTrigger>{" "}
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Generate Destruction Certificate</DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Create a formal certificate documenting data destruction in compliance with
                  regulatory requirements.
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <form onSubmit={handleSubmit} className="space-y-6">
                {" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold text-lg border-b pb-2">Request Information</h3>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="transactionId">DSAR Reference Number *</Label>{" "}
                      <Input
                        id="transactionId"
                        value={formData.transactionId}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, transactionId: e.target.value }))
                        }
                        placeholder="DSAR-XXXXX-XXX"
                        required
                        data-testid="input-transaction-id"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="userIdentifier">User Identifier (Redacted) *</Label>{" "}
                      <Input
                        id="userIdentifier"
                        value={formData.userIdentifier}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, userIdentifier: e.target.value }))
                        }
                        placeholder="e.g., u***@e***.com or UUID"
                        required
                        data-testid="input-user-identifier"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="requestDate">Request Date *</Label>{" "}
                      <Input
                        id="requestDate"
                        type="date"
                        value={formData.requestDate}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, requestDate: e.target.value }))
                        }
                        required
                        data-testid="input-request-date"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="companyName">Company Name *</Label>{" "}
                      <Input
                        id="companyName"
                        value={formData.companyName}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, companyName: e.target.value }))
                        }
                        placeholder="Your Company Name"
                        required
                        data-testid="input-company-name"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold text-lg border-b pb-2">Scope of Destruction</h3>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="scopeDescription">Description</Label>{" "}
                    <Textarea
                      id="scopeDescription"
                      value={formData.scopeDescription}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, scopeDescription: e.target.value }))
                      }
                      placeholder="Describe the scope of data destruction..."
                      rows={3}
                      data-testid="textarea-scope-description"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Data Categories Destroyed</Label>{" "}
                    <div className="flex gap-2 flex-wrap">
                      {" "}
                      {formData.dataCategories.map((cat) => (
                        <Badge key={cat} variant="secondary" className="gap-1">
                          {" "}
                          {cat}
                          <button
                            type="button"
                            onClick={() => handleRemoveCategory(cat)}
                            className="ml-1 hover:text-destructive"
                            data-testid={`button-remove-category-${cat}`}
                          >
                            {" "}
                            <Trash2 className="h-3 w-3" />{" "}
                          </button>{" "}
                        </Badge>
                      ))}
                    </div>{" "}
                    <div className="flex gap-2">
                      {" "}
                      <Select value={newCategory} onValueChange={setNewCategory}>
                        {" "}
                        <SelectTrigger className="flex-1" data-testid="select-category">
                          {" "}
                          <SelectValue placeholder="Select data category" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {dataCategoryOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleAddCategory}
                        data-testid="button-add-category"
                      >
                        {" "}
                        Add
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold text-lg border-b pb-2">
                    Technical Verification
                  </h3>{" "}
                  <div className="grid grid-cols-3 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="piiVaultStatus">PII Vault Status</Label>{" "}
                      <Select
                        value={formData.piiVaultStatus}
                        onValueChange={(v) =>
                          setFormData((prev) => ({ ...prev, piiVaultStatus: v }))
                        }
                      >
                        {" "}
                        <SelectTrigger data-testid="select-pii-vault-status">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="DELETED">DELETED</SelectItem>{" "}
                          <SelectItem value="EMPTY">EMPTY</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="linkageStatus">Linkage Status</Label>{" "}
                      <Select
                        value={formData.linkageStatus}
                        onValueChange={(v) =>
                          setFormData((prev) => ({ ...prev, linkageStatus: v }))
                        }
                      >
                        {" "}
                        <SelectTrigger data-testid="select-linkage-status">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="DISSOCIATED">DISSOCIATED</SelectItem>{" "}
                          <SelectItem value="BROKEN">BROKEN</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="subprocessorConfirmation">
                        Subprocessor Confirmation
                      </Label>{" "}
                      <Select
                        value={formData.subprocessorConfirmation}
                        onValueChange={(v) =>
                          setFormData((prev) => ({ ...prev, subprocessorConfirmation: v }))
                        }
                      >
                        {" "}
                        <SelectTrigger data-testid="select-subprocessor-confirmation">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="PENDING">PENDING</SelectItem>{" "}
                          <SelectItem value="RECEIVED">RECEIVED</SelectItem>{" "}
                          <SelectItem value="COMPLETE">COMPLETE</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold text-lg border-b pb-2">
                    Crypto-Shredding Details
                  </h3>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="encryptionMethod">Encryption Method</Label>{" "}
                      <Select
                        value={formData.encryptionMethod}
                        onValueChange={(v) =>
                          setFormData((prev) => ({ ...prev, encryptionMethod: v }))
                        }
                      >
                        {" "}
                        <SelectTrigger data-testid="select-encryption-method">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="AES-256-GCM">AES-256-GCM</SelectItem>{" "}
                          <SelectItem value="AES-256-CBC">AES-256-CBC</SelectItem>{" "}
                          <SelectItem value="ChaCha20-Poly1305">ChaCha20-Poly1305</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="hsmLevel">HSM Certification Level</Label>{" "}
                      <Select
                        value={formData.hsmLevel}
                        onValueChange={(v) => setFormData((prev) => ({ ...prev, hsmLevel: v }))}
                      >
                        {" "}
                        <SelectTrigger data-testid="select-hsm-level">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="FIPS 140-2 Level 2">
                            FIPS 140-2 Level 2
                          </SelectItem>{" "}
                          <SelectItem value="FIPS 140-2 Level 3">FIPS 140-2 Level 3</SelectItem>{" "}
                          <SelectItem value="FIPS 140-3 Level 3">
                            FIPS 140-3 Level 3
                          </SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="keyDeletionTimestamp">Key Deletion Timestamp</Label>{" "}
                      <Input
                        id="keyDeletionTimestamp"
                        type="datetime-local"
                        value={formData.keyDeletionTimestamp}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, keyDeletionTimestamp: e.target.value }))
                        }
                        data-testid="input-key-deletion-timestamp"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="keyIdentifier">Key Identifier (Redacted)</Label>{" "}
                      <Input
                        id="keyIdentifier"
                        value={formData.keyIdentifier}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, keyIdentifier: e.target.value }))
                        }
                        placeholder="e.g., alias/user_key_***"
                        data-testid="input-key-identifier"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold text-lg border-b pb-2">Attestation</h3>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="dpoSignature">DPO Signature</Label>{" "}
                      <Input
                        id="dpoSignature"
                        value={formData.dpoSignature}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, dpoSignature: e.target.value }))
                        }
                        placeholder="DPO Name"
                        data-testid="input-dpo-signature"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="notes">Additional Notes</Label>{" "}
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                      placeholder="Any additional notes or observations..."
                      rows={2}
                      data-testid="textarea-notes"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex justify-end gap-2">
                  {" "}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateOpen(false)}
                    data-testid="button-cancel"
                  >
                    {" "}
                    Cancel
                  </Button>{" "}
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    data-testid="button-submit-certificate"
                  >
                    {" "}
                    {createMutation.isPending ? "Creating..." : "Generate Certificate"}
                  </Button>{" "}
                </div>{" "}
              </form>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </div>{" "}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {certificates && certificates.length > 0 ? (
            certificates.map((cert) => (
              <Card key={cert.id} data-testid={`card-certificate-${cert.id}`}>
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <div className="flex items-start justify-between gap-2">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <FileCheck className="h-5 w-5 text-green-600" />{" "}
                      <CardTitle className="text-sm font-medium">
                        {cert.certificateNumber}
                      </CardTitle>{" "}
                    </div>{" "}
                    <Badge className={statusColors[cert.piiVaultStatus || "DELETED"]}>
                      {" "}
                      {cert.piiVaultStatus || "DELETED"}
                    </Badge>{" "}
                  </div>{" "}
                  <CardDescription className="text-xs">
                    {" "}
                    DSAR: {cert.transactionId}
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  <div className="space-y-1 text-sm">
                    {" "}
                    <div className="flex justify-between gap-2">
                      {" "}
                      <span className="text-muted-foreground">User:</span>{" "}
                      <span className="font-mono text-xs">{cert.userIdentifier}</span>{" "}
                    </div>{" "}
                    <div className="flex justify-between gap-2">
                      {" "}
                      <span className="text-muted-foreground">Request Date:</span>{" "}
                      <span>
                        {cert.requestDate ? format(new Date(cert.requestDate), "PP") : "N/A"}
                      </span>{" "}
                    </div>{" "}
                    <div className="flex justify-between gap-2">
                      {" "}
                      <span className="text-muted-foreground">Company:</span>{" "}
                      <span>{cert.companyName}</span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-1 flex-wrap pt-2">
                    {" "}
                    <Badge variant="outline" className="text-xs gap-1">
                      {" "}
                      <Shield className="h-3 w-3" /> {cert.linkageStatus || "DISSOCIATED"}
                    </Badge>{" "}
                    <Badge variant="outline" className="text-xs gap-1">
                      {" "}
                      <Key className="h-3 w-3" /> {cert.encryptionMethod || "AES-256-GCM"}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex gap-2 pt-2">
                    {" "}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedCert(cert);
                        setIsViewOpen(true);
                      }}
                      data-testid={`button-view-${cert.id}`}
                    >
                      {" "}
                      <Eye className="h-4 w-4 mr-1" /> View
                    </Button>{" "}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownloadPDF(cert)}
                      data-testid={`button-export-${cert.id}`}
                    >
                      {" "}
                      <FileDown className="h-4 w-4 mr-1" /> Download PDF
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))
          ) : (
            <Card className="col-span-full">
              {" "}
              <CardContent className="flex flex-col items-center justify-center py-12">
                {" "}
                <FileCheck className="h-12 w-12 text-muted-foreground mb-4" />{" "}
                <h3 className="text-lg font-medium mb-2">No Certificates Yet</h3>{" "}
                <p className="text-muted-foreground text-center mb-4">
                  Generate a certificate of data destruction when
                </p>{" "}
                <Button
                  onClick={() => setIsCreateOpen(true)}
                  data-testid="button-create-first-certificate"
                >
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Create First Certificate
                </Button>{" "}
              </CardContent>{" "}
            </Card>
          )}
        </div>{" "}
        <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
          {" "}
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Certificate Details</DialogTitle>{" "}
              <DialogDescription> {selectedCert?.certificateNumber}</DialogDescription>{" "}
            </DialogHeader>{" "}
            {selectedCert && (
              <div className="space-y-6">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <h4 className="font-semibold border-b pb-1">Request Information</h4>{" "}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {" "}
                    <div>
                      {" "}
                      <span className="text-muted-foreground">DSAR Reference:</span>{" "}
                      <p className="font-medium">{selectedCert.transactionId}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <span className="text-muted-foreground">User Identifier:</span>{" "}
                      <p className="font-mono">{selectedCert.userIdentifier}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <span className="text-muted-foreground">Request Date:</span>{" "}
                      <p>
                        {selectedCert.requestDate
                          ? format(new Date(selectedCert.requestDate), "PPP")
                          : "N/A"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <span className="text-muted-foreground">Issuance Date:</span>{" "}
                      <p>
                        {selectedCert.issuanceDate
                          ? format(new Date(selectedCert.issuanceDate), "PPP")
                          : "N/A"}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-3">
                  {" "}
                  <h4 className="font-semibold border-b pb-1">Scope of Destruction</h4>{" "}
                  {selectedCert.scopeDescription && (
                    <p className="text-sm">{selectedCert.scopeDescription}</p>
                  )}
                  <div className="flex gap-1 flex-wrap">
                    {" "}
                    {((selectedCert.dataCategories as string[]) || []).map((cat) => (
                      <Badge key={cat} variant="secondary">
                        {cat}
                      </Badge>
                    ))}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-3">
                  {" "}
                  <h4 className="font-semibold border-b pb-1">Technical Verification</h4>{" "}
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    {" "}
                    <div>
                      {" "}
                      <span className="text-muted-foreground">PII Vault:</span>{" "}
                      <Badge
                        className={`ml-2 ${statusColors[selectedCert.piiVaultStatus || "DELETED"]}`}
                      >
                        {" "}
                        {selectedCert.piiVaultStatus}
                      </Badge>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <span className="text-muted-foreground">Linkage:</span>{" "}
                      <Badge
                        className={`ml-2 ${statusColors[selectedCert.linkageStatus || "DISSOCIATED"]}`}
                      >
                        {" "}
                        {selectedCert.linkageStatus}
                      </Badge>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <span className="text-muted-foreground">Subprocessor:</span>{" "}
                      <Badge
                        className={`ml-2 ${statusColors[selectedCert.subprocessorConfirmation || "PENDING"]}`}
                      >
                        {" "}
                        {selectedCert.subprocessorConfirmation}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-3">
                  {" "}
                  <h4 className="font-semibold border-b pb-1">Crypto-Shredding Details</h4>{" "}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {" "}
                    <div>
                      {" "}
                      <span className="text-muted-foreground">Encryption:</span>{" "}
                      <p className="font-mono">{selectedCert.encryptionMethod}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <span className="text-muted-foreground">HSM Level:</span>{" "}
                      <p>{selectedCert.hsmLevel}</p>{" "}
                    </div>{" "}
                    {selectedCert.keyDeletionTimestamp && (
                      <div>
                        {" "}
                        <span className="text-muted-foreground">Key Deleted:</span>{" "}
                        <p>{format(new Date(selectedCert.keyDeletionTimestamp), "PPpp")}</p>{" "}
                      </div>
                    )}
                    {selectedCert.keyIdentifier && (
                      <div>
                        {" "}
                        <span className="text-muted-foreground">Key ID:</span>{" "}
                        <p className="font-mono">{selectedCert.keyIdentifier}</p>{" "}
                      </div>
                    )}
                  </div>{" "}
                </div>{" "}
                {selectedCert.dpoSignature && (
                  <div className="space-y-3">
                    {" "}
                    <h4 className="font-semibold border-b pb-1">Attestation</h4>{" "}
                    <p className="text-sm">
                      {" "}
                      <span className="text-muted-foreground">DPO Signature:</span>{" "}
                      {selectedCert.dpoSignature}
                    </p>{" "}
                  </div>
                )}
                {selectedCert.notes && (
                  <div className="space-y-3">
                    {" "}
                    <h4 className="font-semibold border-b pb-1">Notes</h4>{" "}
                    <p className="text-sm">{selectedCert.notes}</p>{" "}
                  </div>
                )}
                <div className="flex justify-end">
                  {" "}
                  <Button
                    onClick={() => handleDownloadPDF(selectedCert)}
                    data-testid="button-export-from-view"
                  >
                    {" "}
                    <FileDown className="h-4 w-4 mr-2" /> Download PDF
                  </Button>{" "}
                </div>{" "}
              </div>
            )}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
    </div>
  );
}
