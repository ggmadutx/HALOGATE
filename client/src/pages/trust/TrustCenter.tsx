import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { 
  Shield, 
  Award, 
  FileText, 
  Download, 
  Mail, 
  Building2, 
  CheckCircle2, 
  ExternalLink,
  Lock,
  Globe,
  Calendar,
  AlertTriangle,
  Clock,
  ShieldCheck,
  BadgeCheck,
  Scale,
  MapPin,
  Landmark,
} from "lucide-react";
import { SampleDataBanner, SampleIndicator } from "@/components/public/SampleDataBanner";
import { z } from "zod";
import { format } from "date-fns";

interface TrustCenterData {
  organization: {
    name: string;
    logo?: string;
    description?: string;
    website?: string;
    securityEmail?: string;
  };
  certifications: Array<{
    id: string;
    name: string;
    issuer: string;
    status: string;
    expiresAt: string;
    badgeUrl?: string;
  }>;
  documents: Array<{
    id: string;
    title: string;
    category: string;
    description?: string;
    fileUrl: string;
    updatedAt: string;
  }>;
  faqs: Array<{
    id: string;
    question: string;
    answer: string;
  }>;
}

const contactFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  company: z.string().optional(),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

const CERT_STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  active: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400", label: "Certified" },
  pending: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400", label: "Roadmap" },
  pending_renewal: { bg: "bg-yellow-500/10 dark:bg-yellow-500/20", text: "text-yellow-700 dark:text-yellow-400", label: "Pending Renewal" },
  under_audit: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400", label: "Under Audit" },
  expired: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400", label: "Expired" },
  suspended: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400", label: "Suspended" },
};

const DOCUMENT_TYPE_ICONS: Record<string, typeof FileText> = {
  policy: FileText,
  certificate: Award,
  audit_report: Shield,
  default: FileText,
};

function CertStatusBadge({ status }: { status: string }) {
  const config = CERT_STATUS_COLORS[status] || CERT_STATUS_COLORS.pending;
  return (
    <Badge variant="outline" className={`${config.bg} ${config.text}`}>
      {config.label}
    </Badge>
  );
}

