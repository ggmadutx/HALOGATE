import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Fingerprint,
  Shield,
  CheckCircle,
  Key,
  Users,
  Clock,
  AlertCircle,
  Globe,
} from "lucide-react";
import { format } from "date-fns";

interface ZKProvider {
  id: string;
  name: string;
  type: "identity" | "credential" | "age" | "location";
  status: "active" | "pending" | "inactive";
  attestationsCount: number;
  successRate: number;
  lastSyncAt: string | null;
  supportedChains: string[];
}

interface ZKAttestation {
  id: string;
  providerId: string;
  providerName: string;
  type: "kyc" | "age" | "residency" | "accreditation" | "sanctions";
  status: "pending" | "verified" | "rejected" | "expired";
  walletAddress: string;
  createdAt: string;
  verifiedAt: string | null;
  expiresAt: string | null;
  proofHash: string;
}

interface ZKStats {
  providersIntegrated: number;
  activeAttestations: number;
  verifiedUsers: number;
  privacyScore: number;
}

const statusColors = {
  active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  inactive: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  verified: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  expired: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
};

const typeColors = {
  kyc: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  age: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  residency: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  accreditation: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  sanctions: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const providerTypeIcons = {
  identity: Fingerprint,
  credential: Key,
  age: Users,
  location: Globe,
};

export default function ZKAttestation() {
  const [activeTab, setActiveTab] = useState("providers");

  const {
    data: providersData,
    isLoading: isLoadingProviders,
    isError: isErrorProviders,
  } = useQuery<{
    providers: ZKProvider[];
    stats: ZKStats;
  }>({
    queryKey: ["/api/zk/providers"],
  });

  const {
    data: attestationsData,
    isLoading: isLoadingAttestations,
    isError: isErrorAttestations,
  } = useQuery<{
    attestations: ZKAttestation[];
  }>({
    queryKey: ["/api/zk/attestations"],
  });

  const providers = providersData?.providers ?? [];
  const stats = providersData?.stats ?? {
    providersIntegrated: 0,
    activeAttestations: 0,
    verifiedUsers: 0,
    privacyScore: 0,
  };
  const attestations = attestationsData?.attestations ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-zk-attestation">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-zk-attestation"
        >
          {" "}
          <Fingerprint className="h-8 w-8 text-primary" /> Zero-Knowledge KYC Attestations
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-zk-attestation">
          Privacy-preserving identity verification using zero-knowledge proofs
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-providers">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Providers Integrated</p>{" "}
                <p className="text-3xl font-bold">{stats.providersIntegrated}</p>{" "}
              </div>{" "}
              <Key className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-active-attestations">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Attestations</p>{" "}
                <p className="text-3xl font-bold">
                  {stats.activeAttestations.toLocaleString()}
                </p>{" "}
              </div>{" "}
              <Shield className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-verified-users">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Verified Users</p>{" "}
                <p className="text-3xl font-bold">{stats.verifiedUsers.toLocaleString()}</p>{" "}
              </div>{" "}
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-privacy-score">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Privacy Score</p>{" "}
                <p className="text-3xl font-bold">{stats.privacyScore}%</p>{" "}
              </div>{" "}
              <Fingerprint className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-zk">
          {" "}
          <TabsTrigger value="providers" data-testid="tab-providers">
            {" "}
            <Key className="h-4 w-4 mr-2" /> Providers
          </TabsTrigger>{" "}
          <TabsTrigger value="attestations" data-testid="tab-attestations">
            {" "}
            <Shield className="h-4 w-4 mr-2" /> Attestations
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="providers" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Key className="h-5 w-5" /> ZK Attestation Providers
              </CardTitle>{" "}
              <CardDescription>Integrated zero-knowledge proof providers</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingProviders ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : providers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Key className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No providers integrated</p>{" "}
                  <p className="text-xs mt-1">
                    Connect ZK providers to enable privacy-preserving verification
                  </p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {providers.map((provider) => {
                      const TypeIcon = providerTypeIcons[provider.type];
                      return (
                        <div
                          key={provider.id}
                          className="p-4 rounded-md border"
                          data-testid={`provider-${provider.id}`}
                        >
                          {" "}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <div className="p-2 rounded-md bg-muted">
                                {" "}
                                <TypeIcon className="h-5 w-5" />{" "}
                              </div>{" "}
                              <div>
                                {" "}
                                <p className="font-medium">{provider.name}</p>{" "}
                                <p className="text-xs text-muted-foreground capitalize">
                                  {" "}
                                  {provider.type} verification
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            <Badge className={statusColors[provider.status]} variant="outline">
                              {" "}
                              {provider.status}
                            </Badge>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            {" "}
                            <span className="flex items-center gap-1">
                              {" "}
                              <CheckCircle className="h-3 w-3" /> {provider.attestationsCount}{" "}
                              attestations
                            </span>{" "}
                            <span className="flex items-center gap-1">
                              {" "}
                              <Shield className="h-3 w-3" /> {provider.successRate}% success
                            </span>{" "}
                            <span className="flex items-center gap-1">
                              {" "}
                              <Clock className="h-3 w-3" />{" "}
                              {provider.lastSyncAt
                                ? `Synced ${format(new Date(provider.lastSyncAt), "MMM d, HH:mm")}`
                                : "Never synced"}
                            </span>{" "}
                          </div>{" "}
                          <div className="flex flex-wrap gap-1 mt-2">
                            {" "}
                            {provider.supportedChains.map((chain) => (
                              <Badge key={chain} variant="secondary" className="text-xs">
                                {" "}
                                {chain}
                              </Badge>
                            ))}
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
        <TabsContent value="attestations" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5" /> Attestation Requests
              </CardTitle>{" "}
              <CardDescription>Zero-knowledge proof verification requests</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingAttestations ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : attestations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Shield className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No attestation requests</p>{" "}
                  <p className="text-xs mt-1">Attestation requests will appear here</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {attestations.map((attestation) => (
                      <div
                        key={attestation.id}
                        className="p-4 rounded-md border"
                        data-testid={`attestation-${attestation.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Fingerprint className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium font-mono text-sm">
                                {" "}
                                {attestation.walletAddress.slice(0, 10)}...
                                {attestation.walletAddress.slice(-8)}
                              </p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                via {attestation.providerName}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Badge className={typeColors[attestation.type]} variant="outline">
                              {" "}
                              {attestation.type}
                            </Badge>{" "}
                            <Badge className={statusColors[attestation.status]} variant="outline">
                              {" "}
                              {attestation.status}
                            </Badge>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                          {" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            <Clock className="h-3 w-3" /> Created{" "}
                            {format(new Date(attestation.createdAt), "MMM d, yyyy")}
                          </span>{" "}
                          {attestation.verifiedAt && (
                            <span className="flex items-center gap-1">
                              {" "}
                              <CheckCircle className="h-3 w-3 text-green-500" /> Verified{" "}
                              {format(new Date(attestation.verifiedAt), "MMM d, yyyy")}
                            </span>
                          )}
                          {attestation.expiresAt && (
                            <span className="flex items-center gap-1">
                              {" "}
                              <AlertCircle className="h-3 w-3 text-orange-500" /> Expires{" "}
                              {format(new Date(attestation.expiresAt), "MMM d, yyyy")}
                            </span>
                          )}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground font-mono">
                          {" "}
                          Proof: {attestation.proofHash.slice(0, 20)}...
                        </p>{" "}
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
