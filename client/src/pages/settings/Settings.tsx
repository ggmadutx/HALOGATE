import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Settings as SettingsIcon,
  Shield,
  User,
  Bell,
  Users,
  Plus,
  Copy,
  Trash2,
  Loader2,
  Mail,
  Clock,
  Pencil,
  RefreshCw,
  UserX,
  Globe,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Headphones,
  ArrowRight,
  Phone,
  MessageSquare,
  Zap,
  Building2,
  FileSpreadsheet,
  Leaf,
  ListChecks,
} from "lucide-react";
import { ROLE_ACCESS_MATRIX } from "@shared/roleAccessMatrix";
import { SupportContactModal } from "@/components/ui/SupportContactModal";
import { BulkImportWizard } from "@/components/admin/BulkImportWizard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  DialogFooter,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import SessionManagement from "@/components/security/SessionManagement";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatDistanceToNow } from "date-fns";

interface TeamMember {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  role: string | null;
  profileImageUrl: string | null;
  createdAt: string | null;
  status: string | null;
  lastLoginAt: string | null;
}

interface TeamInvitation {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  status: "pending" | "accepted" | "expired" | "revoked";
  expiresAt: string;
  createdAt: string;
}

interface SeatUsage {
  tier: string;
  tierConfig: {
    monthlyPrice: number;
    totalSeats: number;
    specialistSeats: number;
    datastewardSeats: number;
    availableRoles: string[];
  };
  usage: {
    currentSeats: number;
    availableSeats: number;
    activeUsers: number;
    pendingInvitations: number;
    specialistSeatsUsed: number;
    datastewardSeatsUsed: number;
  };
  roleCounts: Record<string, number>;
  availableRolesWithMetadata: Array<{
    role: string;
    label: string;
    description: string;
    isSpecialist: boolean;
  }>;
}

function getInitials(firstName?: string | null, lastName?: string | null): string {
  const first = firstName?.charAt(0).toUpperCase() || "";
  const last = lastName?.charAt(0).toUpperCase() || "";
  return first + last || "U";
}

const roleLabels: Record<string, string> = {
  admin: "Administrator",
  compliance_officer: "Compliance Officer",
  dpo: "Data Protection Officer",
  privacy_manager: "Privacy Manager",
  privacy_analyst: "Privacy Analyst",
  security_architect: "Security Architect",
  data_steward: "Data Steward",
  executive_sponsor: "Executive Sponsor",
  auditor: "Auditor",
  viewer: "Viewer",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  accepted: "bg-green-500/10 text-green-600 border-green-500/20",
  expired: "bg-muted text-muted-foreground",
  revoked: "bg-red-500/10 text-red-600 border-red-500/20",
};

const userStatusColors: Record<string, string> = {
  active: "bg-green-500/10 text-green-600 border-green-500/20",
  suspended: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  deactivated: "bg-red-500/10 text-red-600 border-red-500/20",
  invited: "bg-blue-500/10 text-blue-600 border-blue-500/20",
};

