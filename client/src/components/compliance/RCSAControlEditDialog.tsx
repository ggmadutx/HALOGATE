import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Save, X } from "lucide-react";

interface RCSARiskScoring {
  inherentLikelihood: number;
  inherentImpact: number;
  controlEffectiveness: number;
  residualLikelihood: number;
  residualImpact: number;
}

interface RCSAControlStatement {
  who: string;
  what: string;
  when: string;
  how: string;
  evidence: string[];
}

interface RCSAControl {
  controlId: string;
  framework: string;
  frameworkVersion: string;
  category: string;
  subcategory: string;
  title: string;
  description?: string;
  controlType: "preventive" | "detective" | "corrective" | "directive";
  riskScoring: RCSARiskScoring;
  priority: "critical" | "high" | "medium" | "low";
  controlOwner: string;
  frequency: string;
  automationLevel: string;
  maturityLevel: string;
  controlStatement: RCSAControlStatement;
}

interface OrgRCSAControl {
  id: string;
  orgProfileId: string;
  baseControlId: string;
  controlStatement?: RCSAControlStatement;
  riskScoring?: RCSARiskScoring;
  controlOwner?: string;
  frequency?: string;
  testProcedures?: string[];
  implementationStatus?: "not_started" | "in_progress" | "implemented" | "tested";
  notes?: string;
}

interface RCSAControlEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  control: RCSAControl;
  orgControl?: OrgRCSAControl | null;
  orgProfileId: string;
  onSuccess?: () => void;
}

