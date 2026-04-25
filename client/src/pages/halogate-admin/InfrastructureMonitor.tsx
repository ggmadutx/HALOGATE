import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Shield,
  Globe,
  Key,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  Trash2,
  Server,
  Activity,
  Lock,
  HardDrive,
  Mail,
  FolderOpen,
  Send,
  Brain,
  Zap,
  GitBranch,
  Radio,
  Bell,
  FileText,
  Eye,
  Search,
  ShieldCheck,
  BarChart3,
  Layers,
  MessageSquare,
  LayoutGrid,
  DollarSign,
  Database,
  LineChart,
  Wrench,
  as,
  ZapIcon,
  Users,
  Network,
  TrendingUp,
  LockIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface HealthStatus {
  initialized: boolean;
  region: string;
  error: string | null;
}

interface WebACL {
  name: string;
  id: string;
  arn: string;
}

interface Distribution {
  id: string;
  arn: string;
  domainName: string;
  status: string;
  comment: string;
}

interface SecretsHealth {
  status: "healthy" | "degraded" | "unhealthy";
  environment: string;
  awsConnected: boolean;
  lastCheck: string;
}

interface SecretsCacheStats {
  size: number;
  hits: number;
  misses: number;
  hitRate: number;
}

interface S3Status {
  initialized: boolean;
  hasCredentials: boolean;
  region: string | null;
  defaultBucket: string;
  operationsLogged: number;
}

interface S3Bucket {
  name: string;
  creationDate?: string;
  region: string;
}

interface SESStatus {
  initialized: boolean;
  hasCredentials: boolean;
  region: string | null;
  defaultFromEmail: string;
  operationsLogged: number;
}

interface SESIdentity {
  identity: string;
  type: "EMAIL_ADDRESS" | "DOMAIN";
  verified: boolean;
  dkimEnabled: boolean;
}

function StatusBadge({ status }: { status: "healthy" | "degraded" | "unhealthy" | boolean }) {
  if (status === true || status === "healthy") {
    return <Badge className="bg-green-500/20 text-green-600 border-green-500/30">Healthy</Badge>;
  }
  if (status === "degraded") {
    return <Badge className="bg-amber-500/20 text-amber-600 border-amber-500/30">Degraded</Badge>;
  }
  return <Badge className="bg-red-500/20 text-red-600 border-red-500/30">Unhealthy</Badge>;
}

