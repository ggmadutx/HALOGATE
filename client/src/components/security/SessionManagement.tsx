import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, formatDistanceToNow } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Monitor,
  Smartphone,
  Laptop,
  Globe,
  LogOut,
  Shield,
  Clock,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Key,
} from "lucide-react";
import type { UserSession } from "@shared/schema";

function parseUserAgent(userAgent: string | null): {
  device: string;
  browser: string;
  icon: typeof Monitor;
} {
  if (!userAgent) return { device: "Unknown", browser: "Unknown", icon: Monitor };

  let device = "Desktop";
  let browser = "Unknown";
  let icon = Monitor;

  if (userAgent.includes("Mobile") || userAgent.includes("Android")) {
    device = "Mobile";
    icon = Smartphone;
  } else if (userAgent.includes("Tablet") || userAgent.includes("iPad")) {
    device = "Tablet";
    icon = Laptop;
  }

  if (userAgent.includes("Chrome")) browser = "Chrome";
  else if (userAgent.includes("Firefox")) browser = "Firefox";
  else if (userAgent.includes("Safari")) browser = "Safari";
  else if (userAgent.includes("Edge")) browser = "Edge";

  return { device, browser, icon };
}

interface SessionManagementProps {
  currentSessionId?: string;
}

export default function SessionManagement({ currentSessionId }: SessionManagementProps) {
  const { toast } = useToast();
  const [terminatingId, setTerminatingId] = useState<string | null>(null);

  const { data: integrityData } = useQuery<{
    rlsActive: boolean;
    lastKeyRotation: string | null;
    cmkStatus: string;
  }>({
    queryKey: ["/api/system/integrity"],
    refetchInterval: 30000, // 30 sec heartbeat
  });

  const {
    data: sessions,
    isLoading,
    refetch,
  } = useQuery<UserSession[]>({
    queryKey: ["/api/sessions"],
  });

  const terminateSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      await apiRequest("DELETE", `/api/sessions/${sessionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      toast({
        title: "Session terminated",
        description: "The session has been successfully terminated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to terminate session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const terminateAllOtherMutation = useMutation({
    mutationFn: async () => {
      await apiRequest(
        "DELETE",
        `/api/sessions/other?currentSessionId=${currentSessionId || "current"}`,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      toast({
        title: "Sessions terminated",
        description: "All other sessions have been terminated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to terminate sessions. Please try again.",
        variant: "destructive",
      });
    },
  });

  const activeSessions = sessions?.filter((s) => s.isActive) || [];
  const inactiveSessions = sessions?.filter((s) => !s.isActive) || [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Session Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* System Integrity Heartbeat */}
      <Card className="border-green-500/20 bg-green-500/5 dark:bg-green-500/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShieldCheck
              className={`h-5 w-5 ${integrityData?.rlsActive ? "text-green-500 animate-pulse" : "text-muted-foreground"}`}
            />
            System Integrity
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-6">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-full ${integrityData?.rlsActive ? "bg-green-500/20" : "bg-muted"}`}
            >
              <Monitor
                className={`h-5 w-5 ${integrityData?.rlsActive ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}`}
              />
            </div>
            <div>
              <p className="text-sm font-medium">Data Layer RLS Proxy</p>
              <p className="text-xs text-muted-foreground">
                {integrityData?.rlsActive ? "Active (Cryptographic Tenant Lock)" : "Verifying..."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 border-t sm:border-t-0 sm:border-l pt-4 sm:pt-0 sm:pl-6 border-green-500/20">
            <div
              className={`p-2 rounded-full ${integrityData?.cmkStatus === "enabled" ? "bg-green-500/20" : "bg-muted"}`}
            >
              <Key
                className={`h-5 w-5 ${integrityData?.cmkStatus === "enabled" ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}`}
              />
            </div>
            <div>
              <p className="text-sm font-medium">Tenant Master Key (CMK)</p>
              <p className="text-xs text-muted-foreground">
                Status: {integrityData?.cmkStatus || "Verifying..."} | Rotated:{" "}
                {integrityData?.lastKeyRotation
                  ? format(new Date(integrityData.lastKeyRotation), "MMM d, yyyy")
                  : "N/A"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Session Management
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                refetch();
                toast({
                  title: "Refreshing",
                  description: "Your sessions are being refreshed.",
                });
              }}
              data-testid="button-refresh-sessions"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            {activeSessions.length > 1 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" data-testid="button-terminate-all-other">
                    <LogOut className="h-4 w-4 mr-2" />
                    Terminate All Other
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Terminate all other sessions?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will sign you out from all other devices and browsers. Only your current
                      session will remain active.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel data-testid="button-cancel-terminate-all">
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => terminateAllOtherMutation.mutate()}
                      data-testid="button-confirm-terminate-all"
                    >
                      Terminate All
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">
              Active Sessions ({activeSessions.length})
            </h3>
            {activeSessions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active sessions found.</p>
            ) : (
              <div className="space-y-3">
                {activeSessions.map((session) => {
                  const { device, browser, icon: DeviceIcon } = parseUserAgent(session.userAgent);
                  const isCurrentSession = session.id === currentSessionId;

                  return (
                    <div
                      key={session.id}
                      className="flex items-start justify-between gap-4 p-4 rounded-md border bg-card"
                      data-testid={`card-session-${session.id}`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-2 rounded-md bg-muted">
                          <DeviceIcon className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium">{device}</span>
                            <Badge variant="outline">{browser}</Badge>
                            {isCurrentSession && (
                              <Badge
                                variant="default"
                                className="bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30"
                              >
                                Current
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {session.ipAddress || "Unknown IP"}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Logged in{" "}
                              {session.loginAt
                                ? formatDistanceToNow(new Date(session.loginAt), {
                                    addSuffix: true,
                                  })
                                : "Unknown"}
                            </span>
                          </div>
                          {session.lastActivityAt && (
                            <p className="text-xs text-muted-foreground">
                              Last activity:{" "}
                              {format(new Date(session.lastActivityAt), "MMM d, yyyy HH:mm")}
                            </p>
                          )}
                        </div>
                      </div>
                      {!isCurrentSession && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={
                                terminateSessionMutation.isPending && terminatingId === session.id
                              }
                              data-testid={`button-terminate-session-${session.id}`}
                            >
                              <LogOut className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Terminate session?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will sign you out from this device ({device} - {browser}).
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => {
                                  setTerminatingId(session.id);
                                  terminateSessionMutation.mutate(session.id);
                                }}
                              >
                                Terminate
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {inactiveSessions.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">
                Session History ({inactiveSessions.length})
              </h3>
              <div className="space-y-3">
                {inactiveSessions.slice(0, 5).map((session) => {
                  const { device, browser, icon: DeviceIcon } = parseUserAgent(session.userAgent);

                  return (
                    <div
                      key={session.id}
                      className="flex items-start gap-4 p-4 rounded-md border bg-muted/50 opacity-75"
                      data-testid={`card-session-history-${session.id}`}
                    >
                      <div className="p-2 rounded-md bg-muted">
                        <DeviceIcon className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-muted-foreground">{device}</span>
                          <Badge variant="outline" className="opacity-75">
                            {browser}
                          </Badge>
                          <Badge variant="secondary">Terminated</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                          <span className="flex items-center gap-1">
                            <Globe className="h-3 w-3" />
                            {session.ipAddress || "Unknown IP"}
                          </span>
                          {session.terminatedAt && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Ended{" "}
                              {formatDistanceToNow(new Date(session.terminatedAt), {
                                addSuffix: true,
                              })}
                            </span>
                          )}
                        </div>
                        {session.terminationReason && (
                          <p className="text-xs text-muted-foreground">
                            Reason: {session.terminationReason}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
