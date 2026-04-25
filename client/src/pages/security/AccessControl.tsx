import { useState, Fragment } from "react";
import React from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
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
  LayoutGrid,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User, AuditLog } from "@shared/schema";
import {
  ROLE_ACCESS_MATRIX,
  FEATURE_KEYS,
  type AllRole,
  type FeatureKey,
  isShadowRole,
  roleCanAccess,
} from "@shared/roleAccessMatrix";
import { cn } from "@/lib/utils";
import {
  PremiumCard,
  PremiumCardContent,
  PremiumCardHeader,
  PremiumCardTitle,
  PremiumCardDescription,
} from "@/components/ui/premium/PremiumCard";

// ─── Constants ────────────────────────────────────────────────────────────────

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

const FEATURE_DISPLAY_GROUPS: { label: string; keys: FeatureKey[] }[] = [
  {
    label: "Executive & Reporting",
    keys: ["executive_dashboard", "reports_analytics", "benchmarks"],
  },
  {
    label: "Privacy Operations",
    keys: [
      "dsar_management",
      "consent_management",
      "data_inventory",
      "data_discovery",
      "privacy_assessments",
      "ropa",
      "legal_basis",
      "incident_response",
    ],
  },
  {
    label: "Compliance & Governance",
    keys: [
      "policy_management",
      "compliance_frameworks",
      "gap_analysis",
      "training",
      "evidence_library",
      "audit_center",
      "certifications",
      "soc2_readiness",
      "iso27001_gateway",
      "hipaa_compliance",
      "readiness_autopilot",
      "audit_manager",
    ],
  },
  {
    label: "Technical & Security",
    keys: [
      "technical_security",
      "key_management",
      "vendor_management",
      "api_keys_webhooks",
      "access_control_admin",
      "controls_library",
      "security_posture",
      "digital_signatures",
      "crypto_shredding",
      "integration_engine",
      "evidence_vault",
    ],
  },
  {
    label: "Advanced Surfaces",
    keys: ["logic_traces", "signature_requests", "autonomous_fleet"],
  },
  {
    label: "Blockchain",
    keys: [
      "blockchain_features",
      "mica_compliance",
      "dora_resilience",
      "travel_rule",
      "vasp_network",
      "smart_contract_audits",
      "blockchain_analytics",
    ],
  },
  {
    label: "Platform Internals",
    keys: ["burn_in_hud", "platform_admin"],
  },
];

const customerRoles: AllRole[] = [
  "admin",
  "compliance_officer",
  "dpo",
  "privacy_manager",
  "privacy_analyst",
  "security_architect",
  "data_steward",
  "executive_sponsor",
  "auditor",
  "viewer",
];
const platformRoles: AllRole[] = ["halogate_admin", "halogate_support"];
const partnerRoles: AllRole[] = ["reseller"];
const allRoles: AllRole[] = [...customerRoles, ...platformRoles, ...partnerRoles];

const defaultRoleColor = "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";

