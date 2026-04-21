import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Download,
  FileWarning,
  Loader2,
  Plus,
  Send,
  ShieldCheck,
} from "lucide-react";

// ----- Types matching the backend ESA RoI shape ------------------------

type RegisterStatus = "draft" | "submitted" | "accepted" | "rejected";

interface Register {
  id: string;
  reportingReferenceDate: string;
  reportingEntityLei: string | null;
  submissionStatus: RegisterStatus;
  createdAt: string;
}

interface Entity {
  id: string;
  lei: string;
  entityName: string;
  country: string | null;
  entityType: string;
  corporateHierarchyCode: string | null;
  valueOfTotalAssets: string | null;
  leiRegistrationStatus: string | null;
}

interface Contract {
  id: string;
  contractReferenceNumber: string;
  ictProviderLei: string;
  ictProviderName: string;
  contractType: string;
  functionDescription: string;
  isCriticalOrImportant: boolean;
  effectiveDate: string;
  terminationDate: string | null;
  noticePeriodDays: number | null;
  governingLawCountry: string | null;
  annualCost: string | null;
  status: string;
}

interface Provider {
  id: string;
  lei: string;
  providerName: string;
  country: string | null;
  providerType: string;
  ictServiceTypeCode: string | null;
  isSubstitutable: boolean;
  parentLei: string | null;
  leiRegistrationStatus: string | null;
}

interface ServiceRow {
  id: string;
  contractId: string;
  functionReference: string;
  functionName: string;
  serviceTypeCode: string | null;
  criticality: string;
  recoverabilityTier: string | null;
  maxTolerableDowntimeHours: number | null;
}

interface Correction {
  id: string;
  source: string;
  template: string | null;
  rowId: string | null;
  severity: string;
  code: string;
  message: string;
  suggestedAction: string | null;
  status: string;
  resolvedAt: string | null;
  createdAt: string;
}

interface Readiness {
  totalEntities: number;
  reportingEntityPresent: boolean;
  entitiesMissingCountry: number;
  entitiesWithInactiveLei: number;
  totalContracts: number;
  contractsCritical: number;
  contractsMissingGoverningLaw: number;
  ready: boolean;
}

interface ValidationReport {
  registerId: string;
  errors: number;
  warnings: number;
  findings: Array<{
    code: string;
    severity: "error" | "warning" | "info";
    template: string | null;
    rowId: string | null;
    message: string;
    suggestedAction?: string;
  }>;
}

// Wrapping shape the backend uses for sendSuccess()
type Wrap<T> = { success?: boolean; data?: T } | T;
function unwrap<T>(v: Wrap<T> | undefined | null): T | undefined {
  if (!v) return undefined;
  if (typeof v === "object" && v !== null && "data" in (v as any)) {
    return (v as any).data as T;
  }
  return v as T;
}

const STATUS_TONES: Record<RegisterStatus, string> = {
  draft: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  submitted: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  accepted: "bg-green-500/15 text-green-700 dark:text-green-400",
  rejected: "bg-red-500/15 text-red-700 dark:text-red-400",
};

// ----- Page root --------------------------------------------------------

export default function DoraRegisterOfInformation() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <main className="flex-1 overflow-y-auto p-6 space-y-6" data-testid="page-dora-roi">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            DORA Register of Information
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            ESA RoI (RT.01.01 / 02.01 / 03.01 / 05.01) — manage entities,
            contracts, services and ICT providers, validate against the
            technical standards, then export an xBRL-CSV bundle for your
            competent authority.
          </p>
        </div>
      </div>

      {selectedId ? (
        <RegisterDetail registerId={selectedId} onBack={() => setSelectedId(null)} />
      ) : (
        <RegisterList onSelect={setSelectedId} />
      )}
    </main>
  );
}

// ----- Register list ----------------------------------------------------

