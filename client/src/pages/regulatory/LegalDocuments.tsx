import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest, fetchWithCsrf } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  FileText,
  Download,
  Eye,
  Settings,
  CheckCircle,
  FileSignature,
  Shield,
  Scale,
  Briefcase,
  Lock,
  Clock,
  AlertTriangle,
  Copy,
  ExternalLink,
  Users,
  Pen,
  Send,
  Globe,
  MapPin,
} from "lucide-react";
import { ESignModal } from "@/components/ui/ESignModal";

interface CustomizableField {
  id: string;
  name: string;
  description: string;
  defaultValue: string;
  type: "text" | "date" | "number" | "select" | "multiline";
  options?: string[];
  required: boolean;
}

interface DocumentSection {
  id: string;
  title: string;
  number: string;
  content: string;
  subsections?: DocumentSection[];
  addendums?: { id: string; title: string; content: string }[];
}

interface SignatureBlock {
  id: string;
  party: "provider" | "customer";
  title: string;
  fields: string[];
}

interface LegalNotice {
  id: string;
  type: string;
  title: string;
  content: string;
}

interface LegalDocumentTemplate {
  id: string;
  name: string;
  shortName: string;
  description: string;
  version: string;
  lastUpdated: string;
  category: "operational" | "commercial" | "compliance" | "confidential" | "partner";
  status: "active" | "draft" | "archived";
  sections: DocumentSection[];
  signatures: SignatureBlock[];
  notices: LegalNotice[];
  customizableFields: CustomizableField[];
}

interface GeneratedDocument {
  id: string;
  templateId: string;
  templateName: string;
  generatedAt: string;
  customizations: Record<string, string>;
  status: "draft" | "pending_signature" | "executed" | "expired";
}

interface DPATemplate {
  id: string;
  jurisdiction: string;
  jurisdictionCode: string;
  flag: string;
  name: string;
  description: string;
  keyRequirements: string[];
  lastUpdated: string;
  version: string;
  status: "active" | "draft" | "archived";
}

const dpaTemplates: DPATemplate[] = [
  {
    id: "dpa-eu-gdpr",
    jurisdiction: "European Union",
    jurisdictionCode: "EU",
    flag: "EU",
    name: "GDPR Standard Contractual Clauses (SCCs)",
    description: "EU-approved standard contractual clauses for international data transfers",
    keyRequirements: [
      "Article 28 GDPR processor obligations",
      "SCCs Modules 1-4 coverage",
      "Transfer Impact Assessment (TIA)",
      "Supplementary measures documentation",
      "Sub-processor authorization framework",
      "Data subject rights facilitation",
    ],
    lastUpdated: "2025-12-15",
    version: "2.1",
    status: "active",
  },
  {
    id: "dpa-uk-gdpr",
    jurisdiction: "United Kingdom",
    jurisdictionCode: "UK",
    flag: "UK",
    name: "UK GDPR DPA with International Data Transfer Addendum",
    description: "Data Processing Agreement compliant with UK GDPR requirements,",
    keyRequirements: [
      "UK GDPR Article 28 compliance",
      "UK IDTA mandatory clauses",
      "ICO-approved addendum",
      "UK-specific data subject rights",
      "Post-Brexit adequacy provisions",
      "UK Binding Corporate Rules support",
    ],
    lastUpdated: "2025-11-20",
    version: "1.4",
    status: "active",
  },
  {
    id: "dpa-us-ccpa",
    jurisdiction: "United States (California)",
    jurisdictionCode: "US-CA",
    flag: "US",
    name: "CCPA/CPRA Data Processing Agreement",
    description: "California Consumer Privacy Act and California Privacy Rights",
    keyRequirements: [
      "Service Provider designation under CCPA §1798.140(ag)",
      "CPRA contractor obligations",
      "No sale/sharing certification",
      "Consumer rights request handling",
      "Data retention limitations",
      "Annual certification requirements",
    ],
    lastUpdated: "2025-10-30",
    version: "2.0",
    status: "active",
  },
  {
    id: "dpa-singapore-pdpa",
    jurisdiction: "Singapore",
    jurisdictionCode: "SG",
    flag: "SG",
    name: "PDPA Data Processing Agreement",
    description: "Personal Data Protection Act compliant data intermediary agreement",
    keyRequirements: [
      "PDPA Section 24 obligations",
      "Data intermediary responsibilities",
      "Cross-border transfer safeguards",
      "PDPC notification requirements",
      "Do Not Call Registry compliance",
      "Data breach notification (72 hours)",
    ],
    lastUpdated: "2025-09-15",
    version: "1.2",
    status: "active",
  },
  {
    id: "dpa-uae-difc",
    jurisdiction: "United Arab Emirates",
    jurisdictionCode: "UAE",
    flag: "AE",
    name: "DIFC/ADGM Data Protection Agreement",
    description: "Data Processing Agreement compliant with Dubai International Financial",
    keyRequirements: [
      "DIFC Data Protection Law No. 5 of 2020",
      "ADGM Data Protection Regulations 2021",
      "Commissioner notification requirements",
      "Cross-border transfer mechanisms",
      "Data Protection Impact Assessments",
      "Records of processing activities",
    ],
    lastUpdated: "2025-08-22",
    version: "1.1",
    status: "active",
  },
];

