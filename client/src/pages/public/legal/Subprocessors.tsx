import { PublicLayout } from "@/components/public/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

const subprocessors = [
  {
    name: "Amazon Web Services (AWS)",
    purpose: "Cloud infrastructure, data storage, encryption services",
    location: "United States (with regional data centers globally)",
    dataProcessed: "All customer data as configured per data residency settings",
  },
  {
    name: "Neon",
    purpose: "PostgreSQL database hosting",
    location: "United States / European Union",
    dataProcessed: "Application data, user metadata",
  },
  {
    name: "OpenAI",
    purpose: "AI-powered compliance assistance and document analysis",
    location: "United States",
    dataProcessed: "Document content for analysis (configurable, can be disabled)",
  },
  {
    name: "Anthropic",
    purpose: "AI-powered compliance assistance and natural language processing",
    location: "United States",
    dataProcessed: "Document content for analysis (configurable, can be disabled)",
  },
  {
    name: "Resend",
    purpose: "Transactional email delivery",
    location: "United States",
    dataProcessed: "Email addresses, notification content",
  },
  {
    name: "Cloudflare",
    purpose: "Content delivery network and DDoS protection",
    location: "Global edge network",
    dataProcessed: "Traffic metadata, IP addresses",
  },
];

const securityMeasures = [
  "All subprocessors are contractually bound by data processing agreements (DPAs)",
  "Subprocessors are selected based on their security certifications and compliance posture",
  "Data transfers are protected by Standard Contractual Clauses (SCCs) where applicable",
  "Regular security assessments are conducted on all subprocessors",
  "Customer notification provided 30 days before adding new subprocessors",
];

export default function Subprocessors() {
  const breadcrumbs = [
    { label: "Legal" },
    { label: "Subprocessors" },
  ];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      <div className="min-h-screen bg-[#0d1117]">
        <section className="py-20 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto">
            <Badge className="mb-6 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
              Legal
            </Badge>
            <div className="flex items-center gap-4 mb-4">
              <Button variant="ghost" size="icon" data-testid="button-back" asChild>
                <Link href="/">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <h1 className="text-4xl font-bold text-[#E8EEF2]">
                Subprocessors
              </h1>
            </div>
            <p className="text-[#A0B1C0] mb-2">
              Last updated: January 2026
            </p>
            <p className="text-lg text-[#A0B1C0]">
              Halogate uses the following third-party service providers (subprocessors) to help deliver our services. 
              This page provides transparency about who processes your data and for what purpose.
            </p>
          </div>
        </section>

        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6">Current Subprocessors</h2>
            
            <Card className="bg-[#1A2332] border-[#2D3F54] mb-12">
              <Table>
                <TableHeader>
                  <TableRow className="border-[#2D3F54] hover:bg-transparent">
                    <TableHead className="text-[#A0B1C0] text-xs uppercase tracking-wide">Subprocessor</TableHead>
                    <TableHead className="text-[#A0B1C0] text-xs uppercase tracking-wide">Purpose</TableHead>
                    <TableHead className="text-[#A0B1C0] text-xs uppercase tracking-wide">Location</TableHead>
                    <TableHead className="text-[#A0B1C0] text-xs uppercase tracking-wide">Data Processed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subprocessors.map((sp, index) => (
                    <TableRow key={index} className="border-[#2D3F54] hover:bg-[#243447]">
                      <TableCell className="font-medium text-[#E8EEF2]">{sp.name}</TableCell>
                      <TableCell className="text-[#A0B1C0]">{sp.purpose}</TableCell>
                      <TableCell className="text-[#A0B1C0]">{sp.location}</TableCell>
                      <TableCell className="text-[#A0B1C0]">{sp.dataProcessed}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            <div className="grid md:grid-cols-2 gap-8">
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                <CardHeader>
                  <CardTitle className="text-[#E8EEF2]">Security Measures</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {securityMeasures.map((measure, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#64FFDA] mt-2 flex-shrink-0" />
                        <span className="text-[#A0B1C0] text-sm">{measure}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-[#1A2332] border-[#2D3F54]">
                <CardHeader>
                  <CardTitle className="text-[#E8EEF2]">Change Notifications</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-[#A0B1C0] text-sm">
                    We will notify customers at least 30 days before engaging any new subprocessor that will 
                    process customer personal data. Notifications are sent via email to designated account contacts.
                  </p>
                  <p className="text-[#A0B1C0] text-sm">
                    Customers may object to a new subprocessor by contacting us at{" "}
                    <a href="mailto:support@halogate.io" className="text-[#64FFDA] hover:underline" data-testid="link-email-support-objection">
                      support@halogate.io
                    </a>{" "}
                    within 14 days of notification.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-4">Data Residency Options</h2>
            <p className="text-[#A0B1C0] mb-6">
              Enterprise customers can configure data residency preferences to ensure data is stored and 
              processed within specific geographic regions. Available regions include:
            </p>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {["United States", "European Union", "United Kingdom", "Singapore", "Australia"].map((region) => (
                <div key={region} className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-4 py-3">
                  <span className="text-[#E8EEF2] text-sm">{region}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-4">Questions?</h2>
            <p className="text-[#A0B1C0]">
              If you have questions about our subprocessors or data processing practices, please contact our 
              privacy team at{" "}
              <a href="mailto:support@halogate.io" className="text-[#64FFDA] hover:underline" data-testid="link-email-support-questions">
                support@halogate.io
              </a>.
            </p>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
