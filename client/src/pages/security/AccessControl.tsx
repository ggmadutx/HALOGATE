import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Eye,
  Edit,
  Trash2,
  Key,
  Clock,
  Building2,
  Server,
  Handshake,
  ArrowRight,
} from "lucide-react";
import { format } from "date-fns";
import type { User, AuditLog } from "@shared/schema";

const rolePermissions: Record<string, { label: string; description: string; permissions: string[]; color: string }> = {
  admin: {
    label: "Administrator",
    description: "Full system control and user management",
    permissions: ["Full system access", "User management", "Key deletion", "Policy approval"],
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  },
  compliance_officer: {
    label: "Compliance Officer",
    description: "Manages compliance programs and DSARs",
    permissions: ["DSAR processing", "Policy editing", "DPIA creation", "Training management"],
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  },
  dpo: {
    label: "Data Protection Officer",
    description: "Privacy oversight and regulatory liaison",
    permissions: ["Privacy oversight", "Regulatory liaison", "DPIA approval", "Breach notification"],
    color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
  },
  privacy_manager: {
    label: "Privacy Manager",
    description: "Manages privacy programs and vendor assessments",
    permissions: ["Privacy program management", "Policy creation", "Vendor assessments"],
    color: "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400",
  },
  privacy_analyst: {
    label: "Privacy Analyst",
    description: "Conducts data mapping and impact assessments",
    permissions: ["Data mapping", "Impact assessments", "Compliance monitoring"],
    color: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400",
  },
  security_architect: {
    label: "Security Architect",
    description: "Technical security controls and assessments",
    permissions: ["Technical controls", "Security assessments", "Infrastructure review"],
    color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  },
  data_steward: {
    label: "Data Steward",
    description: "Manages data inventory and classification",
    permissions: ["Data inventory", "Classification", "Retention management"],
    color: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400",
  },
  executive_sponsor: {
    label: "Executive Sponsor",
    description: "Strategic oversight and budget approval",
    permissions: ["Strategic oversight", "Budget approval", "Executive reporting"],
    color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  },
  auditor: {
    label: "Auditor",
    description: "Read-only access for audit purposes",
    permissions: ["Read-only access", "Audit log viewing", "Report generation"],
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  },
  viewer: {
    label: "Viewer",
    description: "Basic viewing access to dashboards",
    permissions: ["Dashboard viewing", "Public policy access"],
    color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  },
  halogate_admin: {
    label: "Halogate Admin",
    description: "Platform administration and tenant management",
    permissions: ["Platform administration", "Tenant management", "System configuration"],
    color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  halogate_support: {
    label: "Halogate Support",
    description: "Customer support and escalation handling",
    permissions: ["Customer support", "Ticket management", "Escalations"],
    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  },
  reseller: {
    label: "Reseller Partner",
    description: "Partner portal and client management",
    permissions: ["Client management", "Commission tracking", "Partner portal"],
    color: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400",
  },
};

const customerRoles = ["admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "security_architect", "data_steward", "executive_sponsor", "auditor", "viewer"];
const platformRoles = ["halogate_admin", "halogate_support"];
const partnerRoles = ["reseller"];

const defaultRoleConfig = {
  label: "Unknown Role",
  description: "Unknown role type",
  permissions: ["Limited access"],
  color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
};

function RoleTable({ roles }: { roles: string[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[180px]">Role</TableHead>
          <TableHead className="w-[250px]">Description</TableHead>
          <TableHead>Key Permissions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {roles.map((role) => {
          const config = rolePermissions[role] || defaultRoleConfig;
          return (
            <TableRow key={role} data-testid={`row-role-${role}`}>
              <TableCell>
                <Badge variant="outline" className={`${config.color} border-0`}>
                  {config.label}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {config.description}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {config.permissions.map((perm) => (
                    <Badge key={perm} variant="secondary" className="text-xs font-normal">
                      {perm}
                    </Badge>
                  ))}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export default function AccessControl() {
  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const { data: auditLogsResponse, isLoading: logsLoading } = useQuery<{ data: AuditLog[]; pagination: any }>({
    queryKey: ["/api/audit-logs", "linkability"],
  });
  
  const accessLogs = auditLogsResponse?.data || [];

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-semibold">Identity & Access Management</h1>
        <p className="text-muted-foreground mt-1">
          Role-based access control and team member permissions
        </p>
      </div>

      {/* RBAC Explanation with Tabs */}
      <Card className="border-primary/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Role-Based Access Control (RBAC)
          </CardTitle>
          <CardDescription>
            Access to the Linkability Table (wallet-to-identity mappings) is strictly controlled
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="customer" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="customer" className="gap-2" data-testid="tab-customer-roles">
                <Building2 className="h-4 w-4" />
                Customer Roles ({customerRoles.length})
              </TabsTrigger>
              <TabsTrigger value="platform" className="gap-2" data-testid="tab-platform-roles">
                <Server className="h-4 w-4" />
                Platform Roles ({platformRoles.length})
              </TabsTrigger>
              <TabsTrigger value="partner" className="gap-2" data-testid="tab-partner-roles">
                <Handshake className="h-4 w-4" />
                Partner Roles ({partnerRoles.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="customer">
              <div className="overflow-x-auto">
                <RoleTable roles={customerRoles} />
              </div>
            </TabsContent>
            <TabsContent value="platform">
              <div className="overflow-x-auto">
                <RoleTable roles={platformRoles} />
              </div>
            </TabsContent>
            <TabsContent value="partner">
              <div className="overflow-x-auto">
                <RoleTable roles={partnerRoles} />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Team Members
          </CardTitle>
          <CardDescription>
            Users with access to the privacy compliance system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {usersLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : users && users.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Permissions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => {
                    const roleConfig = rolePermissions[user.role || "viewer"] || defaultRoleConfig;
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
                            <span className="font-medium">
                              {user.firstName} {user.lastName}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {user.email}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`${roleConfig.color} border-0`}>
                            {roleConfig.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {user.createdAt
                            ? format(new Date(user.createdAt), "MMM d, yyyy")
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {user.role === "admin" || user.role === "compliance_officer" ? (
                              <>
                                <Eye className="h-4 w-4 text-muted-foreground" />
                                <Edit className="h-4 w-4 text-muted-foreground" />
                                {user.role === "admin" && (
                                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                                )}
                              </>
                            ) : (
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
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

      {/* Linkability Table Access Log */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Linkability Table Access Log
          </CardTitle>
          <CardDescription>
            Audit trail of who accessed the wallet-to-identity mappings
          </CardDescription>
        </CardHeader>
        <CardContent>
          {logsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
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
                        <Badge variant="secondary" className="text-xs">
                          {log.resourceType}
                        </Badge>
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

      {/* Related Tools */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Explore connected compliance features</CardDescription>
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
            <Link href="/sox-compliance">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-sox-compliance">
                <div>
                  <p className="font-medium">SOX Compliance</p>
                  <p className="text-sm text-muted-foreground">SOX control testing and reporting</p>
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