function RegisterList({ onSelect }: { onSelect: (id: string) => void }) {
  const { data, isLoading } = useQuery<Wrap<Register[]>>({
    queryKey: ["/api/dora/registers"],
  });
  const registers = unwrap<Register[]>(data) ?? [];

  return (
    <Card data-testid="card-registers-list">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Registers</CardTitle>
        <CreateRegisterDialog />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : registers.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground" data-testid="empty-registers">
            No registers yet. Create one for the next reporting reference date.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference date</TableHead>
                <TableHead>Reporting LEI</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {registers.map((r) => (
                <TableRow key={r.id} data-testid={`row-register-${r.id}`}>
                  <TableCell className="font-medium">
                    {new Date(r.reportingReferenceDate).toISOString().slice(0, 10)}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {r.reportingEntityLei ?? "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={STATUS_TONES[r.submissionStatus]}>
                      {r.submissionStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(r.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onSelect(r.id)}
                      data-testid={`button-open-register-${r.id}`}
                    >
                      Open
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function CreateRegisterDialog() {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [lei, setLei] = useState("");
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: (body: { reportingReferenceDate: string; reportingEntityLei?: string }) =>
      apiRequest("POST", "/api/dora/registers", body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dora/registers"] });
      toast({ title: "Register created" });
      setOpen(false);
      setLei("");
    },
    onError: (e: any) => {
      toast({
        title: "Could not create register",
        description: e?.message ?? "Unknown error",
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" data-testid="button-new-register">
          <Plus className="mr-2 h-4 w-4" /> New register
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Register of Information</DialogTitle>
          <DialogDescription>
            One register per reporting reference date (typically year-end).
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label htmlFor="reg-date">Reporting reference date</Label>
            <Input
              id="reg-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              data-testid="input-reference-date"
            />
          </div>
          <div>
            <Label htmlFor="reg-lei">Reporting entity LEI (optional)</Label>
            <Input
              id="reg-lei"
              placeholder="20-char ISO 17442 LEI"
              maxLength={20}
              value={lei}
              onChange={(e) => setLei(e.target.value.toUpperCase())}
              data-testid="input-reporting-lei"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={() =>
              mutation.mutate({
                reportingReferenceDate: date,
                reportingEntityLei: lei || undefined,
              })
            }
            disabled={mutation.isPending}
            data-testid="button-submit-new-register"
          >
            {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ----- Register detail --------------------------------------------------

function RegisterDetail({
  registerId,
  onBack,
}: {
  registerId: string;
  onBack: () => void;
}) {
  const { data: regWrap } = useQuery<Wrap<Register>>({
    queryKey: ["/api/dora/registers", registerId],
  });
  const register = unwrap<Register>(regWrap);
  const { data: readyWrap } = useQuery<Wrap<Readiness>>({
    queryKey: ["/api/dora/registers", registerId, "readiness"],
  });
  const readiness = unwrap<Readiness>(readyWrap);

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={onBack} data-testid="button-back-to-list">
        <ArrowLeft className="mr-2 h-4 w-4" /> All registers
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Register {register?.reportingReferenceDate?.slice(0, 10)}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1 font-mono">
                {register?.reportingEntityLei ?? "no reporting LEI set"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {register && (
                <Badge variant="outline" className={STATUS_TONES[register.submissionStatus]}>
                  {register.submissionStatus}
                </Badge>
              )}
              {readiness && (
                <Badge
                  variant="outline"
                  className={
                    readiness.ready
                      ? "bg-green-500/15 text-green-700 dark:text-green-400"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                  }
                  data-testid="badge-readiness"
                >
                  {readiness.ready ? "ready" : "not ready"}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ActionsBar
            registerId={registerId}
            disableMutations={register?.submissionStatus !== "draft"}
          />
        </CardContent>
      </Card>

      <Tabs defaultValue="entities">
        <TabsList>
          <TabsTrigger value="entities" data-testid="tab-entities">
            Entities
          </TabsTrigger>
          <TabsTrigger value="contracts" data-testid="tab-contracts">
            Contracts
          </TabsTrigger>
          <TabsTrigger value="providers" data-testid="tab-providers">
            ICT providers
          </TabsTrigger>
          <TabsTrigger value="corrections" data-testid="tab-corrections">
            Corrections
          </TabsTrigger>
        </TabsList>
        <TabsContent value="entities" className="mt-4">
          <EntitiesTab
            registerId={registerId}
            disableMutations={register?.submissionStatus !== "draft"}
          />
        </TabsContent>
        <TabsContent value="contracts" className="mt-4">
          <ContractsTab
            registerId={registerId}
            disableMutations={register?.submissionStatus !== "draft"}
          />
        </TabsContent>
        <TabsContent value="providers" className="mt-4">
          <ProvidersTab
            registerId={registerId}
            disableMutations={register?.submissionStatus !== "draft"}
          />
        </TabsContent>
        <TabsContent value="corrections" className="mt-4">
          <CorrectionsTab registerId={registerId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ActionsBar({
  registerId,
  disableMutations,
}: {
  registerId: string;
  disableMutations: boolean;
}) {
  const { toast } = useToast();
  const validate = useMutation({
    mutationFn: () => apiRequest("POST", `/api/dora/registers/${registerId}/validate`),
    onSuccess: (res: any) => {
      const r: ValidationReport = res?.data ?? res;
      queryClient.invalidateQueries({
        queryKey: ["/api/dora/registers", registerId, "corrections"],
      });
      toast({
        title: r.errors === 0 ? "Validation passed" : "Validation found issues",
        description: `${r.errors} errors, ${r.warnings} warnings`,
        variant: r.errors === 0 ? "default" : "destructive",
      });
    },
    onError: (e: any) => {
      toast({ title: "Validation failed", description: e?.message, variant: "destructive" });
    },
  });

  const submit = useMutation({
    mutationFn: () => apiRequest("POST", `/api/dora/registers/${registerId}/submit`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dora/registers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dora/registers", registerId] });
      toast({ title: "Register submitted" });
    },
    onError: (e: any) => {
      toast({ title: "Submission rejected", description: e?.message, variant: "destructive" });
    },
  });

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant="secondary"
        onClick={() => validate.mutate()}
        disabled={validate.isPending}
        data-testid="button-validate-register"
      >
        {validate.isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <ShieldCheck className="mr-2 h-4 w-4" />
        )}
        Validate
      </Button>
      <Button
        size="sm"
        onClick={() => submit.mutate()}
        disabled={submit.isPending || disableMutations}
        data-testid="button-submit-register"
      >
        {submit.isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Send className="mr-2 h-4 w-4" />
        )}
        Submit
      </Button>
      <Button
        size="sm"
        variant="outline"
        asChild
        data-testid="button-export-register"
      >
        <a href={`/api/dora/registers/${registerId}/export.zip`}>
          <Download className="mr-2 h-4 w-4" />
          Download xBRL-CSV bundle
        </a>
      </Button>
    </div>
  );
}

// ----- Tabs: Entities ---------------------------------------------------

function EntitiesTab({
  registerId,
  disableMutations,
}: {
  registerId: string;
  disableMutations: boolean;
}) {
  const { data, isLoading } = useQuery<Wrap<Entity[]>>({
    queryKey: ["/api/dora/registers", registerId, "entities"],
  });
  const entities = unwrap<Entity[]>(data) ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">RT.01.01 — Entities</CardTitle>
        <AddEntityDialog registerId={registerId} disabled={disableMutations} />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : entities.length === 0 ? (
          <p className="text-sm text-muted-foreground">No entities yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>LEI</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>LEI status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entities.map((e) => (
                <TableRow key={e.id} data-testid={`row-entity-${e.id}`}>
                  <TableCell className="font-mono text-xs">{e.lei}</TableCell>
                  <TableCell>{e.entityName}</TableCell>
                  <TableCell>{e.country ?? "—"}</TableCell>
                  <TableCell>{e.entityType}</TableCell>
                  <TableCell>{e.leiRegistrationStatus ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function AddEntityDialog({
  registerId,
  disabled,
}: {
  registerId: string;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    lei: "",
    entityName: "",
    country: "",
    entityType: "reporting" as "reporting" | "subsidiary" | "branch" | "parent",
  });
  const { toast } = useToast();
  const m = useMutation({
    mutationFn: (body: any) =>
      apiRequest("POST", `/api/dora/registers/${registerId}/entities`, body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/dora/registers", registerId, "entities"],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/dora/registers", registerId, "readiness"],
      });
      toast({ title: "Entity added" });
      setOpen(false);
      setForm({ lei: "", entityName: "", country: "", entityType: "reporting" });
    },
    onError: (e: any) =>
      toast({ title: "Could not add entity", description: e?.message, variant: "destructive" }),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" disabled={disabled} data-testid="button-add-entity">
          <Plus className="mr-2 h-4 w-4" /> Add entity
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add entity (RT.01.01)</DialogTitle>
          <DialogDescription>
            Name and country are auto-filled from GLEIF when you provide the LEI.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>LEI</Label>
            <Input
              maxLength={20}
              value={form.lei}
              onChange={(e) => setForm({ ...form, lei: e.target.value.toUpperCase() })}
              data-testid="input-entity-lei"
            />
          </div>
          <div>
            <Label>Entity name (override)</Label>
            <Input
              value={form.entityName}
              onChange={(e) => setForm({ ...form, entityName: e.target.value })}
              placeholder="leave blank to use GLEIF"
              data-testid="input-entity-name"
            />
          </div>
          <div>
            <Label>Country (ISO alpha-2)</Label>
            <Input
              maxLength={2}
              value={form.country}
              onChange={(e) =>
                setForm({ ...form, country: e.target.value.toUpperCase() })
              }
              placeholder="leave blank to use GLEIF"
              data-testid="input-entity-country"
            />
          </div>
          <div>
            <Label>Entity type</Label>
            <Select
              value={form.entityType}
              onValueChange={(v) => setForm({ ...form, entityType: v as any })}
            >
              <SelectTrigger data-testid="select-entity-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="reporting">Reporting</SelectItem>
                <SelectItem value="subsidiary">Subsidiary</SelectItem>
                <SelectItem value="branch">Branch</SelectItem>
                <SelectItem value="parent">Parent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={m.isPending}
            onClick={() =>
              m.mutate({
                lei: form.lei,
                entityName: form.entityName || undefined,
                country: form.country || undefined,
                entityType: form.entityType,
              })
            }
            data-testid="button-submit-entity"
          >
            {m.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add entity
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ----- Tabs: Contracts (with nested Services) ---------------------------

function ContractsTab({
  registerId,
  disableMutations,
}: {
  registerId: string;
  disableMutations: boolean;
}) {
  const { data, isLoading } = useQuery<Wrap<Contract[]>>({
    queryKey: ["/api/dora/registers", registerId, "contracts"],
  });
  const contracts = unwrap<Contract[]>(data) ?? [];
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">
          RT.02.01 — Contractual arrangements
        </CardTitle>
        <AddContractDialog registerId={registerId} disabled={disableMutations} />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : contracts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No contracts yet.</p>
        ) : (
          <div className="space-y-3">
            {contracts.map((c) => (
              <div
                key={c.id}
                className="rounded-md border bg-card/50"
                data-testid={`row-contract-${c.id}`}
              >
                <button
                  className="w-full text-left p-3 flex items-center justify-between gap-3 hover-elevate active-elevate-2"
                  onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                  data-testid={`button-toggle-contract-${c.id}`}
                >
                  <div className="min-w-0">
                    <div className="font-medium text-sm">
                      {c.contractReferenceNumber}{" "}
                      <span className="text-xs text-muted-foreground">
                        — {c.ictProviderName}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {c.contractType} · governed by {c.governingLawCountry ?? "—"} ·
                      effective {c.effectiveDate?.slice(0, 10)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {c.isCriticalOrImportant && (
                      <Badge className="bg-orange-500/15 text-orange-700 dark:text-orange-400">
                        CIF
                      </Badge>
                    )}
                    <Badge variant="outline">{c.status}</Badge>
                  </div>
                </button>
                {expandedId === c.id && (
                  <div className="border-t p-3 bg-muted/30">
                    <ServicesPanel
                      contractId={c.id}
                      registerId={registerId}
                      disableMutations={disableMutations}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AddContractDialog({
  registerId,
  disabled,
}: {
  registerId: string;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    contractReferenceNumber: "",
    ictProviderLei: "",
    contractType: "service" as "service" | "framework" | "subcontract" | "other",
    functionDescription: "",
    isCriticalOrImportant: false,
    effectiveDate: new Date().toISOString().slice(0, 10),
    terminationDate: "",
    noticePeriodDays: "",
    governingLawCountry: "",
  });
  const { toast } = useToast();
  const m = useMutation({
    mutationFn: (body: any) =>
      apiRequest("POST", `/api/dora/registers/${registerId}/contracts`, body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/dora/registers", registerId, "contracts"],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/dora/registers", registerId, "readiness"],
      });
      toast({ title: "Contract added" });
      setOpen(false);
    },
    onError: (e: any) =>
      toast({
        title: "Could not add contract",
        description: e?.message,
        variant: "destructive",
      }),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" disabled={disabled} data-testid="button-add-contract">
          <Plus className="mr-2 h-4 w-4" /> Add contract
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add contractual arrangement (RT.02.01)</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
          <div>
            <Label>Contract reference number</Label>
            <Input
              value={form.contractReferenceNumber}
              onChange={(e) =>
                setForm({ ...form, contractReferenceNumber: e.target.value })
              }
              data-testid="input-contract-ref"
            />
          </div>
          <div>
            <Label>ICT provider LEI</Label>
            <Input
              maxLength={20}
              value={form.ictProviderLei}
              onChange={(e) =>
                setForm({ ...form, ictProviderLei: e.target.value.toUpperCase() })
              }
              data-testid="input-contract-provider-lei"
            />
          </div>
          <div>
            <Label>Contract type</Label>
            <Select
              value={form.contractType}
              onValueChange={(v) => setForm({ ...form, contractType: v as any })}
            >
              <SelectTrigger data-testid="select-contract-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="service">Service</SelectItem>
                <SelectItem value="framework">Framework</SelectItem>
                <SelectItem value="subcontract">Subcontract</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Function description</Label>
            <Textarea
              value={form.functionDescription}
              onChange={(e) =>
                setForm({ ...form, functionDescription: e.target.value })
              }
              data-testid="input-contract-function"
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="cif"
              checked={form.isCriticalOrImportant}
              onCheckedChange={(v) =>
                setForm({ ...form, isCriticalOrImportant: !!v })
              }
              data-testid="checkbox-cif"
            />
            <Label htmlFor="cif" className="cursor-pointer">
              Critical or important function (CIF)
            </Label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Effective date</Label>
              <Input
                type="date"
                value={form.effectiveDate}
                onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
                data-testid="input-contract-effective"
              />
            </div>
            <div>
              <Label>Termination date</Label>
              <Input
                type="date"
                value={form.terminationDate}
                onChange={(e) =>
                  setForm({ ...form, terminationDate: e.target.value })
                }
                data-testid="input-contract-termination"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Notice period (days)</Label>
              <Input
                type="number"
                value={form.noticePeriodDays}
                onChange={(e) => setForm({ ...form, noticePeriodDays: e.target.value })}
                data-testid="input-contract-notice"
              />
            </div>
            <div>
              <Label>Governing law (ISO alpha-2)</Label>
              <Input
                maxLength={2}
                value={form.governingLawCountry}
                onChange={(e) =>
                  setForm({ ...form, governingLawCountry: e.target.value.toUpperCase() })
                }
                data-testid="input-contract-law"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={m.isPending}
            onClick={() =>
              m.mutate({
                contractReferenceNumber: form.contractReferenceNumber,
                ictProviderLei: form.ictProviderLei,
                contractType: form.contractType,
                functionDescription: form.functionDescription,
                isCriticalOrImportant: form.isCriticalOrImportant,
                effectiveDate: form.effectiveDate,
                terminationDate: form.terminationDate || undefined,
                noticePeriodDays: form.noticePeriodDays
                  ? Number(form.noticePeriodDays)
                  : undefined,
                governingLawCountry: form.governingLawCountry || undefined,
              })
            }
            data-testid="button-submit-contract"
          >
            {m.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add contract
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ServicesPanel({
  contractId,
  registerId,
  disableMutations,
}: {
  contractId: string;
  registerId: string;
  disableMutations: boolean;
}) {
  const { data, isLoading } = useQuery<Wrap<ServiceRow[]>>({
    queryKey: ["/api/dora/contracts", contractId, "services"],
  });
  const services = unwrap<ServiceRow[]>(data) ?? [];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">RT.03.01 — Services on this contract</h4>
        <AddServiceDialog
          contractId={contractId}
          registerId={registerId}
          disabled={disableMutations}
        />
      </div>
      {isLoading ? (
        <Skeleton className="h-8 w-full" />
      ) : services.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          No services declared yet for this contract.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ref</TableHead>
              <TableHead>Function</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Criticality</TableHead>
              <TableHead>Tier</TableHead>
              <TableHead>MTD (h)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((s) => (
              <TableRow key={s.id} data-testid={`row-service-${s.id}`}>
                <TableCell className="font-mono text-xs">
                  {s.functionReference}
                </TableCell>
                <TableCell>{s.functionName}</TableCell>
                <TableCell>{s.serviceTypeCode ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant="outline">{s.criticality}</Badge>
                </TableCell>
                <TableCell>{s.recoverabilityTier ?? "—"}</TableCell>
                <TableCell>{s.maxTolerableDowntimeHours ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

function AddServiceDialog({
  contractId,
  registerId,
  disabled,
}: {
  contractId: string;
  registerId: string;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    functionReference: "",
    functionName: "",
    serviceTypeCode: "",
    criticality: "non_critical" as "critical" | "important" | "non_critical",
    recoverabilityTier: "" as "" | "tier_1" | "tier_2" | "tier_3",
    maxTolerableDowntimeHours: "",
  });
  const { toast } = useToast();
  const m = useMutation({
    mutationFn: (body: any) =>
      apiRequest("POST", `/api/dora/contracts/${contractId}/services`, body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/dora/contracts", contractId, "services"],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/dora/registers", registerId, "contracts"],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/dora/registers", registerId, "readiness"],
      });
      toast({ title: "Service added" });
      setOpen(false);
    },
    onError: (e: any) =>
      toast({
        title: "Could not add service",
        description: e?.message,
        variant: "destructive",
      }),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" disabled={disabled} data-testid="button-add-service">
          <Plus className="mr-2 h-3 w-3" /> Add service
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add service (RT.03.01)</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Function reference</Label>
            <Input
              value={form.functionReference}
              onChange={(e) =>
                setForm({ ...form, functionReference: e.target.value })
              }
              data-testid="input-service-ref"
            />
          </div>
          <div>
            <Label>Function name</Label>
            <Input
              value={form.functionName}
              onChange={(e) => setForm({ ...form, functionName: e.target.value })}
              data-testid="input-service-name"
            />
          </div>
          <div>
            <Label>ESA service type code (e.g., S01)</Label>
            <Input
              value={form.serviceTypeCode}
              onChange={(e) =>
                setForm({ ...form, serviceTypeCode: e.target.value.toUpperCase() })
              }
              data-testid="input-service-code"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Criticality</Label>
              <Select
                value={form.criticality}
                onValueChange={(v) => setForm({ ...form, criticality: v as any })}
              >
                <SelectTrigger data-testid="select-service-criticality">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="important">Important</SelectItem>
                  <SelectItem value="non_critical">Non-critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Recoverability tier</Label>
              <Select
                value={form.recoverabilityTier || "none"}
                onValueChange={(v) =>
                  setForm({
                    ...form,
                    recoverabilityTier: (v === "none" ? "" : v) as any,
                  })
                }
              >
                <SelectTrigger data-testid="select-service-tier">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">—</SelectItem>
                  <SelectItem value="tier_1">Tier 1</SelectItem>
                  <SelectItem value="tier_2">Tier 2</SelectItem>
                  <SelectItem value="tier_3">Tier 3</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Max tolerable downtime (hours)</Label>
            <Input
              type="number"
              value={form.maxTolerableDowntimeHours}
              onChange={(e) =>
                setForm({ ...form, maxTolerableDowntimeHours: e.target.value })
              }
              data-testid="input-service-mtd"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={m.isPending}
            onClick={() =>
              m.mutate({
                functionReference: form.functionReference,
                functionName: form.functionName,
                serviceTypeCode: form.serviceTypeCode || undefined,
                criticality: form.criticality,
                recoverabilityTier: form.recoverabilityTier || undefined,
                maxTolerableDowntimeHours: form.maxTolerableDowntimeHours
                  ? Number(form.maxTolerableDowntimeHours)
                  : undefined,
              })
            }
            data-testid="button-submit-service"
          >
            {m.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add service
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ----- Tabs: Providers --------------------------------------------------

function ProvidersTab({
  registerId,
  disableMutations,
}: {
  registerId: string;
  disableMutations: boolean;
}) {
  const { data, isLoading } = useQuery<Wrap<Provider[]>>({
    queryKey: ["/api/dora/registers", registerId, "providers"],
  });
  const providers = unwrap<Provider[]>(data) ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">RT.05.01 — ICT third-party providers</CardTitle>
        <AddProviderDialog registerId={registerId} disabled={disableMutations} />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : providers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No providers yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>LEI</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Substitutable</TableHead>
                <TableHead>LEI status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {providers.map((p) => (
                <TableRow key={p.id} data-testid={`row-provider-${p.id}`}>
                  <TableCell className="font-mono text-xs">{p.lei}</TableCell>
                  <TableCell>{p.providerName}</TableCell>
                  <TableCell>{p.country ?? "—"}</TableCell>
                  <TableCell>{p.providerType}</TableCell>
                  <TableCell>
                    {p.isSubstitutable ? (
                      <Badge variant="outline" className="bg-green-500/15 text-green-700 dark:text-green-400">
                        yes
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-red-500/15 text-red-700 dark:text-red-400">
                        no
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>{p.leiRegistrationStatus ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function AddProviderDialog({
  registerId,
  disabled,
}: {
  registerId: string;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    lei: "",
    providerName: "",
    country: "",
    providerType: "external" as "intra_group" | "external" | "subcontractor",
    ictServiceTypeCode: "",
    isSubstitutable: true,
  });
  const { toast } = useToast();
  const m = useMutation({
    mutationFn: (body: any) =>
      apiRequest("POST", `/api/dora/registers/${registerId}/providers`, body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/dora/registers", registerId, "providers"],
      });
      toast({ title: "Provider added" });
      setOpen(false);
    },
    onError: (e: any) =>
      toast({
        title: "Could not add provider",
        description: e?.message,
        variant: "destructive",
      }),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" disabled={disabled} data-testid="button-add-provider">
          <Plus className="mr-2 h-4 w-4" /> Add provider
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add ICT provider (RT.05.01)</DialogTitle>
          <DialogDescription>
            Name and country are auto-filled from GLEIF when you provide the LEI.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>LEI</Label>
            <Input
              maxLength={20}
              value={form.lei}
              onChange={(e) => setForm({ ...form, lei: e.target.value.toUpperCase() })}
              data-testid="input-provider-lei"
            />
          </div>
          <div>
            <Label>Provider name (override)</Label>
            <Input
              value={form.providerName}
              onChange={(e) => setForm({ ...form, providerName: e.target.value })}
              data-testid="input-provider-name"
            />
          </div>
          <div>
            <Label>Country (ISO alpha-2)</Label>
            <Input
              maxLength={2}
              value={form.country}
              onChange={(e) =>
                setForm({ ...form, country: e.target.value.toUpperCase() })
              }
              data-testid="input-provider-country"
            />
          </div>
          <div>
            <Label>Provider type</Label>
            <Select
              value={form.providerType}
              onValueChange={(v) => setForm({ ...form, providerType: v as any })}
            >
              <SelectTrigger data-testid="select-provider-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="intra_group">Intra-group</SelectItem>
                <SelectItem value="external">External</SelectItem>
                <SelectItem value="subcontractor">Subcontractor</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>ESA service type code (e.g., S01)</Label>
            <Input
              value={form.ictServiceTypeCode}
              onChange={(e) =>
                setForm({ ...form, ictServiceTypeCode: e.target.value.toUpperCase() })
              }
              data-testid="input-provider-code"
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="sub"
              checked={form.isSubstitutable}
              onCheckedChange={(v) => setForm({ ...form, isSubstitutable: !!v })}
              data-testid="checkbox-substitutable"
            />
            <Label htmlFor="sub" className="cursor-pointer">
              Substitutable provider
            </Label>
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={m.isPending}
            onClick={() =>
              m.mutate({
                lei: form.lei,
                providerName: form.providerName || undefined,
                country: form.country || undefined,
                providerType: form.providerType,
                ictServiceTypeCode: form.ictServiceTypeCode || undefined,
                isSubstitutable: form.isSubstitutable,
              })
            }
            data-testid="button-submit-provider"
          >
            {m.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add provider
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ----- Tabs: Corrections ------------------------------------------------

function CorrectionsTab({ registerId }: { registerId: string }) {
  const { data, isLoading } = useQuery<Wrap<Correction[]>>({
    queryKey: ["/api/dora/registers", registerId, "corrections"],
  });
  const corrections = unwrap<Correction[]>(data) ?? [];
  const open = corrections.filter((c) => c.status === "open");
  const resolved = corrections.filter((c) => c.status !== "open");
  const { toast } = useToast();

  const resolve = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "resolved" | "suppressed" }) =>
      apiRequest("PATCH", `/api/dora/corrections/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/dora/registers", registerId, "corrections"],
      });
      toast({ title: "Correction updated" });
    },
    onError: (e: any) =>
      toast({ title: "Update failed", description: e?.message, variant: "destructive" }),
  });

  const severityTone = (s: string) =>
    s === "error"
      ? "bg-red-500/15 text-red-700 dark:text-red-400"
      : s === "warning"
        ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
        : "bg-blue-500/15 text-blue-700 dark:text-blue-400";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <FileWarning className="h-4 w-4" /> Pending corrections
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : corrections.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            No corrections — run "Validate" to check.
          </div>
        ) : (
          <>
            <div>
              <h4 className="text-sm font-medium mb-2">Open ({open.length})</h4>
              {open.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Nothing open. Submission gate is clear of errors when this list has
                  no severity=error rows.
                </p>
              ) : (
                <div className="space-y-2">
                  {open.map((c) => (
                    <CorrectionRow
                      key={c.id}
                      correction={c}
                      tone={severityTone(c.severity)}
                      onResolve={() => resolve.mutate({ id: c.id, status: "resolved" })}
                      onSuppress={() => resolve.mutate({ id: c.id, status: "suppressed" })}
                    />
                  ))}
                </div>
              )}
            </div>
            {resolved.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 text-muted-foreground">
                  Resolved / suppressed ({resolved.length})
                </h4>
                <div className="space-y-2 opacity-60">
                  {resolved.map((c) => (
                    <CorrectionRow
                      key={c.id}
                      correction={c}
                      tone={severityTone(c.severity)}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function CorrectionRow({
  correction,
  tone,
  onResolve,
  onSuppress,
}: {
  correction: Correction;
  tone: string;
  onResolve?: () => void;
  onSuppress?: () => void;
}) {
  return (
    <div
      className="rounded-md border p-3 flex items-start justify-between gap-3"
      data-testid={`row-correction-${correction.id}`}
    >
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className={tone}>
            {correction.severity}
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {correction.code}
          </span>
          {correction.template && (
            <span className="font-mono text-xs text-muted-foreground">
              {correction.template}
            </span>
          )}
        </div>
        <p className="text-sm">{correction.message}</p>
        {correction.suggestedAction && (
          <p className="text-xs text-muted-foreground">
            → {correction.suggestedAction}
          </p>
        )}
      </div>
      {onResolve && (
        <div className="flex gap-2 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={onResolve}
            data-testid={`button-resolve-${correction.id}`}
          >
            Mark fixed
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onSuppress}
            data-testid={`button-suppress-${correction.id}`}
          >
            Suppress
          </Button>
        </div>
      )}
    </div>
  );
}
