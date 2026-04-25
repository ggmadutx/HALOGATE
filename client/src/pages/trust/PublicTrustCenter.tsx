import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
const trustCenterHeroImage = "/images/halogate-logo.jpg";
import {
  Shield,
  CheckCircle2,
  FileText,
  Mail,
  AlertTriangle,
  ExternalLink,
  Calendar,
  Building2,
  Lock,
  FileCheck,
  HelpCircle,
  Scan,
  Clock,
} from "lucide-react";

interface TrustCenterData {
  organization: {
    name: string;
    description: string;
    logo?: string;
    primaryColor?: string;
    securityEmail?: string;
    privacyEmail?: string;
  };
  sectionsEnabled?: {
    security_overview?: boolean;
    compliance_status?: boolean;
    certifications?: boolean;
    data_handling?: boolean;
    contact_info?: boolean;
  };
  certifications: Array<{
    id: string;
    name: string;
    issuer: string;
    status: string;
    expiresAt?: string;
  }>;
  documents: Array<{
    id: string;
    title: string;
    category: string;
    description: string;
    fileUrl?: string;
    updatedAt: string;
  }>;
  faqs: Array<{
    id: string;
    question: string;
    answer: string;
  }>;
  publishedAt: string | null;
  version: number;
  usingSampleData: boolean;
}

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export default function PublicTrustCenter() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const { data, isLoading, isError, error } = useQuery<TrustCenterData>({
    queryKey: ["/api/public/trust-center", slug],
    queryFn: async () => {
      const res = await fetch(`/api/public/trust-center/${slug}`);
      if (!res.ok) {
        throw new Error("Trust center not found");
      }
      return res.json();
    },
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        {" "}
        <div className="max-w-5xl mx-auto space-y-6">
          {" "}
          <Skeleton className="h-32 w-full" /> <Skeleton className="h-64 w-full" />{" "}
          <Skeleton className="h-48 w-full" />{" "}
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

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        {" "}
        <Card className="max-w-md w-full">
          {" "}
          <CardContent className="py-12 text-center">
            {" "}
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />{" "}
            <h2 className="text-xl font-semibold mb-2">Trust Center Not Found</h2>{" "}
            <p className="text-muted-foreground">
              The requested trust center could not be found
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  const { organization, sectionsEnabled, certifications, documents, faqs, usingSampleData } = data;
  const accentColor = organization.primaryColor || "#64FFDA";

  const showSection = (key: string) => {
    if (!sectionsEnabled) return true;
    return sectionsEnabled[key as keyof typeof sectionsEnabled] !== false;
  };

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <header
        className="relative py-16 px-6"
        style={{
          background: `linear-gradient(135deg, hsl(216 65% 11%) 0%, hsl(225 50% 15%) 100%)`,
        }}
      >
        {" "}
        <div className="max-w-5xl mx-auto">
          {" "}
          <div className="flex items-center gap-4 flex-wrap mb-6">
            {" "}
            {organization.logo ? (
              <img
                src={organization.logo}
                alt={`${organization.name} logo`}
                className="h-12 object-contain"
              />
            ) : (
              <div
                className="h-12 w-12 rounded-md flex items-center justify-center"
                style={{ backgroundColor: accentColor }}
              >
                {" "}
                <Building2 className="h-6 w-6 text-background" />{" "}
              </div>
            )}
            {usingSampleData && (
              <Badge
                variant="outline"
                className="border-amber-500/50 text-amber-400 bg-amber-500/10"
                data-testid="badge-sample"
              >
                {" "}
                Sample Data
              </Badge>
            )}
          </div>{" "}
          <h1 className="text-2xl font-bold text-white mb-3" data-testid="text-org-name">
            {" "}
            {organization.name}
          </h1>{" "}
          <p className="text-lg text-gray-300 max-w-2xl">
            {" "}
            {organization.description ||
              "Committed to the highest standards of security and privacy compliance."}
          </p>{" "}
          <div className="flex items-center gap-4 mt-6 flex-wrap">
            {" "}
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              {" "}
              <Shield className="h-4 w-4" style={{ color: accentColor }} /> Trust Center
            </div>{" "}
            {data.publishedAt && (
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                {" "}
                <Calendar className="h-4 w-4" /> Last updated{" "}
                {format(new Date(data.publishedAt), "MMM d, yyyy")}
              </div>
            )}
          </div>{" "}
          <div className="relative mt-8 rounded-xl overflow-hidden border border-gray-700">
            {" "}
            <img
              src={trustCenterHeroImage}
              alt="Trust center - security and compliance overview"
              className="w-full h-auto opacity-80"
            />{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="max-w-5xl mx-auto p-6 space-y-8">
        {" "}
        {showSection("security_overview") && (
          <Card data-testid="section-security-overview">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Lock className="h-5 w-5" style={{ color: accentColor }} /> Security Overview
              </CardTitle>{" "}
              <CardDescription>Our commitment to protecting your data</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6">
              {" "}
              <p className="text-muted-foreground">
                We implement industry-standard security measures including
              </p>{" "}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {" "}
                {[
                  { icon: Lock, title: "Encryption", desc: "AES-256 at rest, TLS 1.3 in transit" },
                  {
                    icon: Shield,
                    title: "Access Control",
                    desc: "Role-based with MFA enforcement",
                  },
                  { icon: FileCheck, title: "Auditing", desc: "audit logging" },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="p-4 rounded-md border bg-muted/30">
                    {" "}
                    <Icon className="h-5 w-5 mb-2" style={{ color: accentColor }} />{" "}
                    <h4 className="font-medium text-sm">{title}</h4>{" "}
                    <p className="text-xs text-muted-foreground mt-1">{desc}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="border-t pt-6">
                {" "}
                <h4 className="font-medium text-sm flex items-center gap-2 mb-4">
                  {" "}
                  <Scan className="h-4 w-4" style={{ color: accentColor }} /> Automated Security
                  Scanning
                </h4>{" "}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {" "}
                  {[
                    {
                      title: "Dependency Vulnerability Scans",
                      schedule: "Every code commit + Weekly full audit",
                      icon: Clock,
                    },
                    {
                      title: "SSL/TLS Configuration Checks",
                      schedule: "Weekly (Sundays 2:00 AM UTC)",
                      icon: Clock,
                    },
                    {
                      title: "Security Headers Verification",
                      schedule: "Every code commit + Weekly",
                      icon: Clock,
                    },
                    {
                      title: "Cloud Configuration Review",
                      schedule: "Monthly (First Sunday)",
                      icon: Clock,
                    },
                  ].map(({ title, schedule, icon: Icon }) => (
                    <div
                      key={title}
                      className="flex items-start gap-3 p-3 rounded-md border bg-muted/20"
                    >
                      {" "}
                      <Icon className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />{" "}
                      <div>
                        {" "}
                        <p className="text-sm font-medium">{title}</p>{" "}
                        <p className="text-xs text-muted-foreground">{schedule}</p>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
                <p className="text-xs text-muted-foreground mt-4">
                  All scan results are retained for audit
                </p>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        )}
        {showSection("certifications") && certifications.length > 0 && (
          <Card data-testid="section-certifications">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <CheckCircle2 className="h-5 w-5" style={{ color: accentColor }} /> Certifications
              </CardTitle>{" "}
              <CardDescription>Our compliance certifications and attestations</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {" "}
                {certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-4 rounded-md border flex flex-col gap-2"
                    data-testid={`cert-${cert.id}`}
                  >
                    {" "}
                    <div className="flex items-start justify-between gap-2">
                      {" "}
                      <div>
                        {" "}
                        <h4 className="font-medium text-sm">{cert.name}</h4>{" "}
                        <p className="text-xs text-muted-foreground">{cert.issuer}</p>{" "}
                      </div>{" "}
                      <Badge
                        variant={cert.status === "active" ? "default" : "secondary"}
                        className="text-xs shrink-0"
                        style={
                          cert.status === "active"
                            ? { backgroundColor: accentColor, color: "hsl(216 65% 11%)" }
                            : undefined
                        }
                      >
                        {" "}
                        {formatStatus(cert.status)}
                      </Badge>{" "}
                    </div>{" "}
                    {cert.expiresAt && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-auto">
                        {" "}
                        <Calendar className="h-3 w-3" /> Expires{" "}
                        {format(new Date(cert.expiresAt), "MMM d, yyyy")}
                      </p>
                    )}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        )}
        {showSection("data_handling") && documents.length > 0 && (
          <Card data-testid="section-documents">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5" style={{ color: accentColor }} /> Policies &
                Documentation
              </CardTitle>{" "}
              <CardDescription>Public policies and compliance documentation</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-3">
                {" "}
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-md border"
                    data-testid={`doc-${doc.id}`}
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <FileText className="h-5 w-5 text-muted-foreground shrink-0" />{" "}
                      <div>
                        {" "}
                        <h4 className="font-medium text-sm">{doc.title}</h4>{" "}
                        <p className="text-xs text-muted-foreground">{doc.description}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2 shrink-0">
                      {" "}
                      <Badge variant="outline" className="text-xs">
                        {" "}
                        {doc.category}
                      </Badge>{" "}
                      {doc.fileUrl && doc.fileUrl !== "#" && (
                        <Button variant="ghost" size="icon" asChild aria-label="Open link">
                          <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                            {" "}
                            <ExternalLink className="h-4 w-4" />{" "}
                          </a>
                        </Button>
                      )}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        )}
        {showSection("compliance_status") && faqs.length > 0 && (
          <Card data-testid="section-faqs">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <HelpCircle className="h-5 w-5" style={{ color: accentColor }} /> Frequently Asked
                Questions
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Accordion type="single" collapsible className="w-full">
                {" "}
                {faqs.map((faq, index) => (
                  <AccordionItem key={faq.id} value={faq.id} data-testid={`faq-${faq.id}`}>
                    {" "}
                    <AccordionTrigger className="text-left text-sm">
                      {" "}
                      {faq.question}
                    </AccordionTrigger>{" "}
                    <AccordionContent className="text-muted-foreground text-sm">
                      {" "}
                      {faq.answer}
                    </AccordionContent>{" "}
                  </AccordionItem>
                ))}
              </Accordion>{" "}
            </CardContent>{" "}
          </Card>
        )}
        {showSection("contact_info") &&
          (organization.securityEmail || organization.privacyEmail) && (
            <Card data-testid="section-contact">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Mail className="h-5 w-5" style={{ color: accentColor }} /> Contact Us
                </CardTitle>{" "}
                <CardDescription>Questions about our security and privacy</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {" "}
                  {organization.securityEmail && (
                    <div className="p-4 rounded-md border">
                      {" "}
                      <h4 className="font-medium text-sm mb-1">Security Team</h4>{" "}
                      <a
                        href={`mailto:${organization.securityEmail}`}
                        className="text-sm hover:underline flex items-center gap-1"
                        style={{ color: accentColor }}
                      >
                        {" "}
                        <Mail className="h-4 w-4" /> {organization.securityEmail}
                      </a>{" "}
                    </div>
                  )}
                  {organization.privacyEmail && (
                    <div className="p-4 rounded-md border">
                      {" "}
                      <h4 className="font-medium text-sm mb-1">Privacy Team</h4>{" "}
                      <a
                        href={`mailto:${organization.privacyEmail}`}
                        className="text-sm hover:underline flex items-center gap-1"
                        style={{ color: accentColor }}
                      >
                        {" "}
                        <Mail className="h-4 w-4" /> {organization.privacyEmail}
                      </a>{" "}
                    </div>
                  )}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          )}
      </main>{" "}
      <footer className="py-8 px-6 border-t mt-8">
        {" "}
        <div className="max-w-5xl mx-auto text-center text-sm text-muted-foreground">
          {" "}
          <p>Powered by Halogate Enterprise Privacy Compliance Platform</p>{" "}
          {usingSampleData && (
            <p className="mt-2 text-amber-500/80">
              {" "}
              This organization's Trust Center is pending publication. The information shown is
              illustrative. Please check back once the organization has published their security
              posture.
            </p>
          )}
        </div>{" "}
      </footer>{" "}
    </div>
  );
}
