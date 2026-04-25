import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Loader2,
  CheckCircle,
  XCircle,
  Shield,
  Building2,
  User,
  Clock,
  ExternalLink,
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface InvitationDetails {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  expiresAt: string;
  orgName: string;
}

interface ValidationResponse {
  valid: boolean;
  invitation?: InvitationDetails;
  error?: string;
  status?: string;
}

export default function Activate() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get("token");
    setToken(tokenParam);
  }, []);

  const {
    data: user,
    isLoading: userLoading,
    isError: isErrorUser,
  } = useQuery<{ id: string } | null>({
    queryKey: ["/api/auth/user"],
  });

  const {
    data: validation,
    isLoading: validating,
    isError: isErrorValidation,
    error,
  } = useQuery<ValidationResponse>({
    queryKey: ["/api/invitations/validate", token],
    enabled: !!token,
    queryFn: async () => {
      const res = await fetch(`/api/invitations/validate/${token}`);
      const data = await res.json();
      if (!res.ok) {
        return { valid: false, error: data.error, status: data.status };
      }
      return data;
    },
  });

  const acceptMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/invitations/accept/${token}`);
    },
    onSuccess: async (data) => {
      toast({
        title: "Invitation Accepted",
        description: "Welcome to the platform! Redirecting to your dashboard",
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setTimeout(() => {
        setLocation("/dashboard");
      }, 1500);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Accept",
        description: error.message || "There was a problem accepting the invitation.",
        variant: "destructive",
      });
    },
  });

  const handleLogin = () => {
    window.location.href = `/api/login?returnTo=${encodeURIComponent(window.location.href)}`;
  };

  const handleAccept = () => {
    acceptMutation.mutate();
  };

  if (!token) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
        {" "}
        <Card className="w-full max-w-md" data-testid="card-no-token">
          {" "}
          <CardHeader className="text-center">
            {" "}
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-2" />{" "}
            <CardTitle>Invalid Invitation Link</CardTitle>{" "}
            <CardDescription>No invitation token was found in the URL</CardDescription>{" "}
          </CardHeader>{" "}
          <CardFooter className="justify-center">
            {" "}
            <Button variant="outline" onClick={() => setLocation("/")} data-testid="button-go-home">
              {" "}
              Go to Home
            </Button>{" "}
          </CardFooter>{" "}
        </Card>{" "}
      </div>
    );
  }

  if (validating || userLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
        {" "}
        <Card className="w-full max-w-md" data-testid="card-validating">
          {" "}
          <CardContent className="pt-6 text-center">
            {" "}
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />{" "}
            <p className="text-muted-foreground">Validating your invitation...</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  if (!validation?.valid) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
        {" "}
        <Card className="w-full max-w-md" data-testid="card-invalid">
          {" "}
          <CardHeader className="text-center">
            {" "}
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-2" />{" "}
            <CardTitle>
              {" "}
              {validation?.status === "expired"
                ? "Invitation Expired"
                : validation?.status === "accepted"
                  ? "Already Accepted"
                  : validation?.status === "revoked"
                    ? "Invitation Revoked"
                    : "Invalid Invitation"}
            </CardTitle>{" "}
            <CardDescription>
              {" "}
              {validation?.error || "This invitation is no longer valid."}
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="text-center text-sm text-muted-foreground">
            {" "}
            {validation?.status === "expired" && (
              <p>Please contact your administrator to receive a new invitation link.</p>
            )}
            {validation?.status === "accepted" && (
              <p>
                This invitation has already been used. If you need to access your account, please
                sign in.
              </p>
            )}
            {validation?.status === "revoked" && (
              <p>
                This invitation cancelled. Please contact support if you believe this is an error.
              </p>
            )}
          </CardContent>{" "}
          <CardFooter className="flex flex-col gap-2">
            {" "}
            <Button
              variant="default"
              onClick={() => setLocation("/login")}
              className="w-full"
              data-testid="button-sign-in"
            >
              {" "}
              Sign In
            </Button>{" "}
            <Button
              variant="outline"
              onClick={() => setLocation("/")}
              className="w-full"
              data-testid="button-go-home"
            >
              {" "}
              Go to Home
            </Button>{" "}
          </CardFooter>{" "}
        </Card>{" "}
      </div>
    );
  }

  const invitation = validation.invitation!;
  const expiresIn = Math.max(
    0,
    Math.floor((new Date(invitation.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60)),
  );
  const roleLabels: Record<string, string> = {
    admin: "Administrator",
    compliance_officer: "Compliance Officer",
    auditor: "Auditor",
    viewer: "Viewer",
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      {" "}
      <div className="w-full max-w-lg">
        {" "}
        <div className="mb-4">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            asChild
            data-testid="button-back"
            aria-label="Go back"
          >
            <Link href="/">
              {" "}
              <ArrowLeft className="h-5 w-5" />{" "}
            </Link>
          </Button>{" "}
        </div>{" "}
        <Card className="w-full" data-testid="card-invitation">
          {" "}
          <CardHeader className="text-center">
            {" "}
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              {" "}
              <Shield className="h-8 w-8 text-primary" />{" "}
            </div>{" "}
            <CardTitle className="text-2xl">You're Invited!</CardTitle>{" "}
            <CardDescription>You've been invited to join the</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="rounded-lg border p-4 space-y-3">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <Building2 className="h-5 w-5 text-muted-foreground" />{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Organization</p>{" "}
                  <p className="font-medium" data-testid="text-org-name">
                    {invitation.orgName}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-center gap-3">
                {" "}
                <User className="h-5 w-5 text-muted-foreground" />{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Invited As</p>{" "}
                  <div className="flex items-center gap-2 flex-wrap">
                    {" "}
                    {(invitation.firstName || invitation.lastName) && (
                      <span className="font-medium" data-testid="text-invitee-name">
                        {" "}
                        {invitation.firstName} {invitation.lastName}
                      </span>
                    )}
                    <span className="text-muted-foreground" data-testid="text-invitee-email">
                      {invitation.email}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-center gap-3">
                {" "}
                <Shield className="h-5 w-5 text-muted-foreground" />{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Access Level</p>{" "}
                  <Badge variant="secondary" data-testid="badge-role">
                    {" "}
                    {roleLabels[invitation.role] || invitation.role}
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-center gap-3">
                {" "}
                <Clock className="h-5 w-5 text-muted-foreground" />{" "}
                <div>
                  {" "}
                  <p className="text-sm text-muted-foreground">Expires</p>{" "}
                  <p className="text-sm" data-testid="text-expires">
                    {" "}
                    {expiresIn > 0 ? `In ${expiresIn} hours` : "Expires soon"}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
          <CardFooter className="flex flex-col gap-3">
            {" "}
            {user ? (
              <Button
                className="w-full"
                onClick={handleAccept}
                disabled={acceptMutation.isPending}
                data-testid="button-accept"
              >
                {" "}
                {acceptMutation.isPending ? (
                  <>
                    {" "}
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Accepting...
                  </>
                ) : (
                  <>
                    {" "}
                    <CheckCircle className="h-4 w-4 mr-2" /> Accept Invitation
                  </>
                )}
              </Button>
            ) : (
              <Button className="w-full" onClick={handleLogin} data-testid="button-login">
                {" "}
                Sign in to Accept
                <ExternalLink className="h-4 w-4 ml-2" />{" "}
              </Button>
            )}
            <p className="text-xs text-center text-muted-foreground">
              By accepting, you agree to the platform's
            </p>{" "}
          </CardFooter>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}