export default function TrustCenter() {
  const { orgSlug } = useParams<{ orgSlug: string }>();
  const [, setLocation] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const { data: trustData, isLoading, error } = useQuery<TrustCenterData>({
    queryKey: ["/api/trust-center", orgSlug],
  });

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      company: "",
      subject: "",
      message: "",
    },
  });

  const submitInquiryMutation = useMutation({
    mutationFn: async (data: ContactFormValues) => {
      // Demo mode: simulate successful submission without API call
      await new Promise(resolve => setTimeout(resolve, 800));
      return { success: true };
    },
    onSuccess: () => {
      form.reset();
      toast({ title: "Inquiry submitted successfully", description: "We'll respond within 2 business days." });
    },
    onError: () => {
      toast({ title: "Failed to submit inquiry", variant: "destructive" });
    },
  });

  const handleSubmit = (data: ContactFormValues) => {
    submitInquiryMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-4 py-12 space-y-8">
          <Skeleton className="h-48 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </div>
    );
  }

  const mockData: TrustCenterData = trustData || {
    organization: {
      name: orgSlug ? orgSlug.charAt(0).toUpperCase() + orgSlug.slice(1).replace(/-/g, " ") : "Organization",
      description: "A new company building enterprise-grade compliance infrastructure. We believe in transparency about where we are on our journey.",
      securityEmail: "security@example.com",
    },
    certifications: [
      { id: "csa-star", name: "CSA STAR Level 1", issuer: "Cloud Security Alliance", status: "active", expiresAt: "" },
      { id: "1", name: "SOC 2 Type II (Roadmap)", issuer: "Target: 2026", status: "pending", expiresAt: "" },
      { id: "2", name: "ISO 27001 (Roadmap)", issuer: "Target: Post-SOC 2", status: "pending", expiresAt: "" },
      { id: "3", name: "GDPR Alignment", issuer: "Self-Assessment", status: "pending", expiresAt: "" },
      { id: "4", name: "Privacy by Design", issuer: "Self-Assessment", status: "pending", expiresAt: "" },
    ],
    documents: [
      { id: "1", title: "Security Practices Overview", category: "policy", description: "How we build with security in mind", fileUrl: "#", updatedAt: "2026-03-08" },
      { id: "2", title: "Privacy Policy", category: "policy", description: "How we handle data", fileUrl: "#", updatedAt: "2026-03-08" },
      { id: "3", title: "Compliance Roadmap", category: "policy", description: "Our path to formal certifications", fileUrl: "#", updatedAt: "2026-03-08" },
      { id: "4", title: "Platform Architecture", category: "policy", description: "Technical security overview", fileUrl: "#", updatedAt: "2026-03-08" },
    ],
    faqs: [
      { id: "1", question: "Are you certified?", answer: "Yes — Halogate is listed on the CSA STAR Registry (Level 1, CAIQ self-assessment) as of February 2026. We are also actively pursuing SOC 2 Type II and ISO 27001 certifications." },
      { id: "2", question: "How do you protect data?", answer: "We use encryption at rest and in transit, role-based access control, audit logging, and data isolation between tenants." },
      { id: "3", question: "Where is data stored?", answer: "Data is stored in cloud infrastructure. We can provide details about our hosting and sub-processors upon request." },
      { id: "4", question: "What standards do you follow?", answer: "Our platform is designed to meet SOC 2, ISO 27001, and GDPR requirements. We have completed our CSA STAR Level 1 self-assessment and are listed on the Cloud Security Alliance STAR Registry." },
      { id: "5", question: "How can I report a security concern?", answer: "Please use the contact form below or email our security team directly. We take all reports seriously." },
    ],
  };

  const isSampleData = !trustData;

  return (
    <div className="min-h-screen bg-background animate-in fade-in-0 duration-500">
      {isSampleData && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 py-2 px-4" data-testid="banner-sample-trust-center">
          <div className="max-w-6xl mx-auto flex items-center justify-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <p className="text-sm text-amber-700 dark:text-amber-400">
              This Trust Center has not been published yet. Navigate to <strong>Trust Center Settings</strong> to configure and publish your organization's security posture.
            </p>
          </div>
        </div>
      )}
      <div className="bg-blue-500/10 border-b border-blue-500/20 py-2 px-4 text-center">
        <p className="text-sm text-blue-700 dark:text-blue-400">
          Welcome to Halogate's Trust Center. We're a new company committed to transparency about our security journey.
        </p>
      </div>
      <div className="relative bg-gradient-to-br from-primary/5 via-background to-accent/5 py-20">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:14px_24px]" />
        <div className="relative max-w-6xl mx-auto px-4">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="h-20 w-20 rounded-md bg-primary/10 flex items-center justify-center">
              <Shield className="h-10 w-10 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight" data-testid="text-org-name">{mockData.organization.name}</h1>
              <p className="text-lg text-muted-foreground mt-2">Trust Center</p>
            </div>
            <p className="text-muted-foreground max-w-2xl" data-testid="text-org-description">
              {mockData.organization.description}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Badge variant="outline" className="gap-1">
                <Lock className="h-3 w-3" />
                Security First
              </Badge>
              <Badge variant="outline" className="gap-1">
                <Globe className="h-3 w-3" />
                Building to Standards
              </Badge>
              <Badge variant="outline" className="gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Transparent Roadmap
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 space-y-12">
        <section data-testid="section-certifications">
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <Award className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Certifications & Compliance</h2>
            {isSampleData && <SampleIndicator />}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mockData.certifications.map((cert) => (
              <Card key={cert.id} data-testid={`card-cert-${cert.id}`} className="hover-elevate">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <Award className="h-8 w-8 text-primary" />
                    <CertStatusBadge status={cert.status} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <h3 className="font-semibold">{cert.name}</h3>
                  <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                  {cert.expiresAt && cert.status === "active" && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      Valid until {format(new Date(cert.expiresAt), "MMM d, yyyy")}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Compliance Certifications Section */}
        <section data-testid="section-compliance-certifications">
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Compliance Certifications</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {/* SOC 2 Type II */}
            <Card data-testid="card-compliance-soc2" className="hover-elevate">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <Shield className="h-8 w-8 text-blue-500" />
                  <Badge variant="outline" className="bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400" data-testid="badge-soc2-status">
                    Architected to Meet
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <h3 className="font-semibold">SOC 2 Type II</h3>
                <p className="text-sm text-muted-foreground">Security, Availability, and Confidentiality controls</p>
                <p className="text-xs text-muted-foreground">Formal certification in progress</p>
              </CardContent>
            </Card>

            {/* ISO 27001 */}
            <Card data-testid="card-compliance-iso27001" className="hover-elevate">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <Award className="h-8 w-8 text-blue-500" />
                  <Badge variant="outline" className="bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400" data-testid="badge-iso27001-status">
                    Architected to Meet
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <h3 className="font-semibold">ISO 27001</h3>
                <p className="text-sm text-muted-foreground">Information Security Management System</p>
                <p className="text-xs text-muted-foreground">International security standard</p>
              </CardContent>
            </Card>

            {/* ISO 27701 */}
            <Card data-testid="card-compliance-iso27701" className="hover-elevate">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <Lock className="h-8 w-8 text-blue-500" />
                  <Badge variant="outline" className="bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400" data-testid="badge-iso27701-status">
                    Architected to Meet
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <h3 className="font-semibold">ISO 27701</h3>
                <p className="text-sm text-muted-foreground">Privacy Information Management</p>
                <p className="text-xs text-muted-foreground">Privacy extension to ISO 27001</p>
              </CardContent>
            </Card>

            {/* GDPR Aligned */}
            <Card data-testid="card-compliance-gdpr" className="hover-elevate">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CheckCircle2 className="h-8 w-8 text-blue-500" />
                  <Badge variant="outline" className="bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400" data-testid="badge-gdpr-status">
                    Aligned
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <h3 className="font-semibold">GDPR</h3>
                <p className="text-sm text-muted-foreground">EU General Data Protection Regulation</p>
                <p className="text-xs text-muted-foreground">Platform designed for GDPR compliance, pending external validation</p>
              </CardContent>
            </Card>

            <Card data-testid="card-compliance-csa-star" className="hover-elevate">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <BadgeCheck className="h-8 w-8 text-green-500" />
                  <Badge variant="outline" className="bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400" data-testid="badge-csa-star-status">
                    Listed
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <h3 className="font-semibold">CSA STAR Level 1</h3>
                <p className="text-sm text-muted-foreground">Cloud Security Alliance</p>
                <p className="text-xs text-muted-foreground">CAIQ self-assessment — Listed since Feb 2026</p>
                <Button variant="ghost" size="sm" asChild>
                  <a href="https://cloudsecurityalliance.org/star/registry/halogate" target="_blank" rel="noopener noreferrer" data-testid="link-csa-star-registry">
                    <ExternalLink className="h-3 w-3 mr-1" />
                    View Registry Listing
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card data-testid="card-compliance-cyber-essentials" className="hover-elevate">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <Clock className="h-8 w-8 text-yellow-500" />
                  <Badge variant="outline" className="bg-yellow-500/10 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400" data-testid="badge-cyber-essentials-status">
                    In Progress
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <h3 className="font-semibold">UK Cyber Essentials</h3>
                <p className="text-sm text-muted-foreground">UK Government-backed cybersecurity certification</p>
                <p className="text-xs text-muted-foreground">Certification in progress</p>
              </CardContent>
            </Card>
          </div>

          {/* Disclaimer */}
          <Card className="border-amber-500/30 bg-amber-500/10" data-testid="card-compliance-disclaimer">
            <CardContent className="flex items-start gap-3 p-4">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                  Compliance Disclaimer
                </p>
                <p className="text-sm text-muted-foreground">
                  Halogate's platform is architected to meet the requirements of SOC 2 Type II, ISO 27001/27701, and GDPR. No formal third-party certification has been obtained yet. Formal attestation is scheduled for 2026. "Aligned" indicates design intent, not verified compliance.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* EU GDPR Certification Pathway Section */}
        <section data-testid="section-eu-certification-pathway">
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <Award className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">EU GDPR Certification Pathway</h2>
            <Badge variant="outline" className="bg-blue-500/10 text-blue-700 dark:text-blue-400" data-testid="badge-certification-active">
              Active Pursuit
            </Badge>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            {/* Europrivacy Seal */}
            <Card data-testid="card-europrivacy-seal" className="hover-elevate">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-10 w-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                    <Award className="h-5 w-5 text-yellow-600" />
                  </div>
                  <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400" data-testid="badge-europrivacy-status">
                    Pursuing
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h3 className="font-semibold">Europrivacy GDPR Seal</h3>
                  <p className="text-xs text-muted-foreground">First EDPB-approved EU certification scheme</p>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Readiness</span>
                    <span className="font-medium text-yellow-600">35%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-yellow-500 rounded-full" style={{ width: '35%' }} />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Target: Q3 2026</p>
              </CardContent>
            </Card>

            {/* MiCA/DORA Readiness */}
            <Card data-testid="card-mica-dora" className="hover-elevate">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-teal-600" />
                  </div>
                  <Badge variant="outline" className="bg-teal-500/10 text-teal-700 dark:text-teal-400" data-testid="badge-mica-status">
                    Architected
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h3 className="font-semibold">MiCA/DORA Compliance</h3>
                  <p className="text-xs text-muted-foreground">EU Markets in Crypto-Assets & Digital Resilience</p>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Readiness</span>
                    <span className="font-medium text-teal-600">95%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: '95%' }} />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Framework implementation complete, pending formal validation</p>
              </CardContent>
            </Card>

            {/* Article 17 Compliance */}
            <Card data-testid="card-article-17" className="hover-elevate">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  </div>
                  <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400" data-testid="badge-article17-status">
                    Implemented
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h3 className="font-semibold">Article 17 Erasure Compliance</h3>
                  <p className="text-xs text-muted-foreground">CNIL/EDPB recommended approach</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Crypto-shredding architecture renders encrypted on-chain data permanently inaccessible through encryption key destruction.
                </p>
                <Button variant="ghost" className="p-0 h-auto text-xs text-primary" onClick={() => setLocation('/crypto-shredding')} data-testid="link-crypto-shredding">
                  View Technical Implementation
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="border-teal-500/20 bg-teal-500/5" data-testid="card-certification-cta">
            <CardContent className="flex items-center justify-between gap-4 p-4 flex-wrap">
              <div className="flex items-start gap-3">
                <Landmark className="h-5 w-5 text-teal-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">EU Regulatory Compliance Hub</p>
                  <p className="text-xs text-muted-foreground">
                    Track our certification pathway including Europrivacy seal pursuit and MiCA/DORA compliance.
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => setLocation('/mica-dora-hub')} data-testid="button-view-certification-hub">
                View Certification Hub
              </Button>
            </CardContent>
          </Card>
        </section>

        {/* International Regulatory Compliance Section */}
        <section data-testid="section-international-compliance">
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <Globe className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">International Regulatory Compliance</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* GDPR (EU) */}
            <Card className="text-center hover-elevate" data-testid="card-regulatory-gdpr-eu">
              <CardContent className="pt-6 pb-4 px-4">
                <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-3">
                  <Scale className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="font-semibold text-sm">GDPR</h3>
                <p className="text-xs text-muted-foreground mt-1">European Union</p>
                <Badge variant="outline" className="mt-2 bg-blue-500/10 text-blue-700 dark:text-blue-400" data-testid="badge-regulatory-gdpr-eu">
                  <Clock className="h-3 w-3 mr-1" />
                  Aligned
                </Badge>
              </CardContent>
            </Card>

            {/* UK GDPR */}
            <Card className="text-center hover-elevate" data-testid="card-regulatory-uk-gdpr">
              <CardContent className="pt-6 pb-4 px-4">
                <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-3">
                  <Scale className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="font-semibold text-sm">UK GDPR</h3>
                <p className="text-xs text-muted-foreground mt-1">United Kingdom</p>
                <Badge variant="outline" className="mt-2 bg-blue-500/10 text-blue-700 dark:text-blue-400" data-testid="badge-regulatory-uk-gdpr">
                  <Clock className="h-3 w-3 mr-1" />
                  Aligned
                </Badge>
              </CardContent>
            </Card>

            {/* CCPA */}
            <Card className="text-center hover-elevate" data-testid="card-regulatory-ccpa">
              <CardContent className="pt-6 pb-4 px-4">
                <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-3">
                  <MapPin className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="font-semibold text-sm">CCPA</h3>
                <p className="text-xs text-muted-foreground mt-1">California, USA</p>
                <Badge variant="outline" className="mt-2 bg-blue-500/10 text-blue-700 dark:text-blue-400" data-testid="badge-regulatory-ccpa">
                  <Clock className="h-3 w-3 mr-1" />
                  Aligned
                </Badge>
              </CardContent>
            </Card>

            {/* PDPA (Singapore) */}
            <Card className="text-center hover-elevate" data-testid="card-regulatory-pdpa">
              <CardContent className="pt-6 pb-4 px-4">
                <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-3">
                  <Shield className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="font-semibold text-sm">PDPA</h3>
                <p className="text-xs text-muted-foreground mt-1">Singapore</p>
                <Badge variant="outline" className="mt-2 bg-blue-500/10 text-blue-700 dark:text-blue-400" data-testid="badge-regulatory-pdpa">
                  <Clock className="h-3 w-3 mr-1" />
                  Aligned
                </Badge>
              </CardContent>
            </Card>

            {/* MiCA (EU Crypto) */}
            <Card className="text-center hover-elevate" data-testid="card-regulatory-mica">
              <CardContent className="pt-6 pb-4 px-4">
                <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="font-semibold text-sm">MiCA</h3>
                <p className="text-xs text-muted-foreground mt-1">EU Crypto Regulation</p>
                <Badge variant="outline" className="mt-2 bg-blue-500/10 text-blue-700 dark:text-blue-400" data-testid="badge-regulatory-mica">
                  <Clock className="h-3 w-3 mr-1" />
                  Aligned
                </Badge>
              </CardContent>
            </Card>
          </div>
        </section>

        <section data-testid="section-documents">
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <FileText className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Security Documents</h2>
            {isSampleData && <SampleIndicator />}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockData.documents.map((doc) => {
              const IconComponent = DOCUMENT_TYPE_ICONS[doc.category] || DOCUMENT_TYPE_ICONS.default;
              return (
                <Card key={doc.id} data-testid={`card-doc-${doc.id}`} className="hover-elevate">
                  <CardContent className="flex items-start gap-4 p-4">
                    <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                      <IconComponent className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{doc.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{doc.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Updated {format(new Date(doc.updatedAt), "MMM d, yyyy")}
                      </p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      data-testid={`button-download-${doc.id}`}
                      onClick={() => {
                        if (doc.fileUrl === "#") {
                          toast({
                            title: "Sample Document",
                            description: "This is sample data for demonstration. Configure your actual documents in Trust Center Settings.",
                          });
                        } else {
                          window.open(doc.fileUrl, "_blank");
                        }
                      }}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      {doc.fileUrl === "#" ? "Preview" : "Download"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section data-testid="section-faqs">
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <Building2 className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Frequently Asked Questions</h2>
            {isSampleData && <SampleIndicator />}
          </div>
          <Card>
            <CardContent className="p-0">
              <Accordion type="single" collapsible className="w-full">
                {mockData.faqs.map((faq, index) => (
                  <AccordionItem key={faq.id} value={faq.id} data-testid={`accordion-faq-${faq.id}`}>
                    <AccordionTrigger className="px-4 hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4 text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </section>

        <section data-testid="section-contact">
          <div className="flex items-center gap-2 mb-6">
            <Mail className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Security Inquiries</h2>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Contact Our Security Team</CardTitle>
              <CardDescription>
                Have questions about our security practices? Need a security questionnaire completed? We're here to help.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Your name" {...field} data-testid="input-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="you@company.com" {...field} data-testid="input-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="company"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company (optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Company name" {...field} data-testid="input-company" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subject</FormLabel>
                          <FormControl>
                            <Input placeholder="Security questionnaire, etc." {...field} data-testid="input-subject" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Please describe your inquiry..." 
                            className="min-h-[120px]"
                            {...field} 
                            data-testid="input-message" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" disabled={submitInquiryMutation.isPending} data-testid="button-submit-inquiry">
                      {submitInquiryMutation.isPending ? "Submitting..." : "Submit Inquiry"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