function DPATemplateCard({ template }: { template: DPATemplate }) {
  const { toast } = useToast();
  return (
    <Card className="hover-elevate" data-testid={`card-dpa-${template.id}`}>
      {" "}
      <CardHeader className="pb-3">
        {" "}
        <div className="flex flex-wrap items-start justify-between gap-2">
          {" "}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {" "}
            <div className="text-2xl shrink-0" role="img" aria-label={template.jurisdiction}>
              {" "}
              {template.flag}
            </div>{" "}
            <div className="min-w-0 flex-1">
              {" "}
              <CardTitle className="text-base truncate">{template.jurisdiction}</CardTitle>{" "}
              <CardDescription className="text-xs truncate mt-0.5">
                {template.jurisdictionCode}
              </CardDescription>{" "}
            </div>{" "}
          </div>{" "}
          <Badge
            variant="outline"
            className={
              template.status === "active"
                ? "bg-green-500/10 text-green-600 border-green-500/30 dark:text-green-400"
                : "bg-yellow-500/10 text-yellow-600 border-yellow-500/30"
            }
          >
            {" "}
            {template.status === "active" ? "Active" : "Draft"}
          </Badge>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        <div>
          {" "}
          <h4 className="font-semibold text-sm mb-1">{template.name}</h4>{" "}
          <p className="text-xs text-muted-foreground line-clamp-2">{template.description}</p>{" "}
        </div>{" "}
        <div>
          {" "}
          <h5 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            {" "}
            Key Requirements Covered
          </h5>{" "}
          <ul className="space-y-1">
            {" "}
            {template.keyRequirements.slice(0, 4).map((req, index) => (
              <li key={index} className="flex items-start gap-2 text-xs">
                {" "}
                <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 shrink-0" />{" "}
                <span className="text-muted-foreground">{req}</span>{" "}
              </li>
            ))}
            {template.keyRequirements.length > 4 && (
              <li className="text-xs text-muted-foreground ml-5">
                {" "}
                +{template.keyRequirements.length - 4} more requirements
              </li>
            )}
          </ul>{" "}
        </div>{" "}
        <Separator />{" "}
        <div className="flex items-center justify-between gap-2">
          {" "}
          <div className="text-xs text-muted-foreground">
            {" "}
            <span className="flex items-center gap-1">
              {" "}
              <Clock className="h-3 w-3" /> Updated:{" "}
              {new Date(template.lastUpdated).toLocaleDateString()}
            </span>{" "}
            <span className="mt-0.5 block">Version {template.version}</span>{" "}
          </div>{" "}
          <div className="flex gap-2">
            {" "}
            <Button
              variant="outline"
              size="sm"
              data-testid={`button-view-dpa-${template.id}`}
              onClick={() =>
                toast({
                  title: "Viewing Template",
                  description: `Opening${template.name}for review`,
                })
              }
            >
              {" "}
              <Eye className="h-3 w-3 mr-1" /> View
            </Button>{" "}
            <Button
              size="sm"
              data-testid={`button-download-dpa-${template.id}`}
              onClick={() => {
                const blob = new Blob(
                  [
                    `${template.name}\nVersion: ${template.version}\n\nGenerated: ${new Date().toISOString()}`,
                  ],
                  { type: "text/plain" },
                );
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${template.name.replace(/\s+/g, "-").toLowerCase()}.txt`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              {" "}
              <Download className="h-3 w-3 mr-1" /> Download
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function getCategoryIcon(category: string) {
  switch (category) {
    case "operational":
      return <Settings className="h-4 w-4" />;
    case "commercial":
      return <Briefcase className="h-4 w-4" />;
    case "compliance":
      return <Shield className="h-4 w-4" />;
    case "confidential":
      return <Lock className="h-4 w-4" />;
    case "partner":
      return <Users className="h-4 w-4" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
}

function getCategoryBadge(category: string) {
  const colors: Record<string, string> = {
    operational: "bg-blue-500/10 text-blue-600 border-blue-500/30",
    commercial: "bg-green-500/10 text-green-600 border-green-500/30",
    compliance: "bg-purple-500/10 text-purple-600 border-purple-500/30",
    confidential: "bg-red-500/10 text-red-600 border-red-500/30",
    partner: "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
  };
  const labels: Record<string, string> = {
    operational: "Operational",
    commercial: "Commercial",
    compliance: "Compliance",
    confidential: "Confidential",
    partner: "Reseller Agreement",
  };
  return (
    <Badge
      variant="outline"
      className={colors[category] || "bg-gray-500/10 text-gray-600 border-gray-500/30"}
    >
      {" "}
      {labels[category] || category.charAt(0).toUpperCase() + category.slice(1)}
    </Badge>
  );
}

function getStatusBadge(status: string) {
  const colors: Record<string, string> = {
    active: "bg-green-500/10 text-green-600 border-green-500/30",
    draft: "bg-yellow-500/10 text-yellow-600 border-yellow-500/30",
    archived: "bg-gray-500/10 text-gray-600 border-gray-500/30",
  };
  return (
    <Badge
      variant="outline"
      className={colors[status] || "bg-gray-500/10 text-gray-600 border-gray-500/30"}
    >
      {" "}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}

function TemplateCard({
  template,
  onSelect,
}: {
  template: LegalDocumentTemplate;
  onSelect: () => void;
}) {
  return (
    <Card
      className="hover-elevate cursor-pointer"
      onClick={onSelect}
      data-testid={`card-template-${template.id}`}
    >
      {" "}
      <CardHeader className="pb-3">
        {" "}
        <div className="flex flex-wrap items-start justify-between gap-2">
          {" "}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {" "}
            <div className="shrink-0">{getCategoryIcon(template.category)}</div>{" "}
            <CardTitle className="text-lg truncate">{template.shortName}</CardTitle>{" "}
          </div>{" "}
          <div className="flex flex-wrap gap-1 shrink-0">
            {" "}
            {getCategoryBadge(template.category)}
            {getStatusBadge(template.status)}
          </div>{" "}
        </div>{" "}
        <CardDescription className="mt-1 line-clamp-2">{template.name}</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
          {template.description}
        </p>{" "}
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {" "}
          <span className="flex items-center gap-1">
            {" "}
            <FileText className="h-3 w-3" /> {template.sections.length} articles
          </span>{" "}
          <span className="flex items-center gap-1">
            {" "}
            <Clock className="h-3 w-3" /> v{template.version}
          </span>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function CustomizationForm({
  template,
  customizations,
  setCustomizations,
}: {
  template: LegalDocumentTemplate;
  customizations: Record<string, string>;
  setCustomizations: (c: Record<string, string>) => void;
}) {
  const handleChange = (fieldId: string, value: string) => {
    setCustomizations({ ...customizations, [fieldId]: value });
  };

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center gap-2 mb-4">
        {" "}
        <Settings className="h-5 w-5 text-muted-foreground" />{" "}
        <h3 className="font-semibold">Customizable Fields</h3>{" "}
      </div>{" "}
      {template.customizableFields.map((field) => (
        <div key={field.id} className="space-y-2">
          {" "}
          <Label htmlFor={field.id} className="flex items-center gap-1">
            {" "}
            {field.name}
            {field.required && <span className="text-red-500">*</span>}
          </Label>{" "}
          {field.type === "select" && field.options ? (
            <Select
              value={customizations[field.id] || field.defaultValue}
              onValueChange={(value) => handleChange(field.id, value)}
            >
              {" "}
              <SelectTrigger data-testid={`select-${field.id}`}>
                {" "}
                <SelectValue placeholder={`Select ${field.name.toLowerCase()}`} />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                {field.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {" "}
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>
          ) : field.type === "multiline" ? (
            <Textarea
              id={field.id}
              value={customizations[field.id] || field.defaultValue}
              onChange={(e) => handleChange(field.id, e.target.value)}
              placeholder={field.description}
              data-testid={`input-${field.id}`}
            />
          ) : (
            <Input
              id={field.id}
              type={field.type === "date" ? "date" : field.type === "number" ? "number" : "text"}
              value={customizations[field.id] || field.defaultValue}
              onChange={(e) => handleChange(field.id, e.target.value)}
              placeholder={field.description}
              data-testid={`input-${field.id}`}
            />
          )}
          <p className="text-xs text-muted-foreground">{field.description}</p>{" "}
        </div>
      ))}
    </div>
  );
}

function DocumentPreview({
  template,
  customizations,
}: {
  template: LegalDocumentTemplate;
  customizations: Record<string, string>;
}) {
  const applyPlaceholders = (content: string): string => {
    let result = content;
    for (const [key, value] of Object.entries(customizations)) {
      result = result.replace(new RegExp(`{{${key}}}`, "g"), value || `[${key}]`);
    }
    return result;
  };

  return (
    <ScrollArea className="h-[600px]">
      {" "}
      <div className="p-4 space-y-6">
        {" "}
        <div className="text-center border-b pb-4">
          {" "}
          <h1 className="text-xl font-bold text-primary">HALOGATE</h1>{" "}
          <p className="text-sm text-muted-foreground">Enterprise Privacy Compliance Platform</p>{" "}
          <h2 className="text-lg font-semibold mt-2">{template.name}</h2>{" "}
          <p className="text-xs text-muted-foreground">
            Version {template.version} | Last Updated: {template.lastUpdated}
          </p>{" "}
        </div>{" "}
        {template.sections.map((section) => (
          <div key={section.id} className="space-y-2">
            {" "}
            <h3 className="font-semibold text-sm uppercase tracking-wide border-b pb-1">
              {" "}
              Article {section.number}: {section.title}
            </h3>{" "}
            <div className="text-sm whitespace-pre-wrap leading-relaxed">
              {" "}
              {applyPlaceholders(section.content)}
            </div>{" "}
            {section.subsections?.map((sub) => (
              <div key={sub.id} className="ml-4 text-sm">
                {" "}
                <strong>
                  {sub.number} {sub.title}
                </strong>{" "}
                <p className="whitespace-pre-wrap">{applyPlaceholders(sub.content)}</p>{" "}
              </div>
            ))}
            {section.addendums?.map((add) => (
              <div
                key={add.id}
                className="ml-4 bg-muted/50 p-3 rounded-md border-l-2 border-primary text-sm"
              >
                {" "}
                <p className="font-semibold text-xs uppercase tracking-wide mb-1">
                  {add.title}
                </p>{" "}
                <p className="whitespace-pre-wrap">{applyPlaceholders(add.content)}</p>{" "}
              </div>
            ))}
          </div>
        ))}
        {template.notices.length > 0 && (
          <div className="space-y-3 pt-4 border-t">
            {" "}
            <h3 className="font-semibold text-sm uppercase tracking-wide">Legal Notices</h3>{" "}
            {template.notices.map((notice) => (
              <div
                key={notice.id}
                className="bg-yellow-500/10 border border-yellow-500/30 p-3 rounded-md"
              >
                {" "}
                <p className="font-semibold text-xs uppercase tracking-wide mb-1">
                  {notice.title}
                </p>{" "}
                <p className="text-sm whitespace-pre-wrap">
                  {applyPlaceholders(notice.content)}
                </p>{" "}
              </div>
            ))}
          </div>
        )}
        <div className="space-y-4 pt-4 border-t">
          {" "}
          <h3 className="font-semibold text-sm uppercase tracking-wide">Signature Page</h3>{" "}
          <p className="text-sm">
            {" "}
            IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date
            first written above.
          </p>{" "}
          {template.signatures.map((sig) => (
            <div key={sig.id} className="border p-4 rounded-md space-y-3">
              {" "}
              <p className="font-semibold">{sig.title}</p>{" "}
              {sig.fields.map((field) => (
                <div key={field} className="flex flex-col">
                  {" "}
                  <div className="border-b border-gray-400 w-64 mb-1"></div>{" "}
                  <span className="text-xs text-muted-foreground">{field}</span>{" "}
                </div>
              ))}
            </div>
          ))}
        </div>{" "}
      </div>{" "}
    </ScrollArea>
  );
}

function TemplateDetailDialog({
  template,
  open,
  onOpenChange,
}: {
  template: LegalDocumentTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [customizations, setCustomizations] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState("customize");
  const [esignModalOpen, setEsignModalOpen] = useState(false);
  const [generatedContent, setGeneratedContent] = useState("");
  const { toast } = useToast();

  const downloadMutation = useMutation({
    mutationFn: async ({ format }: { format: "html" | "txt" }) => {
      const response = await fetchWithCsrf(
        `/api/platform/legal/templates/${template?.id}/download/${format}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customizations }),
          credentials: "include",
        },
      );
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${template?.shortName}-${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    },
    onSuccess: () => {
      toast({
        title: "Document Downloaded",
        description: "Your legal document has been downloaded successfully",
      });
    },
    onError: () => {
      toast({
        title: "Download Failed",
        description: "Failed to download the document. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (!template) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden">
        {" "}
        <DialogHeader>
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            {getCategoryIcon(template.category)}
            <DialogTitle>{template.name}</DialogTitle>{" "}
          </div>{" "}
          <DialogDescription>{template.description}</DialogDescription>{" "}
        </DialogHeader>{" "}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          {" "}
          <TabsList className="grid w-full grid-cols-4 mb-4">
            {" "}
            <TabsTrigger
              value="customize"
              className="flex items-center gap-2"
              data-testid="tab-customize"
            >
              {" "}
              <Settings className="h-4 w-4" /> Customize
            </TabsTrigger>{" "}
            <TabsTrigger
              value="preview"
              className="flex items-center gap-2"
              data-testid="tab-preview"
            >
              {" "}
              <Eye className="h-4 w-4" /> Preview
            </TabsTrigger>{" "}
            <TabsTrigger
              value="download"
              className="flex items-center gap-2"
              data-testid="tab-download"
            >
              {" "}
              <Download className="h-4 w-4" /> Download
            </TabsTrigger>{" "}
            <TabsTrigger value="esign" className="flex items-center gap-2" data-testid="tab-esign">
              {" "}
              <Pen className="h-4 w-4" /> E-Sign
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="customize" className="mt-0">
            {" "}
            <ScrollArea className="h-[500px] pr-4">
              {" "}
              <CustomizationForm
                template={template}
                customizations={customizations}
                setCustomizations={setCustomizations}
              />{" "}
            </ScrollArea>{" "}
          </TabsContent>{" "}
          <TabsContent value="preview" className="mt-0">
            {" "}
            <DocumentPreview template={template} customizations={customizations} />{" "}
          </TabsContent>{" "}
          <TabsContent value="download" className="mt-0">
            {" "}
            <div className="space-y-6 p-4">
              {" "}
              <div className="flex items-center gap-2 mb-4">
                {" "}
                <Download className="h-5 w-5 text-muted-foreground" />{" "}
                <h3 className="font-semibold">Download Options</h3>{" "}
              </div>{" "}
              <div className="grid gap-4 md:grid-cols-2">
                {" "}
                <Card className="hover-elevate">
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      <FileText className="h-5 w-5 text-orange-500" /> HTML Format
                    </CardTitle>{" "}
                    <CardDescription>
                      Professional styled document with Halogate branding
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <ul className="text-sm text-muted-foreground space-y-1 mb-4">
                      {" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle className="h-3 w-3 text-green-500" /> Full styling and
                        formatting
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle className="h-3 w-3 text-green-500" /> Halogate branding
                        included
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle className="h-3 w-3 text-green-500" /> Print-ready layout
                      </li>{" "}
                    </ul>{" "}
                    <Button
                      onClick={() => downloadMutation.mutate({ format: "html" })}
                      disabled={downloadMutation.isPending}
                      className="w-full"
                      data-testid="button-download-html"
                    >
                      {" "}
                      {downloadMutation.isPending ? "Downloading..." : "Download HTML"}
                    </Button>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="hover-elevate">
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      <FileSignature className="h-5 w-5 text-blue-500" /> Plain Text Format
                    </CardTitle>{" "}
                    <CardDescription>Clean text document for easy editing</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <ul className="text-sm text-muted-foreground space-y-1 mb-4">
                      {" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle className="h-3 w-3 text-green-500" /> Universal compatibility
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle className="h-3 w-3 text-green-500" /> Easy to edit and modify
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle className="h-3 w-3 text-green-500" /> Import into any word
                        processor
                      </li>{" "}
                    </ul>{" "}
                    <Button
                      variant="outline"
                      onClick={() => downloadMutation.mutate({ format: "txt" })}
                      disabled={downloadMutation.isPending}
                      className="w-full"
                      data-testid="button-download-txt"
                    >
                      {" "}
                      {downloadMutation.isPending ? "Downloading..." : "Download Text"}
                    </Button>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
              <div className="bg-muted/50 p-4 rounded-md border">
                {" "}
                <div className="flex items-start gap-2">
                  {" "}
                  <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />{" "}
                  <div className="text-sm">
                    {" "}
                    <p className="font-semibold">Legal Disclaimer</p>{" "}
                    <p className="text-muted-foreground mt-1">These templates are provided</p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </TabsContent>{" "}
          <TabsContent value="esign" className="mt-0">
            {" "}
            <div className="space-y-6 p-4">
              {" "}
              <div className="flex items-center gap-2 mb-4">
                {" "}
                <Pen className="h-5 w-5 text-muted-foreground" />{" "}
                <h3 className="font-semibold">Electronic Signature</h3>{" "}
              </div>{" "}
              <Card className="p-6">
                {" "}
                <div className="flex items-start gap-4">
                  {" "}
                  <div className="p-3 rounded-full bg-primary/10">
                    {" "}
                    <Send className="h-6 w-6 text-primary" />{" "}
                  </div>{" "}
                  <div className="flex-1">
                    {" "}
                    <h4 className="font-semibold text-lg">Send for E-Signature</h4>{" "}
                    <p className="text-sm text-muted-foreground mt-1 mb-4">
                      Send this document to one or more
                    </p>{" "}
                    <div className="grid gap-3 md:grid-cols-2 mb-4">
                      {" "}
                      <div className="flex items-center gap-2 text-sm">
                        {" "}
                        <CheckCircle className="h-4 w-4 text-green-500" />{" "}
                        <span>ESIGN Act compliant (US)</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 text-sm">
                        {" "}
                        <CheckCircle className="h-4 w-4 text-green-500" />{" "}
                        <span>eIDAS compliant (EU)</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 text-sm">
                        {" "}
                        <CheckCircle className="h-4 w-4 text-green-500" />{" "}
                        <span>SHA-256 document hash verification</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 text-sm">
                        {" "}
                        <CheckCircle className="h-4 w-4 text-green-500" />{" "}
                        <span>Complete audit trail with IP logging</span>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Button
                      onClick={async () => {
                        try {
                          const response = await fetchWithCsrf(
                            `/api/platform/legal/templates/${template.id}/generate`,
                            {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ customizations }),
                              credentials: "include",
                            },
                          );
                          if (!response.ok) throw new Error("Failed to generate document");
                          const doc = await response.json();
                          setGeneratedContent(
                            doc.fullContent || doc.content || JSON.stringify(doc),
                          );
                          setEsignModalOpen(true);
                        } catch (err) {
                          toast({
                            title: "Error",
                            description: "Failed to prepare document for signing.",
                            variant: "destructive",
                          });
                        }
                      }}
                      data-testid="button-open-esign"
                    >
                      {" "}
                      <Pen className="h-4 w-4 mr-2" /> Request Signatures
                    </Button>{" "}
                  </div>{" "}
                </div>{" "}
              </Card>{" "}
              <div className="bg-muted/50 p-4 rounded-md border">
                {" "}
                <div className="flex items-start gap-2">
                  {" "}
                  <Shield className="h-5 w-5 text-emerald-500 mt-0.5" />{" "}
                  <div className="text-sm">
                    {" "}
                    <p className="font-semibold">Security Notice</p>{" "}
                    <p className="text-muted-foreground mt-1">
                      All e-signatures are cryptographically secured with
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </TabsContent>{" "}
        </Tabs>{" "}
        <ESignModal
          open={esignModalOpen}
          onOpenChange={setEsignModalOpen}
          documentName={`${template.name} - ${new Date().toLocaleDateString()}`}
          documentContent={generatedContent}
          documentTemplateId={template.id}
          customizations={customizations}
          onSuccess={() => {
            toast({
              title: "Success",
              description: "Signature request created",
            });
          }}
        />{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

export default function LegalDocuments() {
  const [selectedTemplate, setSelectedTemplate] = useState<LegalDocumentTemplate | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const {
    data: templates,
    isLoading,
    isError,
  } = useQuery<LegalDocumentTemplate[]>({
    queryKey: ["/api/platform/legal/templates"],
  });

  const handleSelectTemplate = (template: LegalDocumentTemplate) => {
    setSelectedTemplate(template);
    setDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto space-y-6">
        {" "}
        <Skeleton className="h-10 w-64" /> <Skeleton className="h-4 w-96" />{" "}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  const templatesByCategory = {
    operational: templates?.filter((t) => t.category === "operational") || [],
    commercial: templates?.filter((t) => t.category === "commercial") || [],
    compliance: templates?.filter((t) => t.category === "compliance") || [],
    confidential: templates?.filter((t) => t.category === "confidential") || [],
    partner: templates?.filter((t) => t.category === "partner") || [],
  };

  return (
    <div className="container mx-auto space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold flex items-center gap-2">
            {" "}
            <Scale className="h-7 w-7 text-primary" /> Legal Documents
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Legal templates for multi-tenant SaaS operations
          </p>{" "}
        </div>{" "}
        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
          {" "}
          Texas Governing Law
        </Badge>{" "}
      </div>{" "}
      <div className="grid gap-2 md:grid-cols-5">
        {" "}
        <Card className="bg-blue-500/10 border-blue-500/30">
          {" "}
          <CardContent className="p-4 flex items-center gap-3">
            {" "}
            <Settings className="h-8 w-8 text-blue-500" />{" "}
            <div>
              {" "}
              <p className="font-semibold">{templatesByCategory.operational.length}</p>{" "}
              <p className="text-xs text-muted-foreground">Operational</p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="bg-green-500/10 border-green-500/30">
          {" "}
          <CardContent className="p-4 flex items-center gap-3">
            {" "}
            <Briefcase className="h-8 w-8 text-green-500" />{" "}
            <div>
              {" "}
              <p className="font-semibold">{templatesByCategory.commercial.length}</p>{" "}
              <p className="text-xs text-muted-foreground">Commercial</p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="bg-purple-500/10 border-purple-500/30">
          {" "}
          <CardContent className="p-4 flex items-center gap-3">
            {" "}
            <Shield className="h-8 w-8 text-purple-500" />{" "}
            <div>
              {" "}
              <p className="font-semibold">{templatesByCategory.compliance.length}</p>{" "}
              <p className="text-xs text-muted-foreground">Compliance</p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="bg-red-500/10 border-red-500/30">
          {" "}
          <CardContent className="p-4 flex items-center gap-3">
            {" "}
            <Lock className="h-8 w-8 text-red-500" />{" "}
            <div>
              {" "}
              <p className="font-semibold">{templatesByCategory.confidential.length}</p>{" "}
              <p className="text-xs text-muted-foreground">Confidential</p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="bg-amber-500/10 border-amber-500/30">
          {" "}
          <CardContent className="p-4 flex items-center gap-3">
            {" "}
            <Users className="h-8 w-8 text-amber-500" />{" "}
            <div>
              {" "}
              <p className="font-semibold">{templatesByCategory.partner.length}</p>{" "}
              <p className="text-xs text-muted-foreground">Reseller Agreements</p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="all" className="mt-6">
        {" "}
        <TabsList className="mb-4">
          {" "}
          <TabsTrigger value="all" data-testid="tab-all">
            All Templates
          </TabsTrigger>{" "}
          <TabsTrigger value="operational" data-testid="tab-operational">
            Operational
          </TabsTrigger>{" "}
          <TabsTrigger value="commercial" data-testid="tab-commercial">
            Commercial
          </TabsTrigger>{" "}
          <TabsTrigger value="compliance" data-testid="tab-compliance">
            Compliance
          </TabsTrigger>{" "}
          <TabsTrigger value="confidential" data-testid="tab-confidential">
            Confidential
          </TabsTrigger>{" "}
          <TabsTrigger value="partner" data-testid="tab-partner">
            Reseller
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="all">
          {" "}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {templates?.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={() => handleSelectTemplate(template)}
              />
            ))}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="operational">
          {" "}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {templatesByCategory.operational.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={() => handleSelectTemplate(template)}
              />
            ))}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="commercial">
          {" "}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {templatesByCategory.commercial.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={() => handleSelectTemplate(template)}
              />
            ))}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="compliance">
          {" "}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {templatesByCategory.compliance.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={() => handleSelectTemplate(template)}
              />
            ))}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="confidential">
          {" "}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {templatesByCategory.confidential.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={() => handleSelectTemplate(template)}
              />
            ))}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="partner">
          {" "}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {templatesByCategory.partner.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={() => handleSelectTemplate(template)}
              />
            ))}
          </div>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Card className="mt-6 bg-muted/30">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            <Shield className="h-5 w-5 text-primary" /> Customer Protection Standards
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid gap-4 md:grid-cols-3">
            {" "}
            <div className="space-y-2">
              {" "}
              <h4 className="font-semibold text-sm">Prioritized Response</h4>{" "}
              <ul className="text-sm text-muted-foreground space-y-1">
                {" "}
                <li>Impact-based prioritization</li> <li>Business hours availability</li>{" "}
                <li>Documented escalation paths</li>{" "}
              </ul>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <h4 className="font-semibold text-sm">Liability Protection</h4>{" "}
              <ul className="text-sm text-muted-foreground space-y-1">
                {" "}
                <li>12-24 month fee caps</li> <li>Force Majeure coverage</li>{" "}
                <li>Cloud provider disclaimers</li>{" "}
              </ul>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <h4 className="font-semibold text-sm">Legal Framework</h4>{" "}
              <ul className="text-sm text-muted-foreground space-y-1">
                {" "}
                <li>Texas governing law</li> <li>Dallas arbitration venue</li>{" "}
                <li>AAA commercial rules</li>{" "}
              </ul>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Separator className="my-8" />{" "}
      <div className="space-y-6" data-testid="section-dpa-templates">
        {" "}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <div className="p-2 rounded-lg bg-primary/10">
              {" "}
              <Globe className="h-6 w-6 text-primary" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h2 className="text-xl font-bold">Data Processing Agreements</h2>{" "}
              <p className="text-sm text-muted-foreground">International DPA templates</p>{" "}
            </div>{" "}
          </div>{" "}
          <Badge
            variant="outline"
            className="bg-purple-500/10 text-purple-600 border-purple-500/30 dark:text-purple-400"
          >
            {" "}
            <MapPin className="h-3 w-3 mr-1" /> 5 Jurisdictions
          </Badge>{" "}
        </div>{" "}
        <Card className="bg-muted/30 border-dashed">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-start gap-3">
              {" "}
              <Shield className="h-5 w-5 text-primary mt-0.5 shrink-0" />{" "}
              <div className="text-sm">
                {" "}
                <p className="font-semibold">International Data Transfer Compliance</p>{" "}
                <p className="text-muted-foreground mt-1">
                  These DPA templates are facilitate lawful
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="grid-dpa-templates">
          {" "}
          {dpaTemplates.map((template) => (
            <DPATemplateCard key={template.id} template={template} />
          ))}
        </div>{" "}
        <Card className="bg-yellow-500/5 border-yellow-500/20">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-start gap-3">
              {" "}
              <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5 shrink-0" />{" "}
              <div className="text-sm">
                {" "}
                <p className="font-semibold">Legal Review Required</p>{" "}
                <p className="text-muted-foreground mt-1">
                  These templates are provided as starting
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <TemplateDetailDialog
        template={selectedTemplate}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />{" "}
    </div>
  );
}