const formSchema = z.object({
  controlOwner: z.string().min(1, "Control owner is required"),
  controlStatementWho: z.string().min(1, "Who field is required"),
  controlStatementWhat: z.string().min(1, "What field is required"),
  controlStatementWhen: z.string().min(1, "When field is required"),
  controlStatementHow: z.string().min(1, "How field is required"),
  controlStatementEvidence: z.string(),
  inherentLikelihood: z.number().min(1).max(5),
  inherentImpact: z.number().min(1).max(5),
  controlEffectiveness: z.number().min(1).max(5),
  residualLikelihood: z.number().min(1).max(5),
  residualImpact: z.number().min(1).max(5),
  implementationStatus: z.enum(["not_started", "in_progress", "implemented", "tested"]),
  frequency: z.string().min(1, "Frequency is required"),
  notes: z.string().optional(),
  changeReason: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

function getRiskLabel(score: number): { label: string; color: string } {
  if (score <= 5)
    return { label: "Low", color: "bg-green-500/10 text-green-600 dark:text-green-400" };
  if (score <= 10)
    return { label: "Medium", color: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400" };
  if (score <= 15)
    return { label: "High", color: "bg-orange-500/10 text-orange-600 dark:text-orange-400" };
  return { label: "Critical", color: "bg-red-500/10 text-red-600 dark:text-red-400" };
}

export default function RCSAControlEditDialog({
  open,
  onOpenChange,
  control,
  orgControl,
  orgProfileId,
  onSuccess,
}: RCSAControlEditDialogProps) {
  const { toast } = useToast();
  const isEditing = !!orgControl;

  const defaultRiskScoring = orgControl?.riskScoring || control.riskScoring;
  const defaultStatement = orgControl?.controlStatement || control.controlStatement;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      controlOwner: orgControl?.controlOwner || control.controlOwner || "",
      controlStatementWho: defaultStatement?.who || "",
      controlStatementWhat: defaultStatement?.what || "",
      controlStatementWhen: defaultStatement?.when || "",
      controlStatementHow: defaultStatement?.how || "",
      controlStatementEvidence: defaultStatement?.evidence?.join("\n") || "",
      inherentLikelihood: defaultRiskScoring?.inherentLikelihood || 3,
      inherentImpact: defaultRiskScoring?.inherentImpact || 3,
      controlEffectiveness: defaultRiskScoring?.controlEffectiveness || 3,
      residualLikelihood: defaultRiskScoring?.residualLikelihood || 2,
      residualImpact: defaultRiskScoring?.residualImpact || 2,
      implementationStatus: orgControl?.implementationStatus || "not_started",
      frequency: orgControl?.frequency || control.frequency || "",
      notes: orgControl?.notes || "",
      changeReason: "",
    },
  });

  useEffect(() => {
    if (open) {
      const riskScoring = orgControl?.riskScoring || control.riskScoring;
      const statement = orgControl?.controlStatement || control.controlStatement;

      form.reset({
        controlOwner: orgControl?.controlOwner || control.controlOwner || "",
        controlStatementWho: statement?.who || "",
        controlStatementWhat: statement?.what || "",
        controlStatementWhen: statement?.when || "",
        controlStatementHow: statement?.how || "",
        controlStatementEvidence: statement?.evidence?.join("\n") || "",
        inherentLikelihood: riskScoring?.inherentLikelihood || 3,
        inherentImpact: riskScoring?.inherentImpact || 3,
        controlEffectiveness: riskScoring?.controlEffectiveness || 3,
        residualLikelihood: riskScoring?.residualLikelihood || 2,
        residualImpact: riskScoring?.residualImpact || 2,
        implementationStatus: orgControl?.implementationStatus || "not_started",
        frequency: orgControl?.frequency || control.frequency || "",
        notes: orgControl?.notes || "",
        changeReason: "",
      });
    }
  }, [open, control, orgControl, form]);

  const createMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const payload = {
        baseControlId: control.controlId,
        controlStatement: {
          who: data.controlStatementWho,
          what: data.controlStatementWhat,
          when: data.controlStatementWhen,
          how: data.controlStatementHow,
          evidence: data.controlStatementEvidence.split("\n").filter(Boolean),
        },
        riskScoring: {
          inherentLikelihood: data.inherentLikelihood,
          inherentImpact: data.inherentImpact,
          controlEffectiveness: data.controlEffectiveness,
          residualLikelihood: data.residualLikelihood,
          residualImpact: data.residualImpact,
        },
        controlOwner: data.controlOwner,
        frequency: data.frequency,
        implementationStatus: data.implementationStatus,
        notes: data.notes,
      };
      const res = await apiRequest("POST", `/api/orgs/${orgProfileId}/rcsa-controls`, payload);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Control customization created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/orgs", orgProfileId, "rcsa-controls"] });
      onSuccess?.();
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const payload = {
        controlStatement: {
          who: data.controlStatementWho,
          what: data.controlStatementWhat,
          when: data.controlStatementWhen,
          how: data.controlStatementHow,
          evidence: data.controlStatementEvidence.split("\n").filter(Boolean),
        },
        riskScoring: {
          inherentLikelihood: data.inherentLikelihood,
          inherentImpact: data.inherentImpact,
          controlEffectiveness: data.controlEffectiveness,
          residualLikelihood: data.residualLikelihood,
          residualImpact: data.residualImpact,
        },
        controlOwner: data.controlOwner,
        frequency: data.frequency,
        implementationStatus: data.implementationStatus,
        notes: data.notes,
        changeReason: data.changeReason,
      };
      const res = await apiRequest(
        "PATCH",
        `/api/orgs/${orgProfileId}/rcsa-controls/${orgControl?.id}`,
        payload,
      );
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Control updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/orgs", orgProfileId, "rcsa-controls"] });
      onSuccess?.();
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const onSubmit = (data: FormValues) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const inherentRisk = form.watch("inherentLikelihood") * form.watch("inherentImpact");
  const residualRisk = form.watch("residualLikelihood") * form.watch("residualImpact");
  const inherentRiskInfo = getRiskLabel(inherentRisk);
  const residualRiskInfo = getRiskLabel(residualRisk);

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="sm:max-w-xl overflow-hidden flex flex-col"
        data-testid="rcsa-control-edit-sheet"
      >
        <SheetHeader>
          <SheetTitle data-testid="sheet-title">
            {isEditing ? "Edit Control" : "Customize Control"}
          </SheetTitle>
          <SheetDescription>
            <span className="font-mono text-xs">{control.controlId}</span>
            <span className="mx-2">-</span>
            <span>{control.title}</span>
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1 -mx-6 px-6">
          <Form {...form}>
            <form
              id="rcsa-control-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-6 py-4"
            >
              <div className="space-y-4">
                <h4 className="text-sm font-medium">Control Details</h4>

                <FormField
                  control={form.control}
                  name="controlOwner"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Control Owner</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Security Team, IT Department"
                          {...field}
                          data-testid="input-control-owner"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="frequency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Frequency</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Daily, Weekly, Monthly, Quarterly"
                          {...field}
                          data-testid="input-frequency"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="implementationStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Implementation Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-implementation-status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="not_started">Not Started</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="implemented">Implemented</SelectItem>
                          <SelectItem value="tested">Tested</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="text-sm font-medium">Control Statement</h4>

                <FormField
                  control={form.control}
                  name="controlStatementWho"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Who</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Who is responsible for this control?"
                          {...field}
                          data-testid="input-statement-who"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="controlStatementWhat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>What</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What does this control do?"
                          className="min-h-[80px]"
                          {...field}
                          data-testid="input-statement-what"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="controlStatementWhen"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>When</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="When is this control executed?"
                          {...field}
                          data-testid="input-statement-when"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="controlStatementHow"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>How</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="How is this control implemented?"
                          className="min-h-[80px]"
                          {...field}
                          data-testid="input-statement-how"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="controlStatementEvidence"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Evidence (one per line)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter evidence items, one per line"
                          className="min-h-[100px]"
                          {...field}
                          data-testid="input-statement-evidence"
                        />
                      </FormControl>
                      <FormDescription>Enter each evidence item on a separate line</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h4 className="text-sm font-medium">Risk Scoring</h4>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={inherentRiskInfo.color}>
                      Inherent: {inherentRisk} ({inherentRiskInfo.label})
                    </Badge>
                    <Badge variant="outline" className={residualRiskInfo.color}>
                      Residual: {residualRisk} ({residualRiskInfo.label})
                    </Badge>
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="inherentLikelihood"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between gap-2">
                        <FormLabel className="text-sm">Inherent Likelihood</FormLabel>
                        <span className="text-sm font-medium">{field.value}/5</span>
                      </div>
                      <FormControl>
                        <Slider
                          min={1}
                          max={5}
                          step={1}
                          value={[field.value]}
                          onValueChange={(v) => field.onChange(v[0])}
                          data-testid="slider-inherent-likelihood"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="inherentImpact"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between gap-2">
                        <FormLabel className="text-sm">Inherent Impact</FormLabel>
                        <span className="text-sm font-medium">{field.value}/5</span>
                      </div>
                      <FormControl>
                        <Slider
                          min={1}
                          max={5}
                          step={1}
                          value={[field.value]}
                          onValueChange={(v) => field.onChange(v[0])}
                          data-testid="slider-inherent-impact"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="controlEffectiveness"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between gap-2">
                        <FormLabel className="text-sm">Control Effectiveness</FormLabel>
                        <span className="text-sm font-medium">{field.value}/5</span>
                      </div>
                      <FormControl>
                        <Slider
                          min={1}
                          max={5}
                          step={1}
                          value={[field.value]}
                          onValueChange={(v) => field.onChange(v[0])}
                          data-testid="slider-control-effectiveness"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="residualLikelihood"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between gap-2">
                        <FormLabel className="text-sm">Residual Likelihood</FormLabel>
                        <span className="text-sm font-medium">{field.value}/5</span>
                      </div>
                      <FormControl>
                        <Slider
                          min={1}
                          max={5}
                          step={1}
                          value={[field.value]}
                          onValueChange={(v) => field.onChange(v[0])}
                          data-testid="slider-residual-likelihood"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="residualImpact"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between gap-2">
                        <FormLabel className="text-sm">Residual Impact</FormLabel>
                        <span className="text-sm font-medium">{field.value}/5</span>
                      </div>
                      <FormControl>
                        <Slider
                          min={1}
                          max={5}
                          step={1}
                          value={[field.value]}
                          onValueChange={(v) => field.onChange(v[0])}
                          data-testid="slider-residual-impact"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Additional notes or comments"
                        className="min-h-[80px]"
                        {...field}
                        data-testid="input-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {isEditing && (
                <FormField
                  control={form.control}
                  name="changeReason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Change Reason</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Reason for this update (optional)"
                          {...field}
                          data-testid="input-change-reason"
                        />
                      </FormControl>
                      <FormDescription>
                        This will be recorded in the version history
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </form>
          </Form>
        </ScrollArea>

        <SheetFooter className="pt-4 border-t gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            data-testid="button-cancel"
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button
            type="submit"
            form="rcsa-control-form"
            disabled={isPending}
            data-testid="button-save"
          >
            <Save className="h-4 w-4 mr-2" />
            {isPending ? "Saving..." : isEditing ? "Update" : "Save"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
