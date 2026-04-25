import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Shield,
  Lock,
  Scale,
  FileCheck,
  Download,
  Eye,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  PenTool,
  History,
  ExternalLink,
} from "lucide-react";
import { ESignModal } from "@/components/ui/ESignModal";
import { format } from "date-fns";
import {
  type DocumentSignatureStatus,
  getDocumentSignatureBadgeVariant,
  getDocumentSignatureLabel,
} from "@shared/status-enums";

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const esignStatusLabels: Record<string, string> = {
  executed: "Executed",
  pending: "Pending",
  expired: "Expired",
  cancelled: "Cancelled",
  draft: "Draft",
};

interface LegalDocument {
  id: string;
  title: string;
  description: string;
  version: string;
  lastUpdated: string;
  status: "signed" | "pending" | "not_applicable";
  icon: React.ElementType;
  category: string;
  documentContent?: string;
}

interface EsignRequest {
  id: string;
  documentName: string;
  documentType: string;
  status: string;
  createdAt: string;
  completedAt?: string;
  expiresAt?: string;
}

const legalDocuments: LegalDocument[] = [
  {
    id: "rmsa",
    title: "Reseller Master Services Agreement",
    description: "Partnership framework for managed GRC services, establishing the",
    version: "v2.1",
    lastUpdated: "2025-12-15",
    status: "signed",
    icon: FileText,
    category: "Partnership",
    documentContent: `RESELLER MASTER SERVICES AGREEMENT

This Reseller Master Services Agreement ("Agreement") is entered into as of the date of electronic signature by and between:

Halogate, a sole proprietorship based in Dallas, Texas ("Halogate")
and
PARTNER COMPANY ("Partner")

1. DEFINITIONS
"Services" means the privacy compliance platform and related professional services provided by Halogate.
"End Customer" means any third party to whom Partner resells the Services.

2. APPOINTMENT
Halogate hereby appoints Partner as a non-exclusive reseller of the Services in the Territory.

3. PARTNER OBLIGATIONS
Partner agrees to:
a) Maintain appropriate certifications and training
b) Provide first-tier support to End Customers
c) Comply with all applicable laws and regulations
d) Not make unauthorized representations about the Services

4. REVENUE SHARING
Partner shall receive commissions as set forth in Schedule A attached hereto.

5. TERM AND TERMINATION
This Agreement shall remain in effect for one (1) year from the Effective Date.

6. CONFIDENTIALITY
Both parties agree to maintain the confidentiality of proprietary information.

7. LIMITATION OF LIABILITY
IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES.

8. GOVERNING LAW
This Agreement shall be governed by and construed in accordance with the laws of the State of Texas, without regard to its conflict of laws principles. Any disputes shall be resolved through binding arbitration in Dallas, Texas, or in state or federal courts located in Dallas County, Texas.

IN WITNESS WHEREOF, the parties have executed this Agreement as of the Effective Date.`,
  },
  {
    id: "terms",
    title: "Partner Program Terms & Conditions",
    description: "terms governing partner participation, responsibilities, revenue sharing, and",
    version: "v3.0",
    lastUpdated: "2025-11-20",
    status: "signed",
    icon: Scale,
    category: "Partnership",
    documentContent: `PARTNER PROGRAM TERMS AND CONDITIONS

These Partner Program Terms and Conditions govern your participation in the Halogate Partner Program.

1. PROGRAM OVERVIEW
The Halogate Partner Program provides qualified organizations with the tools, resources, and support necessary to resell and implement Halogate solutions.

2. TIER STRUCTURE
Partners are classified into the following tiers based on performance and capabilities:
- Registered Partner
- Silver Partner
- Gold Partner
- Platinum Partner

3. REQUIREMENTS
To maintain partner status, you must:
- Complete required certifications
- Meet minimum revenue commitments
- Maintain customer satisfaction scores
- Participate in quarterly business reviews

4. BENEFITS
Partner benefits include:
- Access to partner portal and resources
- Co-marketing funds (MDF)
- Technical support and training
- Lead referrals and deal registration

5. COMPLIANCE
Partners must comply with all applicable laws including GDPR, CCPA, and industry-specific regulations.`,
  },
  {
    id: "dpa",
    title: "Data Processing Agreement (DPA)",
    description: "GDPR-compliant data processing terms defining roles, responsibilities, and",
    version: "v2.3",
    lastUpdated: "2025-12-01",
    status: "pending",
    icon: Shield,
    category: "Privacy",
    documentContent: `DATA PROCESSING AGREEMENT

This Data Processing Agreement ("DPA") is incorporated into the Master Services Agreement between the parties.

1. DEFINITIONS
"Personal Data" means any information relating to an identified or identifiable natural person.
"Processing" means any operation performed on Personal Data.
"Controller" means the entity that determines the purposes of Processing.
"Processor" means the entity that Processes Personal Data on behalf of the Controller.

2. SCOPE AND ROLES
For the purposes of this DPA:
- Partner acts as Controller for Partner's own data
- Halogate acts as Processor when Processing data on Partner's behalf
- Both parties act as independent Controllers for their own business purposes

3. DATA PROCESSING OBLIGATIONS
Halogate shall:
a) Process Personal Data only on documented instructions from Partner
b) Ensure personnel are bound by confidentiality obligations
c) Implement appropriate technical and organizational measures
d) Assist Partner in responding to data subject requests
e) Notify Partner of any data breach without undue delay

4. SUB-PROCESSORS
Halogate may engage sub-processors subject to Partner's prior written consent.

5. DATA TRANSFERS
Any transfer of Personal Data outside the EEA shall be subject to appropriate safeguards.

6. AUDIT RIGHTS
Partner shall have the right to audit Halogate's compliance with this DPA.

7. TERM
This DPA shall remain in effect for the duration of the Processing activities.`,
  },
  {
    id: "nda",
    title: "Non-Disclosure Agreement (NDA)",
    description:
      "Mutual confidentiality agreement protecting proprietary information, trade secrets,",
    version: "v1.5",
    lastUpdated: "2025-10-15",
    status: "signed",
    icon: Lock,
    category: "Confidentiality",
    documentContent: `MUTUAL NON-DISCLOSURE AGREEMENT

This Mutual Non-Disclosure Agreement ("Agreement") is entered into by and between the parties.

1. PURPOSE
The parties wish to explore a potential business relationship and, in connection therewith, may disclose Confidential Information to each other.

2. DEFINITION OF CONFIDENTIAL INFORMATION
"Confidential Information" means any non-public information disclosed by either party, including:
- Business plans and strategies
- Customer lists and data
- Technical specifications
- Financial information
- Trade secrets

3. OBLIGATIONS
The Receiving Party agrees to:
a) Hold Confidential Information in strict confidence
b) Not disclose Confidential Information to third parties
c) Use Confidential Information only for the Purpose
d) Return or destroy Confidential Information upon request

4. EXCLUSIONS
Confidential Information does not include information that:
- Is publicly available
- Was known to the Receiving Party prior to disclosure
- Is independently developed
- Is required to be disclosed by law

5. TERM
This Agreement shall remain in effect for three (3) years from the date of execution.

6. REMEDIES
The parties acknowledge that breach may cause irreparable harm and that injunctive relief may be appropriate.`,
  },
  {
    id: "sla",
    title: "Service Level Agreement (SLA)",
    description: "Performance commitments including uptime guarantees, support response times,",
    version: "v2.0",
    lastUpdated: "2025-11-01",
    status: "not_applicable",
    icon: FileCheck,
    category: "Operations",
    documentContent: `SERVICE LEVEL AGREEMENT

This Service Level Agreement ("SLA") defines the performance standards for the Halogate platform.

1. AVAILABILITY
Halogate commits to 99.9% platform availability measured monthly, excluding scheduled maintenance.

2. SUPPORT RESPONSE TIMES
- Critical Issues: Response within business hours, prioritized by impact
- High Priority: Response within business hours
- Medium Priority: Response within 2 business days
- Low Priority: Response within 5 business days

3. MAINTENANCE WINDOWS
Scheduled maintenance will occur during off-peak hours with 48-hour advance notice.

4. SERVICE CREDITS
Service credits may be issued for availability failures below the commitment.

5. ESCALATION PROCEDURES
Issues are prioritized by impact with direct team access for critical matters.

6. REPORTING
Monthly availability reports are available through the partner portal.`,
  },
];

