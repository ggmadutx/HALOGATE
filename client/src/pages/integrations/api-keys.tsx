import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ResponsiveTable } from "@/components/ui/responsive-table";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Key, Plus, Copy, Trash2, CalendarIcon, AlertTriangle, Check, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

type ApiKey = {
  id: string;
  name: string;
  keyPrefix: string;
  status: "active" | "revoked" | "expired";
  scopes: string[];
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
};

type CreateApiKeyResponse = {
  id: string;
  name: string;
  rawKey: string;
  keyPrefix: string;
  scopes: string[];
  expiresAt: string | null;
};

const AVAILABLE_SCOPES = [
  { id: "read", label: "Read", description: "Read access to resources" },
  { id: "write", label: "Write", description: "Create and update resources" },
  { id: "delete", label: "Delete", description: "Delete resources" },
  { id: "webhooks", label: "Webhooks", description: "Manage webhook endpoints" },
];

const createKeySchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  scopes: z.array(z.string()).min(1, "Select at least one scope"),
  expiresAt: z.date().optional(),
});

type CreateKeyFormData = z.infer<typeof createKeySchema>;

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    active: "default",
    revoked: "destructive",
    expired: "secondary",
  };
  return (
    <Badge variant={variants[status] || "outline"} data-testid={`badge-status-${status}`}>
      {" "}
      {status}
    </Badge>
  );
}

function ScopeBadge({ scope }: { scope: string }) {
  return (
    <Badge variant="outline" className="text-xs" data-testid={`badge-scope-${scope}`}>
      {" "}
      {scope}
    </Badge>
  );
}

function ApiKeysTable({
  apiKeys,
  isLoading,
  onRevoke,
}: {
  apiKeys: ApiKey[];
  isLoading: boolean;
  onRevoke: (key: ApiKey) => void;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3" data-testid="loading-table">
        {" "}
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  const emptyState = (
    <div
      className="flex flex-col items-center justify-center py-12 text-center"
      data-testid="empty-state"
    >
      {" "}
      <Key className="w-12 h-12 text-muted-foreground mb-4" />{" "}
      <h3 className="text-lg font-medium mb-2">No API Keys</h3>{" "}
      <p className="text-muted-foreground mb-4">Create an API key to access the</p>{" "}
    </div>
  );

  if (apiKeys.length === 0) {
    return emptyState;
  }

  return (
    <ResponsiveTable
      columns={[
        {
          key: "name",
          label: "Name",
          className: "font-medium",
          render: (value) => <span data-testid={`text-name-${value}`}>{value}</span>,
        },
        {
          key: "keyPrefix",
          label: "Key Prefix",
          render: (value, row) => (
            <code
              className="text-sm bg-muted px-2 py-1 rounded"
              data-testid={`text-prefix-${row.id}`}
            >
              {" "}
              {value}
            </code>
          ),
        },
        {
          key: "status",
          label: "Status",
          render: (value) => <StatusBadge status={value} />,
        },
        {
          key: "createdAt",
          label: "Created",
          className: "text-muted-foreground",
          render: (value, row) => (
            <span data-testid={`text-created-${row.id}`}>
              {" "}
              {format(new Date(value), "MMM d, yyyy")}
            </span>
          ),
        },
        {
          key: "lastUsedAt",
          label: "Last Used",
          className: "text-muted-foreground",
          render: (value, row) => (
            <span data-testid={`text-last-used-${row.id}`}>
              {" "}
              {value ? format(new Date(value), "MMM d, yyyy") : "Never"}
            </span>
          ),
        },
        {
          key: "scopes",
          label: "Scopes",
          render: (value) => (
            <div className="flex flex-wrap gap-1">
              {" "}
              {value.map((scope: string) => (
                <ScopeBadge key={scope} scope={scope} />
              ))}
            </div>
          ),
        },
        {
          key: "actions",
          label: "Actions",
          className: "text-right",
          render: (_, row) =>
            row.status === "active" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRevoke(row)}
                data-testid={`button-revoke-${row.id}`}
                aria-label={`Revoke API key ${row.name}`}
              >
                {" "}
                <Trash2 className="w-4 h-4 text-destructive" />{" "}
              </Button>
            ),
        },
      ]}
      data={apiKeys}
      keyField="id"
      mobileCardRender={(key) => (
        <div className="space-y-3" data-testid={`row-api-key-${key.id}`}>
          {" "}
          <div className="flex justify-between items-start">
            {" "}
            <div>
              {" "}
              <h3 className="font-semibold" data-testid={`text-name-${key.id}`}>
                {" "}
                {key.name}
              </h3>{" "}
              <code
                className="text-xs bg-muted px-2 py-0.5 rounded"
                data-testid={`text-prefix-${key.id}`}
              >
                {" "}
                {key.keyPrefix}
              </code>{" "}
            </div>{" "}
            <StatusBadge status={key.status} />{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-2 text-sm">
            {" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Created:</span>{" "}
              <div data-testid={`text-created-${key.id}`}>
                {" "}
                {format(new Date(key.createdAt), "MMM d, yyyy")}
              </div>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Last Used:</span>{" "}
              <div data-testid={`text-last-used-${key.id}`}>
                {" "}
                {key.lastUsedAt ? format(new Date(key.lastUsedAt), "MMM d, yyyy") : "Never"}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <div>
            {" "}
            <span className="text-muted-foreground text-sm">Scopes:</span>{" "}
            <div className="flex flex-wrap gap-1 mt-1">
              {" "}
              {key.scopes.map((scope) => (
                <ScopeBadge key={scope} scope={scope} />
              ))}
            </div>{" "}
          </div>{" "}
          {key.status === "active" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRevoke(key)}
              className="w-full text-destructive hover:text-destructive"
              data-testid={`button-revoke-${key.id}`}
              aria-label={`Revoke API key ${key.name}`}
            >
              {" "}
              <Trash2 className="w-4 h-4 mr-2" /> Revoke Key
            </Button>
          )}
        </div>
      )}
      isLoading={isLoading}
      emptyState={emptyState}
      data-testid="table-api-keys"
    />
  );
}

function CreateKeyDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (response: CreateApiKeyResponse) => void;
}) {
  const { toast } = useToast();
  const [calendarOpen, setCalendarOpen] = useState(false);

  const form = useForm<CreateKeyFormData>({
    resolver: zodResolver(createKeySchema),
    defaultValues: {
      name: "",
      scopes: [],
      expiresAt: undefined,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CreateKeyFormData) => {
      const res = await apiRequest("POST", "/api/integrations/api-keys", {
        name: data.name,
        scopes: data.scopes,
        expiresAt: data.expiresAt?.toISOString(),
      });
      return res.json() as Promise<CreateApiKeyResponse>;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/api-keys"] });
      form.reset();
      onOpenChange(false);
      onSuccess(response);
      toast({
        title: "API Key Created",
        description: "Your new API key created successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create API key",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: CreateKeyFormData) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="sm:max-w-md" data-testid="dialog-create-key">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle>Create API Key</DialogTitle>{" "}
          <DialogDescription>
            {" "}
            Create a new API key to access the platform programmatically.
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <Form {...form}>
          {" "}
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {" "}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Name</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Input placeholder="My API Key" data-testid="input-key-name" {...field} />{" "}
                  </FormControl>{" "}
                  <FormDescription>A descriptive name for this API key.</FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="scopes"
              render={() => (
                <FormItem>
                  {" "}
                  <FormLabel>Scopes</FormLabel>{" "}
                  <FormDescription>Select the permissions for this API key.</FormDescription>{" "}
                  <div className="space-y-3 mt-2">
                    {" "}
                    {AVAILABLE_SCOPES.map((scope) => (
                      <FormField
                        key={scope.id}
                        control={form.control}
                        name="scopes"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            {" "}
                            <FormControl>
                              {" "}
                              <Checkbox
                                checked={field.value?.includes(scope.id)}
                                onCheckedChange={(checked) => {
                                  const newValue = checked
                                    ? [...(field.value || []), scope.id]
                                    : field.value?.filter((v) => v !== scope.id) || [];
                                  field.onChange(newValue);
                                }}
                                data-testid={`checkbox-scope-${scope.id}`}
                              />{" "}
                            </FormControl>{" "}
                            <div className="space-y-1 leading-none">
                              {" "}
                              <FormLabel className="font-normal cursor-pointer">
                                {" "}
                                {scope.label}
                              </FormLabel>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                {scope.description}
                              </p>{" "}
                            </div>{" "}
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="expiresAt"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  {" "}
                  <FormLabel>Expiration Date (Optional)</FormLabel>{" "}
                  <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    {" "}
                    <PopoverTrigger asChild>
                      <FormControl>
                        {" "}
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                          data-testid="button-expiration-date"
                        >
                          {" "}
                          {field.value ? format(field.value, "PPP") : "No expiration"}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />{" "}
                        </Button>{" "}
                      </FormControl>
                    </PopoverTrigger>{" "}
                    <PopoverContent className="w-auto p-0" align="start">
                      {" "}
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={(date) => {
                          field.onChange(date);
                          setCalendarOpen(false);
                        }}
                        disabled={(date) => date < new Date()}
                        initialFocus
                        data-testid="calendar-expiration"
                      />{" "}
                    </PopoverContent>{" "}
                  </Popover>{" "}
                  <FormDescription> Leave empty for a key that never expires.</FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <DialogFooter>
              {" "}
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-create"
              >
                {" "}
                Cancel
              </Button>{" "}
              <Button
                type="submit"
                disabled={createMutation.isPending}
                data-testid="button-submit-create"
              >
                {" "}
                {createMutation.isPending ? "Creating..." : "Create Key"}
              </Button>{" "}
            </DialogFooter>{" "}
          </form>{" "}
        </Form>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

function ShowKeyDialog({
  open,
  onOpenChange,
  keyData,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  keyData: CreateApiKeyResponse | null;
}) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (keyData?.rawKey) {
      await navigator.clipboard.writeText(keyData.rawKey);
      setCopied(true);
      toast({
        title: "Copied",
        description: "API key copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="sm:max-w-lg" data-testid="dialog-show-key">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle className="flex items-center gap-2">
            {" "}
            <Shield className="w-5 h-5 text-primary" /> API Key Created
          </DialogTitle>{" "}
          <DialogDescription> Your new API key created successfully.</DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="space-y-4">
          {" "}
          <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
            {" "}
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />{" "}
            <div>
              {" "}
              <p
                className="font-medium text-amber-600 dark:text-amber-400"
                data-testid="text-warning"
              >
                {" "}
                Store this key securely. It will not be shown again.
              </p>{" "}
              <p className="text-sm text-muted-foreground mt-1">Make sure to copy</p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <label className="text-sm font-medium">API Key</label>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <code
                className="flex-1 p-3 rounded-md bg-muted font-mono text-sm break-all"
                data-testid="text-raw-key"
              >
                {" "}
                {keyData?.rawKey}
              </code>{" "}
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopy}
                data-testid="button-copy-key"
                aria-label="Copy"
              >
                {" "}
                {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
              </Button>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-4 text-sm">
            {" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Name:</span>{" "}
              <p className="font-medium" data-testid="text-key-name">
                {keyData?.name}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <span className="text-muted-foreground">Scopes:</span>{" "}
              <div className="flex flex-wrap gap-1 mt-1">
                {" "}
                {keyData?.scopes.map((scope) => (
                  <ScopeBadge key={scope} scope={scope} />
                ))}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <DialogFooter>
          {" "}
          <Button onClick={() => onOpenChange(false)} data-testid="button-close-show-key">
            {" "}
            I have saved this key
          </Button>{" "}
        </DialogFooter>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

export default function ApiKeysPage() {
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [showKeyDialogOpen, setShowKeyDialogOpen] = useState(false);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [newKeyData, setNewKeyData] = useState<CreateApiKeyResponse | null>(null);
  const [keyToRevoke, setKeyToRevoke] = useState<ApiKey | null>(null);

  const {
    data: apiKeys = [],
    isLoading,
    isError,
  } = useQuery<ApiKey[]>({
    queryKey: ["/api/integrations/api-keys"],
  });

  const revokeMutation = useMutation({
    mutationFn: async (keyId: string) => {
      await apiRequest("DELETE", `/api/integrations/api-keys/${keyId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/api-keys"] });
      setRevokeDialogOpen(false);
      setKeyToRevoke(null);
      toast({
        title: "API Key Revoked",
        description: "The API key has been revoked successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to revoke API key",
        variant: "destructive",
      });
    },
  });

  const handleCreateSuccess = (response: CreateApiKeyResponse) => {
    setNewKeyData(response);
    setShowKeyDialogOpen(true);
  };

  const handleRevokeClick = (key: ApiKey) => {
    setKeyToRevoke(key);
    setRevokeDialogOpen(true);
  };

  const handleConfirmRevoke = () => {
    if (keyToRevoke) {
      revokeMutation.mutate(keyToRevoke.id);
    }
  };

  const activeKeys = apiKeys.filter((k) => k.status === "active").length;

  return (
    <div className="flex-1 overflow-auto p-6" data-testid="page-api-keys">
      {" "}
      <div className="max-w-6xl mx-auto space-y-6">
        {" "}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold" data-testid="heading-api-keys">
              API Keys
            </h1>{" "}
            <p className="text-muted-foreground">Manage API keys</p>{" "}
          </div>{" "}
          <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-key">
            {" "}
            <Plus className="w-4 h-4 mr-2" /> Create API Key
          </Button>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          <Card data-testid="card-total-keys">
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <CardDescription>Total Keys</CardDescription>{" "}
              <CardTitle className="text-2xl" data-testid="text-total-keys">
                {" "}
                {isLoading ? <Skeleton className="h-8 w-12" /> : apiKeys.length}
              </CardTitle>{" "}
            </CardHeader>{" "}
          </Card>{" "}
          <Card data-testid="card-active-keys">
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <CardDescription>Active Keys</CardDescription>{" "}
              <CardTitle className="text-2xl text-primary" data-testid="text-active-keys">
                {" "}
                {isLoading ? <Skeleton className="h-8 w-12" /> : activeKeys}
              </CardTitle>{" "}
            </CardHeader>{" "}
          </Card>{" "}
          <Card data-testid="card-revoked-keys">
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <CardDescription>Revoked/Expired</CardDescription>{" "}
              <CardTitle className="text-2xl text-muted-foreground" data-testid="text-revoked-keys">
                {" "}
                {isLoading ? <Skeleton className="h-8 w-12" /> : apiKeys.length - activeKeys}
              </CardTitle>{" "}
            </CardHeader>{" "}
          </Card>{" "}
        </div>{" "}
        <Card data-testid="card-api-keys-table">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Key className="w-5 h-5" /> API Keys
            </CardTitle>{" "}
            <CardDescription>Manage your API keys</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <ApiKeysTable
              apiKeys={apiKeys}
              isLoading={isLoading}
              onRevoke={handleRevokeClick}
            />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <CreateKeyDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onSuccess={handleCreateSuccess}
        />{" "}
        <ShowKeyDialog
          open={showKeyDialogOpen}
          onOpenChange={setShowKeyDialogOpen}
          keyData={newKeyData}
        />{" "}
        <ConfirmDialog
          open={revokeDialogOpen}
          onOpenChange={setRevokeDialogOpen}
          onConfirm={handleConfirmRevoke}
          title="Revoke API Key"
          description={
            <>
              {" "}
              <p>
                Are you sure you want to revoke this API key? This action cannot be undone.
              </p>{" "}
              {keyToRevoke && (
                <div className="mt-4 p-4 rounded-lg border bg-muted/50">
                  {" "}
                  <p className="font-medium" data-testid="text-revoke-name">
                    {keyToRevoke.name}
                  </p>{" "}
                  <code className="text-sm text-muted-foreground" data-testid="text-revoke-prefix">
                    {" "}
                    {keyToRevoke.keyPrefix}
                  </code>{" "}
                </div>
              )}
            </>
          }
          confirmText="Revoke Key"
          variant="destructive"
          isLoading={revokeMutation.isPending}
        />{" "}
      </div>{" "}
    </div>
  );
}
