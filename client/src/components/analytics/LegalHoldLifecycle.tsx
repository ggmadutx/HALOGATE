import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Timer,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Trash2,
  Lock,
  Bitcoin,
  Shield,
  Clock,
  FileText,
  Fingerprint,
} from "lucide-react";

interface RetentionItem {
  id: string;
  dataObjectName: string;
  dataType: string;
  legalBasis: string;
  ropaReference: string;
  retentionPeriod: string;
  retentionYears: number;
  createdAt: string;
  expiresAt: string;
  daysRemaining: number;
  status: "active" | "expiring-soon" | "expired" | "destroyed";
  cryptoShredStatus: "pending" | "shredded" | "anchored" | "not-applicable";
  destructionCertHash: string | null;
  bitcoinTxId: string | null;
  approver: string | null;
  frameworks: string[];
}

const RETENTION_ITEMS: RetentionItem[] = [
  {
    id: "lh-001",
    dataObjectName: "Project Alpha — Customer Transaction Records",
    dataType: "Financial PII",
    legalBasis: "Contractual Obligation (Art. 6(1)(b)) + Legal Requirement (MiCA Art. 68)",
    ropaReference: "RoPA Entry #RP-2019-042",
    retentionPeriod: "7 years",
    retentionYears: 7,
    createdAt: "2019-03-30T00:00:00Z",
    expiresAt: "2026-03-30T00:00:00Z",
    daysRemaining: 0,
    status: "expired",
    cryptoShredStatus: "pending",
    destructionCertHash: null,
    bitcoinTxId: null,
    approver: null,
    frameworks: ["GDPR Art. 5(1)(e)", "MiCA Art. 68", "ISO 27001 A.5.33"],
  },
  {
    id: "lh-002",
    dataObjectName: "HR Onboarding Records — Batch 2020-Q1",
    dataType: "Employee PII",
    legalBasis: "Legal Obligation (Art. 6(1)(c)) — Employment Law",
    ropaReference: "RoPA Entry #RP-2020-008",
    retentionPeriod: "6 years post-employment",
    retentionYears: 6,
    createdAt: "2020-01-15T00:00:00Z",
    expiresAt: "2026-07-15T00:00:00Z",
    daysRemaining: 107,
    status: "expiring-soon",
    cryptoShredStatus: "not-applicable",
    destructionCertHash: null,
    bitcoinTxId: null,
    approver: null,
    frameworks: ["GDPR Art. 5(1)(e)", "POPIA §14", "ISO 27001 A.5.33"],
  },
  {
    id: "lh-003",
    dataObjectName: "DSAR Response Archive — 2023 Batch",
    dataType: "Data Subject Records",
    legalBasis: "Legitimate Interest (Art. 6(1)(f)) — Accountability",
    ropaReference: "RoPA Entry #RP-2023-019",
    retentionPeriod: "3 years",
    retentionYears: 3,
    createdAt: "2023-06-01T00:00:00Z",
    expiresAt: "2026-06-01T00:00:00Z",
    daysRemaining: 63,
    status: "expiring-soon",
    cryptoShredStatus: "not-applicable",
    destructionCertHash: null,
    bitcoinTxId: null,
    approver: null,
    frameworks: ["GDPR Art. 15-22", "NDPA §34", "Kenya DPA §31"],
  },
  {
    id: "lh-004",
    dataObjectName: "Vendor Due Diligence — Legacy Cloud Provider",
    dataType: "Vendor Assessment Records",
    legalBasis: "Contractual Obligation (Art. 6(1)(b))",
    ropaReference: "RoPA Entry #RP-2021-055",
    retentionPeriod: "5 years post-contract",
    retentionYears: 5,
    createdAt: "2021-04-01T00:00:00Z",
    expiresAt: "2026-04-01T00:00:00Z",
    daysRemaining: 2,
    status: "expired",
    cryptoShredStatus: "shredded",
    destructionCertHash: "sha256:f7a2b34c5d8e9f0a1b3c5d7e9f0a2b4c6d8e0f1a2b4c6d8e0f1a3b5c7d9e1f",
    bitcoinTxId: null,
    approver: "Sarah Chen (DPO)",
    frameworks: ["GDPR Art. 28", "DORA Art. 28-30"],
  },
  {
    id: "lh-005",
    dataObjectName: "Incident Response Logs — 2022 Security Event",
    dataType: "Security Logs",
    legalBasis: "Legal Obligation (Art. 6(1)(c)) — DORA Art. 19",
    ropaReference: "RoPA Entry #RP-2022-031",
    retentionPeriod: "5 years",
    retentionYears: 5,
    createdAt: "2022-09-15T00:00:00Z",
    expiresAt: "2027-09-15T00:00:00Z",
    daysRemaining: 534,
    status: "active",
    cryptoShredStatus: "not-applicable",
    destructionCertHash: null,
    bitcoinTxId: null,
    approver: null,
    frameworks: ["DORA Art. 19", "ISO 27001 A.5.33", "GDPR Art. 33"],
  },
  {
    id: "lh-006",
    dataObjectName: "Marketing Consent Records — EU Campaign 2021",
    dataType: "Consent Records",
    legalBasis: "Consent (Art. 6(1)(a))",
    ropaReference: "RoPA Entry #RP-2021-012",
    retentionPeriod: "Consent withdrawal + 1 year",
    retentionYears: 1,
    createdAt: "2021-11-01T00:00:00Z",
    expiresAt: "2025-12-01T00:00:00Z",
    daysRemaining: -119,
    status: "destroyed",
    cryptoShredStatus: "anchored",
    destructionCertHash: "sha256:a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1",
    bitcoinTxId: "8a3f...c7d2",
    approver: "James Okafor (CISO)",
    frameworks: ["GDPR Art. 7", "GDPR Art. 17", "ePrivacy Dir."],
  },
];

