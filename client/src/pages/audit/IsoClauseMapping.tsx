import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Search, BookOpen, Link2, List, Layers, Pencil, Trash2 } from "lucide-react";

const CATEGORIES = ["Organizational", "People", "Physical", "Technological"];

export function IsoClauseMappingTab() {
  return <IsoClauseMappingContent showHeader={false} />;
}

export default function IsoClauseMapping() {
  return <IsoClauseMappingContent />;
}

function IsoClauseMappingContent({ showHeader = true }: { showHeader?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("clauses");
  const [isAddLinkDialogOpen, setIsAddLinkDialogOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<any | null>(null);
  const [linkForm, setLinkForm] = useState({
    controlId: "",
    clauseId: "",
    complianceNotes: "",
    status: "Mapped",
  });
  const { toast } = useToast();

  const {
    data: clauses,
    isLoading: clausesLoading,
    isError: isErrorClauses,
  } = useQuery<any[]>({
    queryKey: ["/api/iso-clauses"],
  });

  const {
    data: links,
    isLoading: linksLoading,
    isError: isErrorLinks,
  } = useQuery<any[]>({
    queryKey: ["/api/control-clause-links"],
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/audit-certification/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/iso-clauses"] }),
  });

  useEffect(() => {
    if (clauses && Array.isArray(clauses) && clauses.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [clauses]);

  const createLinkMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/control-clause-links", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/control-clause-links"] });
      setIsAddLinkDialogOpen(false);
      resetLinkForm();
      toast({ title: "Control-clause link created successfully" });
    },
    onError: () => toast({ title: "Failed to create link", variant: "destructive" }),
  });

  const updateLinkMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("PATCH", `/api/control-clause-links/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/control-clause-links"] });
      setEditingLink(null);
      resetLinkForm();
      toast({ title: "Link updated successfully" });
    },
    onError: () => toast({ title: "Failed to update link", variant: "destructive" }),
  });

  const deleteLinkMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/control-clause-links/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/control-clause-links"] });
      toast({ title: "Link deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete link", variant: "destructive" }),
  });

  const resetLinkForm = () =>
    setLinkForm({ controlId: "", clauseId: "", complianceNotes: "", status: "Mapped" });

  const handleOpenEdit = (link: any) => {
    setEditingLink(link);
    setLinkForm({
      controlId: link.controlId || "",
      clauseId: link.clauseId || "",
      complianceNotes: link.complianceNotes || "",
      status: link.status || "Mapped",
    });
  };

  const handleSubmitLink = () => {
    if (editingLink) {
      updateLinkMutation.mutate({ ...linkForm, id: editingLink.id });
    } else {
      createLinkMutation.mutate(linkForm);
    }
  };

  const filteredClauses =
    clauses?.filter(
      (c) =>
        c.clauseNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.title?.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const certConfig = getCertificationConfig("iso-clause-mapping");

  const totalClauses = clauses?.length || 0;
  const totalLinks = links?.length || 0;
  const categoryCounts =
    clauses?.reduce(
      (acc: Record<string, number>, c: any) => {
        acc[c.category] = (acc[c.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    ) || {};

  if (clausesLoading || linksLoading) {
    return (
      <div
        className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}
        data-testid="loading-skeleton"
      >
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showHeader && <PageBreadcrumb className="mb-4" />}
      {showHeader && certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met:
              i === 0
                ? (clauses?.length ?? 0) > 0
                : i === 1
                  ? (links?.length ?? 0) > 0
                  : i === 2
                    ? (links?.length ?? 0) > 0
                    : i === 3
                      ? (clauses?.length ?? 0) > 0
                      : i === 4
                        ? (clauses?.length ?? 0) > 0
                        : false,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={clauses?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            ISO Clause Mapping
          </h1>{" "}
          <p className="text-muted-foreground">View ISO 27001:2022 clause catalog and</p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-clauses">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Clauses</CardTitle>{" "}
            <BookOpen className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold">{totalClauses}</div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-total-links-clauses">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Control Links</CardTitle>{" "}
            <Link2 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold">{totalLinks}</div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-organizational-clauses">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Organizational</CardTitle>{" "}
            <Layers className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold">{categoryCounts["Organizational"] || 0}</div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-technological-clauses">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Technological</CardTitle>{" "}
            <List className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold">{categoryCounts["Technological"] || 0}</div>
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {" "}
          <TabsList>
            {" "}
            <TabsTrigger value="clauses" data-testid="tab-clauses">
              Clause Catalog
            </TabsTrigger>{" "}
            <TabsTrigger value="links" data-testid="tab-links">
              Control-Clause Links
            </TabsTrigger>{" "}
          </TabsList>{" "}
          {selectedTab === "links" && (
            <Button
              onClick={() => {
                resetLinkForm();
                setIsAddLinkDialogOpen(true);
              }}
              data-testid="button-add-clauses"
            >
              {" "}
              <Plus className="h-4 w-4 mr-2" />
              Add Link
            </Button>
          )}
        </div>{" "}
        <TabsContent value="clauses" className="space-y-4">
          {" "}
          <div className="relative">
            {" "}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
            <Input
              placeholder="Search clauses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-clauses"
            />{" "}
          </div>{" "}
          <Card>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Clause Number</TableHead> <TableHead>Title</TableHead>{" "}
                  <TableHead>Category</TableHead> <TableHead>Description</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredClauses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="p-0">
                      {" "}
                      <CertificationEmptyState
                        title={certConfig?.emptyStateTitle ?? "No clauses found"}
                        description={
                          certConfig?.emptyStateDescription ?? "Start mapping your ISO clauses."
                        }
                        steps={certConfig?.gettingStartedSteps}
                      />{" "}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredClauses.map((clause: any) => (
                    <TableRow key={clause.id} data-testid={`row-clauses-${clause.id}`}>
                      {" "}
                      <TableCell className="font-mono font-medium">
                        {clause.clauseNumber}
                      </TableCell>{" "}
                      <TableCell>{clause.title}</TableCell>{" "}
                      <TableCell>
                        <Badge variant="outline">{clause.category}</Badge>
                      </TableCell>{" "}
                      <TableCell className="max-w-xs truncate">{clause.description}</TableCell>{" "}
                    </TableRow>
                  ))
                )}
              </TableBody>{" "}
            </Table>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="links" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Control ID</TableHead> <TableHead>Clause ID</TableHead>{" "}
                  <TableHead>Compliance Notes</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {!links || links.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No links found
                    </TableCell>
                  </TableRow>
                ) : (
                  links.map((link: any) => (
                    <TableRow key={link.id} data-testid={`row-clauses-link-${link.id}`}>
                      {" "}
                      <TableCell className="font-mono">{link.controlId}</TableCell>{" "}
                      <TableCell className="font-mono">{link.clauseId}</TableCell>{" "}
                      <TableCell className="max-w-xs truncate">{link.complianceNotes}</TableCell>{" "}
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="bg-green-500/10 text-green-700 dark:text-green-400"
                        >
                          {link.status || "Mapped"}
                        </Badge>
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-1">
                          {" "}
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Edit"
                            onClick={() => handleOpenEdit(link)}
                            data-testid={`button-edit-clauses-${link.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>{" "}
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Delete"
                            onClick={() => deleteLinkMutation.mutate(link.id)}
                            data-testid={`button-delete-clauses-${link.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))
                )}
              </TableBody>{" "}
            </Table>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog
        open={isAddLinkDialogOpen || !!editingLink}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddLinkDialogOpen(false);
            setEditingLink(null);
            resetLinkForm();
          }
        }}
      >
        {" "}
        <DialogContent data-testid="dialog-add-clauses">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editingLink ? "Edit Control-Clause Link" : "Add Control-Clause Link"}
            </DialogTitle>{" "}
            <DialogDescription>Map a control to an ISO clause</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Control ID</Label>{" "}
              <Input
                value={linkForm.controlId}
                onChange={(e) => setLinkForm({ ...linkForm, controlId: e.target.value })}
                data-testid="input-control-id"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Clause ID</Label>{" "}
              <Input
                value={linkForm.clauseId}
                onChange={(e) => setLinkForm({ ...linkForm, clauseId: e.target.value })}
                data-testid="input-clause-id"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Status</Label>{" "}
              <Select
                value={linkForm.status}
                onValueChange={(v) => setLinkForm({ ...linkForm, status: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-link-status">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Mapped">Mapped</SelectItem>{" "}
                  <SelectItem value="Partial">Partial</SelectItem>{" "}
                  <SelectItem value="Not Mapped">Not Mapped</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Compliance Notes</Label>{" "}
              <Textarea
                value={linkForm.complianceNotes}
                onChange={(e) => setLinkForm({ ...linkForm, complianceNotes: e.target.value })}
                data-testid="input-compliance-notes"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => {
                setIsAddLinkDialogOpen(false);
                setEditingLink(null);
                resetLinkForm();
              }}
              data-testid="button-cancel-link"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmitLink}
              disabled={createLinkMutation.isPending || updateLinkMutation.isPending}
              data-testid="button-submit-link"
            >
              {" "}
              {editingLink ? "Update" : "Create"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
