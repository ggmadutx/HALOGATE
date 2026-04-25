import { useState } from "react";
import { z } from "zod";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { GriotResultPanel } from "./GriotResultPanel";
import {
  GRIOT_ACTIONS,
  griotResultBaseSchema,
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
      const json: unknown = await res.json();
      const envelope = z
        .object({
          result: griotResultBaseSchema.passthrough(),
          contextHash: z.string().nullable().optional(),
          provider: z.string().nullable().optional(),
          model: z.string().nullable().optional(),
          fromCache: z.boolean().optional(),
        })
        .safeParse(json);
      if (!envelope.success) {
        throw new Error("Griot returned an unexpected response.");
      }
      setState({
        loading: false,
        saving: false,
        error: null,
        result: envelope.data.result as GriotResult,
        contextHash: envelope.data.contextHash ?? null,
        provider: envelope.data.provider ?? null,
        model: envelope.data.model ?? null,
        fromCache: !!envelope.data.fromCache,
      });
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Griot is unavailable right now.";
      setState({
        ...INITIAL,
        loading: false,
        error: message,
      });
    }
  }

  async function logDecision(
    decision: "accept" | "reject" | "edit" | "regenerate",
    extra: {
      editedResult?: GriotResult;
      saveStatus?: "saved" | "save_failed";
      saveError?: string;
    } = {},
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
          ...extra,
        }),
      });
    } catch {
      // best-effort feedback write
    }
  }

  async function handleAccept(result: GriotResult) {
    setState((s) => ({ ...s, saving: true, error: null }));
    let saved = true;
    let saveError: string | undefined;
    const hasSavePath = !!onAccept || !!def?.saveEndpoint;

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
          const body = (await res.json().catch(() => ({}))) as {
            error?: string;
            message?: string;
          };
          throw new Error(body?.error ?? body?.message ?? `Save failed (${res.status})`);
        }
      }
    } catch (e: unknown) {
      saved = false;
      saveError = e instanceof Error ? e.message : String(e);
    }

    // Log accept decision AFTER the save outcome is known so feedback signal
    // is not corrupted by silently-failed saves.
    void logDecision("accept", {
      editedResult: result,
      saveStatus: hasSavePath ? (saved ? "saved" : "save_failed") : undefined,
      saveError: saved ? undefined : saveError,
    });

    if (!saved) {
      setState((s) => ({
        ...s,
        saving: false,
        error: saveError ?? "Could not save the accepted draft.",
      }));
      return;
    }

    toast({
      title: "Saved",
      description: `${def?.label ?? actionId} accepted${hasSavePath ? " and saved." : "."}`,
    });
    setOpen(false);
    setState(INITIAL);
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
    void logDecision("edit", { editedResult });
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
