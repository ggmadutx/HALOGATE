import { useState, Fragment } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Shield,
  Users,
  Key,
  Clock,
  Building2,
  Server,
  Handshake,
  ArrowRight,
  UserCog,
  CheckCircle,
  XCircle,
  Eye,
  AlertTriangle,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User, AuditLog } from "@shared/schema";
import { ROLE_ACCESS_MATRIX, FEATURE_KEYS, type AllRole, type FeatureKey } from "@shared/roleAccessMatrix";

const ROLE_COLORS: Record<string, string> = {
  admin: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  compliance_officer: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  dpo: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
  privacy_manager: "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400",
  privacy_analyst: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400",
  security_architect: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  data_steward: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400",
  executive_sponsor: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  auditor: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  viewer: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  halogate_admin: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  halogate_support: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  reseller: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400",
};

const FEATURE_LABELS: Record<FeatureKey, string> = {
  executive_dashboard: "Executive Dashboard",
  reports_analytics: "Reports & Analytics",
  dsar_management: "DSAR Management",
  consent_management: "Consent Management",
  data_inventory: "Data Inventory",
  data_discovery: "Data Discovery",
  privacy_assessments: "Privacy Assessments",
  ropa: "RoPA",
  legal_basis: "Legal Basis",
  incident_response: "Incident Response",
  policy_management: "Policy Management",
  compliance_frameworks: "Compliance Frameworks",
  gap_analysis: "Gap Analysis",
  training: "Training Portal",
  evidence_library: "Evidence Library",
  audit_center: "Audit Center",
  certifications: "Certifications",
  technical_security: "Technical Security",
  key_management: "Key Management",
  vendor_management: "Vendor Management",
  api_keys_webhooks: "API Keys & Webhooks",
  access_control_admin: "Access Control Admin",
  logic_traces: "Logic Traces",
  signature_requests: "Signature Requests",
  autonomous_fleet: "Autonomous Fleet",
  blockchain_features: "Blockchain Features",
  mica_dora: "MiCA / DORA",
  travel_rule: "Travel Rule & VASP",
  smart_contracts: "Smart Contract Audits",
  blockchain_analytics: "Blockchain Analytics",
  burn_in_hud: "Burn-In HUD",
  platform_admin: "Platform Admin",
};

const FEATURE_GROUPS: { label: string; keys: FeatureKey[] }[] = [
  {
    label: "Executive & Reporting",
    keys: ["executive_dashboard", "reports_analytics"],
  },
  {
    label: "Privacy Operations",
    keys: ["dsar_management", "consent_management", "data_inventory", "data_discovery", "privacy_assessments", "ropa", "legal_basis", "incident_response"],
  },
  {
    label: "Compliance & Governance",
    keys: ["policy_management", "compliance_frameworks", "gap_analysis", "training", "evidence_library", "audit_center", "certifications"],
  },
  {
    label: "Technical & Security",
    keys: ["technical_security", "key_management", "vendor_management", "api_keys_webhooks", "access_control_admin"],
  },
  {
    label: "Advanced Surfaces",
    keys: ["logic_traces", "signature_requests", "autonomous_fleet"],
  },
  {
    label: "Blockchain",
    keys: ["blockchain_features", "mica_dora", "travel_rule", "smart_contracts", "blockchain_analytics"],
  },
  {
    label: "Platform Internals",
    keys: ["burn_in_hud", "platform_admin"],
  },
];

const customerRoles: AllRole[] = ["admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "security_architect", "data_steward", "executive_sponsor", "auditor", "viewer"];
const platformRoles: AllRole[] = ["halogate_admin", "halogate_support"];
const partnerRoles: AllRole[] = ["reseller"];
const allRoles: AllRole[] = [...customerRoles, ...platformRoles, ...partnerRoles];

const defaultRoleColor = "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";

function RoleTable({ roles }: { roles: AllRole[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[180px]">Role</TableHead>
          <TableHead className="w-[260px]">Description</TableHead>
          <TableHead>Capabilities</TableHead>
          <TableHead className="w-[100px] text-center">Shadow</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {roles.length > 0 ? roles.map((role) => {
          const entry = ROLE_ACCESS_MATRIX[role];
          if (!entry) return null;
          const color = ROLE_COLORS[role] ?? defaultRoleColor;
          return (
            <TableRow key={role} data-testid={`row-role-${role}`}>
              <TableCell>
                <Badge variant="outline" className={`${color} border-0`}>{entry.label}</Badge>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">{entry.description}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {entry.capabilities.map((cap) => (
                    <Badge key={cap} variant="secondary" className="text-xs font-normal">{cap}</Badge>
                  ))}
                </div>
              </TableCell>
              <TableCell className="text-center">
                {entry.isShadow ? (
                  <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0 text-xs">
                    <AlertTriangle className="h-3 w-3 mr-1" />Bypass
                  </Badge>
                ) : (
                  <span className="text-muted-foreground text-xs">—</span>
                )}
              </TableCell>
            </TableRow>
          );
        }) : (
          <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No roles found</TableCell></TableRow>
        )}
      </TableBody>
    </Table>
  );
}

