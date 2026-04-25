import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, RefreshCw, Pencil, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { type GriotResult } from "@shared/griot-actions";

interface GriotResultPanelProps {
  open: boolean;
  inline?: boolean;
  actionId: string;
  loading: boolean;
  saving?: boolean;
  error: string | null;
  result: GriotResult | null;
  provider: string | null;
  model: string | null;
  fromCache: boolean;
  onClose: () => void;
  onAccept: (result: GriotResult) => void;
  onReject: () => void;
  onRegenerate: () => void;
  onEdit?: (result: GriotResult) => void;
}

export function GriotResultPanel(props: GriotResultPanelProps) {
  const { open, inline, loading, error, result, fromCache, provider, model } = props;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<GriotResult | null>(result);

  useEffect(() => {
    setDraft(result);
    setEditing(false);
  }, [result]);

  if (!open) return null;

  const body = (
    <div
      className="flex flex-col h-full bg-background"
      data-testid={`griot-result-panel-${props.actionId}`}
    >
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-tight">Griot draft</h3>
            <p className="text-[10px] text-muted-foreground tracking-wide">
              {props.actionId}
              {provider ? ` · ${provider}` : ""}
              {model ? ` (${model})` : ""}
              {fromCache ? " · cached" : ""}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={props.onClose}
          className="rounded-full h-8 w-8"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-5 py-4 space-y-4">
          {loading && (
            <div className="space-y-3" data-testid="griot-result-loading">
              <div className="h-3 w-2/3 bg-muted animate-pulse rounded" />
              <div className="h-3 w-full bg-muted animate-pulse rounded" />
              <div className="h-3 w-5/6 bg-muted animate-pulse rounded" />
              <div className="h-24 w-full bg-muted/60 animate-pulse rounded" />
              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" />
                Griot is drafting…
              </div>
            </div>
          )}

          {!loading && error && (
            <div
              className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive flex items-start gap-2"
              data-testid="griot-result-error"
            >
              <AlertCircle className="h-4 w-4 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">Griot couldn't complete this draft.</p>
                <p className="text-xs mt-1 opacity-80">{error}</p>
              </div>
              <Button size="sm" variant="outline" onClick={props.onRegenerate} className="gap-1.5">
                <RefreshCw className="h-3 w-3" /> Retry
              </Button>
            </div>
          )}

          {!loading && !error && draft && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                {editing ? (
                  <Input
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    className="text-base font-semibold"
                    data-testid="input-griot-title"
                  />
                ) : (
                  <h4
                    className="text-base font-semibold tracking-tight"
                    data-testid="text-griot-title"
                  >
                    {draft.title}
                  </h4>
                )}
                {draft.severity && (
                  <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
                    {draft.severity}
                  </Badge>
                )}
              </div>

              {editing ? (
                <Textarea
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  rows={3}
                  className="text-sm"
                  data-testid="input-griot-summary"
                />
              ) : (
                <p
                  className="text-sm leading-relaxed text-foreground/85"
                  data-testid="text-griot-summary"
                >
                  {draft.summary}
                </p>
              )}

              {draft.sections?.length > 0 && (
                <div className="space-y-3">
                  {draft.sections.map((s, i) => (
                    <div
                      key={i}
                      className="rounded-md border border-border bg-muted/30 p-3 space-y-1.5"
                    >
                      {editing ? (
                        <>
                          <Input
                            value={s.heading}
                            onChange={(e) => {
                              const next = [...draft.sections];
                              next[i] = { ...s, heading: e.target.value };
                              setDraft({ ...draft, sections: next });
                            }}
                            className="text-xs font-semibold"
                          />
                          <Textarea
                            value={s.body}
                            onChange={(e) => {
                              const next = [...draft.sections];
                              next[i] = { ...s, body: e.target.value };
                              setDraft({ ...draft, sections: next });
                            }}
                            rows={4}
                            className="text-xs"
                          />
                        </>
                      ) : (
                        <>
                          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {s.heading}
                          </p>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{s.body}</p>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {draft.bullets?.length > 0 && (
                <ul className="list-disc pl-5 space-y-1 text-sm">
                  {draft.bullets.map((b, i) => (
                    <li key={i} className="leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              )}

              {draft.citations?.length > 0 && (
                <div className="border-t border-border pt-3">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-1.5">
                    Citations
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {draft.citations.map((c, i) => (
                      <Badge key={i} variant="secondary" className="text-[10px]">
                        {c}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      {!loading && !error && draft && (
        <div className="px-5 py-3 border-t border-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (editing && draft) {
                  props.onEdit?.(draft);
                }
                setEditing((v) => !v);
              }}
              className="gap-1.5"
              disabled={props.saving}
              data-testid="button-griot-edit"
            >
              <Pencil className="h-3.5 w-3.5" />
              {editing ? "Done editing" : "Edit"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={props.onRegenerate}
              className="gap-1.5"
              data-testid="button-griot-regenerate"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate
            </Button>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={props.onReject}
              data-testid="button-griot-reject"
            >
              Reject
            </Button>
            <Button
              size="sm"
              onClick={() => draft && props.onAccept(draft)}
              className="gap-1.5 bg-amber-500 hover:bg-amber-400 text-black"
              data-testid="button-griot-accept"
            >
              <Check className="h-3.5 w-3.5" />
              Accept
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  if (inline) {
    return (
      <div className={cn("rounded-xl border border-border overflow-hidden", "min-h-[320px]")}>
        {body}
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={props.onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
      />
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 26, stiffness: 220 }}
        className="fixed right-0 top-0 bottom-0 w-full max-w-[480px] bg-background border-l border-border z-[101] shadow-2xl"
      >
        {body}
      </motion.div>
    </AnimatePresence>
  );
}
