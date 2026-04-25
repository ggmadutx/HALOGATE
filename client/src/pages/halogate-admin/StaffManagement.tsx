import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Users,
  UserPlus,
  MoreVertical,
  Crown,
  UserCog,
  Power,
  PowerOff,
  Shield,
  RefreshCw,
  Loader2,
  Headphones,
  Handshake,
  ClipboardCheck,
  Lock,
  ShieldCheck,
  Cpu,
  DollarSign,
  UserCheck,
  FileSearch,
  Link2,
  BookOpen,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import type { PlatformStaff, PlatformStaffRole, InsertPlatformStaff } from "@shared/schema";
import {
  PLATFORM_STAFF_PERMISSIONS,
  PLATFORM_ROLE_DEFINITIONS,
  PLATFORM_PERMISSION_SECTIONS,
  getActiveRoles,
  getOrgChart,
} from "@shared/schema";

interface StaffWithPermissions extends PlatformStaff {
  permissions?: (typeof PLATFORM_STAFF_PERMISSIONS)["owner"];
}

const DOMAIN_ICON_MAP: Record<string, { icon: typeof Crown; colorClass: string }> = {
  Executive: { icon: Crown, colorClass: "text-amber-500" },
  "Client Operations": { icon: Headphones, colorClass: "text-blue-500" },
  "Partners & Channel": { icon: Handshake, colorClass: "text-purple-500" },
  Compliance: { icon: ClipboardCheck, colorClass: "text-green-500" },
  Privacy: { icon: Lock, colorClass: "text-red-500" },
  "Information Security": { icon: ShieldCheck, colorClass: "text-orange-500" },
  Engineering: { icon: Cpu, colorClass: "text-cyan-500" },
  Finance: { icon: DollarSign, colorClass: "text-emerald-500" },
  "Human Resources": { icon: UserCheck, colorClass: "text-indigo-500" },
  Audit: { icon: FileSearch, colorClass: "text-gray-500" },
  Blockchain: { icon: Link2, colorClass: "text-violet-500" },
  "Advisory - Compliance": { icon: BookOpen, colorClass: "text-teal-500" },
  "Advisory - Legal": { icon: BookOpen, colorClass: "text-teal-500" },
  "Advisory - Security": { icon: BookOpen, colorClass: "text-teal-500" },
  "Advisory - Board": { icon: BookOpen, colorClass: "text-teal-500" },
  Legacy: { icon: AlertTriangle, colorClass: "text-yellow-500" },
};

function getDomainIcon(domain: string) {
  const config = DOMAIN_ICON_MAP[domain] || DOMAIN_ICON_MAP["Legacy"];
  const IconComponent = config.icon;
  return <IconComponent className={`h-4 w-4 ${config.colorClass}`} />;
}

function getRoleIcon(role: PlatformStaffRole) {
  const def = PLATFORM_ROLE_DEFINITIONS[role];
  if (!def) return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
  return getDomainIcon(def.domain);
}

function RoleSelectItems({ currentUserRole }: { currentUserRole: string }) {
  const activeRoles = getActiveRoles();
  const grouped = useMemo(() => {
    const map = new Map<string, typeof activeRoles>();
    for (const role of activeRoles) {
      if (role.id === "owner" && currentUserRole !== "owner") continue;
      const existing = map.get(role.domain) || [];
      existing.push(role);
      map.set(role.domain, existing);
    }
    return Array.from(map.entries());
  }, [currentUserRole]);

  return (
    <>
      {" "}
      {grouped.map(([domain, roles], groupIdx) => (
        <div key={domain}>
          {" "}
          {groupIdx > 0 && <SelectSeparator />}
          <div
            className="px-2 py-1.5 text-xs font-semibold text-muted-foreground flex items-center gap-1.5"
            data-testid={`select-group-${domain.replace(/\s+/g, "-").toLowerCase()}`}
          >
            {" "}
            {getDomainIcon(domain)}
            {domain}
          </div>{" "}
          {roles.map((role) => (
            <SelectItem key={role.id} value={role.id} data-testid={`select-item-role-${role.id}`}>
              {" "}
              <div className="flex flex-col gap-0.5">
                {" "}
                <span className="font-medium">{role.label}</span>{" "}
                <span className="text-xs text-muted-foreground">{role.description}</span>{" "}
              </div>{" "}
            </SelectItem>
          ))}
        </div>
      ))}
    </>
  );
}