function PermissionMatrix({ roles }: { roles: AllRole[] }) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[200px] sticky left-0 bg-background z-10">Feature</TableHead>
            {roles.map((role) => {
              const entry = ROLE_ACCESS_MATRIX[role];
              const color = ROLE_COLORS[role] ?? defaultRoleColor;
              return (
                <TableHead key={role} className="text-center min-w-[90px]">
                  <Badge variant="outline" className={`${color} border-0 text-xs whitespace-nowrap`}>
                    {entry?.label ?? role}
                  </Badge>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {FEATURE_GROUPS.map((group) => (
            <Fragment key={group.label}>
              <TableRow className="bg-muted/40">
                <TableCell
                  colSpan={roles.length + 1}
                  className="py-1.5 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                >
                  {group.label}
                </TableCell>
              </TableRow>
              {group.keys.map((featureKey) => (
                <TableRow key={featureKey} data-testid={`matrix-row-${featureKey}`}>
                  <TableCell className="sticky left-0 bg-background text-sm font-medium py-2">
                    {FEATURE_LABELS[featureKey] ?? featureKey}
                  </TableCell>
                  {roles.map((role) => {
                    const entry = ROLE_ACCESS_MATRIX[role];
                    const hasAccess = entry?.isShadow || (entry?.features as ReadonlyArray<string>).includes(featureKey);
                    return (
                      <TableCell key={role} className="text-center py-2">
                        {hasAccess ? (
                          entry?.isShadow ? (
                            <Eye className="h-4 w-4 mx-auto text-yellow-500" aria-label="Shadow bypass" />
                          ) : (
                            <CheckCircle className="h-4 w-4 mx-auto text-green-500" aria-label="Allowed" />
                          )
                        ) : (
                          <XCircle className="h-4 w-4 mx-auto text-muted-foreground/30" aria-label="Not allowed" />
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function AccessControl() {
  const { toast } = useToast();
  const [editUser, setEditUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState("");

  const { data: users, isLoading: usersLoading } = useQuery<User[]>({ queryKey: ["/api/users"] });
  const { data: auditLogsResponse, isLoading: logsLoading } = useQuery<{ data: AuditLog[]; pagination: any }>({ queryKey: ["/api/audit-logs", "linkability"] });
  const accessLogs = auditLogsResponse?.data || [];

  const changeRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) =>
      apiRequest("PATCH", `/api/users/${userId}/role`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setEditUser(null);
      toast({ title: "Role Updated", description: "User role has been changed." });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to update user role. Admin access required.", variant: "destructive" }),
  });

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Identity & Access Management</h1>
        <p className="text-muted-foreground mt-1">
          Role-based access control — feature visibility is governed by the central Role Access Matrix.
        </p>
      </div>

      <Dialog open={!!editUser} onOpenChange={(v) => { if (!v) setEditUser(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Update the role for {editUser?.firstName} {editUser?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger data-testid="select-new-role">
                <SelectValue placeholder="Select new role" />
              </SelectTrigger>
              <SelectContent>
                {allRoles.map((role) => {
                  const entry = ROLE_ACCESS_MATRIX[role];
                  return (
                    <SelectItem key={role} value={role}>
                      {entry?.label ?? role}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUser(null)} data-testid="button-cancel-role">
              Cancel
            </Button>
            <Button
              onClick={() => editUser && changeRoleMutation.mutate({ userId: editUser.id, role: selectedRole })}
              disabled={!selectedRole || changeRoleMutation.isPending}
              data-testid="button-save-role"
            >
              {changeRoleMutation.isPending ? "Saving..." : "Update Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="roles" className="space-y-4">
        <TabsList>
          <TabsTrigger value="roles" data-testid="tab-roles">
            <Shield className="h-4 w-4 mr-2" />Role Definitions
          </TabsTrigger>
          <TabsTrigger value="matrix" data-testid="tab-matrix">
            <Key className="h-4 w-4 mr-2" />Permission Matrix
          </TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">
            <Users className="h-4 w-4 mr-2" />Team Members
          </TabsTrigger>
          <TabsTrigger value="audit" data-testid="tab-audit">
            <Clock className="h-4 w-4 mr-2" />Access Log
          </TabsTrigger>
        </TabsList>

        {/* Role Definitions */}
        <TabsContent value="roles" className="space-y-4">
          <Card className="border-primary/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />Role-Based Access Control (RBAC)
              </CardTitle>
              <CardDescription>
                All role capabilities are derived from the central Role Access Matrix.
                Shadow roles (<Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-0 text-xs inline-flex items-center gap-1"><AlertTriangle className="h-3 w-3" />Bypass</Badge>)
                ignore all feature-level filters.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="customer" className="w-full">
                <TabsList className="mb-4">
                  <TabsTrigger value="customer" className="gap-2" data-testid="tab-customer-roles">
                    <Building2 className="h-4 w-4" />Customer Roles ({customerRoles.length})
                  </TabsTrigger>
                  <TabsTrigger value="platform" className="gap-2" data-testid="tab-platform-roles">
                    <Server className="h-4 w-4" />Platform Roles ({platformRoles.length})
                  </TabsTrigger>
                  <TabsTrigger value="partner" className="gap-2" data-testid="tab-partner-roles">
                    <Handshake className="h-4 w-4" />Partner Roles ({partnerRoles.length})
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="customer">
                  <div className="overflow-x-auto"><RoleTable roles={customerRoles} /></div>
                </TabsContent>
                <TabsContent value="platform">
                  <div className="overflow-x-auto"><RoleTable roles={platformRoles} /></div>
                </TabsContent>
                <TabsContent value="partner">
                  <div className="overflow-x-auto"><RoleTable roles={partnerRoles} /></div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Full Permission Matrix */}
        <TabsContent value="matrix">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />Feature Permission Matrix
              </CardTitle>
              <CardDescription>
                Which features each role can access.
                <span className="inline-flex items-center gap-1 ml-2 text-green-600"><CheckCircle className="h-3 w-3" />Allowed</span>
                <span className="inline-flex items-center gap-1 ml-2 text-yellow-600"><Eye className="h-3 w-3" />Shadow bypass</span>
                <span className="inline-flex items-center gap-1 ml-2 text-muted-foreground"><XCircle className="h-3 w-3" />Not allowed</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Executive roles (<strong>executive_sponsor</strong>, <strong>viewer</strong>) are restricted to dashboards and reports.
                Technical surfaces like <strong>Logic Traces</strong> and <strong>Signature Requests</strong> require operational or security roles.
              </p>
              <Tabs defaultValue="customer-matrix">
                <TabsList className="mb-4">
                  <TabsTrigger value="customer-matrix">Customer Roles</TabsTrigger>
                  <TabsTrigger value="platform-matrix">Platform Roles</TabsTrigger>
                </TabsList>
                <TabsContent value="customer-matrix">
                  <PermissionMatrix roles={customerRoles} />
                </TabsContent>
                <TabsContent value="platform-matrix">
                  <PermissionMatrix roles={platformRoles} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team Members */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />Team Members
              </CardTitle>
              <CardDescription>Users with access to this workspace</CardDescription>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
              ) : users && users.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => {
                        const entry = ROLE_ACCESS_MATRIX[user.role as AllRole];
                        const color = ROLE_COLORS[user.role ?? ""] ?? defaultRoleColor;
                        return (
                          <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src={user.profileImageUrl || undefined} />
                                  <AvatarFallback className="text-xs">
                                    {getInitials(user.firstName, user.lastName)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{user.firstName} {user.lastName}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{user.email}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={`${color} border-0`}>
                                {entry?.label ?? user.role ?? "viewer"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {user.createdAt ? format(new Date(user.createdAt), "MMM d, yyyy") : "—"}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => { setEditUser(user); setSelectedRole(user.role || "viewer"); }}
                                data-testid={`button-edit-role-${user.id}`}
                              >
                                <UserCog className="h-4 w-4 mr-1" />Change Role
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No team members found</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Access Audit Log */}
        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />Access Audit Log
              </CardTitle>
              <CardDescription>Audit trail of privileged access events</CardDescription>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="space-y-4">{[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : accessLogs && accessLogs.length > 0 ? (
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
                  <div className="space-y-4">
                    {accessLogs.map((log) => (
                      <div key={log.id} className="flex gap-4 relative" data-testid={`log-entry-${log.id}`}>
                        <div className="h-8 w-8 rounded-full bg-background border-2 border-border flex items-center justify-center z-10">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 py-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium">{log.action}</span>
                            <Badge variant="secondary" className="text-xs">{log.resourceType}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {log.resourceId && `Resource: ${log.resourceId}`}
                            {log.ipAddress && ` | IP: ${log.ipAddress}`}
                          </p>
                          {log.createdAt && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {format(new Date(log.createdAt), "MMM d, yyyy h:mm a")}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Key className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No access logs recorded yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Navigate to related security and access management tools</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link href="/enterprise-controls">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-enterprise-controls">
                <div>
                  <p className="font-medium">Enterprise Controls</p>
                  <p className="text-sm text-muted-foreground">Unified control framework management</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/physical-security">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-physical-security">
                <div>
                  <p className="font-medium">Physical Security</p>
                  <p className="text-sm text-muted-foreground">Facility and hardware security controls</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/audit-center">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-audit-center">
                <div>
                  <p className="font-medium">Audit Center</p>
                  <p className="text-sm text-muted-foreground">Manage audit engagements and findings</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
