/**
 * Live Blockchain Anchoring Demo
 *
 * Public demo showcasing real testnet evidence anchoring.
 * Visitors can trigger actual blockchain transactions and verify on block explorers.
 */

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";
import {
  ArrowLeft,
  Link2,
  Shield,
  CheckCircle,
  ExternalLink,
  Loader2,
  Zap,
  FileCheck,
  Users,
  Coins,
  Lock,
  Globe,
  Activity,
  Clock,
  Hash,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface AnchorStatus {
  ready: boolean;
  walletAddress: string;
  supportedTestnets: string[];
  balances: Record<string, string>;
  message: string;
}

interface AnchoredEvidence {
  id: string;
  network: string;
  txHash: string;
  blockNumber: number;
  blockHash: string;
  timestamp: string;
  evidenceType: string;
  dataHash: string;
  explorerUrl: string;
  gasUsed: string;
  status: string;
}

interface DemoResult {
  success: boolean;
  evidence: AnchoredEvidence;
  explorerUrl: string;
  message: string;
}

const EVIDENCE_TYPES = [
  {
    value: "travel_rule",
    label: "Travel Rule Compliance",
    icon: Users,
    description: "FATF-compliant transaction attestation",
  },
  {
    value: "reserve_proof",
    label: "Stablecoin Reserve Proof",
    icon: Coins,
    description: "MiCA ART-58 reserve attestation",
  },
  {
    value: "dsar",
    label: "DSAR Completion",
    icon: FileCheck,
    description: "GDPR data subject request record",
  },
  {
    value: "consent",
    label: "Consent Record",
    icon: Shield,
    description: "Immutable consent attestation",
  },
  {
    value: "crypto_shred",
    label: "Data Deletion Proof",
    icon: Lock,
    description: "Cryptographic erasure verification",
  },
];

const NETWORK_INFO: Record<string, { name: string; explorer: string; color: string }> = {
  "ethereum-sepolia": {
    name: "Ethereum Sepolia",
    explorer: "https://sepolia.etherscan.io",
    color: "bg-blue-500",
  },
  "polygon-amoy": {
    name: "Polygon Amoy",
    explorer: "https://amoy.polygonscan.com",
    color: "bg-purple-500",
  },
  "base-sepolia": {
    name: "Base Sepolia",
    explorer: "https://sepolia.basescan.org",
    color: "bg-blue-600",
  },
  "arbitrum-sepolia": {
    name: "Arbitrum Sepolia",
    explorer: "https://sepolia.arbiscan.io",
    color: "bg-cyan-500",
  },
};

export default function LiveBlockchainAnchoringDemo() {
  const [selectedNetwork, setSelectedNetwork] = useState("ethereum-sepolia");
  const [selectedEvidenceType, setSelectedEvidenceType] = useState("travel_rule");
  const [recentAnchors, setRecentAnchors] = useState<AnchoredEvidence[]>([]);
  const [lastSuccess, setLastSuccess] = useState<AnchoredEvidence | null>(null);

  const { data: status, isLoading: statusLoading } = useQuery<AnchorStatus>({
    queryKey: ["/api/testnet-anchor/status"],
    refetchInterval: 30000,
  });

  const anchorMutation = useMutation({
    mutationFn: async ({ evidenceType, network }: { evidenceType: string; network: string }) => {
      const response = await apiRequest("POST", "/api/testnet-anchor/demo", {
        evidenceType,
        network,
      });
      const data = await response.json();
      return data as DemoResult;
    },
    onSuccess: (data) => {
      if (data.success && data.evidence) {
        setLastSuccess(data.evidence);
        setRecentAnchors((prev) => [data.evidence, ...prev].slice(0, 10));
      }
    },
  });

  const handleAnchor = () => {
    anchorMutation.mutate({
      evidenceType: selectedEvidenceType,
      network: selectedNetwork,
    });
  };

  const getNetworkBalance = (network: string) => {
    if (!status?.balances) return "0";
    const balance = parseFloat(status.balances[network] || "0");
    return balance.toFixed(6);
  };

  const hasBalance = (network: string) => {
    if (!status?.balances) return false;
    return parseFloat(status.balances[network] || "0") > 0.0001;
  };

  const selectedEvidenceInfo = EVIDENCE_TYPES.find((t) => t.value === selectedEvidenceType);
  const networkInfo = NETWORK_INFO[selectedNetwork];

  return (
    <PublicLayout>
      {" "}
      <div className="min-h-screen py-16">
        {" "}
        <div className="container mx-auto px-4 max-w-6xl">
          {" "}
          <div className="mb-6">
            {" "}
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-back"
              asChild
              aria-label="Go back"
            >
              <Link href="/demos">
                {" "}
                <ArrowLeft className="h-5 w-5" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
          {/* Header */}
          <div className="text-center mb-12">
            {" "}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
              {" "}
              <Badge variant="outline" className="border-teal-500/50 text-teal-400">
                {" "}
                <Zap className="w-3 h-3 mr-1" /> Live Testnet Demo
              </Badge>{" "}
              <Badge variant="outline" className="border-green-500/50 text-green-400">
                {" "}
                <CheckCircle className="w-3 h-3 mr-1" /> Mainnet Ready
              </Badge>{" "}
            </div>{" "}
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              {" "}
              Real Blockchain Evidence Anchoring
            </h1>{" "}
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-4">
              Create verifiable, immutable compliance evidence on
            </p>{" "}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-sm">
              {" "}
              <Globe className="w-4 h-4 text-amber-400" />{" "}
              <span className="text-amber-300">
                This demo uses testnets. Production deployments anchor to Ethereum, Polygon, Base,
                or Arbitrum mainnets.
              </span>{" "}
            </div>{" "}
          </div>{" "}
          {/* System Status */}
          <Card className="mb-8 bg-card/50 backdrop-blur border-border/50">
            {" "}
            <CardHeader className="pb-3">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <Activity className="w-5 h-5 text-teal-400" /> Chain Evidence Mesh Status
                </CardTitle>{" "}
                {status?.ready ? (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                    {" "}
                    <CheckCircle className="w-3 h-3 mr-1" /> Operational
                  </Badge>
                ) : (
                  <Badge variant="destructive">Offline</Badge>
                )}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {" "}
                {Object.entries(NETWORK_INFO).map(([network, info]) => (
                  <div
                    key={network}
                    className={`p-3 rounded-lg border ${
                      hasBalance(network)
                        ? "border-green-500/30 bg-green-500/5"
                        : "border-border/50 bg-muted/20"
                    }`}
                  >
                    {" "}
                    <div className="flex items-center gap-2 mb-1">
                      {" "}
                      <div className={`w-2 h-2 rounded-full ${info.color}`} />{" "}
                      <span className="text-sm font-medium">{info.name}</span>{" "}
                    </div>{" "}
                    <div className="text-xs text-muted-foreground">
                      {" "}
                      Balance: {getNetworkBalance(network)} ETH
                    </div>{" "}
                    {hasBalance(network) && (
                      <Badge
                        variant="outline"
                        className="mt-1 text-xs border-green-500/50 text-green-400"
                      >
                        {" "}
                        Ready
                      </Badge>
                    )}
                  </div>
                ))}
              </div>{" "}
              {status?.walletAddress && (
                <div className="mt-4 pt-4 border-t border-border/50">
                  {" "}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {" "}
                    <Globe className="w-4 h-4" /> <span>Anchor Wallet:</span>{" "}
                    <code className="bg-muted/50 px-2 py-0.5 rounded text-xs">
                      {" "}
                      {status.walletAddress}
                    </code>{" "}
                    <a
                      href={`https://sepolia.etherscan.io/address/${status.walletAddress}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-400 hover:text-teal-300"
                    >
                      {" "}
                      <ExternalLink className="w-3 h-3" />{" "}
                    </a>{" "}
                  </div>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          {/* Main Demo Interface */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {" "}
            {/* Anchor Controls */}
            <Card className="bg-card/50 backdrop-blur border-border/50">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Link2 className="w-5 h-5 text-teal-400" /> Anchor Evidence
                </CardTitle>{" "}
                <CardDescription>Select evidence type</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-6">
                {" "}
                {/* Evidence Type Selection */}
                <div className="space-y-2">
                  {" "}
                  <label className="text-sm font-medium">Evidence Type</label>{" "}
                  <Select value={selectedEvidenceType} onValueChange={setSelectedEvidenceType}>
                    {" "}
                    <SelectTrigger data-testid="select-evidence-type">
                      {" "}
                      <SelectValue />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {EVIDENCE_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <type.icon className="w-4 h-4 text-teal-400" />{" "}
                            <span>{type.label}</span>{" "}
                          </div>{" "}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                  {selectedEvidenceInfo && (
                    <p className="text-xs text-muted-foreground">
                      {" "}
                      {selectedEvidenceInfo.description}
                    </p>
                  )}
                </div>{" "}
                {/* Network Selection */}
                <div className="space-y-2">
                  {" "}
                  <label className="text-sm font-medium">Blockchain Network</label>{" "}
                  <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                    {" "}
                    <SelectTrigger data-testid="select-network">
                      {" "}
                      <SelectValue />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {Object.entries(NETWORK_INFO).map(([network, info]) => (
                        <SelectItem key={network} value={network} disabled={!hasBalance(network)}>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className={`w-2 h-2 rounded-full ${info.color}`} />{" "}
                            <span>{info.name}</span>{" "}
                            {!hasBalance(network) && (
                              <span className="text-xs text-muted-foreground">(No balance)</span>
                            )}
                          </div>{" "}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                {/* Anchor Button */}
                <Button
                  onClick={handleAnchor}
                  disabled={anchorMutation.isPending || !hasBalance(selectedNetwork)}
                  className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
                  size="lg"
                  data-testid="button-anchor-evidence"
                >
                  {" "}
                  {anchorMutation.isPending ? (
                    <>
                      {" "}
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Anchoring to Blockchain...
                    </>
                  ) : (
                    <>
                      {" "}
                      <Link2 className="w-4 h-4 mr-2" /> Anchor Evidence Now
                    </>
                  )}
                </Button>{" "}
                {!hasBalance(selectedNetwork) && (
                  <p className="text-xs text-amber-400 text-center">
                    {" "}
                    Network requires testnet tokens to anchor evidence
                  </p>
                )}
                {/* Latest Result */}
                {lastSuccess && (
                  <div
                    className="p-4 rounded-lg bg-green-500/10 border border-green-500/30"
                    data-testid="anchor-success"
                  >
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <CheckCircle className="w-5 h-5 text-green-400" />{" "}
                      <span
                        className="font-medium text-green-400"
                        data-testid="text-evidence-anchored"
                      >
                        Evidence Anchored!
                      </span>{" "}
                    </div>{" "}
                    <div className="space-y-1 text-sm">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Hash className="w-3 h-3 text-muted-foreground" />{" "}
                        <span className="text-muted-foreground">TX:</span>{" "}
                        <code
                          className="text-xs bg-muted/50 px-1 rounded truncate max-w-[200px]"
                          data-testid="text-tx-hash"
                        >
                          {" "}
                          {lastSuccess.txHash}
                        </code>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Clock className="w-3 h-3 text-muted-foreground" />{" "}
                        <span className="text-muted-foreground">Block:</span>{" "}
                        <span data-testid="text-block-number">{lastSuccess.blockNumber}</span>{" "}
                      </div>{" "}
                      <a
                        href={lastSuccess.explorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-teal-400 hover:text-teal-300 mt-2"
                        data-testid="link-block-explorer"
                      >
                        {" "}
                        <ExternalLink className="w-3 h-3" /> Verify on Block Explorer
                      </a>{" "}
                    </div>{" "}
                  </div>
                )}
                {anchorMutation.isError && (
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                    {" "}
                    Failed to anchor evidence. Please try again.
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
            {/* How It Works */}
            <Card className="bg-card/50 backdrop-blur border-border/50">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Shield className="w-5 h-5 text-teal-400" /> How It Works
                </CardTitle>{" "}
                <CardDescription>Cryptographic evidence anchoring in 4 steps</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-6">
                  {" "}
                  <div className="flex gap-4">
                    {" "}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400 font-bold text-sm">
                      {" "}
                      1
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium mb-1">Hash Generation</h4>{" "}
                      <p className="text-sm text-muted-foreground">
                        Compliance data is cryptographically hashed using
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex gap-4">
                    {" "}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400 font-bold text-sm">
                      {" "}
                      2
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium mb-1">Transaction Signing</h4>{" "}
                      <p className="text-sm text-muted-foreground">
                        The hash is signed with our dedicated
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex gap-4">
                    {" "}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400 font-bold text-sm">
                      {" "}
                      3
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium mb-1">Block Confirmation</h4>{" "}
                      <p className="text-sm text-muted-foreground">
                        Miners/validators include the transaction in a
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex gap-4">
                    {" "}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400 font-bold text-sm">
                      {" "}
                      4
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium mb-1">Verification</h4>{" "}
                      <p className="text-sm text-muted-foreground">
                        Anyone can verify the evidence exists
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="mt-6 p-4 rounded-lg bg-muted/20 border border-border/50">
                  {" "}
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    {" "}
                    <Zap className="w-4 h-4 text-amber-400" /> Why Blockchain?
                  </h4>{" "}
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {" "}
                    <li>• Immutable - Cannot be altered after creation</li>{" "}
                    <li>• Timestamped - Cryptographic proof of when evidence existed</li>{" "}
                    <li>• Public - Auditors can independently verify</li>{" "}
                    <li>• Decentralized - No single point of failure</li>{" "}
                  </ul>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          {/* Recent Anchors */}
          {recentAnchors.length > 0 && (
            <Card className="bg-card/50 backdrop-blur border-border/50">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Clock className="w-5 h-5 text-teal-400" /> Recent Anchors (This Session)
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-3">
                  {" "}
                  {recentAnchors.map((anchor) => {
                    const network = NETWORK_INFO[anchor.network];
                    const evidenceType = EVIDENCE_TYPES.find(
                      (t) => t.value === anchor.evidenceType,
                    );
                    return (
                      <div
                        key={anchor.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border/50"
                      >
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <div
                            className={`w-2 h-2 rounded-full ${network?.color || "bg-gray-500"}`}
                          />{" "}
                          <div>
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <span className="font-medium text-sm">
                                {" "}
                                {evidenceType?.label || anchor.evidenceType}
                              </span>{" "}
                              <Badge variant="outline" className="text-xs">
                                {" "}
                                {network?.name || anchor.network}
                              </Badge>{" "}
                            </div>{" "}
                            <div className="text-xs text-muted-foreground">
                              {" "}
                              Block #{anchor.blockNumber} •{" "}
                              {new Date(anchor.timestamp).toLocaleTimeString()}
                            </div>{" "}
                          </div>{" "}
                        </div>{" "}
                        <a
                          href={anchor.explorerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-teal-400 hover:text-teal-300"
                        >
                          {" "}
                          <ExternalLink className="w-4 h-4" />{" "}
                        </a>{" "}
                      </div>
                    );
                  })}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          )}
          {/* CTA */}
          <div className="mt-12 text-center">
            {" "}
            <Card className="bg-gradient-to-br from-teal-500/10 to-cyan-500/10 border-teal-500/30 inline-block">
              {" "}
              <CardContent className="py-8 px-12">
                {" "}
                <div className="flex items-center justify-center gap-2 mb-4">
                  {" "}
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                    {" "}
                    <CheckCircle className="w-3 h-3 mr-1" /> Production Ready
                  </Badge>{" "}
                </div>{" "}
                <h3 className="text-2xl font-bold mb-2">Ready for Mainnet?</h3>{" "}
                <p className="text-muted-foreground mb-6 max-w-md">
                  Move from testnet demos to production
                </p>{" "}
                <div className="flex flex-wrap gap-4 justify-center">
                  {" "}
                  <Button asChild data-testid="button-request-mainnet-demo">
                    <a href="/request-demo?topic=mainnet-anchoring">Request Mainnet Demo</a>
                  </Button>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