export default function StaffManagement() {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<PlatformStaff | null>(null);
  const [newStaff, setNewStaff] = useState<Partial<InsertPlatformStaff>>({
    firstName: "",
    lastName: "",
    email: "",
    role: "support_agent",
  });

  const {
    data: currentUser,
    isLoading: currentUserLoading,
    isError: currentUserError,
    refetch: refetchCurrentUser,
  } = useQuery<StaffWithPermissions>({
    queryKey: ["/api/admin/platform-staff/me"],
    retry: 2,
  });

  const {
    data: staff,
    isLoading: staffLoading,
    isError: staffError,
    refetch: refetchStaff,
  } = useQuery<StaffWithPermissions[]>({
    queryKey: ["/api/admin/platform-staff"],
    enabled: !!currentUser,
    retry: 2,
  });

  const createMutation = useMutation({
    mutationFn: async (data: Partial<InsertPlatformStaff>) => {
      return apiRequest("POST", "/api/admin/platform-staff", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/platform-staff"] });
      setIsAddDialogOpen(false);
      setNewStaff({ firstName: "", lastName: "", email: "", role: "support_agent" });
      toast({ title: "Staff member added successfully" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to add staff member",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<PlatformStaff> }) => {
      return apiRequest("PATCH", `/api/admin/platform-staff/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/platform-staff"] });
      setIsEditDialogOpen(false);
      setSelectedStaff(null);
      toast({ title: "Staff member updated successfully" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update staff member",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/platform-staff/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/platform-staff"] });
      toast({ title: "Staff member deactivated" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to deactivate staff member",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/admin/platform-staff/${id}/reactivate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/platform-staff"] });
      toast({ title: "Staff member reactivated" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to reactivate staff member",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const canManageStaff = currentUser?.permissions?.canManageStaff ?? false;

  const { data: auditLog, isLoading: auditLogLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/platform-staff", selectedStaff?.id, "audit-log"],
    queryFn: async () => {
      const res = await apiRequest(
        "GET",
        `/api/admin/platform-staff/${selectedStaff!.id}/audit-log`,
      );
      return res.json();
    },
    enabled: isEditDialogOpen && !!selectedStaff?.id,
    staleTime: 0,
  });

  const orgChart = useMemo(() => getOrgChart(), []);

  const staffCountByRole = useMemo(() => {
    const counts: Record<string, number> = {};
    if (staff) {
      for (const member of staff) {
        if (member.isActive) {
          counts[member.role] = (counts[member.role] || 0) + 1;
        }
      }
    }
    return counts;
  }, [staff]);

  if (currentUserLoading) {
    return (
      <div className="space-y-6" data-testid="loading-state">
        {" "}
        <Skeleton className="h-8 w-64" /> <Skeleton className="h-64 w-full" />{" "}
      </div>
    );
  }

  if (currentUserError) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[400px] space-y-4"
        data-testid="error-state"
      >
        {" "}
        <Shield className="h-16 w-16 text-destructive opacity-50" />{" "}
        <h2 className="text-xl font-semibold">Error Loading Staff Data</h2>{" "}
        <p className="text-muted-foreground text-center max-w-md">
          Failed to load staff management data
        </p>{" "}
        <Button onClick={() => refetchCurrentUser()} data-testid="button-retry-load">
          {" "}
          Retry
        </Button>{" "}
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[400px] space-y-4"
        data-testid="access-denied-state"
      >
        {" "}
        <Shield className="h-16 w-16 text-muted-foreground opacity-50" />{" "}
        <h2 className="text-xl font-semibold">Access Denied</h2>{" "}
        <p className="text-muted-foreground text-center max-w-md">
          You are not authorized to access the admin
        </p>{" "}
      </div>
    );
  }

  const currentRoleDef = PLATFORM_ROLE_DEFINITIONS[currentUser.role as PlatformStaffRole];
  const permissionSectionsMap = Object.values(PLATFORM_PERMISSION_SECTIONS).reduce<
    Record<string, { label: string; description: string }>
  >((acc, s) => {
    acc[s.id] = { label: s.label, description: s.description };
    return acc;
  }, {});

  const advisoryOrgEntries = orgChart.filter((e) => e.role.isAdvisory);
  const coreOrgEntries = orgChart.filter((e) => !e.role.isAdvisory);

  return (
    <div className="space-y-6" data-testid="staff-management-page">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-staff-title">
            Platform Staff Management
          </h1>{" "}
          <p className="text-muted-foreground">
            Manage internal Halogate team access to the admin portal
          </p>{" "}
        </div>{" "}
        {canManageStaff && (
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <Button data-testid="button-add-staff" onClick={() => setIsAddDialogOpen(true)}>
              <UserPlus className="h-4 w-4 mr-2" /> Add Staff Member
            </Button>
            <DialogContent>
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Add Staff Member</DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Add a new team member to the Halogate admin portal
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <div className="grid gap-4 py-4">
                {" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="firstName">First Name</Label>{" "}
                    <Input
                      id="firstName"
                      value={newStaff.firstName}
                      onChange={(e) => setNewStaff({ ...newStaff, firstName: e.target.value })}
                      data-testid="input-first-name"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="lastName">Last Name</Label>{" "}
                    <Input
                      id="lastName"
                      value={newStaff.lastName}
                      onChange={(e) => setNewStaff({ ...newStaff, lastName: e.target.value })}
                      data-testid="input-last-name"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="email">Email</Label>{" "}
                  <Input
                    id="email"
                    type="email"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                    data-testid="input-email"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="role">Role</Label>{" "}
                  <Select
                    value={newStaff.role}
                    onValueChange={(value) =>
                      setNewStaff({ ...newStaff, role: value as PlatformStaffRole })
                    }
                  >
                    {" "}
                    <SelectTrigger data-testid="select-role">
                      {" "}
                      <SelectValue />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent className="max-h-80">
                      {" "}
                      <RoleSelectItems currentUserRole={currentUser.role} />{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
              </div>{" "}
              <DialogFooter>
                {" "}
                <Button
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                  data-testid="button-cancel-add"
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  onClick={() => createMutation.mutate(newStaff)}
                  disabled={
                    createMutation.isPending ||
                    !newStaff.firstName ||
                    !newStaff.lastName ||
                    !newStaff.email
                  }
                  data-testid="button-confirm-add"
                >
                  {" "}
                  {createMutation.isPending ? (
                    <>
                      {" "}
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Adding...
                    </>
                  ) : (
                    "Add Staff Member"
                  )}
                </Button>{" "}
              </DialogFooter>{" "}
            </DialogContent>{" "}
          </Dialog>
        )}
      </div>{" "}
      <Card data-testid="card-current-user">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Your Access</CardTitle>{" "}
          <CardDescription>Your current role and permissions</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="flex items-center gap-4 flex-wrap">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              {getRoleIcon(currentUser.role as PlatformStaffRole)}
              <span className="font-medium" data-testid="text-current-role-label">
                {" "}
                {currentRoleDef?.label || currentUser.role}
              </span>{" "}
            </div>{" "}
            <Badge variant="outline">{currentUser.email}</Badge>{" "}
            {currentRoleDef?.isAdvisory && (
              <Badge variant="secondary" data-testid="badge-advisory">
                Advisory
              </Badge>
            )}
            {currentRoleDef?.isDeprecated && (
              <Badge variant="destructive" data-testid="badge-deprecated">
                {" "}
                <AlertTriangle className="h-3 w-3 mr-1" /> Deprecated
              </Badge>
            )}
          </div>{" "}
          {currentRoleDef && (
            <div className="space-y-3">
              {" "}
              <p className="text-sm text-muted-foreground" data-testid="text-role-description">
                {" "}
                {currentRoleDef.description}
              </p>{" "}
              <div className="flex items-center gap-4 text-sm flex-wrap">
                {" "}
                <div className="flex items-center gap-1.5">
                  {" "}
                  <span className="text-muted-foreground">Domain:</span>{" "}
                  <span data-testid="text-role-domain">{currentRoleDef.domain}</span>{" "}
                </div>{" "}
                {currentRoleDef.reportsTo && (
                  <div className="flex items-center gap-1.5">
                    {" "}
                    <span className="text-muted-foreground">Reports to:</span>{" "}
                    <span data-testid="text-reports-to">
                      {" "}
                      {PLATFORM_ROLE_DEFINITIONS[currentRoleDef.reportsTo]?.label ||
                        currentRoleDef.reportsTo}
                    </span>{" "}
                  </div>
                )}
              </div>{" "}
              <div>
                {" "}
                <h4 className="text-sm font-medium mb-2">Accessible Sections</h4>{" "}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {" "}
                  {currentRoleDef.sections.map((section) => {
                    const sectionMeta = permissionSectionsMap[section.sectionId];
                    return (
                      <div
                        key={section.sectionId}
                        className="flex items-center justify-between gap-2 rounded-md border px-3 py-2"
                        data-testid={`permission-section-${section.sectionId.replace(/\./g, "-")}`}
                      >
                        {" "}
                        <div className="min-w-0">
                          {" "}
                          <div className="text-sm font-medium truncate">
                            {sectionMeta?.label || section.sectionId}
                          </div>{" "}
                          <div className="text-xs text-muted-foreground truncate">
                            {sectionMeta?.description}
                          </div>{" "}
                        </div>{" "}
                        <Badge
                          variant={section.access === "full" ? "default" : "secondary"}
                          className="shrink-0"
                          data-testid={`permission-access-${section.sectionId.replace(/\./g, "-")}`}
                        >
                          {" "}
                          {section.access === "full" ? "Full" : "Read"}
                        </Badge>{" "}
                      </div>
                    );
                  })}
                </div>{" "}
              </div>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-org-chart">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Organization Chart</CardTitle>{" "}
          <CardDescription>Role hierarchy and team structure</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          {coreOrgEntries.map((entry) => (
            <div key={entry.role.id} data-testid={`org-entry-${entry.role.id}`}>
              {" "}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  {getDomainIcon(entry.role.domain)}
                  <span className="font-medium">{entry.role.label}</span>{" "}
                  <Badge variant="outline" className="text-xs">
                    {entry.role.domain}
                  </Badge>{" "}
                </div>{" "}
                <Badge variant="secondary" data-testid={`org-count-${entry.role.id}`}>
                  {" "}
                  {staffCountByRole[entry.role.id] || 0} staff
                </Badge>{" "}
              </div>{" "}
              {entry.reports.length > 0 && (
                <div className="ml-6 mt-1 space-y-1 border-l pl-4">
                  {" "}
                  {entry.reports.map((report) => (
                    <div
                      key={report.id}
                      className="flex items-center justify-between gap-2 py-1 flex-wrap"
                      data-testid={`org-report-${report.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <ChevronRight className="h-3 w-3 text-muted-foreground" />{" "}
                        {getDomainIcon(report.domain)}
                        <span className="text-sm">{report.label}</span>{" "}
                      </div>{" "}
                      <Badge
                        variant="secondary"
                        className="text-xs"
                        data-testid={`org-count-${report.id}`}
                      >
                        {" "}
                        {staffCountByRole[report.id] || 0}
                      </Badge>{" "}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {advisoryOrgEntries.length > 0 && (
            <div className="mt-4 pt-4 border-t" data-testid="org-advisory-section">
              {" "}
              <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                {" "}
                <BookOpen className="h-4 w-4 text-teal-500" /> Advisory Roles
              </h4>{" "}
              <div className="space-y-2">
                {" "}
                {advisoryOrgEntries.map((entry) => (
                  <div key={entry.role.id} data-testid={`org-entry-${entry.role.id}`}>
                    {" "}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {getDomainIcon(entry.role.domain)}
                        <span className="font-medium text-sm">{entry.role.label}</span>{" "}
                        <Badge variant="outline" className="text-xs">
                          {entry.role.domain}
                        </Badge>{" "}
                      </div>{" "}
                      <Badge
                        variant="secondary"
                        className="text-xs"
                        data-testid={`org-count-${entry.role.id}`}
                      >
                        {" "}
                        {staffCountByRole[entry.role.id] || 0}
                      </Badge>{" "}
                    </div>{" "}
                    {entry.reports.length > 0 && (
                      <div className="ml-6 mt-1 space-y-1 border-l pl-4">
                        {" "}
                        {entry.reports.map((report) => (
                          <div
                            key={report.id}
                            className="flex items-center justify-between gap-2 py-1 flex-wrap"
                            data-testid={`org-report-${report.id}`}
                          >
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <ChevronRight className="h-3 w-3 text-muted-foreground" />{" "}
                              <span className="text-sm">{report.label}</span>{" "}
                            </div>{" "}
                            <Badge
                              variant="secondary"
                              className="text-xs"
                              data-testid={`org-count-${report.id}`}
                            >
                              {" "}
                              {staffCountByRole[report.id] || 0}
                            </Badge>{" "}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-staff-list">
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          {" "}
          <div>
            {" "}
            <CardTitle>Team Members</CardTitle>{" "}
            <CardDescription>All platform staff with admin portal access</CardDescription>{" "}
          </div>{" "}
          <Button
            variant="outline"
            size="icon"
            onClick={() => refetchStaff()}
            disabled={staffLoading}
            data-testid="button-refresh-staff"
          >
            {" "}
            <RefreshCw className={`h-4 w-4 ${staffLoading ? "animate-spin" : ""}`} />{" "}
          </Button>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {staffError ? (
            <div className="text-center py-12 text-destructive" data-testid="staff-error">
              {" "}
              <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
              <h3 className="text-lg font-medium">Failed to load staff members</h3>{" "}
              <p className="max-w-xs mx-auto mt-2 text-sm text-muted-foreground mb-4">
                There was an error retrieving the team
              </p>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetchStaff()}
                data-testid="button-retry-staff"
              >
                {" "}
                <RefreshCw className="h-4 w-4 mr-2" /> Retry
              </Button>{" "}
            </div>
          ) : !staff || (staff.length === 0 && !staffLoading) ? (
            <div className="text-center py-12 text-muted-foreground" data-testid="staff-empty">
              {" "}
              <Users className="h-12 w-12 mx-auto mb-4 opacity-20" />{" "}
              <h3 className="text-lg font-medium text-foreground">No staff members found</h3>{" "}
              <p className="max-w-xs mx-auto mt-2">
                {" "}
                There are currently no other staff members registered. Use the "Add Staff Member"
                button to invite your team.
              </p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead data-testid="header-name">Name</TableHead>{" "}
                  <TableHead data-testid="header-email">Email</TableHead>{" "}
                  <TableHead data-testid="header-role">Role</TableHead>{" "}
                  <TableHead data-testid="header-status">Status</TableHead>{" "}
                  <TableHead data-testid="header-last-login">Last Login</TableHead>{" "}
                  {canManageStaff && (
                    <TableHead className="w-10" data-testid="header-actions"></TableHead>
                  )}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {staffLoading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i} data-testid={`row-skeleton-${i}`}>
                        {" "}
                        <TableCell>
                          <Skeleton className="h-6 w-32" />
                        </TableCell>{" "}
                        <TableCell>
                          <Skeleton className="h-6 w-48" />
                        </TableCell>{" "}
                        <TableCell>
                          <Skeleton className="h-6 w-24" />
                        </TableCell>{" "}
                        <TableCell>
                          <Skeleton className="h-6 w-16" />
                        </TableCell>{" "}
                        <TableCell>
                          <Skeleton className="h-6 w-24" />
                        </TableCell>{" "}
                        {canManageStaff && (
                          <TableCell>
                            <Skeleton className="h-8 w-8 rounded-full" />
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  : staff?.map((member) => {
                      const memberRoleDef =
                        PLATFORM_ROLE_DEFINITIONS[member.role as PlatformStaffRole];
                      return (
                        <TableRow key={member.id} data-testid={`row-staff-${member.id}`}>
                          {" "}
                          <TableCell className="font-medium" data-testid={`text-name-${member.id}`}>
                            {" "}
                            {member.firstName} {member.lastName}
                            {member.id === currentUser.id && (
                              <Badge variant="outline" className="ml-2" data-testid="badge-you">
                                You
                              </Badge>
                            )}
                          </TableCell>{" "}
                          <TableCell data-testid={`text-email-${member.id}`}>
                            {member.email}
                          </TableCell>{" "}
                          <TableCell data-testid={`text-role-${member.id}`}>
                            {" "}
                            <div className="flex items-center gap-2 flex-wrap">
                              {" "}
                              {getRoleIcon(member.role as PlatformStaffRole)}
                              <span>{memberRoleDef?.label || member.role}</span>{" "}
                              {memberRoleDef && (
                                <Badge variant="outline" className="text-xs">
                                  {memberRoleDef.domain}
                                </Badge>
                              )}
                              {memberRoleDef?.isAdvisory && (
                                <Badge
                                  variant="secondary"
                                  className="text-xs"
                                  data-testid={`badge-advisory-${member.id}`}
                                >
                                  Advisory
                                </Badge>
                              )}
                              {memberRoleDef?.isDeprecated && (
                                <Badge
                                  variant="destructive"
                                  className="text-xs"
                                  data-testid={`badge-deprecated-${member.id}`}
                                >
                                  {" "}
                                  <AlertTriangle className="h-3 w-3 mr-0.5" /> Legacy
                                </Badge>
                              )}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell data-testid={`status-active-${member.id}`}>
                            {" "}
                            <Badge variant={member.isActive ? "default" : "secondary"}>
                              {" "}
                              {member.isActive ? "Active" : "Inactive"}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell
                            className="text-muted-foreground"
                            data-testid={`text-last-login-${member.id}`}
                          >
                            {" "}
                            {member.lastLoginAt
                              ? new Date(member.lastLoginAt).toLocaleDateString()
                              : "Never"}
                          </TableCell>{" "}
                          {canManageStaff && (
                            <TableCell>
                              {" "}
                              {member.id !== currentUser.id && (
                                <DropdownMenu>
                                  {" "}
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      data-testid={`button-actions-${member.id}`}
                                      aria-label="More actions"
                                    >
                                      {" "}
                                      <MoreVertical className="h-4 w-4" />{" "}
                                    </Button>
                                  </DropdownMenuTrigger>{" "}
                                  <DropdownMenuContent
                                    align="end"
                                    data-testid={`dropdown-actions-${member.id}`}
                                  >
                                    {" "}
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setSelectedStaff(member);
                                        setIsEditDialogOpen(true);
                                      }}
                                      data-testid={`button-edit-${member.id}`}
                                    >
                                      {" "}
                                      <UserCog className="h-4 w-4 mr-2" /> Edit
                                    </DropdownMenuItem>{" "}
                                    {member.isActive ? (
                                      <DropdownMenuItem
                                        onClick={() => deactivateMutation.mutate(member.id)}
                                        className="text-destructive"
                                        disabled={deactivateMutation.isPending}
                                        data-testid={`button-deactivate-${member.id}`}
                                      >
                                        {" "}
                                        {deactivateMutation.isPending &&
                                        deactivateMutation.variables === member.id ? (
                                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        ) : (
                                          <PowerOff className="h-4 w-4 mr-2" />
                                        )}
                                        Deactivate
                                      </DropdownMenuItem>
                                    ) : (
                                      <DropdownMenuItem
                                        onClick={() => reactivateMutation.mutate(member.id)}
                                        disabled={reactivateMutation.isPending}
                                        data-testid={`button-reactivate-${member.id}`}
                                      >
                                        {" "}
                                        {reactivateMutation.isPending &&
                                        reactivateMutation.variables === member.id ? (
                                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        ) : (
                                          <Power className="h-4 w-4 mr-2" />
                                        )}
                                        Reactivate
                                      </DropdownMenuItem>
                                    )}
                                  </DropdownMenuContent>{" "}
                                </DropdownMenu>
                              )}
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        {" "}
        <DialogContent>
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Edit Staff Member</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Update role and permissions for {selectedStaff?.firstName} {selectedStaff?.lastName}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedStaff && (
            <div className="grid gap-4 py-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="editFirstName">First Name</Label>{" "}
                  <Input
                    id="editFirstName"
                    value={selectedStaff.firstName}
                    onChange={(e) =>
                      setSelectedStaff({ ...selectedStaff, firstName: e.target.value })
                    }
                    data-testid="input-edit-first-name"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="editLastName">Last Name</Label>{" "}
                  <Input
                    id="editLastName"
                    value={selectedStaff.lastName}
                    onChange={(e) =>
                      setSelectedStaff({ ...selectedStaff, lastName: e.target.value })
                    }
                    data-testid="input-edit-last-name"
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="editRole">Role</Label>{" "}
                <Select
                  value={selectedStaff.role}
                  onValueChange={(value) =>
                    setSelectedStaff({ ...selectedStaff, role: value as PlatformStaffRole })
                  }
                  disabled={currentUser?.role !== "owner" && selectedStaff.role === "owner"}
                >
                  {" "}
                  <SelectTrigger data-testid="select-edit-role">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent className="max-h-80">
                    {" "}
                    <RoleSelectItems currentUserRole={currentUser?.role || ""} />{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </div>
          )}
          {selectedStaff && (
            <div className="border-t pt-4" data-testid="audit-log-section">
              <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                <FileSearch className="h-4 w-4 text-muted-foreground" />
                Audit History
              </h4>
              {auditLogLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : !auditLog || auditLog.length === 0 ? (
                <p className="text-xs text-muted-foreground py-2" data-testid="audit-log-empty">
                  No audit history for this staff member.
                </p>
              ) : (
                <div className="max-h-40 overflow-y-auto space-y-1" data-testid="audit-log-list">
                  {auditLog.map((entry: any) => (
                    <div
                      key={entry.id}
                      className="flex items-start justify-between gap-2 text-xs rounded border px-2 py-1.5"
                      data-testid={`audit-entry-${entry.id}`}
                    >
                      <div className="min-w-0">
                        <span className="font-medium capitalize">
                          {entry.action?.replace(/_/g, " ")}
                        </span>
                        {entry.previousValue && entry.newValue && (
                          <span className="text-muted-foreground ml-1">
                            <span className="line-through">{entry.previousValue}</span>
                            {" → "}
                            <span>{entry.newValue}</span>
                          </span>
                        )}
                        <span className="block text-muted-foreground mt-0.5">
                          by {entry.performedByEmail}
                        </span>
                      </div>
                      <span className="text-muted-foreground shrink-0">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setSelectedStaff(null);
              }}
              data-testid="button-cancel-edit"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={() => {
                if (selectedStaff) {
                  updateMutation.mutate({
                    id: selectedStaff.id,
                    data: {
                      firstName: selectedStaff.firstName,
                      lastName: selectedStaff.lastName,
                      role: selectedStaff.role,
                    },
                  });
                }
              }}
              disabled={updateMutation.isPending}
              data-testid="button-confirm-edit"
            >
              {" "}
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
