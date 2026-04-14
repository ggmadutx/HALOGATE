import { useState } from "react";
import React from "react";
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
 Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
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
  LayoutGrid
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User, AuditLog } from "@shared/schema";
import { 
  UserRole, 
  FeatureKey, 
  ROLE_DETAILS, 
  ROLE_FEATURES, 
  isShadowRole,
  roleCanAccess
} from "@shared/roleAccessMatrix";

const customerRoles: UserRole[] = ["admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "security_architect", "data_steward", "executive_sponsor", "auditor", "viewer"];
const platformRoles: UserRole[] = ["halogate_admin", "halogate_support"];
const partnerRoles: UserRole[] = ["reseller"];
const allRoles: UserRole[] = [...customerRoles, ...platformRoles, ...partnerRoles];

const FEATURE_DISPLAY_GROUPS: Record<string, FeatureKey[]> = {
  "Dashboards": ["executive_dashboard", "reports_analytics", "benchmarks"],
  "Privacy Ops": ["dsar_management", "consent_records", "data_inventory", "privacy_assessments", "incident_management"],
  "Security & Tech": ["controls_library", "security_posture", "digital_signatures", "crypto_shredding", "integration_engine", "evidence_vault"],
  "Blockchain": ["mica_compliance", "dora_resilience", "travel_rule", "vasp_network", "logic_traces", "smart_contract_audits"],
  "Governance": ["soc2_readiness", "iso27001_gateway", "hipaa_compliance", "readiness_autopilot", "audit_manager", "regulatory_intel"]
};

function RoleTable({ roles }: { roles: UserRole[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[180px]">Role</TableHead>
          <TableHead className="w-[250px]">Description</TableHead>
          <TableHead>Capabilities</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {roles && roles.length > 0 ? roles.map((role) => {
          const config = ROLE_DETAILS[role];
          const features = ROLE_FEATURES[role] || [];
          return (
            <TableRow key={role} data-testid={`row-role-${role}`}>
              <TableCell>
                <Badge variant="outline" className={`${config.color} border-0`}>{config.label}</Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">{config.description}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {features.slice(0, 4).map((feat) => (
                    <Badge key={feat} variant="secondary" className="text-[10px] font-normal uppercase tracking-wider">
                      {feat.replace(/_/g, " ")}
                    </Badge>
                  ))}
                  {features.length > 4 && (
                    <Badge variant="ghost" className="text-[10px] text-muted-foreground italic">
                      +{features.length - 4} more
                    </Badge>
                  )}
                </div>
              </TableCell>
            </TableRow>
          );
        }) : (
          <TableRow>
            <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">No roles found</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

function PermissionMatrix() {
  const displayRoles = [...customerRoles, ...platformRoles];
  
  return (
    <div className="rounded-lg border bg-card">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="sticky left-0 bg-background z-20 min-w-[200px] border-r">Feature Engine</TableHead>
              {displayRoles.map(role => (
                <TableHead key={role} className="text-center min-w-[120px] text-xs font-bold uppercase tracking-tighter">
                  {ROLE_DETAILS[role].label.split(" ").pop()}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Object.entries(FEATURE_DISPLAY_GROUPS).map(([groupName, features]) => (
              <React.Fragment key={groupName}>
                <TableRow className="bg-muted/30">
                  <TableCell colSpan={displayRoles.length + 1} className="py-1 px-4 text-[10px] font-bold text-muted-foreground uppercase bg-muted/20 border-y">
                    {groupName}
                  </TableCell>
                </TableRow>
                {features.map(feature => (
                  <TableRow key={feature} className="hover:bg-accent/50 transition-colors">
                    <TableCell className="sticky left-0 bg-background z-10 border-r py-3 text-sm font-medium">
                      {feature.replace(/_/g, " ")}
                    </TableCell>
                    {displayRoles.map(role => {
                      const hasAccess = roleCanAccess(role, feature);
                      return (
                        <TableCell key={`${role}-${feature}`} className="text-center">
                          {hasAccess ? (
                            <div className="flex justify-center">
                              <div className="h-2 w-2 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.5)]" title="Authorized" />
                            </div>
                          ) : (
                            <span className="text-muted-foreground/30 text-[8px]">×</span>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="p-4 bg-muted/10 border-t flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span>Authorized Access</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground/30">×</span>
            <span>Restricted Access</span>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground italic tracking-tight">
          Permissions are enforced platform-wide via centralized Matrix Sync.
        </p>
      </div>
    </div>
  );
}

export default function AccessControl() {
 const { toast } = useToast();
 const [editUser, setEditUser] = useState<User | null>(null);
 const [selectedRole, setSelectedRole] = useState("");

 const { data: users, isLoading: usersLoading, isError: usersError } = useQuery<User[]>({ queryKey: ["/api/users"] });
 const { data: auditLogsResponse, isLoading: logsLoading, isError: logsError } = useQuery<{ data: AuditLog[]; pagination: any }>({ queryKey: ["/api/audit-logs", "linkability"] });
 const accessLogs = auditLogsResponse?.data || [];

 const changeRoleMutation = useMutation({
 mutationFn: async ({ userId, role }: { userId: string; role: string }) => apiRequest("PATCH", `/api/users/${userId}/role`, { role }),
 onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/users"] }); setEditUser(null); toast({ title: "Role Updated", description: "User role has been changed." }); },
 onError: () => toast({ title: "Error", description: "Failed to update user role. Admin access required.", variant: "destructive" })});

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Identity & Access Management</h1>
        <p className="text-muted-foreground mt-1">Role-based access control and team member management</p>
      </div>

      <Dialog open={!!editUser} onOpenChange={(v) => { if (!v) setEditUser(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>Update the role for {editUser?.firstName} {editUser?.lastName}</DialogDescription>
          </DialogHeader>
          <div>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger data-testid="select-new-role"><SelectValue placeholder="Select new role" /></SelectTrigger>
              <SelectContent>
                {allRoles.map(role => {
                  const config = ROLE_DETAILS[role as UserRole];
                  return <SelectItem key={role} value={role}>{config?.label}</SelectItem>;
                })}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUser(null)} data-testid="button-cancel-role">Cancel</Button>
            <Button onClick={() => editUser && changeRoleMutation.mutate({ userId: editUser.id, role: selectedRole })} disabled={!selectedRole || changeRoleMutation.isPending} data-testid="button-save-role">
              {changeRoleMutation.isPending ? "Saving..." : "Update Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="border-primary/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-primary" />Role-Based Access Control (RBAC)</CardTitle>
          <CardDescription>Visualizing the global permission matrix and role boundaries</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="matrix" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="matrix" className="gap-2" data-testid="tab-perm-matrix"><LayoutGrid className="h-4 w-4" />Permission Matrix</TabsTrigger>
              <TabsTrigger value="customer" className="gap-2" data-testid="tab-customer-roles"><Building2 className="h-4 w-4" />Customer Roles ({customerRoles.length})</TabsTrigger>
              <TabsTrigger value="platform" className="gap-2" data-testid="tab-platform-roles"><Server className="h-4 w-4" />Platform Roles ({platformRoles.length})</TabsTrigger>
              <TabsTrigger value="partner" className="gap-2" data-testid="tab-partner-roles"><Handshake className="h-4 w-4" />Partner Roles ({partnerRoles.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="matrix"><PermissionMatrix /></TabsContent>
            <TabsContent value="customer"><div className="overflow-x-auto"><RoleTable roles={customerRoles} /></div></TabsContent>
            <TabsContent value="platform"><div className="overflow-x-auto"><RoleTable roles={platformRoles} /></div></TabsContent>
            <TabsContent value="partner"><div className="overflow-x-auto"><RoleTable roles={partnerRoles} /></div></TabsContent>
          </Tabs>
        </CardContent>
      </Card> <Card> <CardHeader> <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" />Team Members</CardTitle> <CardDescription>Users with access to the privacy</CardDescription> </CardHeader> <CardContent> {usersLoading ? (
 <div className="space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div> ) : users && users.length > 0 ? (
 <div className="overflow-x-auto"> <Table> <TableHeader><TableRow><TableHead>User</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Joined</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader> <TableBody>                {users.map((user) => {
                  const roleConfig = ROLE_DETAILS[user.role as UserRole] || { label: "Unknown", color: "bg-gray-100" };
                  return (
                    <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8"><AvatarImage src={user.profileImageUrl || undefined} /><AvatarFallback className="text-xs">{getInitials(user.firstName, user.lastName)}</AvatarFallback></Avatar>
                          <span className="font-medium">{user.firstName} {user.lastName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell><Badge variant="outline" className={`${roleConfig.color} border-0`}>{roleConfig.label}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{user.createdAt ? format(new Date(user.createdAt), "MMM d, yyyy") : "-"}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost" onClick={() => { setEditUser(user); setSelectedRole(user.role || "viewer"); }} data-testid={`button-edit-role-${user.id}`}>
                          <UserCog className="h-4 w-4 mr-1" />Change Role
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
 </TableBody> </Table> </div> ) : (
 <div className="text-center py-12 text-muted-foreground"><Users className="h-12 w-12 mx-auto mb-3 opacity-50" /><p>No team members found</p></div> )}
 </CardContent> </Card> <Card> <CardHeader> <CardTitle className="flex items-center gap-2"><Key className="h-5 w-5" />Linkability Table Access Log</CardTitle> <CardDescription>Audit trail of who accessed the</CardDescription> </CardHeader> <CardContent> {logsLoading ? (
 <div className="space-y-4">{[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div> ) : accessLogs && accessLogs.length > 0 ? (
 <div className="relative"> <div className="absolute left-4 top-0 bottom-0 w-px bg-border" /> <div className="space-y-4"> {accessLogs.map((log) => (
 <div key={log.id} className="flex gap-4 relative" data-testid={`log-entry-${log.id}`}> <div className="h-8 w-8 rounded-full bg-background border-2 border-border flex items-center justify-center z-10"><Clock className="h-4 w-4 text-muted-foreground" /></div> <div className="flex-1 py-1"> <div className="flex items-center gap-2 flex-wrap"><span className="font-medium">{log.action}</span><Badge variant="secondary" className="text-xs">{log.resourceType}</Badge></div> <p className="text-sm text-muted-foreground mt-1">{log.resourceId && `Resource: ${log.resourceId}`}{log.ipAddress && ` | IP: ${log.ipAddress}`}</p> {log.createdAt && <p className="text-xs text-muted-foreground mt-1">{format(new Date(log.createdAt), "MMM d, yyyy h:mm a")}</p>}
 </div> </div> ))}
 </div> </div> ) : (
 <div className="text-center py-12 text-muted-foreground"><Key className="h-12 w-12 mx-auto mb-3 opacity-50" /><p>No access logs recorded yet</p></div> )}
 </CardContent> </Card> <Card className="mt-6"> <CardHeader><CardTitle className="text-lg">Related Tools</CardTitle><CardDescription>Navigate to related security and access management tools</CardDescription></CardHeader> <CardContent> <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"> <Link href="/enterprise-controls"><div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-enterprise-controls"><div><p className="font-medium">Enterprise Controls</p><p className="text-sm text-muted-foreground">Unified control framework management</p></div><ArrowRight className="h-4 w-4 text-muted-foreground" /></div></Link> <Link href="/physical-security"><div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-physical-security"><div><p className="font-medium">Physical Security</p><p className="text-sm text-muted-foreground">Facility and hardware security controls</p></div><ArrowRight className="h-4 w-4 text-muted-foreground" /></div></Link> <Link href="/audit-center"><div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-audit-center"><div><p className="font-medium">Audit Center</p><p className="text-sm text-muted-foreground">Manage audit engagements and findings</p></div><ArrowRight className="h-4 w-4 text-muted-foreground" /></div></Link> </div> </CardContent> </Card> </div> );
}
