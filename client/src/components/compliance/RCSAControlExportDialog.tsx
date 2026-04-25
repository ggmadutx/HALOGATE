import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Download, FileText, File, Loader2 } from "lucide-react";
import { getCsrfToken, fetchWithCsrf } from "@/lib/queryClient";

interface RCSAControlExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orgProfileId: string;
  controlId?: string;
  controlIds?: string[];
  isBulk?: boolean;
  controlTitle?: string;
}

type ExportFormat = "pdf" | "docx";

export default function RCSAControlExportDialog({
  open,
  onOpenChange,
  orgProfileId,
  controlId,
  controlIds = [],
  isBulk = false,
  controlTitle,
}: RCSAControlExportDialogProps) {
  const { toast } = useToast();
  const [format, setFormat] = useState<ExportFormat>("pdf");
  const [isExporting, setIsExporting] = useState(false);

  const selectedCount = isBulk ? controlIds.length : 1;

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (isBulk && controlIds.length > 0) {
        const csrfToken = await getCsrfToken();
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (csrfToken) {
          headers["x-csrf-token"] = csrfToken;
        }

        const response = await fetchWithCsrf(
          `/api/orgs/${orgProfileId}/rcsa-controls/bulk-export/download`,
          {
            method: "POST",
            headers,
            credentials: "include",
            body: JSON.stringify({
              controlIds,
              exportType: format,
            }),
          },
        );

        if (!response.ok) {
          throw new Error("Failed to generate bulk export");
        }

        const blob = await response.blob();
        const filename = `rcsa-controls-bulk-export.${format}`;

        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);

        toast({
          title: "Export Complete",
          description: `${controlIds.length} controls exported as ${format.toUpperCase()} successfully`,
        });
        onOpenChange(false);
      } else if (controlId) {
        const url = `/api/orgs/${orgProfileId}/rcsa-controls/${controlId}/export/${format}`;
        const response = await fetch(url, {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error(`Failed to export control as ${format.toUpperCase()}`);
        }

        const blob = await response.blob();
        const filename = `rcsa-control-${controlId}.${format}`;

        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);

        toast({
          title: "Export Complete",
          description: `Control exported as ${format.toUpperCase()} successfully`,
        });
        onOpenChange(false);
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "An error occurred during export",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="rcsa-control-export-dialog">
        <DialogHeader>
          <DialogTitle data-testid="export-dialog-title">
            {isBulk ? "Bulk Export Controls" : "Export Control"}
          </DialogTitle>
          <DialogDescription>
            {isBulk ? (
              <span>
                Export{" "}
                <Badge variant="secondary" className="mx-1">
                  {selectedCount} controls
                </Badge>{" "}
                to a file
              </span>
            ) : (
              <span>
                Export <span className="font-medium">{controlTitle || controlId}</span> to a file
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="format">Export Format</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
              <SelectTrigger id="format" data-testid="select-export-format">
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-red-500" />
                    PDF Document
                  </div>
                </SelectItem>
                <SelectItem value="docx">
                  <div className="flex items-center gap-2">
                    <File className="h-4 w-4 text-blue-500" />
                    Word Document (DOCX)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-muted/50 rounded-md p-3 text-sm">
            <p className="text-muted-foreground">
              {format === "pdf" ? (
                <>
                  PDF format is ideal for sharing and printing. It includes full control details
                  with professional Griot branding.
                </>
              ) : (
                <>
                  DOCX format allows further editing in Microsoft Word or compatible applications.
                </>
              )}
            </p>
          </div>

          {isBulk && (
            <div className="border rounded-md p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Selected Controls</span>
                <Badge variant="outline">{selectedCount}</Badge>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isExporting}
            data-testid="button-cancel-export"
          >
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            disabled={isExporting || (isBulk && controlIds.length === 0)}
            data-testid="button-download-export"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Download {format.toUpperCase()}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