const statusIconMap: Record<string, typeof CheckCircle2> = {
  signed: CheckCircle2,
  pending: Clock,
  not_applicable: AlertCircle,
};

const categoryColors: Record<string, string> = {
  Partnership: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  Privacy: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
  Confidentiality: "bg-rose-500/20 text-rose-600 dark:text-rose-400",
  Operations: "bg-teal-500/20 text-teal-600 dark:text-teal-400",
};

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function PartnerLegal() {
  const { toast } = useToast();
  const [selectedDoc, setSelectedDoc] = useState<LegalDocument | null>(null);
  const [viewDocOpen, setViewDocOpen] = useState(false);
  const [viewingDoc, setViewingDoc] = useState<LegalDocument | null>(null);
  const [esignModalOpen, setEsignModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("documents");

  const {
    data: esignRequests = [],
    isLoading: loadingRequests,
    isError: esignError,
  } = useQuery<EsignRequest[]>({
    queryKey: ["/api/esign/requests"],
  });

  const signedCount = legalDocuments.filter((d) => d.status === "signed").length;
  const pendingCount = legalDocuments.filter((d) => d.status === "pending").length;

  const handleSignDocument = (doc: LegalDocument) => {
    setSelectedDoc(doc);
    setEsignModalOpen(true);
  };

  const handleViewDocument = (doc: LegalDocument) => {
    setViewingDoc(doc);
    setViewDocOpen(true);
  };

  const handleDownloadDocument = (doc: LegalDocument) => {
    const content =
      doc.documentContent ||
      `${doc.title}\nVersion: ${doc.version}\nLast Updated: ${doc.lastUpdated}\n\n${doc.description}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.id}-${doc.version}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Downloading", description: `${doc.title}saved to your downloads folder` });
  };

  const handleViewEsignHistory = (request: EsignRequest) => {
    toast({
      title: "E-Signature Record",
      description: `${request.documentName}— Status:${esignStatusLabels[request.status] || request.status}. Contact`,
    });
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-legal-title">
            {" "}
            Legal Documents
          </h1>{" "}
          <p className="text-muted-foreground">
            Review and electronically sign your partnership
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Badge variant="outline" className="gap-1">
            {" "}
            <Shield className="h-3 w-3" /> ESIGN Act Compliant
          </Badge>{" "}
          <Badge variant="outline" className="gap-1">
            {" "}
            <Lock className="h-3 w-3" /> eIDAS Compliant
          </Badge>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {" "}
        <Card data-testid="card-total-documents">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-primary/10">
                {" "}
                <FileText className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-total-count">
                  {" "}
                  {legalDocuments.length}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Total Documents</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-signed-documents">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-green-500/10">
                {" "}
                <CheckCircle2 className="h-5 w-5 text-green-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-signed-count">
                  {" "}
                  {signedCount}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Signed</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-pending-documents">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-amber-500/10">
                {" "}
                <Clock className="h-5 w-5 text-amber-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-pending-count">
                  {" "}
                  {pendingCount}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Pending</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="documents" data-testid="tab-documents">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> Documents
          </TabsTrigger>{" "}
          <TabsTrigger value="history" data-testid="tab-history">
            {" "}
            <History className="h-4 w-4 mr-2" /> Signature History
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="documents" className="space-y-4">
          {" "}
          <div className="grid gap-4">
            {" "}
            {legalDocuments.map((doc) => {
              const statusValue = (doc.status as DocumentSignatureStatus) || "pending";
              const StatusIcon = statusIconMap[doc.status] || Clock;
              const DocIcon = doc.icon;
              const variant = getDocumentSignatureBadgeVariant(statusValue);
              const label = getDocumentSignatureLabel(statusValue);

              return (
                <Card key={doc.id} data-testid={`card-document-${doc.id}`}>
                  {" "}
                  <CardContent className="p-6">
                    {" "}
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                      {" "}
                      <div className="flex items-start gap-4 flex-1">
                        {" "}
                        <div className="p-3 rounded-lg bg-muted">
                          {" "}
                          <DocIcon className="h-6 w-6 text-muted-foreground" />{" "}
                        </div>{" "}
                        <div className="flex-1 min-w-0">
                          {" "}
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            {" "}
                            <h3
                              className="font-semibold"
                              data-testid={`text-document-title-${doc.id}`}
                            >
                              {" "}
                              {doc.title}
                            </h3>{" "}
                            <Badge
                              variant="secondary"
                              className={categoryColors[doc.category]}
                              data-testid={`badge-category-${doc.id}`}
                            >
                              {" "}
                              {doc.category}
                            </Badge>{" "}
                          </div>{" "}
                          <p
                            className="text-sm text-muted-foreground mb-3"
                            data-testid={`text-document-description-${doc.id}`}
                          >
                            {" "}
                            {doc.description}
                          </p>{" "}
                          <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                            {" "}
                            <span
                              className="flex items-center gap-1"
                              data-testid={`text-version-${doc.id}`}
                            >
                              {" "}
                              <FileText className="h-3.5 w-3.5" /> {doc.version}
                            </span>{" "}
                            <span
                              className="flex items-center gap-1"
                              data-testid={`text-updated-${doc.id}`}
                            >
                              {" "}
                              <Calendar className="h-3.5 w-3.5" /> Updated{" "}
                              {formatDate(doc.lastUpdated)}
                            </span>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-3 flex-wrap lg:flex-nowrap">
                        {" "}
                        <Badge
                          variant={variant}
                          className="flex items-center gap-1"
                          data-testid={`badge-status-${doc.id}`}
                        >
                          {" "}
                          <StatusIcon className="h-3.5 w-3.5" /> {label}
                        </Badge>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          {doc.status === "pending" && (
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleSignDocument(doc)}
                              data-testid={`button-sign-${doc.id}`}
                            >
                              {" "}
                              <PenTool className="h-4 w-4 mr-2" /> Sign Now
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDocument(doc)}
                            data-testid={`button-view-${doc.id}`}
                          >
                            {" "}
                            <Eye className="h-4 w-4 mr-2" /> View
                          </Button>{" "}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadDocument(doc)}
                            data-testid={`button-download-${doc.id}`}
                          >
                            {" "}
                            <Download className="h-4 w-4 mr-2" /> Download
                          </Button>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="history" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <History className="h-5 w-5" /> E-Signature History
              </CardTitle>{" "}
              <CardDescription>View all electronic signature requests</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {loadingRequests ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : esignError ? (
                <div
                  className="flex items-center justify-center gap-2 py-8 text-destructive"
                  data-testid="error-esign-requests"
                >
                  {" "}
                  <AlertCircle className="h-5 w-5 shrink-0" />{" "}
                  <span className="text-sm">
                    Failed to load signature history. Please try again.
                  </span>{" "}
                </div>
              ) : esignRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {" "}
                  <PenTool className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
                  <p>No signature requests yet</p>{" "}
                  <p className="text-sm">Sign a pending document to see your history</p>{" "}
                </div>
              ) : (
                <div className="space-y-3">
                  {" "}
                  {esignRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`esign-history-${request.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div className="p-2 rounded-lg bg-muted">
                          {" "}
                          <FileText className="h-4 w-4" />{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <p className="font-medium">{request.documentName}</p>{" "}
                          <p className="text-sm text-muted-foreground">
                            {" "}
                            Created {format(new Date(request.createdAt), "MMM d, yyyy")}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <Badge
                          className={
                            request.status === "executed"
                              ? "bg-green-500/20 text-green-600"
                              : request.status === "pending"
                                ? "bg-amber-500/20 text-amber-600"
                                : "bg-muted text-muted-foreground"
                          }
                        >
                          {" "}
                          {esignStatusLabels[request.status] || formatStatus(request.status)}
                        </Badge>{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleViewEsignHistory(request)}
                          data-testid={`button-view-history-${request.id}`}
                        >
                          {" "}
                          <ExternalLink className="h-4 w-4" />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Card data-testid="card-legal-notice">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2 text-base">
            {" "}
            <Scale className="h-5 w-5 text-primary" /> Legal Notice
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <p className="text-sm text-muted-foreground">
            {" "}
            These documents represent the legal agreements between your organization and Halogate.
            Electronic signatures are legally binding under the ESIGN Act (US) and eIDAS (EU)
            regulations. Please review all documents carefully. For questions regarding any
            agreement, contact your Partner Success Manager or email{" "}
            <a
              href="mailto:legal@halogate.io"
              className="text-primary hover:underline"
              data-testid="link-legal-email"
            >
              {" "}
              legal@halogate.io
            </a>
            .
          </p>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {selectedDoc && (
        <ESignModal
          open={esignModalOpen}
          onOpenChange={setEsignModalOpen}
          documentName={selectedDoc.title}
          documentContent={selectedDoc.documentContent || selectedDoc.description}
          documentTemplateId={selectedDoc.id}
        />
      )}
      <Dialog open={viewDocOpen} onOpenChange={setViewDocOpen}>
        {" "}
        <DialogContent className="max-w-3xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{viewingDoc?.title}</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {viewingDoc?.version} — Last updated {viewingDoc?.lastUpdated}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <ScrollArea className="h-[60vh] rounded-md border p-4">
            {" "}
            <pre className="text-sm whitespace-pre-wrap font-mono text-muted-foreground">
              {" "}
              {viewingDoc?.documentContent || viewingDoc?.description}
            </pre>{" "}
          </ScrollArea>{" "}
          <div className="flex justify-end gap-2 pt-2">
            {" "}
            <Button
              variant="outline"
              onClick={() => viewingDoc && handleDownloadDocument(viewingDoc)}
            >
              {" "}
              <Download className="h-4 w-4 mr-2" /> Download
            </Button>{" "}
            <Button variant="outline" onClick={() => setViewDocOpen(false)}>
              {" "}
              Close
            </Button>{" "}
          </div>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
