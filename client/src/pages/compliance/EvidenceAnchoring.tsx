import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnchorWebSocket } from "@/hooks/use-anchor-websocket";
import { useAuth } from "@/hooks/use-auth";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Anchor,
  Clock,
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  ShieldCheck,
  FileText,
  Hash,
  Blocks,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

function StatusBadgeForAnchor({ status }: { status: string }) {
  switch (status) {
    case "confirmed":
      return (
        <Badge variant="default" data-testid={`badge-status-${status}`}>
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Confirmed
        </Badge>
      );
    case "pending":
      return (
        <Badge variant="secondary" data-testid={`badge-status-${status}`}>
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
    case "failed":
      return (
        <Badge variant="destructive" data-testid={`badge-status-${status}`}>
          <AlertCircle className="h-3 w-3 mr-1" />
          Failed
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" data-testid={`badge-status-${status}`}>
          {status}
        </Badge>
      );
  }
}

function VerificationBadge({ status }: { status: string }) {
  switch (status) {
    case "anchored":
      return (
        <Badge variant="default" data-testid={`badge-verification-${status}`}>
          <Blocks className="h-3 w-3 mr-1" />
          Anchored
        </Badge>
      );
    case "pending":
      return (
        <Badge variant="secondary" data-testid={`badge-verification-${status}`}>
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
    case "unanchored":
      return (
        <Badge variant="outline" data-testid={`badge-verification-${status}`}>
          Unanchored
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" data-testid={`badge-verification-${status}`}>
          {status}
        </Badge>
      );
  }
}

function AnchoringStatusCard() {
  const { data, isLoading, isError } = useQuery<any>({
    queryKey: ["/api/verification/anchor-status"],
  });

  if (isLoading) {
    return (
      <Card data-testid="card-anchoring-status">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Anchor className="h-5 w-5" /> Anchoring Status
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {" "}
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const status = data || {};

  return (
    <Card data-testid="card-anchoring-status">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="flex items-center gap-2">
          {" "}
          <Anchor className="h-5 w-5" /> Anchoring Status
        </CardTitle>{" "}
        <CardDescription>Current Bitcoin anchoring status</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {" "}
          <div className="space-y-1" data-testid="stat-last-anchor">
            {" "}
            <p className="text-sm text-muted-foreground">Last Anchor</p>{" "}
            <p className="text-lg font-semibold">
              {" "}
              {status.lastAnchorTimestamp
                ? new Date(status.lastAnchorTimestamp).toLocaleDateString()
                : "No anchors yet"}
            </p>{" "}
          </div>{" "}
          <div className="space-y-1" data-testid="stat-next-anchor">
            {" "}
            <p className="text-sm text-muted-foreground">Next Scheduled</p>{" "}
            <p className="text-lg font-semibold">
              {" "}
              {status.nextScheduledAnchor
                ? new Date(status.nextScheduledAnchor).toLocaleDateString()
                : "Daily"}
            </p>{" "}
          </div>{" "}
          <div className="space-y-1" data-testid="stat-pending-items">
            {" "}
            <p className="text-sm text-muted-foreground">Pending Items</p>{" "}
            <p className="text-lg font-semibold"> {status.pendingEvidenceItems ?? 0}</p>{" "}
          </div>{" "}
          <div className="space-y-1" data-testid="stat-anchored-items">
            {" "}
            <p className="text-sm text-muted-foreground">Total Anchored</p>{" "}
            <p className="text-lg font-semibold"> {status.orgAnchoredItems ?? 0}</p>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function AnchorHistoryTable() {
  const { data, isLoading, isError } = useQuery<any>({
    queryKey: ["/api/verification/my-anchors"],
  });

  if (isLoading) {
    return (
      <Card data-testid="card-anchor-history">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Blocks className="h-5 w-5" /> Anchor History
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="space-y-2">
            {" "}
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const anchors = data?.anchors || [];

  return (
    <Card data-testid="card-anchor-history">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="flex items-center gap-2">
          {" "}
          <Blocks className="h-5 w-5" /> Bitcoin Anchor History
        </CardTitle>{" "}
        <CardDescription>All Bitcoin anchors</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {anchors.length === 0 ? (
          <p
            className="text-sm text-muted-foreground py-4 text-center"
            data-testid="text-no-anchors"
          >
            No Bitcoin anchors found yet
          </p>
        ) : (
          <div className="overflow-x-auto">
            {" "}
            <Table data-testid="table-anchor-history">
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Bitcoin TxID</TableHead> <TableHead>Block Height</TableHead>{" "}
                  <TableHead>Timestamp</TableHead> <TableHead>Leaf Count</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Confirmations</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {anchors.map((anchor: any, idx: number) => (
                  <TableRow key={anchor.id || idx} data-testid={`row-anchor-${anchor.id || idx}`}>
                    {" "}
                    <TableCell className="font-mono text-xs max-w-[200px] truncate">
                      {" "}
                      <a
                        href={`https://mempool.space/tx/${anchor.bitcoinTxId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline"
                        data-testid={`link-tx-${anchor.id || idx}`}
                      >
                        {" "}
                        {anchor.bitcoinTxId?.slice(0, 16)}...
                        <ExternalLink className="h-3 w-3" />{" "}
                      </a>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-block-height-${anchor.id || idx}`}>
                      {" "}
                      {anchor.bitcoinBlockHeight ?? "—"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {anchor.createdAt ? new Date(anchor.createdAt).toLocaleString() : "—"}
                    </TableCell>{" "}
                    <TableCell>{anchor.leafCount ?? "—"}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <StatusBadgeForAnchor status={anchor.status || "pending"} />{" "}
                    </TableCell>{" "}
                    <TableCell>{anchor.confirmations ?? 0}</TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </div>
        )}
      </CardContent>{" "}
    </Card>
  );
}

function VerificationPackagesTable() {
  const { data, isLoading, isError } = useQuery<any>({
    queryKey: ["/api/verification/my-packages"],
  });

  const handleDownload = (pkg: any) => {
    const blob = new Blob([JSON.stringify(pkg.packageJson || pkg, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `verification-package-${pkg.certificateId || "unknown"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <Card data-testid="card-verification-packages">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <FileText className="h-5 w-5" /> Verification Packages
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="space-y-2">
            {" "}
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const packages = data?.packages || [];

  return (
    <Card data-testid="card-verification-packages">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="flex items-center gap-2">
          {" "}
          <FileText className="h-5 w-5" /> Verification Packages
        </CardTitle>{" "}
        <CardDescription>Generated verification packages for your evidence</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {packages.length === 0 ? (
          <p
            className="text-sm text-muted-foreground py-4 text-center"
            data-testid="text-no-packages"
          >
            No verification packages generated yet
          </p>
        ) : (
          <div className="overflow-x-auto">
            {" "}
            <Table data-testid="table-verification-packages">
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Certificate ID</TableHead> <TableHead>Document Title</TableHead>{" "}
                  <TableHead>Bitcoin TxID</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>Created</TableHead> <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {packages.map((pkg: any, idx: number) => (
                  <TableRow key={pkg.id || idx} data-testid={`row-package-${pkg.id || idx}`}>
                    {" "}
                    <TableCell
                      className="font-mono text-xs"
                      data-testid={`text-cert-id-${pkg.id || idx}`}
                    >
                      {" "}
                      {pkg.certificateId?.slice(0, 12) || "—"}...
                    </TableCell>{" "}
                    <TableCell>{pkg.documentTitle || "Untitled"}</TableCell>{" "}
                    <TableCell className="font-mono text-xs max-w-[150px] truncate">
                      {" "}
                      {pkg.bitcoinTxId ? (
                        <a
                          href={`https://mempool.space/tx/${pkg.bitcoinTxId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-primary hover:underline"
                          data-testid={`link-pkg-tx-${pkg.id || idx}`}
                        >
                          {" "}
                          {pkg.bitcoinTxId.slice(0, 12)}...
                          <ExternalLink className="h-3 w-3" />{" "}
                        </a>
                      ) : (
                        "—"
                      )}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <VerificationBadge status={pkg.verificationStatus || "unanchored"} />{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {pkg.createdAt ? new Date(pkg.createdAt).toLocaleDateString() : "—"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownload(pkg)}
                        data-testid={`button-download-${pkg.id || idx}`}
                      >
                        {" "}
                        <Download className="h-3 w-3 mr-1" /> Download
                      </Button>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </div>
        )}
      </CardContent>{" "}
    </Card>
  );
}

function GeneratePackageSection() {
  const [documentHash, setDocumentHash] = useState("");
  const { toast } = useToast();

  const generateMutation = useMutation({
    mutationFn: async (hash: string) => {
      const res = await apiRequest("POST", "/api/verification/generate-package", {
        documentHash: hash,
      });
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Package Generated",
        description: "Verification package created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/verification/my-packages"] });

      if (data?.package) {
        const blob = new Blob([JSON.stringify(data.package, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `verification-package-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate verification package.",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!documentHash.trim()) {
      toast({
        title: "Hash Required",
        description: "Please enter a document hash to generate a",
        variant: "destructive",
      });
      return;
    }
    generateMutation.mutate(documentHash.trim());
  };

  return (
    <Card data-testid="card-generate-package">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="flex items-center gap-2">
          {" "}
          <Hash className="h-5 w-5" /> Generate Verification Package
        </CardTitle>{" "}
        <CardDescription>Enter an evidence document hash to generate a</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        <div className="flex flex-col sm:flex-row gap-3">
          {" "}
          <Input
            placeholder="Enter document hash (SHA-256)"
            value={documentHash}
            onChange={(e) => setDocumentHash(e.target.value)}
            className="flex-1 font-mono text-sm"
            data-testid="input-document-hash"
          />{" "}
          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending || !documentHash.trim()}
            data-testid="button-generate-package"
          >
            {" "}
            {generateMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Generate
          </Button>{" "}
        </div>{" "}
        <p className="text-xs text-muted-foreground">
          The verification package contains the full proof
        </p>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function IntegrityCheckSection() {
  const [packageJson, setPackageJson] = useState("");
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const { toast } = useToast();

  const verifyMutation = useMutation({
    mutationFn: async (pkg: object) => {
      const res = await apiRequest("POST", "/api/public/verification/bitcoin/verify-package", {
        package: pkg,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setVerificationResult(data);
      if (data.valid) {
        toast({
          title: "Verification Passed",
          description: "The proof chain is intact and valid.",
        });
      } else {
        toast({
          title: "Verification Failed",
          description: data.error || "The proof chain could not be validated.",
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Verification Error",
        description: error.message || "Failed to verify the package.",
        variant: "destructive",
      });
    },
  });

  const handleVerify = () => {
    try {
      const parsed = JSON.parse(packageJson);
      setVerificationResult(null);
      verifyMutation.mutate(parsed);
    } catch {
      toast({
        title: "Invalid JSON",
        description: "Please paste a valid verification package JSON.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card data-testid="card-integrity-check">
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="flex items-center gap-2">
          {" "}
          <ShieldCheck className="h-5 w-5" /> Integrity Check
        </CardTitle>{" "}
        <CardDescription>Paste a verification package JSON to</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        <Textarea
          placeholder="Paste verification package JSON here..."
          value={packageJson}
          onChange={(e) => setPackageJson(e.target.value)}
          className="font-mono text-xs min-h-[120px]"
          data-testid="textarea-package-json"
        />{" "}
        <Button
          onClick={handleVerify}
          disabled={verifyMutation.isPending || !packageJson.trim()}
          data-testid="button-verify-package"
        >
          {" "}
          {verifyMutation.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <ShieldCheck className="h-4 w-4 mr-2" />
          )}
          Verify Chain
        </Button>{" "}
        {verificationResult && (
          <Card
            className={verificationResult.valid ? "border-green-500/50" : "border-destructive/50"}
            data-testid="card-verification-result"
          >
            {" "}
            <CardContent className="pt-4">
              {" "}
              <div className="flex items-center gap-2 mb-2">
                {" "}
                {verificationResult.valid ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-destructive" />
                )}
                <span className="font-semibold" data-testid="text-verification-status">
                  {" "}
                  {verificationResult.valid ? "Verification Passed" : "Verification Failed"}
                </span>{" "}
              </div>{" "}
              {verificationResult.steps && (
                <div className="space-y-1 mt-3">
                  {" "}
                  {verificationResult.steps.map((step: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 text-sm"
                      data-testid={`verification-step-${idx}`}
                    >
                      {" "}
                      {step.passed ? (
                        <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />
                      ) : (
                        <AlertCircle className="h-3 w-3 text-destructive shrink-0" />
                      )}
                      <span className={step.passed ? "text-muted-foreground" : "text-destructive"}>
                        {" "}
                        {step.label}
                      </span>{" "}
                    </div>
                  ))}
                </div>
              )}
              {verificationResult.bitcoinTxId && (
                <div className="mt-3 pt-3 border-t">
                  {" "}
                  <a
                    href={`https://mempool.space/tx/${verificationResult.bitcoinTxId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                    data-testid="link-verification-tx"
                  >
                    {" "}
                    View on mempool.space
                    <ExternalLink className="h-3 w-3" />{" "}
                  </a>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>
        )}
      </CardContent>{" "}
    </Card>
  );
}

export default function EvidenceAnchoring() {
  const { user } = useAuth();
  useAnchorWebSocket((user as any)?.orgProfileId ?? null);

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-evidence-anchoring">
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="title-evidence-anchoring">
          {" "}
          Evidence Anchoring
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-evidence-anchoring">
          Bitcoin-anchored evidence integrity
        </p>{" "}
      </div>{" "}
      <AnchoringStatusCard />{" "}
      <Tabs defaultValue="history" data-testid="tabs-evidence-anchoring">
        {" "}
        <TabsList data-testid="tablist-evidence-anchoring">
          {" "}
          <TabsTrigger value="history" data-testid="tab-anchor-history">
            {" "}
            <Blocks className="h-4 w-4 mr-1" /> Anchor History
          </TabsTrigger>{" "}
          <TabsTrigger value="packages" data-testid="tab-packages">
            {" "}
            <FileText className="h-4 w-4 mr-1" /> Packages
          </TabsTrigger>{" "}
          <TabsTrigger value="generate" data-testid="tab-generate">
            {" "}
            <Hash className="h-4 w-4 mr-1" /> Generate
          </TabsTrigger>{" "}
          <TabsTrigger value="verify" data-testid="tab-verify">
            {" "}
            <ShieldCheck className="h-4 w-4 mr-1" /> Verify
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="history">
          {" "}
          <AnchorHistoryTable />{" "}
        </TabsContent>{" "}
        <TabsContent value="packages">
          {" "}
          <VerificationPackagesTable />{" "}
        </TabsContent>{" "}
        <TabsContent value="generate">
          {" "}
          <GeneratePackageSection />{" "}
        </TabsContent>{" "}
        <TabsContent value="verify">
          {" "}
          <IntegrityCheckSection />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
