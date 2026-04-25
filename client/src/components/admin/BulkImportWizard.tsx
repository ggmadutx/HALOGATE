import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Upload,
  FileSpreadsheet,
  Check,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  X,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

type ImportType = "controls" | "policies" | "evidence";

interface ColumnMapping {
  csvColumn: string;
  targetField: string;
}

interface ParsedRow {
  [key: string]: string;
}

interface ImportResult {
  success: boolean;
  imported: number;
  failed: number;
  errors?: string[];
}

const IMPORT_TYPES = {
  controls: {
    label: "Controls",
    description: "Import security and compliance controls",
    fields: ["name", "description", "framework", "category", "controlId"],
    requiredFields: ["name", "controlId"],
  },
  policies: {
    label: "Policies",
    description: "Import organizational policies",
    fields: ["title", "description", "category", "version", "status"],
    requiredFields: ["title"],
  },
  evidence: {
    label: "Evidence",
    description: "Import compliance evidence and artifacts",
    fields: ["title", "description", "type", "linkedControl", "dateCollected"],
    requiredFields: ["title", "type"],
  },
} as const;

const STEP_LABELS = ["Select Type", "Upload Data", "Map Columns", "Review & Import"];

interface BulkImportWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BulkImportWizard({ open, onOpenChange }: BulkImportWizardProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [importType, setImportType] = useState<ImportType | null>(null);
  const [csvData, setCsvData] = useState<string>("");
  const [parsedHeaders, setParsedHeaders] = useState<string[]>([]);
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [columnMappings, setColumnMappings] = useState<ColumnMapping[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploadMethod, setUploadMethod] = useState<"file" | "paste">("file");

  const importMutation = useMutation({
    mutationFn: async (data: {
      type: ImportType;
      rows: ParsedRow[];
      mappings: ColumnMapping[];
    }) => {
      const mappedData = data.rows.map((row) => {
        const mapped: Record<string, string> = {};
        data.mappings.forEach((mapping) => {
          if (mapping.csvColumn && mapping.targetField) {
            mapped[mapping.targetField] = row[mapping.csvColumn] || "";
          }
        });
        return mapped;
      });

      const response = await apiRequest("POST", `/api/import/${data.type}`, { data: mappedData });
      return response.json() as Promise<ImportResult>;
    },
    onSuccess: (result) => {
      if (result.success) {
        toast({
          title: "Import Successful",
          description: `Successfully imported ${result.imported} records${result.failed > 0 ? `, ${result.failed} failed` : ""}.`,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/controls"] });
        queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
        queryClient.invalidateQueries({ queryKey: ["/api/evidence"] });
        handleClose();
      } else {
        toast({
          title: "Import Failed",
          description: result.errors?.join(", ") || "An error occurred during import.",
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Import Error",
        description: error.message || "Failed to process import.",
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setCurrentStep(0);
    setImportType(null);
    setCsvData("");
    setParsedHeaders([]);
    setParsedRows([]);
    setColumnMappings([]);
    setDragActive(false);
    setUploadMethod("file");
    onOpenChange(false);
  };

  const parseCSV = (text: string): { headers: string[]; rows: ParsedRow[] } => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) {
      return { headers: [], rows: [] };
    }

    const parseCSVLine = (line: string): string[] => {
      const result: string[] = [];
      let current = "";
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === "," && !inQuotes) {
          result.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };

    const headers = parseCSVLine(lines[0]);
    const rows: ParsedRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim()) {
        const values = parseCSVLine(lines[i]);
        const row: ParsedRow = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || "";
        });
        rows.push(row);
      }
    }

    return { headers, rows };
  };

  const handleFileUpload = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setCsvData(text);
        const { headers, rows } = parseCSV(text);
        setParsedHeaders(headers);
        setParsedRows(rows);

        if (importType && headers.length > 0) {
          const targetFields = IMPORT_TYPES[importType].fields;
          const autoMappings: ColumnMapping[] = targetFields.map((field) => {
            const matchingHeader = headers.find(
              (h) =>
                h.toLowerCase().replace(/[_\s-]/g, "") ===
                field.toLowerCase().replace(/[_\s-]/g, ""),
            );
            return {
              targetField: field,
              csvColumn: matchingHeader || "",
            };
          });
          setColumnMappings(autoMappings);
        }
      };
      reader.readAsText(file);
    },
    [importType],
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const file = e.dataTransfer.files[0];
        if (file.type === "text/csv" || file.name.endsWith(".csv")) {
          handleFileUpload(file);
        } else {
          toast({
            title: "Invalid File",
            description: "Please upload a CSV file.",
            variant: "destructive",
          });
        }
      }
    },
    [handleFileUpload, toast],
  );

  const handlePasteData = () => {
    const { headers, rows } = parseCSV(csvData);
    setParsedHeaders(headers);
    setParsedRows(rows);

    if (importType && headers.length > 0) {
      const targetFields = IMPORT_TYPES[importType].fields;
      const autoMappings: ColumnMapping[] = targetFields.map((field) => {
        const matchingHeader = headers.find(
          (h) =>
            h.toLowerCase().replace(/[_\s-]/g, "") === field.toLowerCase().replace(/[_\s-]/g, ""),
        );
        return {
          targetField: field,
          csvColumn: matchingHeader || "",
        };
      });
      setColumnMappings(autoMappings);
    }
  };

  const handleMappingChange = (targetField: string, csvColumn: string) => {
    const resolvedColumn = csvColumn === "__not_mapped__" ? "" : csvColumn;
    setColumnMappings((prev) =>
      prev.map((m) => (m.targetField === targetField ? { ...m, csvColumn: resolvedColumn } : m)),
    );
  };

  const handleImport = () => {
    if (!importType) return;
    importMutation.mutate({
      type: importType,
      rows: parsedRows,
      mappings: columnMappings,
    });
  };

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 0:
        return importType !== null;
      case 1:
        return parsedHeaders.length > 0 && parsedRows.length > 0;
      case 2:
        if (!importType) return false;
        const requiredFields = IMPORT_TYPES[importType].requiredFields;
        return requiredFields.every((field) =>
          columnMappings.some((m) => m.targetField === field && m.csvColumn !== ""),
        );
      case 3:
        return true;
      default:
        return false;
    }
  };

  const goToNextStep = () => {
    if (currentStep < 3 && canProceed()) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const progress = ((currentStep + 1) / 4) * 100;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-3xl max-h-[90vh] overflow-y-auto"
        data-testid="dialog-bulk-import"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2" data-testid="title-bulk-import">
            <FileSpreadsheet className="h-5 w-5" />
            Bulk Import Wizard
          </DialogTitle>
          <DialogDescription>
            Import controls, policies, or evidence from a CSV file
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground mb-1">
              <span>
                Step {currentStep + 1} of 4: {STEP_LABELS[currentStep]}
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" data-testid="progress-wizard" />
            <div className="flex justify-between text-xs text-muted-foreground">
              {STEP_LABELS.map((label, index) => (
                <span
                  key={label}
                  className={index === currentStep ? "text-primary font-medium" : ""}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          {currentStep === 0 && (
            <div className="space-y-4" data-testid="step-select-type">
              <Label>Select Import Type</Label>
              <div className="grid gap-4">
                {(Object.keys(IMPORT_TYPES) as ImportType[]).map((type) => (
                  <Card
                    key={type}
                    className={`cursor-pointer transition-colors hover-elevate ${
                      importType === type ? "border-primary bg-primary/5" : ""
                    }`}
                    onClick={() => setImportType(type)}
                    data-testid={`card-import-type-${type}`}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        {importType === type && <Check className="h-4 w-4 text-primary" />}
                        {IMPORT_TYPES[type].label}
                      </CardTitle>
                      <CardDescription>{IMPORT_TYPES[type].description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-1">
                        {IMPORT_TYPES[type].fields.map((field) => (
                          <Badge key={field} variant="secondary" className="text-xs">
                            {field}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-4" data-testid="step-upload-data">
              <Tabs
                value={uploadMethod}
                onValueChange={(v) => setUploadMethod(v as "file" | "paste")}
              >
                <TabsList className="w-full">
                  <TabsTrigger value="file" className="flex-1" data-testid="tab-upload-file">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload File
                  </TabsTrigger>
                  <TabsTrigger value="paste" className="flex-1" data-testid="tab-paste-data">
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Paste CSV Data
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="file" className="mt-4">
                  <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                      dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    data-testid="dropzone-csv"
                  >
                    <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground mb-2">
                      Drag and drop your CSV file here, or
                    </p>
                    <label>
                      <input
                        type="file"
                        accept=".csv"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleFileUpload(e.target.files[0]);
                          }
                        }}
                        data-testid="input-file-upload"
                      />
                      <Button
                        variant="outline"
                        className="cursor-pointer"
                        data-testid="button-browse-files"
                      >
                        Browse Files
                      </Button>
                    </label>
                    {parsedRows.length > 0 && (
                      <div className="mt-4 flex items-center justify-center gap-2 text-green-600">
                        <Check className="h-4 w-4" />
                        <span className="text-sm">
                          {parsedRows.length} rows parsed from {parsedHeaders.length} columns
                        </span>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="paste" className="mt-4 space-y-4">
                  <Textarea
                    placeholder="Paste your CSV data here...&#10;&#10;Example:&#10;name,description,framework&#10;Control 1,Description 1,SOC2&#10;Control 2,Description 2,GDPR"
                    value={csvData}
                    onChange={(e) => setCsvData(e.target.value)}
                    className="min-h-[200px] font-mono text-sm"
                    data-testid="textarea-csv-paste"
                  />
                  <Button onClick={handlePasteData} data-testid="button-parse-csv">
                    Parse CSV Data
                  </Button>
                  {parsedRows.length > 0 && (
                    <div className="flex items-center gap-2 text-green-600">
                      <Check className="h-4 w-4" />
                      <span className="text-sm">
                        {parsedRows.length} rows parsed from {parsedHeaders.length} columns
                      </span>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}

          {currentStep === 2 && importType && (
            <div className="space-y-4" data-testid="step-map-columns">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span>
                  Map your CSV columns to the expected fields. Required fields are marked with *
                </span>
              </div>

              <div className="space-y-3">
                {IMPORT_TYPES[importType].fields.map((field) => {
                  const isRequired = IMPORT_TYPES[importType].requiredFields.includes(field);
                  const currentMapping = columnMappings.find((m) => m.targetField === field);

                  return (
                    <div key={field} className="flex items-center gap-4">
                      <Label className="w-40 text-right">
                        {field}
                        {isRequired && <span className="text-destructive ml-1">*</span>}
                      </Label>
                      <Select
                        value={currentMapping?.csvColumn || "__not_mapped__"}
                        onValueChange={(value) => handleMappingChange(field, value)}
                        data-testid={`select-mapping-${field}`}
                      >
                        <SelectTrigger className="flex-1" data-testid={`trigger-mapping-${field}`}>
                          <SelectValue placeholder="Select CSV column" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__not_mapped__">-- Not Mapped --</SelectItem>
                          {parsedHeaders.map((header) => (
                            <SelectItem key={header} value={header}>
                              {header}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {currentStep === 3 && importType && (
            <div className="space-y-4" data-testid="step-review-import">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Import Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Import Type:</span>
                      <span className="font-medium">{IMPORT_TYPES[importType].label}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Rows:</span>
                      <span className="font-medium">{parsedRows.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mapped Columns:</span>
                      <span className="font-medium">
                        {columnMappings.filter((m) => m.csvColumn).length} /{" "}
                        {IMPORT_TYPES[importType].fields.length}
                      </span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-sm font-medium mb-2">Column Mappings:</p>
                    <div className="space-y-1">
                      {columnMappings
                        .filter((m) => m.csvColumn)
                        .map((mapping) => (
                          <div
                            key={mapping.targetField}
                            className="flex items-center gap-2 text-sm"
                          >
                            <Badge variant="outline">{mapping.csvColumn}</Badge>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                            <Badge variant="secondary">{mapping.targetField}</Badge>
                          </div>
                        ))}
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-sm font-medium mb-2">Preview (first 3 rows):</p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            {columnMappings
                              .filter((m) => m.csvColumn)
                              .map((m) => (
                                <th key={m.targetField} className="px-2 py-1 text-left font-medium">
                                  {m.targetField}
                                </th>
                              ))}
                          </tr>
                        </thead>
                        <tbody>
                          {parsedRows.slice(0, 3).map((row, idx) => (
                            <tr key={idx} className="border-b">
                              {columnMappings
                                .filter((m) => m.csvColumn)
                                .map((m) => (
                                  <td
                                    key={m.targetField}
                                    className="px-2 py-1 truncate max-w-[150px]"
                                  >
                                    {row[m.csvColumn] || "-"}
                                  </td>
                                ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between gap-2 sm:justify-between">
          <div>
            {currentStep > 0 && (
              <Button
                variant="outline"
                onClick={goToPreviousStep}
                data-testid="button-previous-step"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleClose} data-testid="button-cancel-import">
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            {currentStep < 3 ? (
              <Button
                onClick={goToNextStep}
                disabled={!canProceed()}
                data-testid="button-next-step"
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleImport}
                disabled={importMutation.isPending}
                data-testid="button-confirm-import"
              >
                {importMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Confirm Import
                  </>
                )}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default BulkImportWizard;