function TeamManagement() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [newInvite, setNewInvite] = useState({
    email: "",
    firstName: "",
    lastName: "",
    role: "viewer" as string,
  });

  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [editRole, setEditRole] = useState<string>("");
  const [showEditRoleDialog, setShowEditRoleDialog] = useState(false);

  const [removingMember, setRemovingMember] = useState<TeamMember | null>(null);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);

  const {
    data: teamMembers,
    isLoading: loadingMembers,
    isError: errorMembers,
  } = useQuery<TeamMember[]>({
    queryKey: ["/api/team"],
  });

  const {
    data: invitations,
    isLoading: loadingInvitations,
    isError: errorInvitations,
  } = useQuery<TeamInvitation[]>({
    queryKey: ["/api/team/invitations"],
  });

  const {
    data: seatUsage,
    isLoading: loadingSeatUsage,
    isError: errorSeatUsage,
  } = useQuery<SeatUsage>({
    queryKey: ["/api/team/seat-usage"],
  });

  const createInviteMutation = useMutation({
    mutationFn: async (data: typeof newInvite) => {
      const response = await apiRequest("POST", "/api/team/invitations", data);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/team/invitations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/team/seat-usage"] });
      setShowInviteDialog(false);
      setNewInvite({ email: "", firstName: "", lastName: "", role: "viewer" });
      const inviteUrl = `${window.location.origin}/activate?token=${data.token}`;
      navigator.clipboard.writeText(inviteUrl);
      toast({
        title: "Invitation Created",
        description: "The invitation link has been copied to your",
      });
    },
    onError: (error: any) => {
      let description = error.message || "Failed to create invitation";
      if (error.code === "SEAT_LIMIT_REACHED" || error.code === "SPECIALIST_SEAT_LIMIT_REACHED") {
        description = "Your plan's seat limit has been reached";
      } else if (error.code === "ROLE_NOT_AVAILABLE") {
        description = "This role is not available on your";
      }
      toast({
        title: "Error",
        description,
        variant: "destructive",
      });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: async (id: string) => {
      setRevokingId(id);
      const response = await apiRequest("POST", `/api/team/invitations/${id}/revoke`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team/invitations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/team/seat-usage"] });
      toast({ title: "Invitation Revoked", description: "The invitation cancelled." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to revoke invitation",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setRevokingId(null);
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ memberId, role }: { memberId: string; role: string }) => {
      const response = await apiRequest("PATCH", `/api/team/members/${memberId}`, { role });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team"] });
      queryClient.invalidateQueries({ queryKey: ["/api/team/seat-usage"] });
      setShowEditRoleDialog(false);
      setEditingMember(null);
      toast({ title: "Role Updated", description: "Team member role updated." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update role",
        variant: "destructive",
      });
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: async (memberId: string) => {
      const response = await apiRequest("DELETE", `/api/team/members/${memberId}`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team"] });
      queryClient.invalidateQueries({ queryKey: ["/api/team/seat-usage"] });
      setShowRemoveDialog(false);
      setRemovingMember(null);
      toast({ title: "Access Removed", description: "Team member deactivated." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove access",
        variant: "destructive",
      });
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: async (memberId: string) => {
      const response = await apiRequest("POST", `/api/team/members/${memberId}/reactivate`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team"] });
      queryClient.invalidateQueries({ queryKey: ["/api/team/seat-usage"] });
      toast({ title: "Access Restored", description: "Team member has been reactivated." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reactivate member",
        variant: "destructive",
      });
    },
  });

  const copyInviteLink = (token: string) => {
    const url = `${window.location.origin}/activate?token=${token}`;
    navigator.clipboard.writeText(url);
    toast({ title: "Link Copied", description: "Invitation link copied to clipboard." });
  };

  const openEditRoleDialog = (member: TeamMember) => {
    setEditingMember(member);
    setEditRole(member.role || "viewer");
    setShowEditRoleDialog(true);
  };

  const openRemoveDialog = (member: TeamMember) => {
    setRemovingMember(member);
    setShowRemoveDialog(true);
  };

  const pendingInvitations = (invitations ?? []).filter((i) => i.status === "pending");
  const isCurrentUser = (memberId: string) => currentUser?.id === memberId;

  return (
    <div className="space-y-6">
      {" "}
      {seatUsage && (
        <Card data-testid="card-seat-usage" className="hover-elevate">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <div className="flex items-center justify-between gap-4">
              {" "}
              <div>
                {" "}
                <CardTitle className="text-base">Seat Usage</CardTitle>{" "}
                <CardDescription>
                  {" "}
                  {seatUsage.usage.currentSeats} of{" "}
                  {seatUsage.tierConfig.totalSeats === -1
                    ? "Unlimited"
                    : seatUsage.tierConfig.totalSeats}{" "}
                  seats used
                </CardDescription>{" "}
              </div>{" "}
              <Badge variant="outline" className="capitalize" data-testid="badge-tier">
                {seatUsage.tier.replace("_", " ")}
              </Badge>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {seatUsage.tierConfig.totalSeats !== -1 && (
              <div className="space-y-2">
                {" "}
                <Progress
                  value={(seatUsage.usage.currentSeats / seatUsage.tierConfig.totalSeats) * 100}
                  className="h-2"
                  data-testid="progress-seat-usage"
                />{" "}
                <div className="flex justify-between text-xs text-muted-foreground">
                  {" "}
                  <span data-testid="text-active-pending">
                    {seatUsage.usage.activeUsers} active, {seatUsage.usage.pendingInvitations}{" "}
                    pending
                  </span>{" "}
                  <span data-testid="text-available-seats">
                    {seatUsage.usage.availableSeats} available
                  </span>{" "}
                </div>{" "}
              </div>
            )}
            {seatUsage.tierConfig.specialistSeats > 0 && (
              <div
                className="mt-3 text-xs text-muted-foreground"
                data-testid="text-specialist-seats"
              >
                {" "}
                Specialist seats: {seatUsage.usage.specialistSeatsUsed}/
                {seatUsage.tierConfig.specialistSeats}
              </div>
            )}
          </CardContent>{" "}
        </Card>
      )}
      <Card>
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
          {" "}
          <div>
            {" "}
            <CardTitle>Team Members</CardTitle>{" "}
          </div>{" "}
          <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
            {" "}
            <DialogTrigger asChild>
              <Button data-testid="button-invite-team-member">
                {" "}
                <Plus className="w-4 h-4 mr-2" /> Invite Member
              </Button>
            </DialogTrigger>{" "}
            <DialogContent className="max-w-md">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Invite Team Member</DialogTitle>{" "}
                <DialogDescription>
                  Send an invitation to join your organization
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <div className="space-y-4 py-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Email Address</Label>{" "}
                  <Input
                    data-testid="input-team-invite-email"
                    type="email"
                    value={newInvite.email}
                    onChange={(e) => setNewInvite({ ...newInvite, email: e.target.value })}
                    placeholder="colleague@company.com"
                  />{" "}
                </div>{" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>First Name (Optional)</Label>{" "}
                    <Input
                      data-testid="input-team-invite-first-name"
                      value={newInvite.firstName}
                      onChange={(e) => setNewInvite({ ...newInvite, firstName: e.target.value })}
                      placeholder="Jane"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Last Name (Optional)</Label>{" "}
                    <Input
                      data-testid="input-team-invite-last-name"
                      value={newInvite.lastName}
                      onChange={(e) => setNewInvite({ ...newInvite, lastName: e.target.value })}
                      placeholder="Doe"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Access Role</Label>{" "}
                  <Select
                    value={newInvite.role}
                    onValueChange={(v) => setNewInvite({ ...newInvite, role: v })}
                  >
                    {" "}
                    <SelectTrigger data-testid="select-team-invite-role">
                      {" "}
                      <SelectValue />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {seatUsage?.availableRolesWithMetadata?.map((roleInfo) => (
                        <SelectItem
                          key={roleInfo.role}
                          value={roleInfo.role}
                          data-testid={`select-item-role-${roleInfo.role}`}
                        >
                          {" "}
                          <div className="flex flex-col items-start">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <span className="font-medium">{roleInfo.label}</span>{" "}
                              {roleInfo.isSpecialist && (
                                <Badge variant="secondary" className="text-xs px-1 py-0">
                                  Specialist
                                </Badge>
                              )}
                            </div>{" "}
                            <span className="text-xs text-muted-foreground">
                              {roleInfo.description}
                            </span>{" "}
                          </div>{" "}
                        </SelectItem>
                      )) ?? (
                        <>
                          {" "}
                          <SelectItem value="admin">Administrator</SelectItem>{" "}
                          <SelectItem value="viewer">Viewer</SelectItem>{" "}
                        </>
                      )}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
              </div>{" "}
              <DialogFooter>
                {" "}
                <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
                  Cancel
                </Button>{" "}
                <Button
                  data-testid="button-send-team-invitation"
                  onClick={() => createInviteMutation.mutate(newInvite)}
                  disabled={!newInvite.email || createInviteMutation.isPending}
                >
                  {" "}
                  {createInviteMutation.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Send Invitation
                </Button>{" "}
              </DialogFooter>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {loadingMembers ? (
            <div className="flex items-center justify-center py-8">
              {" "}
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />{" "}
            </div>
          ) : (
            <div className="space-y-3">
              {" "}
              {(teamMembers ?? []).map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-4 p-3 rounded-md bg-muted/30 hover-elevate"
                  data-testid={`team-member-${member.id}`}
                >
                  {" "}
                  <Avatar className="h-10 w-10">
                    {" "}
                    {member.profileImageUrl && (
                      <AvatarImage src={member.profileImageUrl} alt={member.firstName || "User"} />
                    )}
                    <AvatarFallback>
                      {" "}
                      {getInitials(member.firstName, member.lastName)}
                    </AvatarFallback>{" "}
                  </Avatar>{" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <div className="font-medium truncate flex items-center gap-2 flex-wrap">
                      {" "}
                      {member.firstName || member.lastName
                        ? `${member.firstName || ""} ${member.lastName || ""}`.trim()
                        : "Unnamed User"}
                      {isCurrentUser(member.id) && (
                        <span className="text-xs text-muted-foreground">(You)</span>
                      )}
                    </div>{" "}
                    <div className="text-sm text-muted-foreground truncate">{member.email}</div>{" "}
                    {member.lastLoginAt && (
                      <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        {" "}
                        <Clock className="h-3 w-3" /> Last login:{" "}
                        {formatDistanceToNow(new Date(member.lastLoginAt), { addSuffix: true })}
                      </div>
                    )}
                  </div>{" "}
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {" "}
                    {member.status && member.status !== "active" && (
                      <Badge
                        variant="outline"
                        className={`capitalize text-xs ${userStatusColors[member.status] || ""}`}
                        data-testid={`badge-status-${member.id}`}
                      >
                        {" "}
                        {member.status}
                      </Badge>
                    )}
                    {member.status === "active" && (
                      <Badge
                        variant="outline"
                        className={`capitalize text-xs ${userStatusColors.active}`}
                        data-testid={`badge-status-${member.id}`}
                      >
                        {" "}
                        Active
                      </Badge>
                    )}
                    <Badge variant="outline" className="capitalize shrink-0">
                      {" "}
                      {roleLabels[member.role || "viewer"] || member.role}
                    </Badge>{" "}
                    {!isCurrentUser(member.id) && member.status !== "deactivated" && (
                      <div className="flex gap-1">
                        {" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openEditRoleDialog(member)}
                          data-testid={`button-edit-role-${member.id}`}
                          title="Edit Role"
                        >
                          {" "}
                          <Pencil className="w-4 h-4" />{" "}
                        </Button>{" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openRemoveDialog(member)}
                          data-testid={`button-remove-access-${member.id}`}
                          title="Remove Access"
                        >
                          {" "}
                          <UserX className="w-4 h-4" />{" "}
                        </Button>{" "}
                      </div>
                    )}
                    {!isCurrentUser(member.id) && member.status === "deactivated" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => reactivateMutation.mutate(member.id)}
                        disabled={reactivateMutation.isPending}
                        data-testid={`button-reactivate-${member.id}`}
                      >
                        {" "}
                        {reactivateMutation.isPending ? (
                          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                        ) : (
                          <RefreshCw className="w-4 h-4 mr-1" />
                        )}
                        Reactivate
                      </Button>
                    )}
                  </div>{" "}
                </div>
              ))}
              {(teamMembers ?? []).length === 0 && (
                <p className="text-center text-muted-foreground py-4">No team members yet</p>
              )}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={showEditRoleDialog} onOpenChange={setShowEditRoleDialog}>
        {" "}
        <DialogContent className="max-w-md">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Edit Role</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Change the role for {editingMember?.firstName || editingMember?.email || "this user"}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 py-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>New Role</Label>{" "}
              <Select value={editRole} onValueChange={setEditRole}>
                {" "}
                <SelectTrigger data-testid="select-edit-role">
                  {" "}
                  <SelectValue />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {seatUsage?.availableRolesWithMetadata?.map((roleInfo) => (
                    <SelectItem
                      key={roleInfo.role}
                      value={roleInfo.role}
                      data-testid={`select-item-edit-role-${roleInfo.role}`}
                    >
                      {" "}
                      <div className="flex flex-col items-start">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <span className="font-medium">{roleInfo.label}</span>{" "}
                          {roleInfo.isSpecialist && (
                            <Badge variant="secondary" className="text-xs px-1 py-0">
                              Specialist
                            </Badge>
                          )}
                        </div>{" "}
                        <span className="text-xs text-muted-foreground">
                          {roleInfo.description}
                        </span>{" "}
                      </div>{" "}
                    </SelectItem>
                  )) ?? (
                    <>
                      {" "}
                      <SelectItem value="admin">Administrator</SelectItem>{" "}
                      <SelectItem value="viewer">Viewer</SelectItem>{" "}
                    </>
                  )}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setShowEditRoleDialog(false)}>
              Cancel
            </Button>{" "}
            <Button
              data-testid="button-save-role"
              onClick={() =>
                editingMember &&
                updateRoleMutation.mutate({ memberId: editingMember.id, role: editRole })
              }
              disabled={updateRoleMutation.isPending || editRole === editingMember?.role}
            >
              {" "}
              {updateRoleMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Role
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <ConfirmDialog
        open={showRemoveDialog}
        onOpenChange={setShowRemoveDialog}
        onConfirm={() => {
          if (removingMember) {
            deactivateMutation.mutate(removingMember.id);
          }
        }}
        title="Remove Access"
        description={
          <>
            {" "}
            <p>
              Are you sure you want to remove access for{" "}
              <strong>{removingMember?.firstName || removingMember?.email || "this user"}</strong>?
            </p>{" "}
            <p className="mt-2">They will no longer be able to access your organization.</p>{" "}
          </>
        }
        confirmText="Remove Access"
        variant="destructive"
        isLoading={deactivateMutation.isPending}
      />{" "}
      {pendingInvitations.length > 0 && (
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2 text-base">
              {" "}
              <Mail className="h-4 w-4" /> Pending Invitations
            </CardTitle>{" "}
            <CardDescription>Invitations waiting for acceptance</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-3">
              {" "}
              {pendingInvitations.map((invitation) => {
                const isExpired = new Date(invitation.expiresAt) < new Date();
                return (
                  <div
                    key={invitation.id}
                    className="flex items-center gap-4 p-3 rounded-md border hover-elevate"
                    data-testid={`team-invitation-${invitation.id}`}
                  >
                    {" "}
                    <div className="flex-1 min-w-0">
                      {" "}
                      <div className="font-medium truncate">
                        {" "}
                        {invitation.firstName || invitation.lastName
                          ? `${invitation.firstName || ""} ${invitation.lastName || ""}`.trim()
                          : invitation.email}
                      </div>{" "}
                      <div className="text-sm text-muted-foreground truncate flex items-center gap-2 flex-wrap">
                        {" "}
                        <span>{invitation.email}</span>{" "}
                        <span className="text-xs">
                          {" "}
                          <Clock className="w-3 h-3 inline mr-1" />{" "}
                          {isExpired
                            ? "Expired"
                            : `Expires ${formatDistanceToNow(new Date(invitation.expiresAt), { addSuffix: true })}`}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Badge variant="outline" className="capitalize shrink-0">
                      {" "}
                      {roleLabels[invitation.role] || invitation.role}
                    </Badge>{" "}
                    <div className="flex gap-1 shrink-0">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => copyInviteLink((invitation as any).token)}
                        data-testid={`button-copy-team-invite-${invitation.id}`}
                        title="Copy invitation link"
                      >
                        {" "}
                        <Copy className="w-4 h-4" />{" "}
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => revokeMutation.mutate(invitation.id)}
                        disabled={revokingId === invitation.id}
                        data-testid={`button-revoke-team-invite-${invitation.id}`}
                        title="Revoke invitation"
                      >
                        {" "}
                        {revokingId === invitation.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>{" "}
                    </div>{" "}
                  </div>
                );
              })}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}

// ==================== TIME ZONE SETTINGS ====================

interface TimezoneGroup {
  region: string;
  timezones: { value: string; label: string }[];
}

const TIMEZONE_GROUPS: TimezoneGroup[] = [
  {
    region: "Americas",
    timezones: [
      { value: "US/Eastern", label: "US Eastern" },
      { value: "US/Central", label: "US Central" },
      { value: "US/Pacific", label: "US Pacific" },
      { value: "America/New_York", label: "New York" },
      { value: "America/Chicago", label: "Chicago" },
      { value: "America/Los_Angeles", label: "Los Angeles" },
      { value: "America/Toronto", label: "Toronto" },
      { value: "America/Sao_Paulo", label: "São Paulo" },
    ],
  },
  {
    region: "Europe",
    timezones: [
      { value: "Europe/London", label: "London" },
      { value: "Europe/Paris", label: "Paris" },
      { value: "Europe/Berlin", label: "Berlin" },
      { value: "Europe/Amsterdam", label: "Amsterdam" },
      { value: "Europe/Zurich", label: "Zurich" },
    ],
  },
  {
    region: "Asia-Pacific",
    timezones: [
      { value: "Asia/Singapore", label: "Singapore" },
      { value: "Asia/Hong_Kong", label: "Hong Kong" },
      { value: "Asia/Tokyo", label: "Tokyo" },
      { value: "Asia/Sydney", label: "Sydney" },
      { value: "Asia/Dubai", label: "Dubai" },
    ],
  },
];

function getCurrentTimeInTimezone(timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(new Date());
  } catch {
    return "Unable to display time";
  }
}

function TimeZoneSettings() {
  const { toast } = useToast();
  const [currentTime, setCurrentTime] = useState<string>("");

  const {
    data: orgProfile,
    isLoading,
    isError,
  } = useQuery<{ timezone?: string }>({
    queryKey: ["/api/org-profile"],
  });

  const updateTimezoneMutation = useMutation({
    mutationFn: async (timezone: string) => {
      const response = await apiRequest("PATCH", "/api/org-profile/timezone", { timezone });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/org-profile"] });
      toast({
        title: "Time Zone Updated",
        description: "Your organization's time zone saved successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update time zone",
        variant: "destructive",
      });
    },
  });

  // Update current time every second when timezone is set
  const timezoneValue = orgProfile?.timezone;

  useEffect(() => {
    if (!timezoneValue) return;

    const updateTime = () => {
      setCurrentTime(getCurrentTimeInTimezone(timezoneValue));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [timezoneValue]);

  const selectedTimezone = TIMEZONE_GROUPS.flatMap((g) => g.timezones).find(
    (tz) => tz.value === orgProfile?.timezone,
  );

  return (
    <div className="space-y-6">
      {" "}
      <Card data-testid="card-timezone-settings" className="hover-elevate">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Clock className="h-5 w-5" /> Time Zone Settings
          </CardTitle>{" "}
          <CardDescription>Configure your organization's time zone</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          {selectedTimezone && orgProfile?.timezone && (
            <div
              className="p-4 rounded-lg border bg-primary/5 border-primary/20"
              data-testid="current-timezone-display"
            >
              {" "}
              <div className="flex items-center gap-2 mb-2">
                {" "}
                <CheckCircle2 className="h-4 w-4 text-primary" />{" "}
                <span className="text-sm font-medium">Current Time Zone</span>{" "}
              </div>{" "}
              <div className="flex items-center gap-3">
                {" "}
                <Clock className="h-5 w-5 text-muted-foreground" />{" "}
                <div>
                  {" "}
                  <p className="font-medium" data-testid="text-current-timezone">
                    {" "}
                    {selectedTimezone.label} ({orgProfile.timezone})
                  </p>{" "}
                  <p className="text-sm text-muted-foreground" data-testid="text-current-time">
                    {" "}
                    {currentTime || getCurrentTimeInTimezone(orgProfile.timezone)}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          )}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="timezone">Select Time Zone</Label>{" "}
            <Select
              value={orgProfile?.timezone || ""}
              onValueChange={(value) => updateTimezoneMutation.mutate(value)}
              disabled={updateTimezoneMutation.isPending || isLoading}
            >
              {" "}
              <SelectTrigger id="timezone" data-testid="select-timezone">
                {" "}
                <SelectValue placeholder="Choose a time zone..." />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                {TIMEZONE_GROUPS.map((group) => (
                  <div key={group.region}>
                    {" "}
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                      {" "}
                      {group.region}
                    </div>{" "}
                    {group.timezones.map((tz) => (
                      <SelectItem
                        key={tz.value}
                        value={tz.value}
                        data-testid={`option-timezone-${tz.value.replace(/\//g, "-")}`}
                      >
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Clock className="h-4 w-4" /> <span>{tz.label}</span>{" "}
                          <span className="text-xs text-muted-foreground">({tz.value})</span>{" "}
                        </div>{" "}
                      </SelectItem>
                    ))}
                  </div>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
            {updateTimezoneMutation.isPending && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {" "}
                <Loader2 className="h-4 w-4 animate-spin" /> <span>Updating time zone...</span>{" "}
              </div>
            )}
          </div>{" "}
          <div className="p-4 rounded-lg border bg-muted/30" data-testid="timezone-info">
            {" "}
            <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
              {" "}
              <AlertTriangle className="h-4 w-4 text-amber-500" /> How Time Zone Affects Your
              Organization
            </h4>{" "}
            <div className="space-y-2 text-sm text-muted-foreground">
              {" "}
              <div className="flex items-start gap-2">
                {" "}
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />{" "}
                <span>
                  <strong>SLA Calculations:</strong> Response and resolution deadlines are
                  calculated using this time zone
                </span>{" "}
              </div>{" "}
              <div className="flex items-start gap-2">
                {" "}
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />{" "}
                <span>
                  <strong>Report Timestamps:</strong> All compliance reports and audit logs use this
                  time zone
                </span>{" "}
              </div>{" "}
              <div className="flex items-start gap-2">
                {" "}
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />{" "}
                <span>
                  <strong>Notification Scheduling:</strong> Scheduled alerts and reminders are sent
                  based on this time zone
                </span>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

// ==================== DATA RESIDENCY SETTINGS ====================

interface DataRegionOption {
  value: string;
  label: string;
  location: string;
  compliance: string[];
  description: string;
}

const DATA_REGION_OPTIONS: DataRegionOption[] = [
  {
    value: "us-east",
    label: "US East (Virginia)",
    location: "Virginia, USA",
    compliance: ["CCPA", "HIPAA", "SOC 2"],
    description: "US data residency with CCPA and HIPAA compliance",
  },
  {
    value: "eu-west",
    label: "EU West (Frankfurt)",
    location: "Frankfurt, Germany",
    compliance: ["GDPR", "EU Data Residency", "ISO 27001"],
    description: "GDPR compliant with EU data sovereignty guarantees",
  },
  {
    value: "uk-south",
    label: "UK South (London)",
    location: "London, United Kingdom",
    compliance: ["UK GDPR", "Data Protection Act 2018", "Post-Brexit Sovereignty"],
    description: "UK GDPR compliant with post-Brexit data sovereignty",
  },
  {
    value: "ap-southeast",
    label: "APAC (Singapore)",
    location: "Singapore",
    compliance: ["PDPA", "APAC Data Residency", "MAS Guidelines"],
    description: "PDPA compliant with Asia-Pacific data residency",
  },
  {
    value: "me-central",
    label: "Middle East (UAE)",
    location: "Dubai, UAE",
    compliance: ["VARA", "GCC Data Residency", "DIFC Data Protection"],
    description: "VARA compliant with GCC data sovereignty requirements",
  },
];

const complianceBadgeColors: Record<string, string> = {
  GDPR: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "UK GDPR": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  CCPA: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  HIPAA: "bg-red-500/10 text-red-400 border-red-500/20",
  PDPA: "bg-green-500/10 text-green-400 border-green-500/20",
  VARA: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "SOC 2": "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  "ISO 27001": "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  "EU Data Residency": "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  "APAC Data Residency": "bg-teal-500/10 text-teal-400 border-teal-500/20",
  "GCC Data Residency": "bg-orange-500/10 text-orange-400 border-orange-500/20",
  "Post-Brexit Sovereignty": "bg-violet-500/10 text-violet-400 border-violet-500/20",
  "Data Protection Act 2018": "bg-violet-500/10 text-violet-400 border-violet-500/20",
  "MAS Guidelines": "bg-teal-500/10 text-teal-400 border-teal-500/20",
  "DIFC Data Protection": "bg-orange-500/10 text-orange-400 border-orange-500/20",
};

function DataResidency() {
  const { toast } = useToast();

  const {
    data: orgProfile,
    isLoading,
    isError,
  } = useQuery<{ dataRegion?: string }>({
    queryKey: ["/api/org-profile"],
  });

  const updateRegionMutation = useMutation({
    mutationFn: async (dataRegion: string) => {
      const response = await apiRequest("PATCH", "/api/org-profile/data-region", { dataRegion });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/org-profile"] });
      toast({
        title: "Data Region Updated",
        description: "Your preferred data region saved",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update data region",
        variant: "destructive",
      });
    },
  });

  const currentRegion = DATA_REGION_OPTIONS.find((r) => r.value === orgProfile?.dataRegion);

  return (
    <div className="space-y-6">
      {" "}
      <Card data-testid="card-data-residency" className="hover-elevate">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Globe className="h-5 w-5" /> Data Residency Settings
          </CardTitle>{" "}
          <CardDescription>Select your preferred data center region</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          {currentRegion && (
            <div
              className="p-4 rounded-lg border bg-primary/5 border-primary/20"
              data-testid="current-region-display"
            >
              {" "}
              <div className="flex items-center gap-2 mb-2">
                {" "}
                <CheckCircle2 className="h-4 w-4 text-primary" />{" "}
                <span className="text-sm font-medium">Current Region</span>{" "}
              </div>{" "}
              <div className="flex items-center gap-3">
                {" "}
                <MapPin className="h-5 w-5 text-muted-foreground" />{" "}
                <div>
                  {" "}
                  <p className="font-medium" data-testid="text-current-region">
                    {currentRegion.label}
                  </p>{" "}
                  <p className="text-sm text-muted-foreground">{currentRegion.location}</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex flex-wrap gap-2 mt-3">
                {" "}
                {currentRegion.compliance.map((badge) => (
                  <Badge
                    key={badge}
                    variant="outline"
                    className={complianceBadgeColors[badge] || ""}
                    data-testid={`badge-compliance-${badge.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {" "}
                    {badge}
                  </Badge>
                ))}
              </div>{" "}
            </div>
          )}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="data-region">Select Data Region</Label>{" "}
            <Select
              value={orgProfile?.dataRegion || ""}
              onValueChange={(value) => updateRegionMutation.mutate(value)}
              disabled={updateRegionMutation.isPending || isLoading}
            >
              {" "}
              <SelectTrigger id="data-region" data-testid="select-data-region">
                {" "}
                <SelectValue placeholder="Choose a data center region..." />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                {DATA_REGION_OPTIONS.map((region) => (
                  <SelectItem
                    key={region.value}
                    value={region.value}
                    data-testid={`option-region-${region.value}`}
                  >
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <MapPin className="h-4 w-4" /> <span>{region.label}</span>{" "}
                    </div>{" "}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
            {updateRegionMutation.isPending && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {" "}
                <Loader2 className="h-4 w-4 animate-spin" />{" "}
                <span>Updating region preference...</span>{" "}
              </div>
            )}
          </div>{" "}
          <div className="space-y-4">
            {" "}
            <h4 className="text-sm font-medium">Available Regions & Compliance</h4>{" "}
            <div className="grid gap-3">
              {" "}
              {DATA_REGION_OPTIONS.map((region) => (
                <div
                  key={region.value}
                  className={`p-4 rounded-lg border transition-colors ${
                    orgProfile?.dataRegion === region.value
                      ? "border-primary/50 bg-primary/5"
                      : "border-border hover-elevate"
                  }`}
                  data-testid={`card-region-${region.value}`}
                >
                  {" "}
                  <div className="flex items-start justify-between gap-4">
                    {" "}
                    <div className="space-y-1">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <MapPin className="h-4 w-4 text-muted-foreground" />{" "}
                        <span className="font-medium">{region.label}</span>{" "}
                        {orgProfile?.dataRegion === region.value && (
                          <Badge
                            variant="default"
                            className="text-xs"
                            data-testid={`badge-selected-${region.value}`}
                          >
                            {" "}
                            Selected
                          </Badge>
                        )}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground">{region.description}</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex flex-wrap gap-2 mt-3">
                    {" "}
                    {region.compliance.map((badge) => (
                      <Badge
                        key={badge}
                        variant="outline"
                        className={`text-xs ${complianceBadgeColors[badge] || ""}`}
                      >
                        {" "}
                        {badge}
                      </Badge>
                    ))}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-data-migration-notice">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2 text-base">
            {" "}
            <AlertTriangle className="h-5 w-5 text-amber-500" /> Data Migration Notice
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <p className="text-sm text-muted-foreground mb-4">
            Changing your data region preference saves your
          </p>{" "}
          <div className="space-y-2 text-sm">
            {" "}
            <div className="flex items-start gap-2">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />{" "}
              <span>New data will be stored in your selected region</span>{" "}
            </div>{" "}
            <div className="flex items-start gap-2">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />{" "}
              <span>Migration of existing data requires support assistance</span>{" "}
            </div>{" "}
            <div className="flex items-start gap-2">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />{" "}
              <span>Typical migration window: 2-4 business days</span>{" "}
            </div>{" "}
          </div>{" "}
          <Button
            variant="outline"
            className="mt-4"
            data-testid="button-contact-support-migration"
            onClick={() =>
              toast({
                title: "Support Contact",
                description: "Email support@halogate.io to initiate a data migration request",
              })
            }
          >
            {" "}
            <Mail className="h-4 w-4 mr-2" /> Contact Support for Migration
          </Button>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

// ==================== SUPPORT & SERVICE LEVEL ====================

interface RegionBusinessHours {
  region: string;
  timezone: string;
  timezoneOffset: number;
  hours: { start: number; end: number };
  workDays: number[];
  label: string;
}

const SUPPORT_REGIONS: RegionBusinessHours[] = [
  {
    region: "americas",
    timezone: "ET",
    timezoneOffset: -5,
    hours: { start: 9, end: 18 },
    workDays: [1, 2, 3, 4, 5],
    label: "Americas",
  },
  {
    region: "europe",
    timezone: "CET",
    timezoneOffset: 1,
    hours: { start: 9, end: 18 },
    workDays: [1, 2, 3, 4, 5],
    label: "Europe",
  },
  {
    region: "asia-pacific",
    timezone: "SGT",
    timezoneOffset: 8,
    hours: { start: 9, end: 18 },
    workDays: [1, 2, 3, 4, 5],
    label: "Asia-Pacific",
  },
  {
    region: "middle-east",
    timezone: "GST",
    timezoneOffset: 4,
    hours: { start: 9, end: 18 },
    workDays: [0, 1, 2, 3, 4],
    label: "Middle East",
  },
];

const SUPPORT_TIERS = [
  {
    id: "community",
    name: "Community (DIY)",
    description: "Email support within business hours",
    features: ["Knowledge base access", "Community forums", "Email support (48h response)"],
    icon: MessageSquare,
  },
  {
    id: "professional",
    name: "Professional",
    description: "Priority email support, prioritized by impact",
    features: [
      "Priority email queue",
      "Impact-based prioritization",
      "8h response SLA",
      "Technical documentation",
    ],
    icon: Mail,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Direct team access, dedicated success manager",
    features: [
      "Direct team access",
      "Dedicated success manager",
      "4h response SLA",
      "Quarterly business reviews",
    ],
    icon: Building2,
  },
  {
    id: "institutional",
    name: "Institutional",
    description: "24/7 dedicated support line, named account team",
    features: [
      "24/7 dedicated support line",
      "Named account team",
      "1h response SLA",
      "Custom integrations support",
      "On-site training available",
    ],
    icon: Phone,
  },
];

const ESCALATION_PATHS = [
  {
    id: "standard",
    name: "Standard Escalation",
    description: "For general inquiries and non-critical issues",
    steps: ["Support ticket submitted", "Team review (within SLA)", "Resolution & follow-up"],
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20",
  },
  {
    id: "critical",
    name: "Critical Escalation",
    description: "For urgent production issues or security incidents",
    steps: [
      "Direct escalation initiated",
      "Immediate response team engaged",
      "Resolution & post-incident review",
    ],
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/20",
  },
];

function SupportServiceLevel() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const getRegionStatus = useMemo(() => {
    return (region: RegionBusinessHours): { isOpen: boolean; statusText: string } => {
      const utcHour = currentTime.getUTCHours();
      const utcDay = currentTime.getUTCDay();

      const localHour = (utcHour + region.timezoneOffset + 24) % 24;
      const localDay = localHour < utcHour ? (utcDay + 1) % 7 : utcDay;

      const isWorkDay = region.workDays.includes(localDay);
      const isWithinHours = localHour >= region.hours.start && localHour < region.hours.end;
      const isOpen = isWorkDay && isWithinHours;

      if (isOpen) {
        const hoursRemaining = region.hours.end - localHour;
        return { isOpen: true, statusText: `Open · ${hoursRemaining}h remaining` };
      }

      return { isOpen: false, statusText: "Closed" };
    };
  }, [currentTime]);

  const getWorkDaysLabel = (workDays: number[]): string => {
    if (workDays.includes(0) && !workDays.includes(5)) {
      return "Sun-Thu";
    }
    return "Mon-Fri";
  };

  return (
    <div className="space-y-6">
      {" "}
      <Card data-testid="card-regional-support-hours" className="hover-elevate">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Globe className="h-5 w-5" /> Regional Support Hours
          </CardTitle>{" "}
          <CardDescription>Our global support team operates</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid gap-4 sm:grid-cols-2">
            {" "}
            {SUPPORT_REGIONS.map((region) => {
              const status = getRegionStatus(region);
              return (
                <div
                  key={region.region}
                  className={`p-4 rounded-lg border transition-colors ${
                    status.isOpen
                      ? "border-green-500/30 bg-green-500/5"
                      : "border-border bg-muted/30"
                  }`}
                  data-testid={`card-region-hours-${region.region}`}
                >
                  {" "}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <MapPin className="h-4 w-4 text-muted-foreground" />{" "}
                      <span
                        className="font-medium"
                        data-testid={`text-region-name-${region.region}`}
                      >
                        {" "}
                        {region.label}
                      </span>{" "}
                    </div>{" "}
                    <Badge
                      variant="outline"
                      className={
                        status.isOpen
                          ? "bg-green-500/10 text-green-400 border-green-500/20"
                          : "bg-muted text-muted-foreground"
                      }
                      data-testid={`badge-status-${region.region}`}
                    >
                      {" "}
                      <span
                        className={`inline-block w-2 h-2 rounded-full mr-1.5 ${
                          status.isOpen ? "bg-green-400 animate-pulse" : "bg-muted-foreground"
                        }`}
                      />{" "}
                      {status.isOpen ? "Open" : "Closed"}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="text-sm text-muted-foreground space-y-1">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Clock className="h-3.5 w-3.5" />{" "}
                      <span data-testid={`text-hours-${region.region}`}>
                        {" "}
                        {region.hours.start}:00 AM - {region.hours.end - 12}:00 PM {region.timezone}
                      </span>{" "}
                    </div>{" "}
                    <div className="text-xs" data-testid={`text-days-${region.region}`}>
                      {" "}
                      {getWorkDaysLabel(region.workDays)}
                    </div>{" "}
                  </div>{" "}
                </div>
              );
            })}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-support-tiers" className="hover-elevate">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Headphones className="h-5 w-5" /> Support Tiers
          </CardTitle>{" "}
          <CardDescription>Choose the support level</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid gap-4 md:grid-cols-2">
            {" "}
            {SUPPORT_TIERS.map((tier) => {
              const IconComponent = tier.icon;
              return (
                <div
                  key={tier.id}
                  className="p-4 rounded-lg border bg-muted/30 hover-elevate"
                  data-testid={`card-tier-${tier.id}`}
                >
                  {" "}
                  <div className="flex items-start gap-3 mb-3">
                    {" "}
                    <div className="p-2 rounded-md bg-primary/10">
                      {" "}
                      <IconComponent className="h-5 w-5 text-primary" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium" data-testid={`text-tier-name-${tier.id}`}>
                        {" "}
                        {tier.name}
                      </h4>{" "}
                      <p
                        className="text-sm text-muted-foreground"
                        data-testid={`text-tier-desc-${tier.id}`}
                      >
                        {" "}
                        {tier.description}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <ul className="space-y-1.5 pl-1">
                    {" "}
                    {tier.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        {" "}
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />{" "}
                        <span className="text-muted-foreground">{feature}</span>{" "}
                      </li>
                    ))}
                  </ul>{" "}
                </div>
              );
            })}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-escalation-paths" className="hover-elevate">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Zap className="h-5 w-5" /> Escalation Paths
          </CardTitle>{" "}
          <CardDescription>How issues are routed</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid gap-4 md:grid-cols-2">
            {" "}
            {ESCALATION_PATHS.map((path) => (
              <div
                key={path.id}
                className={`p-4 rounded-lg border ${path.borderColor} ${path.bgColor}`}
                data-testid={`card-escalation-${path.id}`}
              >
                {" "}
                <h4
                  className={`font-medium mb-1 ${path.color}`}
                  data-testid={`text-escalation-name-${path.id}`}
                >
                  {" "}
                  {path.name}
                </h4>{" "}
                <p
                  className="text-sm text-muted-foreground mb-4"
                  data-testid={`text-escalation-desc-${path.id}`}
                >
                  {" "}
                  {path.description}
                </p>{" "}
                <div className="space-y-2">
                  {" "}
                  {path.steps.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      {" "}
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${path.bgColor} ${path.color} border ${path.borderColor}`}
                      >
                        {" "}
                        {idx + 1}
                      </div>{" "}
                      <span className="text-muted-foreground">{step}</span>{" "}
                      {idx < path.steps.length - 1 && (
                        <ArrowRight className="h-3 w-3 text-muted-foreground/50 ml-auto shrink-0" />
                      )}
                    </div>
                  ))}
                </div>{" "}
              </div>
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-contact-support">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Mail className="h-5 w-5" /> Contact Support
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <p className="text-sm text-muted-foreground mb-4">
            Need assistance? Our team is here to
          </p>{" "}
          <div className="flex flex-wrap gap-3">
            {" "}
            <SupportContactModal
              trigger={
                <Button data-testid="button-contact-support">
                  {" "}
                  <MessageSquare className="h-4 w-4 mr-2" /> Contact Support
                </Button>
              }
            />{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

// ==================== COMPLIANCE SETTINGS ====================

const FRESHNESS_POLICY = [
  {
    state: "Fresh",
    range: "< 30 days",
    cardClass: "bg-emerald-500/5 border-emerald-500/20",
    textClass: "text-emerald-600 dark:text-emerald-400",
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    desc: "Evidence is current and audit-ready",
  },
  {
    state: "Aging",
    range: "30–60 days",
    cardClass: "bg-amber-500/5 border-amber-500/20",
    textClass: "text-amber-600 dark:text-amber-400",
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    desc: "Evidence is approaching staleness — plan a refresh",
  },
  {
    state: "Stale",
    range: "60–90 days",
    cardClass: "bg-orange-500/5 border-orange-500/20",
    textClass: "text-orange-600 dark:text-orange-400",
    badgeClass: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    desc: "Evidence should be reviewed and refreshed soon",
  },
  {
    state: "Expired",
    range: "90+ days",
    cardClass: "bg-red-500/5 border-red-500/20",
    textClass: "text-red-600 dark:text-red-400",
    badgeClass: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    desc: "Evidence is overdue for refresh and may fail audit",
  },
];

function ComplianceSettings() {
  const { data: onboardingSummary, isLoading } = useQuery<any>({
    queryKey: ["/api/client-onboarding/summary"],
  });

  return (
    <div className="space-y-6">
      <Card data-testid="card-onboarding-progress" className="hover-elevate">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-primary" />
            Platform Setup Progress
          </CardTitle>
          <CardDescription>
            Track your organization's onboarding completion across all setup steps
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-48" />
            </div>
          ) : onboardingSummary ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overall completion</span>
                <span className="text-sm font-bold" data-testid="text-onboarding-pct">
                  {onboardingSummary.completionPercent ?? 0}%
                </span>
              </div>
              <Progress
                value={onboardingSummary.completionPercent ?? 0}
                className="h-2"
                data-testid="progress-onboarding"
              />
              {onboardingSummary.completedSteps !== undefined && (
                <p className="text-xs text-muted-foreground" data-testid="text-onboarding-steps">
                  {onboardingSummary.completedSteps} of {onboardingSummary.totalSteps} steps
                  complete
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Onboarding data unavailable</p>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-evidence-freshness-policy" className="hover-elevate">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-emerald-500" />
            Evidence Freshness Policy
          </CardTitle>
          <CardDescription>
            Current thresholds used to classify evidence freshness across the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FRESHNESS_POLICY.map((tier) => (
              <div
                key={tier.state}
                className={`p-3 rounded-lg border ${tier.cardClass}`}
                data-testid={`card-freshness-tier-${tier.state.toLowerCase()}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-sm font-semibold ${tier.textClass}`}>{tier.state}</span>
                  <Badge variant="outline" className={`text-xs ${tier.badgeClass}`}>
                    {tier.range}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{tier.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground italic">
            Freshness is calculated from each evidence document's upload date. Contact your Halogate
            representative to request threshold adjustments.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Settings() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [showImportWizard, setShowImportWizard] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in-0 duration-500">
      {" "}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
            {" "}
            <SettingsIcon className="h-5 w-5 text-primary" />{" "}
          </div>{" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">
              {" "}
              Account Settings
            </h1>{" "}
            <p className="text-sm text-muted-foreground">
              Manage your account preferences and security
            </p>{" "}
          </div>{" "}
        </div>{" "}
        {isAdmin && (
          <Button onClick={() => setShowImportWizard(true)} data-testid="button-import-data">
            {" "}
            <FileSpreadsheet className="h-4 w-4 mr-2" /> Import Data
          </Button>
        )}
      </div>{" "}
      <BulkImportWizard open={showImportWizard} onOpenChange={setShowImportWizard} />{" "}
      <Tabs defaultValue="security" className="space-y-6">
        {" "}
        <TabsList data-testid="tabs-settings">
          {" "}
          <TabsTrigger value="profile" data-testid="tab-profile">
            {" "}
            <User className="h-4 w-4 mr-2" /> Profile
          </TabsTrigger>{" "}
          <TabsTrigger value="security" data-testid="tab-security">
            {" "}
            <Shield className="h-4 w-4 mr-2" /> Security
          </TabsTrigger>{" "}
          {isAdmin && (
            <TabsTrigger value="team" data-testid="tab-team">
              {" "}
              <Users className="h-4 w-4 mr-2" /> Team
            </TabsTrigger>
          )}
          <TabsTrigger value="notifications" data-testid="tab-notifications">
            {" "}
            <Bell className="h-4 w-4 mr-2" /> Notifications
          </TabsTrigger>{" "}
          {isAdmin && (
            <TabsTrigger value="timezone" data-testid="tab-timezone">
              {" "}
              <Clock className="h-4 w-4 mr-2" /> Time Zone
            </TabsTrigger>
          )}
          {isAdmin && (
            <TabsTrigger value="data-residency" data-testid="tab-data-residency">
              {" "}
              <Globe className="h-4 w-4 mr-2" /> Data Residency
            </TabsTrigger>
          )}
          {isAdmin && (
            <TabsTrigger value="compliance" data-testid="tab-compliance">
              {" "}
              <Leaf className="h-4 w-4 mr-2" /> Compliance
            </TabsTrigger>
          )}
          <TabsTrigger value="support" data-testid="tab-support">
            {" "}
            <Headphones className="h-4 w-4 mr-2" /> Support & Service Level
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="profile" className="space-y-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <User className="h-5 w-5" /> Profile Information
              </CardTitle>{" "}
              <CardDescription>Your personal information and account details</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6">
              {" "}
              <div className="flex items-center gap-4">
                {" "}
                <Avatar className="h-16 w-16">
                  {" "}
                  {user?.profileImageUrl && (
                    <AvatarImage src={user.profileImageUrl} alt={user.firstName || "User"} />
                  )}
                  <AvatarFallback className="text-lg">
                    {" "}
                    {getInitials(user?.firstName, user?.lastName)}
                  </AvatarFallback>{" "}
                </Avatar>{" "}
                <div>
                  {" "}
                  <h3 className="text-lg font-medium">
                    {" "}
                    {user?.firstName} {user?.lastName}
                  </h3>{" "}
                  <p className="text-sm text-muted-foreground">{user?.email}</p>{" "}
                  {(() => {
                    const roleEntry = user?.role
                      ? ROLE_ACCESS_MATRIX[user.role as keyof typeof ROLE_ACCESS_MATRIX]
                      : null;
                    return (
                      <>
                        {" "}
                        <Badge
                          variant="outline"
                          className="mt-1 capitalize"
                          data-testid="badge-user-role"
                        >
                          {" "}
                          {roleEntry?.label || user?.role || "User"}{" "}
                        </Badge>{" "}
                        {roleEntry && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {roleEntry.description}
                          </p>
                        )}{" "}
                      </>
                    );
                  })()}{" "}
                </div>{" "}
              </div>{" "}
              <div className="grid gap-4 sm:grid-cols-2">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">First Name</p>{" "}
                  <p className="text-sm">{user?.firstName || "Not set"}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Last Name</p>{" "}
                  <p className="text-sm">{user?.lastName || "Not set"}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Email</p>{" "}
                  <p className="text-sm">{user?.email || "Not set"}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Role</p>{" "}
                  <p className="text-sm">
                    {ROLE_ACCESS_MATRIX[user?.role as keyof typeof ROLE_ACCESS_MATRIX]?.label ||
                      user?.role ||
                      "User"}
                  </p>{" "}
                </div>{" "}
                {(() => {
                  const roleEntry = user?.role
                    ? ROLE_ACCESS_MATRIX[user.role as keyof typeof ROLE_ACCESS_MATRIX]
                    : null;
                  return roleEntry?.capabilities && roleEntry.capabilities.length > 0 ? (
                    <div className="space-y-1.5 sm:col-span-2" data-testid="profile-capabilities">
                      {" "}
                      <p className="text-sm font-medium text-muted-foreground">
                        Access Capabilities
                      </p>{" "}
                      <div className="flex flex-wrap gap-1.5">
                        {roleEntry.capabilities.map((cap) => (
                          <Badge key={cap} variant="secondary" className="text-xs">
                            {cap}
                          </Badge>
                        ))}
                      </div>{" "}
                    </div>
                  ) : null;
                })()}{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="security" className="space-y-6">
          {" "}
          <SessionManagement />{" "}
        </TabsContent>{" "}
        {isAdmin && (
          <TabsContent value="team" className="space-y-6">
            {" "}
            <TeamManagement />{" "}
          </TabsContent>
        )}
        <TabsContent value="notifications" className="space-y-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Bell className="h-5 w-5" /> Notification Preferences
              </CardTitle>{" "}
              <CardDescription>Configure how and when you receive</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Notification preferences can be managed from the
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {isAdmin && (
          <TabsContent value="timezone" className="space-y-6">
            {" "}
            <TimeZoneSettings />{" "}
          </TabsContent>
        )}
        {isAdmin && (
          <TabsContent value="data-residency" className="space-y-6">
            {" "}
            <DataResidency />{" "}
          </TabsContent>
        )}
        {isAdmin && (
          <TabsContent value="compliance" className="space-y-6">
            {" "}
            <ComplianceSettings />{" "}
          </TabsContent>
        )}
        <TabsContent value="support" className="space-y-6">
          {" "}
          <SupportServiceLevel />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