// ─── Shared Components ────────────────────────────────────────────────────────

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
        {roles.length > 0 ? (
          roles.map((role) => {
            const entry = ROLE_ACCESS_MATRIX[role];
            if (!entry) return null;
            const color = ROLE_COLORS[role] ?? defaultRoleColor;
            return (
              <TableRow key={role} data-testid={`row-role-${role}`}>
                <TableCell>
                  <Badge variant="outline" className={`${color} border-0`}>
                    {entry.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">{entry.description}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {entry.capabilities.map((cap) => (
                      <Badge
                        key={cap}
                        variant="secondary"
                        className="text-[10px] font-normal uppercase tracking-wider"
                      >
                        {cap}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  {entry.isShadow ? (
                    <Badge
                      variant="outline"
                      className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-0 text-[10px] font-bold uppercase tracking-widest"
                    >
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Bypass
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground/30 text-xs">—</span>
                  )}
                </TableCell>
              </TableRow>
            );
          })
        ) : (
          <TableRow>
            <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
              No roles found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

function PermissionMatrix({ roles }: { roles: AllRole[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/50">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="sticky left-0 bg-background z-20 min-w-[200px] border-r">
              Feature Engine
            </TableHead>
            {roles.map((role) => {
              const entry = ROLE_ACCESS_MATRIX[role];
              const color = ROLE_COLORS[role] ?? defaultRoleColor;
              return (
                <TableHead
                  key={role}
                  className="text-center min-w-[100px] text-[10px] font-black uppercase tracking-tighter"
                >
                  <Badge variant="outline" className={`${color} border-0 whitespace-nowrap`}>
                    {entry?.label.split(" ").pop() ?? role}
                  </Badge>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {FEATURE_DISPLAY_GROUPS.map((group) => (
            <Fragment key={group.label}>
              <TableRow className="bg-muted/30">
                <TableCell
                  colSpan={roles.length + 1}
                  className="py-1 px-4 text-[10px] font-bold text-muted-foreground uppercase bg-muted/20 border-y"
                >
                  {group.label}
                </TableCell>
              </TableRow>
              {group.keys.map((featureKey) => (
                <TableRow
                  key={featureKey}
                  className="hover:bg-accent/50 transition-colors"
                  data-testid={`matrix-row-${featureKey}`}
                >
                  <TableCell className="sticky left-0 bg-background z-10 border-r py-3 text-sm font-medium">
                    {featureKey.replace(/_/g, " ")}
                  </TableCell>
                  {roles.map((role) => {
                    const entry = ROLE_ACCESS_MATRIX[role];
                    const hasAccess = isShadowRole(role) || roleCanAccess(role, featureKey);
                    return (
                      <TableCell key={role} className="text-center">
                        {hasAccess ? (
                          <div className="flex justify-center">
                            {isShadowRole(role) ? (
                              <Eye className="h-4 w-4 text-amber-500" aria-label="Shadow bypass" />
                            ) : (
                              <div
                                className="h-2 w-2 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.5)]"
                                title="Authorized"
                              />
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground/30 text-[8px]">×</span>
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

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AccessControl() {
  const { toast } = useToast();
  const [editUser, setEditUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState("");

  const { data: users, isLoading: usersLoading } = useQuery<User[]>({ queryKey: ["/api/users"] });
  const { data: auditLogsResponse, isLoading: logsLoading } = useQuery<{
    data: AuditLog[];
    pagination: any;
  }>({ queryKey: ["/api/audit-logs", "linkability"] });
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
      toast({
        title: "Error",
        description: "Failed to update user role. Admin access required.",
        variant: "destructive",
      }),
  });

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Identity & access</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage who in your organization has access to which features.
          </p>
        </div>
        <Badge
          variant="outline"
          className="bg-primary/5 border-primary/20 text-primary font-black px-3 py-1 text-[10px] tracking-widest uppercase"
        >
          RBAC Standard v4.0
        </Badge>
      </div>

      <Dialog
        open={!!editUser}
        onOpenChange={(v) => {
          if (!v) setEditUser(null);
        }}
      >
        <DialogContent className="glass-panel text-foreground">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Change User Role</DialogTitle>
            <DialogDescription>
              Update the role for {editUser?.firstName} {editUser?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger className="h-11 bg-muted/20 border-border rounded-xl">
                <SelectValue placeholder="Select new role" />
              </SelectTrigger>
              <SelectContent className="glass-panel">
                {allRoles.map((role) => (
                  <SelectItem key={role} value={role}>
                    {ROLE_ACCESS_MATRIX[role]?.label ?? role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditUser(null)} className="font-bold">
              Cancel
            </Button>
            <Button
              onClick={() =>
                editUser && changeRoleMutation.mutate({ userId: editUser.id, role: selectedRole })
              }
              disabled={!selectedRole || changeRoleMutation.isPending}
              className="font-black px-6"
            >
              {changeRoleMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Update Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="roles" className="space-y-4">
        <TabsList className="bg-muted/20 p-1 rounded-2xl border border-border/50">
          <TabsTrigger
            value="roles"
            className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2 font-bold px-4"
          >
            <Shield className="h-4 w-4" /> Definitions
          </TabsTrigger>
          <TabsTrigger
            value="matrix"
            className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2 font-bold px-4"
          >
            <LayoutGrid className="h-4 w-4" /> Matrix
          </TabsTrigger>
          <TabsTrigger
            value="users"
            className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2 font-bold px-4"
          >
            <Users className="h-4 w-4" /> Team
          </TabsTrigger>
          <TabsTrigger
            value="audit"
            className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2 font-bold px-4"
          >
            <Clock className="h-4 w-4" /> Audit Log
          </TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="animate-premium-in">
          <PremiumCard glow={true}>
            <PremiumCardHeader>
              <PremiumCardTitle className="text-lg font-semibold flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" /> Roles in your organization
              </PremiumCardTitle>
              <PremiumCardDescription>
                Each role grants a defined set of capabilities. Assign roles to users in the Users
                tab.
              </PremiumCardDescription>
            </PremiumCardHeader>
            <PremiumCardContent>
              <RoleTable roles={customerRoles} />
            </PremiumCardContent>
          </PremiumCard>
        </TabsContent>

        <TabsContent value="matrix" className="animate-premium-in">
          <PremiumCard>
            <PremiumCardHeader>
              <PremiumCardTitle className="text-lg font-semibold flex items-center gap-2">
                <Key className="h-5 w-5 text-primary" /> Feature access matrix
              </PremiumCardTitle>
              <PremiumCardDescription>
                Which features each role in your organization can access.
              </PremiumCardDescription>
            </PremiumCardHeader>
            <PremiumCardContent>
              <PermissionMatrix roles={customerRoles} />
              <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary" /> Authorized
                </div>
                <div className="flex items-center gap-2">
                  <span>×</span> Restricted
                </div>
              </div>
            </PremiumCardContent>
          </PremiumCard>
        </TabsContent>

        <TabsContent value="users" className="animate-premium-in">
          <PremiumCard>
            <PremiumCardHeader>
              <PremiumCardTitle className="text-xl font-black flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" /> Ecosystem Partitioning
              </PremiumCardTitle>
              <PremiumCardDescription>
                Active users within this organization cluster and their assigned governance roles.
              </PremiumCardDescription>
            </PremiumCardHeader>
            <PremiumCardContent>
              {usersLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-xl" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Identifier</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Provisioned</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users?.map((user) => {
                      const color = ROLE_COLORS[user.role ?? ""] ?? defaultRoleColor;
                      return (
                        <TableRow key={user.id} className="group">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8 border border-border/50">
                                <AvatarFallback className="text-[10px] font-black bg-primary/5">
                                  {getInitials(user.firstName, user.lastName)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-bold text-sm tracking-tight">
                                  {user.firstName} {user.lastName}
                                </p>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">
                                  ID: {user.id.slice(0, 8)}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-xs font-mono">
                            {user.email}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={cn(
                                color,
                                "border-0 font-bold text-[10px] tracking-widest uppercase",
                              )}
                            >
                              {ROLE_ACCESS_MATRIX[user.role as AllRole]?.label ?? user.role}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-[10px] font-bold">
                            {user.createdAt ? format(new Date(user.createdAt), "MMM d, yyyy") : "—"}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="opacity-0 group-hover:opacity-100 transition-opacity font-bold text-[10px]"
                              onClick={() => {
                                setEditUser(user);
                                setSelectedRole(user.role || "viewer");
                              }}
                            >
                              <UserCog className="h-3.5 w-3.5 mr-1" /> RECONFIGURE
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </PremiumCardContent>
          </PremiumCard>
        </TabsContent>

        <TabsContent value="audit" className="animate-premium-in">
          <PremiumCard>
            <PremiumCardHeader>
              <PremiumCardTitle className="text-xl font-black flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" /> Access Emission Log
              </PremiumCardTitle>
              <PremiumCardDescription>
                Audit trail of authorization events and privileged resource access.
              </PremiumCardDescription>
            </PremiumCardHeader>
            <PremiumCardContent>
              {logsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full rounded-lg" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {accessLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex gap-4 p-4 rounded-2xl bg-muted/20 border border-border/50 items-start"
                    >
                      <div className="h-8 w-8 rounded-xl bg-background border border-border flex items-center justify-center shrink-0">
                        <Key className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-black text-[10px] uppercase tracking-widest">
                            {log.action}
                          </span>
                          <span className="text-[9px] font-mono text-muted-foreground">
                            {log.createdAt
                              ? format(new Date(log.createdAt), "HH:mm:ss")
                              : "--:--:--"}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Resource:{" "}
                          <span className="text-foreground font-bold">
                            {log.resourceType}/{log.resourceId || "global"}
                          </span>
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="text-[8px] h-4 font-black tracking-widest uppercase py-0"
                          >
                            {log.ipAddress || "0.0.0.0"}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground italic">
                            {log.createdAt ? format(new Date(log.createdAt), "MMM d, yyyy") : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {accessLogs.length === 0 && (
                    <div className="text-center py-10 text-muted-foreground italic text-sm">
                      No authorization emissions detected.
                    </div>
                  )}
                </div>
              )}
            </PremiumCardContent>
          </PremiumCard>
        </TabsContent>
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/halogate-admin/customer-health">
          <PremiumCard className="hover:border-primary/50 cursor-pointer h-full">
            <PremiumCardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="font-black text-xs uppercase tracking-widest">System Health</p>
                <p className="text-[10px] text-muted-foreground">Global node status</p>
              </div>
              <ArrowRight className="h-4 w-4 text-primary" />
            </PremiumCardContent>
          </PremiumCard>
        </Link>
        <Link href="/audit-center">
          <PremiumCard className="hover:border-primary/50 cursor-pointer h-full">
            <PremiumCardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="font-black text-xs uppercase tracking-widest">Audit Gateway</p>
                <p className="text-[10px] text-muted-foreground">Manage findings</p>
              </div>
              <ArrowRight className="h-4 w-4 text-primary" />
            </PremiumCardContent>
          </PremiumCard>
        </Link>
        <Link href="/system-settings">
          <PremiumCard className="hover:border-primary/50 cursor-pointer h-full">
            <PremiumCardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1">
                <p className="font-black text-xs uppercase tracking-widest">Infrastructure</p>
                <p className="text-[10px] text-muted-foreground">General settings</p>
              </div>
              <ArrowRight className="h-4 w-4 text-primary" />
            </PremiumCardContent>
          </PremiumCard>
        </Link>
      </div>
    </div>
  );
}
