import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GriotResultPanel } from "./GriotResultPanel";
import { type GriotActionId, type GriotResult } from "@shared/griot-actions";

interface GriotActionButtonProps {
  actionId: GriotActionId;
  label?: string;
  /** Module / record context auto-passed to the server. */
  context?: {
    module?: string;
    recordId?: string | number;
    recordType?: string;
    payload?: Record<string, unknown>;
  };
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg";
  className?: string;
  /** If supplied, the result panel renders inline; otherwise overlay sheet. */
  inline?: boolean;
  /** Called when the user accepts a (possibly edited) result. */
  onAccept?: (result: GriotResult) => void;
}

interface ActionRunState {
  loading: boolean;
  error: string | null;
  result: GriotResult | null;
  contextHash: string | null;
  provider: string | null;
  model: string | null;
  fromCache: boolean;
}

const INITIAL: ActionRunState = {
  loading: false,
  error: null,
  result: null,
  contextHash: null,
  provider: null,
  model: null,
  fromCache: false,
};

export function GriotActionButton({
  actionId,
  label,
  context,
  variant = "outline",
  size = "sm",
  className,
  inline = false,
  onAccept,
}: GriotActionButtonProps) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ActionRunState>(INITIAL);

  async function run() {
    setOpen(true);
    setState({ ...INITIAL, loading: true });
    try {
      const res = await fetch(`/api/griot/actions/${encodeURIComponent(actionId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          module: context?.module,
          recordId: context?.recordId,
          recordType: context?.recordType,
          payload: context?.payload ?? {},
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error ?? `${res.status}`);
      }
      const json = await res.json();
      setState({
        loading: false,
        error: null,
        result: json.result as GriotResult,
        contextHash: json.contextHash ?? null,
        provider: json.provider ?? null,
        model: json.model ?? null,
        fromCache: !!json.fromCache,
      });
    } catch (e: any) {
      setState({ ...INITIAL, loading: false, error: e?.message ?? "Griot is unavailable right now." });
    }
  }

  async function decide(decision: "accept" | "reject" | "edit" | "regenerate", editedResult?: GriotResult) {
    if (!state.contextHash) return;
    try {
      await fetch(`/api/griot/actions/${encodeURIComponent(actionId)}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          decision,
          contextHash: state.contextHash,
          editedResult,
        }),
      });
    } catch {
      // best-effort feedback write
    }
    if (decision === "regenerate") {
      void run();
      return;
    }
    if (decision === "accept" && editedResult) {
      onAccept?.(editedResult);
    }
    if (decision !== "edit") {
      setOpen(false);
      setState(INITIAL);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={run}
        className={cn("gap-1.5", className)}
        data-testid={`button-griot-action-${actionId}`}
      >
        {state.loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" />
        ) : (
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
        )}
        <span>{label ?? "Ask Griot"}</span>
      </Button>

      <GriotResultPanel
        open={open}
        inline={inline}
        actionId={actionId}
        loading={state.loading}
        error={state.error}
        result={state.result}
        provider={state.provider}
        model={state.model}
        fromCache={state.fromCache}
        onClose={() => {
          setOpen(false);
          setState(INITIAL);
        }}
        onAccept={(r) => decide("accept", r)}
        onReject={() => decide("reject")}
        onRegenerate={() => decide("regenerate")}
      />
    </>
  );
}