const statusColor = (s: RetentionItem["status"]) => {
  const m: Record<string, { label: string; cls: string }> = {
    active: { label: "Active", cls: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" },
    "expiring-soon": {
      label: "Expiring Soon",
      cls: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    },
    expired: { label: "Retention Expired", cls: "bg-red-500/10 text-red-600 border-red-500/30" },
    destroyed: {
      label: "Destroyed & Anchored",
      cls: "bg-blue-500/10 text-blue-600 border-blue-500/30",
    },
  };
  return m[s];
};

export function LegalHoldLifecycleCard() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [shredded, setShredded] = useState<Set<string>>(new Set());
  const [anchored, setAnchored] = useState<Set<string>>(new Set());

  const expired = RETENTION_ITEMS.filter(
    (i) => i.status === "expired" && !anchored.has(i.id),
  ).length;
  const expiringSoon = RETENTION_ITEMS.filter((i) => i.status === "expiring-soon").length;
  const destroyed = RETENTION_ITEMS.filter((i) => i.status === "destroyed").length + anchored.size;

  return (
    <Card data-testid="card-legal-hold-lifecycle">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-500/10">
              <Timer className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Legal Hold & Data Lifecycle</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                Automated retention enforcement with crypto-shredding and Bitcoin-anchored
                destruction certificates
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {expired > 0 && (
              <Badge variant="destructive" className="gap-1 text-[10px]">
                <AlertTriangle className="h-3 w-3" /> {expired} Expired
              </Badge>
            )}
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-600 border-amber-500/30 gap-1 text-[10px]"
            >
              <Clock className="h-3 w-3" /> {expiringSoon} Expiring Soon
            </Badge>
            <Badge
              variant="outline"
              className="bg-blue-500/10 text-blue-600 border-blue-500/30 gap-1 text-[10px]"
            >
              <Bitcoin className="h-3 w-3" /> {destroyed} Destroyed & Anchored
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="rounded-lg border bg-amber-500/5 p-3 flex items-start gap-2"
          data-testid="banner-legal-hold"
        >
          <Timer className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              Deletion is as important as Collection.
            </span>{" "}
            Retention schedules are integrated directly with Crypto-Shredding. When a data object
            hits its expiration date (based on the legal basis mapped in the RoPA Generator), the AI
            drafts a Destruction Certificate. Once approved, proof of deletion is anchored to
            Bitcoin — providing an immutable defense against over-retention fines.
          </p>
        </div>

        <div className="space-y-2">
          {RETENTION_ITEMS.map((item) => {
            const isExpanded = expanded === item.id;
            const isShredded =
              shredded.has(item.id) ||
              item.cryptoShredStatus === "shredded" ||
              item.cryptoShredStatus === "anchored";
            const isAnchored = anchored.has(item.id) || item.cryptoShredStatus === "anchored";
            const sc = statusColor(
              isAnchored && item.status !== "destroyed" ? "destroyed" : item.status,
            );

            return (
              <div
                key={item.id}
                className={`rounded-lg border bg-card ${item.status === "expired" && !isAnchored ? "border-red-500/40" : ""}`}
                data-testid={`retention-item-${item.id}`}
              >
                <button
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : item.id)}
                  data-testid={`button-expand-${item.id}`}
                >
                  {item.status === "expired" && !isAnchored ? (
                    <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
                  ) : item.status === "expiring-soon" ? (
                    <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                  ) : item.status === "destroyed" || isAnchored ? (
                    <CheckCircle2 className="h-4 w-4 text-blue-500 shrink-0" />
                  ) : (
                    <Shield className="h-4 w-4 text-emerald-500 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.dataObjectName}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.dataType} · {item.retentionPeriod}
                    </p>
                  </div>
                  <Badge variant="outline" className={`${sc.cls} text-[10px]`}>
                    {sc.label}
                  </Badge>
                  {item.daysRemaining > 0 && item.daysRemaining <= 120 && (
                    <Badge
                      variant="outline"
                      className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-[10px]"
                    >
                      {item.daysRemaining}d remaining
                    </Badge>
                  )}
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t p-3 space-y-3 bg-muted/10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1.5 text-[11px]">
                        <div className="flex gap-2">
                          <span className="text-muted-foreground font-medium w-28 shrink-0">
                            Legal Basis:
                          </span>
                          <span>{item.legalBasis}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-muted-foreground font-medium w-28 shrink-0">
                            RoPA Reference:
                          </span>
                          <span className="font-mono">{item.ropaReference}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-muted-foreground font-medium w-28 shrink-0">
                            Created:
                          </span>
                          <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="text-muted-foreground font-medium w-28 shrink-0">
                            Expires:
                          </span>
                          <span
                            className={item.daysRemaining <= 0 ? "text-red-600 font-medium" : ""}
                          >
                            {new Date(item.expiresAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Applicable Frameworks
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {item.frameworks.map((fw) => (
                            <Badge key={fw} variant="outline" className="text-[9px] bg-muted/50">
                              {fw}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    {item.daysRemaining <= 0 && item.status !== "destroyed" && !isAnchored && (
                      <div
                        className="rounded-lg border border-red-500/30 bg-red-500/5 p-3"
                        data-testid={`expiry-notice-${item.id}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                          <span className="text-xs font-semibold text-red-600">
                            Retention Period Expired — Action Required
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground mb-3">
                          This data object has reached its {item.retentionPeriod} retention limit.
                          The AI has drafted a Destruction Certificate. Execute Crypto-Shred to
                          securely delete the data, then anchor the proof to Bitcoin.
                        </p>
                        <div className="flex items-center gap-2">
                          {!isShredded ? (
                            <Button
                              size="sm"
                              variant="destructive"
                              className="h-7 text-xs gap-1"
                              onClick={() => setShredded((prev) => new Set([...prev, item.id]))}
                              data-testid={`button-crypto-shred-${item.id}`}
                            >
                              <Trash2 className="h-3 w-3" /> Execute Crypto-Shred
                            </Button>
                          ) : !isAnchored ? (
                            <Button
                              size="sm"
                              variant="default"
                              className="h-7 text-xs gap-1"
                              onClick={() => setAnchored((prev) => new Set([...prev, item.id]))}
                              data-testid={`button-anchor-proof-${item.id}`}
                            >
                              <Bitcoin className="h-3 w-3" /> Anchor Proof to Bitcoin
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    )}

                    {(item.status === "destroyed" || isAnchored) && (
                      <div
                        className="rounded-lg border border-blue-500/30 bg-blue-500/5 p-3"
                        data-testid={`destruction-cert-${item.id}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Fingerprint className="h-4 w-4 text-blue-500" />
                          <span className="text-xs font-semibold text-blue-600">
                            Destruction Certificate — Bitcoin Anchored
                          </span>
                        </div>
                        <div className="space-y-1 text-[11px]">
                          {item.destructionCertHash && (
                            <div className="flex gap-2">
                              <span className="text-muted-foreground">Cert Hash:</span>
                              <span className="font-mono">
                                {item.destructionCertHash.substring(0, 32)}...
                              </span>
                            </div>
                          )}
                          {item.bitcoinTxId && (
                            <div className="flex gap-2">
                              <span className="text-muted-foreground">Bitcoin TX:</span>
                              <span className="font-mono">{item.bitcoinTxId}</span>
                            </div>
                          )}
                          {item.approver && (
                            <div className="flex gap-2">
                              <span className="text-muted-foreground">Approved by:</span>
                              <span>{item.approver}</span>
                            </div>
                          )}
                          <p className="text-muted-foreground mt-1">
                            Immutable proof of deletion provides defense against over-retention
                            fines.
                          </p>
                        </div>
                      </div>
                    )}

                    {item.status === "expiring-soon" && (
                      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-2.5">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-amber-500" />
                          <span className="text-xs text-amber-600 font-medium">
                            {item.daysRemaining} days until retention expires
                          </span>
                        </div>
                        <Progress
                          value={Math.max(
                            0,
                            100 - (item.daysRemaining / (item.retentionYears * 365)) * 100,
                          )}
                          className="mt-2 h-1.5"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
