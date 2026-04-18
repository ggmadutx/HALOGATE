import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { GriotResultPanel } from "./GriotResultPanel";
import {
  GRIOT_ACTIONS,
  type GriotActionId,
  type GriotResult,
} from "@shared/griot-actions";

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
  /**
   * Called when the user accepts a (possibly edited) result. Return a Promise
   * to indicate async work. When omitted and the action defines a
   * `saveEndpoint` in the registry, the panel POSTs the accepted draft to that
   * endpoint automatically.
   */
  onAccept?: (result: GriotResult) => void | Promise<void>;
  /**
   * Map the accepted Griot result onto the body the saveEndpoint expects. If
   * not provided, the result is sent as-is.
   */
  buildSavePayload?: (result: GriotResult) => unknown;
}

interface ActionRunState {
  loading: boolean;
  saving: boolean;
  error: string | null;
  result: GriotResult | null;
  contextHash: string | null;
  provider: string | null;
  model: string | null;
  fromCache: boolean;
}

const INITIAL: ActionRunState = {
  loading: false,
  saving: false,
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
  buildSavePayload,
}: GriotActionButtonProps) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ActionRunState>(INITIAL);
  const { toast } = useToast();
  const def = GRIOT_ACTIONS[actionId];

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
        saving: false,
        error: null,
        result: json.result as GriotResult,
        contextHash: json.contextHash ?? null,
        provider: json.provider ?? null,
        model: json.model ?? null,
        fromCache: !!json.fromCache,
      });
    } catch (e: any) {
      setState({
        ...INITIAL,
        loading: false,
        error: e?.message ?? "Griot is unavailable right now.",
      });
    }
  }

  async function logDecision(
    decision: "accept" | "reject" | "edit" | "regenerate",
    editedResult?: GriotResult,
  ) {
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
  }

  async function handleAccept(result: GriotResult) {
    setState((s) => ({ ...s, saving: true }));
    // Best-effort feedback log first
    void logDecision("accept", result);

    try {
      if (onAccept) {
        await onAccept(result);
      } else if (def?.saveEndpoint) {
        const method = def.saveMethod ?? "POST";
        const payload = buildSavePayload ? buildSavePayload(result) : result;
        const res = await fetch(def.saveEndpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body?.error ?? body?.message ?? `Save failed (${res.status})`);
        }
      }
      toast({
        title: "Saved",
        description: `${def?.label ?? actionId} accepted${def?.saveEndpoint || onAccept ? " and saved." : "."}`,
      });
      setOpen(false);
      setState(INITIAL);
    } catch (e: any) {
      setState((s) => ({
        ...s,
        saving: false,
        error: e?.message ?? "Could not save the accepted draft.",
      }));
    }
  }

  function handleReject() {
    void logDecision("reject");
    setOpen(false);
    setState(INITIAL);
  }

  function handleRegenerate() {
    // If we have a contextHash, log the regenerate decision; otherwise just rerun.
    if (state.contextHash) void logDecision("regenerate");
    void run();
  }

  function handleEdit(editedResult: GriotResult) {
    void logDecision("edit", editedResult);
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
        <span>{label ?? def?.label ?? "Ask Griot"}</span>
      </Button>

      <GriotResultPanel
        open={open}
        inline={inline}
        actionId={actionId}
        loading={state.loading}
        saving={state.saving}
        error={state.error}
        result={state.result}
        provider={state.provider}
        model={state.model}
        fromCache={state.fromCache}
        onClose={() => {
          setOpen(false);
          setState(INITIAL);
        }}
        onAccept={handleAccept}
        onReject={handleReject}
        onRegenerate={handleRegenerate}
        onEdit={handleEdit}
      />
    </>
  );
}