function WAFSection() {
  const { toast } = useToast();

  const {
    data: health,
    isLoading: healthLoading,
    isError: healthError,
  } = useQuery<HealthStatus>({
    queryKey: ["/api/platform/waf/health"],
  });

  const {
    data: acls,
    isLoading: aclsLoading,
    refetch: refetchAcls,
  } = useQuery<WebACL[]>({
    queryKey: ["/api/platform/waf/acls"],
    enabled: health?.initialized === true,
  });

  const createAclMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/platform/waf/acls/create-default"),
    onSuccess: () => {
      toast({ title: "Web ACL Created", description: "Halogate WAF rules have been deployed" });
      refetchAcls();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create Web ACL",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (healthLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (healthError) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
        <AlertTriangle className="h-4 w-4 text-amber-500" /> Failed to load WAF status
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Shield className="h-5 w-5 text-primary" /> <CardTitle>AWS WAF Status</CardTitle>{" "}
            </div>{" "}
            <StatusBadge status={health?.initialized ? "healthy" : "unhealthy"} />{" "}
          </div>{" "}
          <CardDescription>Web Application Firewall for API protection</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-2 gap-4 text-sm mb-4">
            {" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Region:</span>{" "}
              <span className="ml-2 font-medium">{health?.region || "N/A"}</span>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Status:</span>{" "}
              <span className="ml-2 font-medium">
                {health?.initialized ? "Connected" : "Not Connected"}
              </span>{" "}
            </div>{" "}
          </div>{" "}
          {health?.error && (
            <Alert variant="destructive" className="mb-4">
              {" "}
              <AlertTriangle className="h-4 w-4" />{" "}
              <AlertDescription>{health.error}</AlertDescription>{" "}
            </Alert>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <CardTitle className="text-base">Web ACLs</CardTitle>{" "}
            <Button
              size="sm"
              onClick={() => createAclMutation.mutate()}
              disabled={createAclMutation.isPending || !health?.initialized}
              data-testid="button-create-waf-acl"
            >
              {" "}
              {createAclMutation.isPending ? (
                <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <Plus className="h-4 w-4 mr-1" />
              )}
              Create Default ACL
            </Button>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {aclsLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : acls && acls.length > 0 ? (
            <div className="space-y-2">
              {" "}
              {acls.map((acl) => (
                <div
                  key={acl.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  {" "}
                  <div>
                    {" "}
                    <div className="font-medium">{acl.name}</div>{" "}
                    <div className="text-xs text-muted-foreground truncate max-w-md">
                      {acl.arn}
                    </div>{" "}
                  </div>{" "}
                  <Badge variant="secondary">{acl.id}</Badge>{" "}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              {" "}
              <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" /> <p>No Web ACLs configured</p>{" "}
              <p className="text-xs mt-1">Click "Create Default ACL" to deploy WAF rules</p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-base">WAF Rules Summary</CardTitle>{" "}
          <CardDescription>Default Halogate WAF configuration</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {" "}
            <div className="flex items-center gap-2 p-2 border rounded-lg">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
              <span className="text-sm">AWS Managed Common Rules</span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2 p-2 border rounded-lg">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
              <span className="text-sm">SQL Injection Protection</span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2 p-2 border rounded-lg">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
              <span className="text-sm">Known Bad Inputs Blocking</span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2 p-2 border rounded-lg">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
              <span className="text-sm">Rate Limiting (2000 req/5min)</span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2 p-2 border rounded-lg">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
              <span className="text-sm">OFAC Geo-Blocking</span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2 p-2 border rounded-lg">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
              <span className="text-sm">Public Demos Allowlist</span>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

function CloudFrontSection() {
  const { toast } = useToast();
  const [originDomain, setOriginDomain] = useState("");

  const {
    data: health,
    isLoading: healthLoading,
    isError: healthError,
  } = useQuery<HealthStatus>({
    queryKey: ["/api/platform/cloudfront/health"],
  });

  const {
    data: distributions,
    isLoading: distLoading,
    refetch: refetchDist,
  } = useQuery<Distribution[]>({
    queryKey: ["/api/platform/cloudfront/distributions"],
    enabled: health?.initialized === true,
  });

  const createDistMutation = useMutation({
    mutationFn: (data: { originDomain: string }) =>
      apiRequest("POST", "/api/platform/cloudfront/distributions/create", data),
    onSuccess: () => {
      toast({
        title: "Distribution Created",
        description: "CloudFront CDN is being deployed (takes 15-20 minutes)",
      });
      refetchDist();
      setOriginDomain("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create distribution",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (healthLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (healthError) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
        <AlertTriangle className="h-4 w-4 text-amber-500" /> Failed to load CloudFront status
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Globe className="h-5 w-5 text-primary" />{" "}
              <CardTitle>AWS CloudFront Status</CardTitle>{" "}
            </div>{" "}
            <StatusBadge status={health?.initialized ? "healthy" : "unhealthy"} />{" "}
          </div>{" "}
          <CardDescription>Content Delivery Network for global performance</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-2 gap-4 text-sm mb-4">
            {" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Region:</span>{" "}
              <span className="ml-2 font-medium">
                {health?.region || "N/A"} (Edge: Global)
              </span>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Status:</span>{" "}
              <span className="ml-2 font-medium">
                {health?.initialized ? "Connected" : "Not Connected"}
              </span>{" "}
            </div>{" "}
          </div>{" "}
          {health?.error && (
            <Alert variant="destructive" className="mb-4">
              {" "}
              <AlertTriangle className="h-4 w-4" />{" "}
              <AlertDescription>{health.error}</AlertDescription>{" "}
            </Alert>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-base">Distributions</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {distLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : distributions && distributions.length > 0 ? (
            <div className="space-y-2">
              {" "}
              {distributions.map((dist) => (
                <div
                  key={dist.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  {" "}
                  <div>
                    {" "}
                    <div className="font-medium">{dist.domainName}</div>{" "}
                    <div className="text-xs text-muted-foreground">
                      {dist.comment || "No description"}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Badge variant={dist.status === "Deployed" ? "default" : "secondary"}>
                      {" "}
                      {dist.status}
                    </Badge>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {" "}
              <div className="text-center py-4 text-muted-foreground">
                {" "}
                <Globe className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
                <p>No CloudFront distributions</p>{" "}
              </div>{" "}
              <div className="border-t pt-4">
                {" "}
                <Label htmlFor="origin-domain">App Runner Domain</Label>{" "}
                <div className="flex gap-2 mt-1">
                  {" "}
                  <Input
                    id="origin-domain"
                    placeholder="e.g., abc123.us-east-1.awsapprunner.com"
                    value={originDomain}
                    onChange={(e) => setOriginDomain(e.target.value)}
                    data-testid="input-origin-domain"
                  />{" "}
                  <Button
                    onClick={() => createDistMutation.mutate({ originDomain })}
                    disabled={!originDomain || createDistMutation.isPending}
                    data-testid="button-create-distribution"
                  >
                    {" "}
                    {createDistMutation.isPending ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      "Create"
                    )}
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-base">CDN Benefits</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <Activity className="h-6 w-6 mx-auto mb-2 text-green-500" />{" "}
              <div className="font-medium">Edge Caching</div>{" "}
              <div className="text-xs text-muted-foreground">Cache static assets globally</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <Lock className="h-6 w-6 mx-auto mb-2 text-blue-500" />{" "}
              <div className="font-medium">DDoS Protection</div>{" "}
              <div className="text-xs text-muted-foreground">AWS Shield Standard included</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <Shield className="h-6 w-6 mx-auto mb-2 text-purple-500" />{" "}
              <div className="font-medium">WAF Integration</div>{" "}
              <div className="text-xs text-muted-foreground">Attach Web ACL for security</div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

function S3Section() {
  const { toast } = useToast();
  const [newBucketName, setNewBucketName] = useState("");

  const {
    data: status,
    isLoading: statusLoading,
    isError: statusError,
  } = useQuery<S3Status>({
    queryKey: ["/api/platform/aws-s3/status"],
  });

  const {
    data: buckets,
    isLoading: bucketsLoading,
    refetch: refetchBuckets,
  } = useQuery<S3Bucket[]>({
    queryKey: ["/api/platform/aws-s3/buckets"],
    enabled: status?.initialized === true,
  });

  const createBucketMutation = useMutation({
    mutationFn: (bucketName: string) =>
      apiRequest("POST", "/api/platform/aws-s3/buckets", { bucketName, enableVersioning: true }),
    onSuccess: () => {
      toast({ title: "Bucket Created", description: "S3 bucket created successfully" });
      refetchBuckets();
      setNewBucketName("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create bucket",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (statusLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (statusError) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
        <AlertTriangle className="h-4 w-4 text-amber-500" /> Failed to load S3 status
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <HardDrive className="h-5 w-5 text-primary" />{" "}
              <CardTitle>AWS S3 Status</CardTitle>{" "}
            </div>{" "}
            <StatusBadge status={status?.initialized ? "healthy" : "unhealthy"} />{" "}
          </div>{" "}
          <CardDescription>Object storage for documents, exports</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-2 gap-4 text-sm mb-4">
            {" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Region:</span>{" "}
              <span className="ml-2 font-medium">{status?.region || "N/A"}</span>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Status:</span>{" "}
              <span className="ml-2 font-medium">
                {status?.initialized ? "Connected" : "Not Connected"}
              </span>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Default Bucket:</span>{" "}
              <span className="ml-2 font-medium">{status?.defaultBucket || "N/A"}</span>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Operations Logged:</span>{" "}
              <span className="ml-2 font-medium">{status?.operationsLogged || 0}</span>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <CardTitle className="text-base">S3 Buckets</CardTitle>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {bucketsLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : buckets && buckets.length > 0 ? (
            <div className="space-y-2">
              {" "}
              {buckets.map((bucket) => (
                <div
                  key={bucket.name}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <FolderOpen className="h-4 w-4 text-muted-foreground" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium">{bucket.name}</div>{" "}
                      <div className="text-xs text-muted-foreground">
                        {" "}
                        Created:{" "}
                        {bucket.creationDate
                          ? new Date(bucket.creationDate).toLocaleDateString()
                          : "Unknown"}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Badge variant="secondary">{bucket.region}</Badge>{" "}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {" "}
              <div className="text-center py-4 text-muted-foreground">
                {" "}
                <FolderOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
                <p>No S3 buckets found</p>{" "}
              </div>{" "}
              {status?.initialized && (
                <div className="border-t pt-4">
                  {" "}
                  <Label htmlFor="bucket-name">Create New Bucket</Label>{" "}
                  <div className="flex gap-2 mt-1">
                    {" "}
                    <Input
                      id="bucket-name"
                      placeholder="e.g., halogate-production-docs"
                      value={newBucketName}
                      onChange={(e) => setNewBucketName(e.target.value)}
                      data-testid="input-bucket-name"
                    />{" "}
                    <Button
                      onClick={() => createBucketMutation.mutate(newBucketName)}
                      disabled={!newBucketName || createBucketMutation.isPending}
                      data-testid="button-create-bucket"
                    >
                      {" "}
                      {createBucketMutation.isPending ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </Button>{" "}
                  </div>{" "}
                </div>
              )}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-base">Storage Use Cases</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <FolderOpen className="h-6 w-6 mx-auto mb-2 text-blue-500" />{" "}
              <div className="font-medium">Audit Exports</div>{" "}
              <div className="text-xs text-muted-foreground">Controls, policies, evidence</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <Activity className="h-6 w-6 mx-auto mb-2 text-green-500" />{" "}
              <div className="font-medium">Compliance Reports</div>{" "}
              <div className="text-xs text-muted-foreground">PDF and iXBRL reports</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <Lock className="h-6 w-6 mx-auto mb-2 text-purple-500" />{" "}
              <div className="font-medium">Evidence Library</div>{" "}
              <div className="text-xs text-muted-foreground">Tenant-isolated storage</div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

function SESSection() {
  const { toast } = useToast();
  const [newIdentity, setNewIdentity] = useState("");

  const {
    data: status,
    isLoading: statusLoading,
    isError: statusError,
  } = useQuery<SESStatus>({
    queryKey: ["/api/platform/aws-ses/status"],
  });

  const {
    data: identities,
    isLoading: identitiesLoading,
    refetch: refetchIdentities,
  } = useQuery<SESIdentity[]>({
    queryKey: ["/api/platform/aws-ses/identities"],
    enabled: status?.initialized === true,
  });

  const createIdentityMutation = useMutation({
    mutationFn: (identity: string) =>
      apiRequest("POST", "/api/platform/aws-ses/identities", { identity }),
    onSuccess: () => {
      toast({ title: "Identity Created", description: "Email identity has been added" });
      refetchIdentities();
      setNewIdentity("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create identity",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (statusLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (statusError) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
        <AlertTriangle className="h-4 w-4 text-amber-500" /> Failed to load SES status
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Mail className="h-5 w-5 text-primary" /> <CardTitle>AWS SES Status</CardTitle>{" "}
            </div>{" "}
            <StatusBadge status={status?.initialized ? "healthy" : "unhealthy"} />{" "}
          </div>{" "}
          <CardDescription>Email service for notifications</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-2 gap-4 text-sm mb-4">
            {" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Region:</span>{" "}
              <span className="ml-2 font-medium">{status?.region || "N/A"}</span>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Status:</span>{" "}
              <span className="ml-2 font-medium">
                {status?.initialized ? "Connected" : "Not Connected"}
              </span>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Default From:</span>{" "}
              <span className="ml-2 font-medium">{status?.defaultFromEmail || "N/A"}</span>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Emails Sent:</span>{" "}
              <span className="ml-2 font-medium">{status?.operationsLogged || 0}</span>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <CardTitle className="text-base">Email Identities</CardTitle>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {identitiesLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : identities && identities.length > 0 ? (
            <div className="space-y-2">
              {" "}
              {identities.map((identity) => (
                <div
                  key={identity.identity}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Mail className="h-4 w-4 text-muted-foreground" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium">{identity.identity}</div>{" "}
                      <div className="text-xs text-muted-foreground">
                        {" "}
                        Type: {identity.type === "DOMAIN" ? "Domain" : "Email"}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    {identity.verified ? (
                      <Badge className="bg-green-500/20 text-green-600">Verified</Badge>
                    ) : (
                      <Badge className="bg-amber-500/20 text-amber-600">Pending</Badge>
                    )}
                    {identity.dkimEnabled && <Badge variant="outline">DKIM</Badge>}
                  </div>{" "}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {" "}
              <div className="text-center py-4 text-muted-foreground">
                {" "}
                <Mail className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
                <p>No email identities configured</p>{" "}
              </div>{" "}
              {status?.initialized && (
                <div className="border-t pt-4">
                  {" "}
                  <Label htmlFor="email-identity">Add Email or Domain</Label>{" "}
                  <div className="flex gap-2 mt-1">
                    {" "}
                    <Input
                      id="email-identity"
                      placeholder="e.g., noreply@halogate.io or halogate.io"
                      value={newIdentity}
                      onChange={(e) => setNewIdentity(e.target.value)}
                      data-testid="input-email-identity"
                    />{" "}
                    <Button
                      onClick={() => createIdentityMutation.mutate(newIdentity)}
                      disabled={!newIdentity || createIdentityMutation.isPending}
                      data-testid="button-create-identity"
                    >
                      {" "}
                      {createIdentityMutation.isPending ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </Button>{" "}
                  </div>{" "}
                </div>
              )}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-base">Email Use Cases</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <Send className="h-6 w-6 mx-auto mb-2 text-blue-500" />{" "}
              <div className="font-medium">DSAR Notifications</div>{" "}
              <div className="text-xs text-muted-foreground">Request confirmations</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <AlertTriangle className="h-6 w-6 mx-auto mb-2 text-red-500" />{" "}
              <div className="font-medium">Breach Alerts</div>{" "}
              <div className="text-xs text-muted-foreground">Incident notifications</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <Shield className="h-6 w-6 mx-auto mb-2 text-purple-500" />{" "}
              <div className="font-medium">Compliance Updates</div>{" "}
              <div className="text-xs text-muted-foreground">Framework alerts</div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

function SecretsSection() {
  const { toast } = useToast();

  const {
    data: health,
    isLoading: healthLoading,
    isError: healthError,
  } = useQuery<SecretsHealth>({
    queryKey: ["/api/platform/secrets/health"],
  });

  const {
    data: cacheStats,
    isLoading: cacheLoading,
    refetch: refetchCache,
  } = useQuery<SecretsCacheStats>({
    queryKey: ["/api/platform/secrets/cache"],
  });

  const invalidateMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/platform/secrets/cache/invalidate", {}),
    onSuccess: () => {
      toast({ title: "Cache Invalidated", description: "Secrets cache has been cleared" });
      refetchCache();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to invalidate cache",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (healthLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (healthError) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
        <AlertTriangle className="h-4 w-4 text-amber-500" /> Failed to load Secrets Manager status
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Key className="h-5 w-5 text-primary" />{" "}
              <CardTitle>AWS Secrets Manager Status</CardTitle>{" "}
            </div>{" "}
            <StatusBadge status={health?.status || "unhealthy"} />{" "}
          </div>{" "}
          <CardDescription>Centralized secret management with caching</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-2 gap-4 text-sm">
            {" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Environment:</span>{" "}
              <span className="ml-2 font-medium">{health?.environment || "N/A"}</span>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">AWS Connected:</span>{" "}
              <span className="ml-2">
                {" "}
                {health?.awsConnected ? (
                  <CheckCircle2 className="h-4 w-4 inline text-green-500" />
                ) : (
                  <XCircle className="h-4 w-4 inline text-amber-500" />
                )}
              </span>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Last Check:</span>{" "}
              <span className="ml-2 font-medium">
                {" "}
                {health?.lastCheck ? new Date(health.lastCheck).toLocaleTimeString() : "N/A"}
              </span>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <CardTitle className="text-base">Cache Statistics</CardTitle>{" "}
            <Button
              size="sm"
              variant="outline"
              onClick={() => invalidateMutation.mutate()}
              disabled={invalidateMutation.isPending}
              data-testid="button-invalidate-secrets-cache"
            >
              {" "}
              {invalidateMutation.isPending ? (
                <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4 mr-1" />
              )}
              Clear Cache
            </Button>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {cacheLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : (
            <div className="grid grid-cols-4 gap-4 text-center">
              {" "}
              <div className="p-3 border rounded-lg">
                {" "}
                <div className="text-2xl font-bold">{cacheStats?.size || 0}</div>{" "}
                <div className="text-xs text-muted-foreground">Cached Items</div>{" "}
              </div>{" "}
              <div className="p-3 border rounded-lg">
                {" "}
                <div className="text-2xl font-bold text-green-600">
                  {cacheStats?.hits || 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">Cache Hits</div>{" "}
              </div>{" "}
              <div className="p-3 border rounded-lg">
                {" "}
                <div className="text-2xl font-bold text-amber-600">
                  {cacheStats?.misses || 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">Cache Misses</div>{" "}
              </div>{" "}
              <div className="p-3 border rounded-lg">
                {" "}
                <div className="text-2xl font-bold text-blue-600">
                  {" "}
                  {cacheStats?.hitRate ? `${(cacheStats.hitRate * 100).toFixed(1)}%` : "0%"}
                </div>{" "}
                <div className="text-xs text-muted-foreground">Hit Rate</div>{" "}
              </div>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-base">Configuration</CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="space-y-2 text-sm">
            {" "}
            <div className="flex justify-between p-2 border rounded-lg">
              {" "}
              <span className="text-muted-foreground">Cache TTL</span>{" "}
              <span className="font-medium">5 minutes</span>{" "}
            </div>{" "}
            <div className="flex justify-between p-2 border rounded-lg">
              {" "}
              <span className="text-muted-foreground">Fallback Mode</span>{" "}
              <span className="font-medium">Environment Variables</span>{" "}
            </div>{" "}
            <div className="flex justify-between p-2 border rounded-lg">
              {" "}
              <span className="text-muted-foreground">Auto-Refresh</span>{" "}
              <span className="font-medium">On Cache Miss</span>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

interface AWSService {
  name: string;
  icon: React.ReactNode;
  status: "connected" | "pending";
  monthlyCost: string;
  freeTier?: string;
}

function ServiceItem({ service }: { service: AWSService }) {
  const serviceId = service.name.toLowerCase().replace(/\s+/g, "-");
  return (
    <div
      className="flex items-center justify-between p-2 border rounded-lg"
      data-testid={`service-item-${serviceId}`}
    >
      {" "}
      <div className="flex items-center gap-2">
        {" "}
        <div className="flex-shrink-0 w-5 h-5 text-muted-foreground"> {service.icon}</div>{" "}
        <span className="text-sm font-medium" data-testid={`service-name-${serviceId}`}>
          {service.name}
        </span>{" "}
        <div
          className={`w-2 h-2 rounded-full ${service.status === "connected" ? "bg-green-500" : "bg-gray-400"}`}
          data-testid={`service-status-${serviceId}`}
          aria-label={service.status === "connected" ? "Connected" : "Pending setup"}
        />{" "}
      </div>{" "}
      <div className="flex items-center gap-2">
        {" "}
        {service.freeTier && (
          <Badge
            variant="outline"
            className="text-xs"
            data-testid={`service-freetier-${serviceId}`}
          >
            {service.freeTier}
          </Badge>
        )}
        <span className="text-xs text-muted-foreground" data-testid={`service-cost-${serviceId}`}>
          {service.monthlyCost}
        </span>{" "}
      </div>{" "}
    </div>
  );
}

function AWSServicesOverview() {
  // Security (8 services)
  const securityServices: AWSService[] = [
    {
      name: "Macie",
      icon: <Search className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$15-30/mo",
      freeTier: "1GB free",
    },
    {
      name: "GuardDuty",
      icon: <ShieldCheck className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$15-40/mo",
      freeTier: "30 days free",
    },
    {
      name: "Security Hub",
      icon: <Layers className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$10-25/mo",
      freeTier: "30 days free",
    },
    {
      name: "Config",
      icon: <BarChart3 className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$3-8/mo",
    },
    {
      name: "Inspector",
      icon: <Eye className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$5-15/mo",
      freeTier: "15 days free",
    },
    {
      name: "WAF",
      icon: <ShieldCheck className="h-4 w-4" />,
      status: "connected",
      monthlyCost: "$5-20/mo",
    },
    {
      name: "KMS",
      icon: <ShieldCheck className="h-4 w-4" />,
      status: "connected",
      monthlyCost: "$1-5/mo",
    },
    {
      name: "Secrets Manager",
      icon: <ShieldCheck className="h-4 w-4" />,
      status: "connected",
      monthlyCost: "$0.40-2/mo",
    },
  ];

  // Compliance & Audit (3 services)
  const complianceServices: AWSService[] = [
    {
      name: "CloudTrail",
      icon: <Activity className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$2-10/mo",
      freeTier: "90 days free",
    },
    {
      name: "Audit Manager",
      icon: <BarChart3 className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$3-15/mo",
    },
    {
      name: "Artifact",
      icon: <FileText className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "Free",
    },
  ];

  // AI/ML (1 service)
  const aimlServices: AWSService[] = [
    {
      name: "Bedrock",
      icon: <Brain className="h-4 w-4" />,
      status: "connected",
      monthlyCost: "$15-40/mo",
    },
  ];

  // Infrastructure (4 services)
  const infrastructureServices: AWSService[] = [
    {
      name: "S3",
      icon: <Database className="h-4 w-4" />,
      status: "connected",
      monthlyCost: "$5-25/mo",
    },
    {
      name: "SES",
      icon: <Bell className="h-4 w-4" />,
      status: "connected",
      monthlyCost: "$0.10-3/mo",
    },
    {
      name: "EventBridge",
      icon: <Radio className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$0.50-1/mo",
      freeTier: "Free tier",
    },
    {
      name: "Cognito",
      icon: <Users className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$0-5/mo",
      freeTier: "50K MAUs free",
    },
  ];

  // Networking & CDN (1 service)
  const networkingServices: AWSService[] = [
    {
      name: "CloudFront",
      icon: <Globe className="h-4 w-4" />,
      status: "connected",
      monthlyCost: "$5-10/mo",
      freeTier: "1TB free",
    },
  ];

  // Governance & Multi-Account (4 services)
  const governanceServices: AWSService[] = [
    {
      name: "Organizations",
      icon: <Layers className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "Free",
    },
    {
      name: "Control Tower",
      icon: <Layers className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$5-30/mo",
    },
    {
      name: "IAM Identity Center",
      icon: <Users className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "Free",
    },
    {
      name: "Nitro Enclaves",
      icon: <LockIcon className="h-4 w-4" />,
      status: "pending",
      monthlyCost: "$50-200/mo",
    },
  ];

  return (
    <div className="space-y-4" data-testid="aws-services-overview">
      {" "}
      {/* AWS Startups Program Banner */}
      <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-base text-blue-900 dark:text-blue-100">
            AWS Startups Program
          </CardTitle>{" "}
          <CardDescription className="text-blue-800 dark:text-blue-300">
            Get $1K-$1M in AWS credits
          </CardDescription>{" "}
        </CardHeader>{" "}
      </Card>{" "}
      {/* Service Count Summary */}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Server className="h-5 w-5 text-green-500" />{" "}
              <CardTitle className="text-base">Service Overview</CardTitle>{" "}
            </div>{" "}
            <Badge
              className="bg-green-500/20 text-green-600 border-green-500/30"
              data-testid="badge-total-services"
            >
              21 Services
            </Badge>{" "}
          </div>{" "}
          <CardDescription>Complete AWS infrastructure with full AWS</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <div className="text-2xl font-bold text-red-600">8</div>{" "}
              <div className="text-xs text-muted-foreground">Security</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <div className="text-2xl font-bold text-emerald-600">3</div>{" "}
              <div className="text-xs text-muted-foreground">Compliance & Audit</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <div className="text-2xl font-bold text-purple-600">1</div>{" "}
              <div className="text-xs text-muted-foreground">AI/ML</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <div className="text-2xl font-bold text-blue-600">4</div>{" "}
              <div className="text-xs text-muted-foreground">Infrastructure</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <div className="text-2xl font-bold text-slate-600">1</div>{" "}
              <div className="text-xs text-muted-foreground">Networking & CDN</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center">
              {" "}
              <div className="text-2xl font-bold text-indigo-600">4</div>{" "}
              <div className="text-xs text-muted-foreground">Governance</div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {/* Security */}
      <Card data-testid="card-security-services">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Shield className="h-5 w-5 text-red-500" />{" "}
              <CardTitle className="text-base">Security (8 services)</CardTitle>{" "}
            </div>{" "}
            <Badge
              className="bg-red-500/20 text-red-600 border-red-500/30"
              data-testid="badge-security-cost"
            >
              $54-188/mo
            </Badge>{" "}
          </div>{" "}
          <CardDescription>Threat detection, encryption, key management</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {" "}
            {securityServices.map((service) => (
              <ServiceItem key={service.name} service={service} />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {/* Compliance & Audit */}
      <Card data-testid="card-compliance-services">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <BarChart3 className="h-5 w-5 text-emerald-500" />{" "}
              <CardTitle className="text-base">Compliance & Audit (3 services)</CardTitle>{" "}
            </div>{" "}
            <Badge
              className="bg-emerald-500/20 text-emerald-600 border-emerald-500/30"
              data-testid="badge-compliance-cost"
            >
              $7-35/mo
            </Badge>{" "}
          </div>{" "}
          <CardDescription>Audit trails, audit automation, compliance reports</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {" "}
            {complianceServices.map((service) => (
              <ServiceItem key={service.name} service={service} />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {/* AI/ML */}
      <Card data-testid="card-aiml-services">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Brain className="h-5 w-5 text-purple-500" />{" "}
              <CardTitle className="text-base">AI/ML (1 service)</CardTitle>{" "}
            </div>{" "}
            <Badge
              className="bg-purple-500/20 text-purple-600 border-purple-500/30"
              data-testid="badge-aiml-cost"
            >
              $15-40/mo
            </Badge>{" "}
          </div>{" "}
          <CardDescription>Generative AI foundation models for Griot</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 gap-2">
            {" "}
            {aimlServices.map((service) => (
              <ServiceItem key={service.name} service={service} />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {/* Infrastructure */}
      <Card data-testid="card-infrastructure-services">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Server className="h-5 w-5 text-blue-500" />{" "}
              <CardTitle className="text-base">Infrastructure (4 services)</CardTitle>{" "}
            </div>{" "}
            <Badge
              className="bg-blue-500/20 text-blue-600 border-blue-500/30"
              data-testid="badge-infrastructure-cost"
            >
              $5-35/mo
            </Badge>{" "}
          </div>{" "}
          <CardDescription>Storage, email, identity, event triggers</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {" "}
            {infrastructureServices.map((service) => (
              <ServiceItem key={service.name} service={service} />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {/* Networking & CDN */}
      <Card data-testid="card-networking-services">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Globe className="h-5 w-5 text-slate-500" />{" "}
              <CardTitle className="text-base">Networking & CDN (1 service)</CardTitle>{" "}
            </div>{" "}
            <Badge
              className="bg-slate-500/20 text-slate-600 border-slate-500/30"
              data-testid="badge-networking-cost"
            >
              $5-10/mo
            </Badge>{" "}
          </div>{" "}
          <CardDescription>Global content delivery via CloudFront</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 gap-2">
            {" "}
            {networkingServices.map((service) => (
              <ServiceItem key={service.name} service={service} />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {/* Governance & Multi-Account */}
      <Card data-testid="card-governance-services">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Layers className="h-5 w-5 text-indigo-500" />{" "}
              <CardTitle className="text-base">
                Governance & Multi-Account (4 services)
              </CardTitle>{" "}
            </div>{" "}
            <Badge
              className="bg-indigo-500/20 text-indigo-600 border-indigo-500/30"
              data-testid="badge-governance-cost"
            >
              $55-230/mo
            </Badge>{" "}
          </div>{" "}
          <CardDescription>
            Multi-account governance, SSO, confidential compute
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {" "}
            {governanceServices.map((service) => (
              <ServiceItem key={service.name} service={service} />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {/* Cost Summary by Tier */}
      <Card data-testid="card-cost-summary">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <DollarSign className="h-5 w-5 text-green-500" />{" "}
              <CardTitle className="text-base">Cost Summary by Tier</CardTitle>{" "}
            </div>{" "}
          </div>{" "}
          <CardDescription>Estimated monthly costs covered by AWS</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {" "}
            <div className="p-3 border rounded-lg text-center" data-testid="cost-tier-startup">
              {" "}
              <div className="text-lg font-bold text-green-600" data-testid="cost-value-startup">
                $100/mo
              </div>{" "}
              <div className="text-xs text-muted-foreground">Startup</div>{" "}
              <div className="text-xs text-muted-foreground mt-1">1-5 users</div>{" "}
              <div className="text-xs text-green-600 mt-2 font-medium">Covered 10+ years</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center" data-testid="cost-tier-growth">
              {" "}
              <div className="text-lg font-bold text-blue-600" data-testid="cost-value-growth">
                $250/mo
              </div>{" "}
              <div className="text-xs text-muted-foreground">Growth</div>{" "}
              <div className="text-xs text-muted-foreground mt-1">5-25 users</div>{" "}
              <div className="text-xs text-blue-600 mt-2 font-medium">Covered 4+ years</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center" data-testid="cost-tier-scale">
              {" "}
              <div className="text-lg font-bold text-purple-600" data-testid="cost-value-scale">
                $450/mo
              </div>{" "}
              <div className="text-xs text-muted-foreground">Scale</div>{" "}
              <div className="text-xs text-muted-foreground mt-1">25-100 users</div>{" "}
              <div className="text-xs text-purple-600 mt-2 font-medium">Covered 2+ years</div>{" "}
            </div>{" "}
            <div className="p-3 border rounded-lg text-center" data-testid="cost-tier-enterprise">
              {" "}
              <div className="text-lg font-bold text-amber-600" data-testid="cost-value-enterprise">
                $750+/mo
              </div>{" "}
              <div className="text-xs text-muted-foreground">Enterprise</div>{" "}
              <div className="text-xs text-muted-foreground mt-1">100+ users</div>{" "}
              <div className="text-xs text-amber-600 mt-2 font-medium">Full $1M coverage</div>{" "}
            </div>{" "}
          </div>{" "}
          <div className="border-t pt-4 mt-4">
            {" "}
            <p className="text-xs text-muted-foreground mb-3">
              {" "}
              <span className="font-semibold">AWS Startups Program:</span> Get $1K-$1M in AWS
              credits covering 2-5+ years of full infrastructure costs. No management overhead,
              fully automated scaling.
            </p>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

export default function InfrastructureMonitor() {
  return (
    <div className="p-6 max-w-6xl mx-auto">
      {" "}
      <div className="mb-6">
        {" "}
        <h1 className="text-2xl font-bold flex items-center gap-2">
          {" "}
          <Server className="h-6 w-6" /> AWS Infrastructure Monitor
        </h1>{" "}
        <p className="text-muted-foreground mt-1">
          Manage all 21 AWS services across 6 categories
        </p>{" "}
      </div>{" "}
      <Tabs defaultValue="overview" className="space-y-4">
        {" "}
        <TabsList className="grid w-full grid-cols-6">
          {" "}
          <TabsTrigger
            value="overview"
            className="flex items-center gap-2"
            data-testid="tab-overview"
          >
            {" "}
            <LayoutGrid className="h-4 w-4" /> Overview
          </TabsTrigger>{" "}
          <TabsTrigger value="waf" className="flex items-center gap-2" data-testid="tab-waf">
            {" "}
            <Shield className="h-4 w-4" /> WAF
          </TabsTrigger>{" "}
          <TabsTrigger
            value="cloudfront"
            className="flex items-center gap-2"
            data-testid="tab-cloudfront"
          >
            {" "}
            <Globe className="h-4 w-4" /> CDN
          </TabsTrigger>{" "}
          <TabsTrigger value="s3" className="flex items-center gap-2" data-testid="tab-s3">
            {" "}
            <HardDrive className="h-4 w-4" /> S3
          </TabsTrigger>{" "}
          <TabsTrigger value="ses" className="flex items-center gap-2" data-testid="tab-ses">
            {" "}
            <Mail className="h-4 w-4" /> SES
          </TabsTrigger>{" "}
          <TabsTrigger
            value="secrets"
            className="flex items-center gap-2"
            data-testid="tab-secrets"
          >
            {" "}
            <Key className="h-4 w-4" /> Secrets
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="overview">
          {" "}
          <AWSServicesOverview />{" "}
        </TabsContent>{" "}
        <TabsContent value="waf">
          {" "}
          <WAFSection />{" "}
        </TabsContent>{" "}
        <TabsContent value="cloudfront">
          {" "}
          <CloudFrontSection />{" "}
        </TabsContent>{" "}
        <TabsContent value="s3">
          {" "}
          <S3Section />{" "}
        </TabsContent>{" "}
        <TabsContent value="ses">
          {" "}
          <SESSection />{" "}
        </TabsContent>{" "}
        <TabsContent value="secrets">
          {" "}
          <SecretsSection />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
