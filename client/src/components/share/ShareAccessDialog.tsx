import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Copy, Check, Trash2, Loader2 } from "lucide-react";

const SCENARIOS = [
  { value: "crypto_exchange", label: "Crypto Exchange" },
  { value: "defi_protocol", label: "DeFi Protocol" },
  { value: "stablecoin_issuer", label: "Stablecoin Issuer" },
  { value: "nft_marketplace", label: "NFT Marketplace" },
  { value: "dao_treasury", label: "DAO Treasury" },
  { value: "crypto_custodian", label: "Crypto Custodian" },
  { value: "community_bank", label: "Community Bank" },
  { value: "digital_bank", label: "Digital Bank" },
  { value: "investment_bank", label: "Investment Bank" },
  { value: "insurance_carrier", label: "Insurance Carrier" },
  { value: "wealth_management_ria", label: "Wealth Management (RIA)" },
  { value: "credit_union", label: "Credit Union" },
];

interface ShareAccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ShareLink {
  id: string;
  token: string;
  label: string;
  prospectName: string;
  prospectEmail: string | null;
  scenario: string | null;
  accessCount: number;
  createdAt: string;
  expiresAt: string;
  isActive: boolean;
  revokedAt: string | null;
  isValid: boolean;
}

function getLinkStatus(link: ShareLink): {
  label: string;
  variant: "default" | "secondary" | "destructive" | "outline";
} {
  if (link.revokedAt) return { label: "Revoked", variant: "destructive" };
  if (!link.isValid) return { label: "Expired", variant: "secondary" };
  return { label: "Active", variant: "default" };
}

export function ShareAccessDialog({ open, onOpenChange }: ShareAccessDialogProps) {
  const { toast } = useToast();
  const [colleagueName, setColleagueName] = useState("");
  const [colleagueEmail, setColleagueEmail] = useState("");
  const [scenario, setScenario] = useState("general");
  const [createdLink, setCreatedLink] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { data: links = [], isLoading: linksLoading } = useQuery<ShareLink[]>({
    queryKey: ["/api/demo-access/share/links"],
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: async (data: {
      colleagueName: string;
      colleagueEmail?: string;
      scenario?: string;
    }) => {
      const res = await apiRequest("POST", "/api/demo-access/share/links", data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/demo-access/share/links"] });
      setCreatedLink(data.fullUrl);
      setColleagueName("");
      setColleagueEmail("");
      setScenario("general");
      toast({ title: "Share link created", description: `Link created for ${data.prospectName}` });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create link", description: error.message, variant: "destructive" });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/demo-access/share/links/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/demo-access/share/links"] });
      toast({ title: "Link revoked", description: "The share link has been revoked" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to revoke link", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!colleagueName.trim()) return;
    createMutation.mutate({
      colleagueName: colleagueName.trim(),
      colleagueEmail: colleagueEmail.trim() || undefined,
      scenario: scenario === "general" ? undefined : scenario,
    });
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast({
        title: "Failed to copy",
        description: "Could not copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const buildLinkUrl = (token: string) => {
    const productionOrigin = "https://www.halogate.io";
    return `${productionOrigin}/demo/${token}`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-xl max-h-[85vh] overflow-y-auto"
        data-testid="dialog-share-access"
      >
        <DialogHeader>
          <DialogTitle data-testid="text-share-dialog-title">Share Platform Access</DialogTitle>
          <DialogDescription>
            Create a shareable link to give a colleague read-only access to explore Griot.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" data-testid="form-share-link">
          <div className="space-y-2">
            <label htmlFor="colleague-name" className="text-sm font-medium">
              Colleague's Name <span className="text-destructive">*</span>
            </label>
            <Input
              id="colleague-name"
              placeholder="Enter colleague's name"
              value={colleagueName}
              onChange={(e) => setColleagueName(e.target.value)}
              required
              data-testid="input-colleague-name"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="colleague-email" className="text-sm font-medium">
              Colleague's Email <span className="text-muted-foreground text-xs">(optional)</span>
            </label>
            <Input
              id="colleague-email"
              type="email"
              placeholder="colleague@company.com"
              value={colleagueEmail}
              onChange={(e) => setColleagueEmail(e.target.value)}
              data-testid="input-colleague-email"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="scenario-select" className="text-sm font-medium">
              Industry Scenario <span className="text-muted-foreground text-xs">(optional)</span>
            </label>
            <Select value={scenario} onValueChange={setScenario} data-testid="select-scenario">
              <SelectTrigger id="scenario-select" data-testid="select-scenario-trigger">
                <SelectValue placeholder="Select a scenario" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general" data-testid="select-scenario-general">
                  General Platform Tour
                </SelectItem>
                {SCENARIOS.map((s) => (
                  <SelectItem
                    key={s.value}
                    value={s.value}
                    data-testid={`select-scenario-${s.value}`}
                  >
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            disabled={!colleagueName.trim() || createMutation.isPending}
            className="w-full"
            data-testid="button-create-share-link"
          >
            {createMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Share Link"
            )}
          </Button>
        </form>

        {createdLink && (
          <div className="rounded-md border p-3 space-y-2" data-testid="container-created-link">
            <p className="text-sm font-medium text-muted-foreground">
              Share this link with your colleague:
            </p>
            <div className="flex items-center gap-2">
              <Input
                readOnly
                value={createdLink}
                className="text-xs"
                data-testid="input-created-link-url"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleCopy(createdLink, "created")}
                data-testid="button-copy-created-link"
              >
                {copiedId === "created" ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        )}

        <div className="border-t pt-4 space-y-3">
          <h3 className="text-sm font-semibold" data-testid="text-my-shared-links-title">
            My Shared Links
          </h3>

          {linksLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : links.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2" data-testid="text-no-shared-links">
              No shared links yet. Create one above to get started.
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {links.map((link) => {
                const status = getLinkStatus(link);
                return (
                  <div
                    key={link.id}
                    className="flex items-center justify-between gap-2 rounded-md border p-3"
                    data-testid={`share-link-item-${link.id}`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="text-sm font-medium truncate"
                          data-testid={`text-link-name-${link.id}`}
                        >
                          {link.prospectName}
                        </span>
                        <Badge
                          variant={status.variant}
                          className="no-default-hover-elevate"
                          data-testid={`badge-link-status-${link.id}`}
                        >
                          {status.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                        <span data-testid={`text-link-date-${link.id}`}>
                          {new Date(link.createdAt).toLocaleDateString()}
                        </span>
                        <span data-testid={`text-link-access-count-${link.id}`}>
                          {link.accessCount || 0}{" "}
                          {(link.accessCount || 0) === 1 ? "visit" : "visits"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleCopy(buildLinkUrl(link.token), link.id)}
                        disabled={!link.isValid}
                        data-testid={`button-copy-link-${link.id}`}
                      >
                        {copiedId === link.id ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                      {link.isValid && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => revokeMutation.mutate(link.id)}
                          disabled={revokeMutation.isPending}
                          data-testid={`button-revoke-link-${link.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
