import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, Clock, Shield, UserCheck, Calendar, MapPin, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PhysicalAccessLog {
  id: string;
  facilityName: string;
  accessDate: string;
  personName: string;
  badgeNumber: string | null;
  purpose: string;
  escortRequired: boolean;
  escortName: string | null;
  entryTime: string;
  exitTime: string | null;
  areasAccessed: string | null;
  createdAt: string;
}

export default function PhysicalSecurity() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: logs = [], isLoading } = useQuery<PhysicalAccessLog[]>({
    queryKey: ["/api/physical-security/access-logs"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Partial<PhysicalAccessLog>) => {
      const res = await apiRequest("POST", "/api/physical-security/access-logs", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/physical-security/access-logs"] });
      toast({ title: "Access log created" });
      setIsCreateOpen(false);
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      facilityName: formData.get("facilityName"),
      accessDate: formData.get("accessDate"),
      personName: formData.get("personName"),
      badgeNumber: formData.get("badgeNumber") || null,
      purpose: formData.get("purpose"),
      escortRequired: formData.get("escortRequired") === "true",
      escortName: formData.get("escortName") || null,
      entryTime: formData.get("entryTime"),
      exitTime: formData.get("exitTime") || null,
      areasAccessed: formData.get("areasAccessed") || null,
    };
    createMutation.mutate(data);
  };

  // Calculate statistics
  const today = new Date();
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
  const recentLogs = logs.filter(
    (log) => new Date(log.accessDate) >= thirtyDaysAgo
  );
  const escortedVisits = logs.filter((log) => log.escortRequired).length;
  const activeVisits = logs.filter((log) => !log.exitTime).length;

  const stats = {
    totalLogs: logs.length,
    recentAccess: recentLogs.length,
    escortedVisits,
    activeVisits,
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Physical Security</h1>
          <p className="text-muted-foreground">
            Track facility access and physical security compliance
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>Log Access</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Log Physical Access</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="facilityName">Facility Name</Label>
                  <Input
                    id="facilityName"
                    name="facilityName"
                    placeholder="Main Data Center"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="accessDate">Access Date</Label>
                  <Input
                    id="accessDate"
                    name="accessDate"
                    type="date"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="personName">Person Name</Label>
                  <Input
                    id="personName"
                    name="personName"
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="badgeNumber">Badge Number</Label>
                  <Input
                    id="badgeNumber"
                    name="badgeNumber"
                    placeholder="BD-12345"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="purpose">Purpose</Label>
                <Input
                  id="purpose"
                  name="purpose"
                  placeholder="Server maintenance"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="escortRequired">Escort Required?</Label>
                  <Select name="escortRequired" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="false">No</SelectItem>
                      <SelectItem value="true">Yes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="escortName">Escort Name (if applicable)</Label>
                  <Input
                    id="escortName"
                    name="escortName"
                    placeholder="Jane Smith"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="entryTime">Entry Time</Label>
                  <Input
                    id="entryTime"
                    name="entryTime"
                    type="datetime-local"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="exitTime">Exit Time (if known)</Label>
                  <Input
                    id="exitTime"
                    name="exitTime"
                    type="datetime-local"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="areasAccessed">Areas Accessed</Label>
                <Textarea
                  id="areasAccessed"
                  name="areasAccessed"
                  placeholder="Server Room 1, Network Operations Center"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Log Access</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Access Logs</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLogs}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last 30 Days</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.recentAccess}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Escorted Visits</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.escortedVisits}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Currently On-Site</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.activeVisits}</div>
            <p className="text-xs text-muted-foreground">No exit logged</p>
          </CardContent>
        </Card>
      </div>

      {/* Access Logs Table */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Access Logs</TabsTrigger>
          <TabsTrigger value="active">Currently On-Site</TabsTrigger>
          <TabsTrigger value="escorted">Escorted Only</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>Physical Access Logs</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-center text-muted-foreground">Loading...</p>
              ) : logs.length === 0 ? (
                <p className="text-center text-muted-foreground">No access logs found</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Person</TableHead>
                      <TableHead>Facility</TableHead>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Badge</TableHead>
                      <TableHead>Escort</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(log.entryTime).toLocaleString()}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{log.personName}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {log.facilityName}
                          </div>
                        </TableCell>
                        <TableCell>{log.purpose}</TableCell>
                        <TableCell>{log.badgeNumber || "—"}</TableCell>
                        <TableCell>
                          {log.escortRequired ? (
                            <Badge variant="outline" className="gap-1">
                              <UserCheck className="h-3 w-3" />
                              {log.escortName || "Required"}
                            </Badge>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell>
                          {log.exitTime ? (
                            <Badge variant="secondary">Exited</Badge>
                          ) : (
                            <Badge variant="default">On-Site</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="active">
          <Card>
            <CardHeader>
              <CardTitle>Currently On-Site</CardTitle>
            </CardHeader>
            <CardContent>
              {logs.filter((log) => !log.exitTime).length === 0 ? (
                <p className="text-center text-muted-foreground">No one currently on-site</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Entry Time</TableHead>
                      <TableHead>Person</TableHead>
                      <TableHead>Facility</TableHead>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Duration</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs
                      .filter((log) => !log.exitTime)
                      .map((log) => {
                        const entryTime = new Date(log.entryTime);
                        const durationHours = Math.floor(
                          (Date.now() - entryTime.getTime()) / (1000 * 60 * 60)
                        );
                        return (
                          <TableRow key={log.id}>
                            <TableCell>{entryTime.toLocaleString()}</TableCell>
                            <TableCell className="font-medium">{log.personName}</TableCell>
                            <TableCell>{log.facilityName}</TableCell>
                            <TableCell>{log.purpose}</TableCell>
                            <TableCell>
                              <Badge variant={durationHours > 8 ? "destructive" : "default"}>
                                {durationHours}h
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="escorted">
          <Card>
            <CardHeader>
              <CardTitle>Escorted Visits</CardTitle>
            </CardHeader>
            <CardContent>
              {logs.filter((log) => log.escortRequired).length === 0 ? (
                <p className="text-center text-muted-foreground">No escorted visits</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Visitor</TableHead>
                      <TableHead>Escort</TableHead>
                      <TableHead>Facility</TableHead>
                      <TableHead>Purpose</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs
                      .filter((log) => log.escortRequired)
                      .map((log) => (
                        <TableRow key={log.id}>
                          <TableCell>{new Date(log.entryTime).toLocaleDateString()}</TableCell>
                          <TableCell className="font-medium">{log.personName}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              <UserCheck className="h-3 w-3 mr-1" />
                              {log.escortName || "Unknown"}
                            </Badge>
                          </TableCell>
                          <TableCell>{log.facilityName}</TableCell>
                          <TableCell>{log.purpose}</TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Related Tools */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Explore connected compliance features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/access-control">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-access-control">
                <div>
                  <p className="font-medium">Access Control</p>
                  <p className="text-sm text-muted-foreground">Identity management</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/audit-center">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-audit-center">
                <div>
                  <p className="font-medium">Audit Center</p>
                  <p className="text-sm text-muted-foreground">Audit management</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/enterprise-controls">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-enterprise-controls">
                <div>
                  <p className="font-medium">Enterprise Controls</p>
                  <p className="text-sm text-muted-foreground">Physical security controls</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/bcdr-testing">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-bcdr-testing">
                <div>
                  <p className="font-medium">BCDR Testing</p>
                  <p className="text-sm text-muted-foreground">Disaster recovery</p>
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
