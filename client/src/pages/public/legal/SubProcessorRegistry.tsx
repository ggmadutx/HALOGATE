/**
 * Sub-Processor Registry - Public Page
 * GDPR Article 28 compliant public registry of data sub-processors
 */

import { useState, useEffect } from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Mail,
  Shield,
  History,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface SubProcessor {
  name: string;
  description: string;
  category: string;
  location: string;
  dataProcessed: string[];
  safeguards: string[];
  certifications: string[];
  addedDate: string;
  effectiveDate: string;
  privacyPolicyLink: string;
  dpaLink?: string;
}

interface ChangeHistory {
  changeType: string;
  subProcessorName: string;
  changeDate: string;
  effectiveDate: string;
  description: string;
}

export default function SubProcessorRegistry() {
  const [subProcessors, setSubProcessors] = useState<SubProcessor[]>([]);
  const [changeHistory, setChangeHistory] = useState<ChangeHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribeEmail, setSubscribeEmail] = useState("");
  const [subscribeSuccess, setSubscribeSuccess] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { toast } = useToast();

  const breadcrumbs = [{ label: "Legal", href: "/terms" }, { label: "Sub-Processor Registry" }];

  useEffect(() => {
    fetchSubProcessors();
    fetchChangeHistory();
  }, []);

  const fetchSubProcessors = async () => {
    try {
      const response = await fetch("/api/legal/subprocessors");
      const data = await response.json();
      setSubProcessors(data.subProcessors || []);
    } catch (error) {
      console.error("Error fetching sub-processors:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChangeHistory = async () => {
    try {
      const response = await fetch("/api/legal/subprocessors/changes");
      const data = await response.json();
      setChangeHistory(data.changeHistory || []);
    } catch (error) {
      console.error("Error fetching change history:", error);
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/legal/subprocessors/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: subscribeEmail }),
      });

      if (response.ok) {
        setSubscribeSuccess(true);
        setSubscribeEmail("");
        toast({
          title: "Subscribed successfully",
          description: "You will receive notifications about sub-processor changes",
        });
        setTimeout(() => setSubscribeSuccess(false), 5000);
      } else {
        toast({
          title: "Subscription failed",
          description: "Please try again later.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error subscribing:", error);
      toast({
        title: "Subscription failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
  };

  const categoryColors: Record<string, string> = {
    infrastructure: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    analytics: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    payment: "bg-green-500/20 text-green-400 border-green-500/30",
    ai: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    security: "bg-red-500/20 text-red-400 border-red-500/30",
    communications: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  };

  const filteredSubProcessors =
    selectedCategory === "all"
      ? subProcessors
      : subProcessors.filter((sp) => sp.category === selectedCategory);

  const categories = ["all", ...Array.from(new Set(subProcessors.map((sp) => sp.category)))];

  if (loading) {
    return (
      <PublicLayout breadcrumbs={breadcrumbs}>
        {" "}
        <div className="min-h-screen bg-[#0d1117] flex items-center justify-center">
          {" "}
          <div className="text-[#A0B1C0]">Loading sub-processor registry...</div>{" "}
        </div>{" "}
      </PublicLayout>
    );
  }

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="min-h-screen bg-[#0d1117]">
        {" "}
        <section className="py-20 px-4 sm:px-6">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Badge className="mb-6 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
              {" "}
              GDPR Article 28
            </Badge>{" "}
            <div className="flex items-center gap-4 mb-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back"
                asChild
                aria-label="Go back"
              >
                <Link href="/">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <h1 className="text-4xl font-bold text-[#E8EEF2]"> Sub-Processor Registry</h1>{" "}
            </div>{" "}
            <p className="text-lg text-[#A0B1C0] mb-4">
              {" "}
              Public registry of data sub-processors in accordance with GDPR Article 28(2)
              requirements. All sub-processors are contractually bound to protect your data and
              maintain appropriate security measures.
            </p>{" "}
            <p className="text-sm text-[#A0B1C0]">
              {" "}
              <strong className="text-[#E8EEF2]">Last Updated:</strong> April 2026 |{" "}
              <strong className="text-[#E8EEF2]">Total Sub-Processors:</strong>{" "}
              {subProcessors.length}
            </p>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <Alert className="mb-8 bg-amber-500/10 border-amber-500/30">
              {" "}
              <AlertCircle className="h-4 w-4 text-amber-400" />{" "}
              <AlertTitle className="text-amber-400">30-Day Advance Notice</AlertTitle>{" "}
              <AlertDescription className="text-[#A0B1C0]">
                {" "}
                You will receive 30 days advance notice before we engage any new sub-processor, with
                a 14-day objection period. You may object based on data protection concerns.
              </AlertDescription>{" "}
            </Alert>{" "}
            <Card className="mb-8 bg-[#1A2332] border-[#2D3F54]">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2 text-[#E8EEF2]">
                  {" "}
                  <Mail className="h-5 w-5 text-[#64FFDA]" /> Subscribe to Change Notifications
                </CardTitle>{" "}
                <CardDescription className="text-[#A0B1C0]">
                  Receive email notifications 30 days before
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <form
                  onSubmit={handleSubscribe}
                  className="flex gap-4"
                  data-testid="form-subscribe"
                >
                  {" "}
                  <Input
                    type="email"
                    placeholder="your.email@company.com"
                    value={subscribeEmail}
                    onChange={(e) => setSubscribeEmail(e.target.value)}
                    className="flex-1 bg-[#0D1117] border-[#2D3F54] text-[#E8EEF2] placeholder:text-[#A0B1C0]/50"
                    required
                    data-testid="input-subscribe-email"
                  />{" "}
                  <Button
                    type="submit"
                    className="bg-[#17B8A6] hover:bg-[#17B8A6]/80 text-white"
                    data-testid="button-subscribe"
                  >
                    {" "}
                    Subscribe
                  </Button>{" "}
                </form>{" "}
                {subscribeSuccess && (
                  <div className="mt-4 flex items-center gap-2 text-[#64FFDA]">
                    {" "}
                    <CheckCircle2 className="h-4 w-4" />{" "}
                    <span className="text-sm">subscribed to notifications</span>{" "}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
            <Tabs defaultValue="registry" className="space-y-6">
              {" "}
              <TabsList className="bg-[#1A2332] border border-[#2D3F54]">
                {" "}
                <TabsTrigger
                  value="registry"
                  className="data-[state=active]:bg-[#17B8A6]/20 data-[state=active]:text-[#64FFDA]"
                  data-testid="tab-registry"
                >
                  {" "}
                  Current Registry
                </TabsTrigger>{" "}
                <TabsTrigger
                  value="history"
                  className="data-[state=active]:bg-[#17B8A6]/20 data-[state=active]:text-[#64FFDA]"
                  data-testid="tab-history"
                >
                  {" "}
                  Change History
                </TabsTrigger>{" "}
                <TabsTrigger
                  value="compliance"
                  className="data-[state=active]:bg-[#17B8A6]/20 data-[state=active]:text-[#64FFDA]"
                  data-testid="tab-compliance"
                >
                  {" "}
                  Compliance Information
                </TabsTrigger>{" "}
              </TabsList>{" "}
              <TabsContent value="registry" className="space-y-6">
                {" "}
                <div className="flex gap-2 flex-wrap">
                  {" "}
                  {categories.map((cat) => (
                    <Button
                      key={cat}
                      variant={selectedCategory === cat ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(cat)}
                      className={
                        selectedCategory === cat
                          ? "bg-[#17B8A6] hover:bg-[#17B8A6]/80 text-white capitalize"
                          : "border-[#2D3F54] text-[#A0B1C0] hover:text-[#E8EEF2] hover:bg-[#1A2332] capitalize"
                      }
                      data-testid={`filter-category-${cat}`}
                    >
                      {" "}
                      {cat === "all" ? "All Categories" : cat}
                    </Button>
                  ))}
                </div>{" "}
                <div className="grid gap-6 md:grid-cols-2">
                  {" "}
                  {filteredSubProcessors.length > 0 ? (
                    filteredSubProcessors.map((sp, idx) => (
                      <Card
                        key={idx}
                        className="bg-[#1A2332] border-[#2D3F54]"
                        data-testid={`card-subprocessor-${idx}`}
                      >
                        {" "}
                        <CardHeader>
                          {" "}
                          <div className="flex items-start justify-between gap-2">
                            {" "}
                            <div>
                              {" "}
                              <CardTitle className="text-xl text-[#E8EEF2]">
                                {sp.name}
                              </CardTitle>{" "}
                              <CardDescription className="mt-2 text-[#A0B1C0]">
                                {sp.description}
                              </CardDescription>{" "}
                            </div>{" "}
                            <Badge
                              className={
                                categoryColors[sp.category] || "bg-gray-500/20 text-gray-400"
                              }
                            >
                              {" "}
                              {sp.category}
                            </Badge>{" "}
                          </div>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-4">
                          {" "}
                          <div>
                            {" "}
                            <h4 className="font-semibold text-sm mb-2 text-[#64FFDA]">
                              Data Processing Location
                            </h4>{" "}
                            <p className="text-sm text-[#A0B1C0]">{sp.location}</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <h4 className="font-semibold text-sm mb-2 text-[#64FFDA]">
                              Data Processed
                            </h4>{" "}
                            <ul className="text-sm text-[#A0B1C0] space-y-1">
                              {" "}
                              {sp.dataProcessed.map((data, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  {" "}
                                  <span className="text-[#64FFDA]">•</span> <span>{data}</span>{" "}
                                </li>
                              ))}
                            </ul>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2 text-[#64FFDA]">
                              {" "}
                              <Shield className="h-4 w-4" /> Security Safeguards
                            </h4>{" "}
                            <ul className="text-sm text-[#A0B1C0] space-y-1">
                              {" "}
                              {sp.safeguards.slice(0, 3).map((safeguard, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  {" "}
                                  <CheckCircle2 className="h-3 w-3 text-[#64FFDA] mt-1 flex-shrink-0" />{" "}
                                  <span>{safeguard}</span>{" "}
                                </li>
                              ))}
                              {sp.safeguards.length > 3 && (
                                <li className="text-xs text-[#A0B1C0]/70 italic">
                                  {" "}
                                  +{sp.safeguards.length - 3} more safeguards
                                </li>
                              )}
                            </ul>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <h4 className="font-semibold text-sm mb-2 text-[#64FFDA]">
                              Certifications
                            </h4>{" "}
                            <div className="flex flex-wrap gap-2">
                              {" "}
                              {sp.certifications.map((cert, i) => (
                                <Badge
                                  key={i}
                                  variant="secondary"
                                  className="text-xs bg-[#0D1117] text-[#A0B1C0] border-[#2D3F54]"
                                >
                                  {" "}
                                  {cert}
                                </Badge>
                              ))}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex gap-4 pt-4 border-t border-[#2D3F54]">
                            {" "}
                            <a
                              href={sp.privacyPolicyLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-[#64FFDA] hover:underline flex items-center gap-1"
                              data-testid={`link-privacy-policy-${idx}`}
                            >
                              {" "}
                              Privacy Policy <ExternalLink className="h-3 w-3" />{" "}
                            </a>{" "}
                            {sp.dpaLink && (
                              <a
                                href={sp.dpaLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-[#64FFDA] hover:underline flex items-center gap-1"
                                data-testid={`link-dpa-${idx}`}
                              >
                                {" "}
                                DPA <ExternalLink className="h-3 w-3" />{" "}
                              </a>
                            )}
                          </div>{" "}
                          <div className="text-xs text-[#A0B1C0]/70 pt-2 border-t border-[#2D3F54]">
                            {" "}
                            <p>Added: {new Date(sp.addedDate).toLocaleDateString()}</p>{" "}
                            <p>Effective: {new Date(sp.effectiveDate).toLocaleDateString()}</p>{" "}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-8 text-[#A0B1C0]">
                      No sub-processors found
                    </div>
                  )}
                </div>{" "}
              </TabsContent>{" "}
              <TabsContent value="history">
                {" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2 text-[#E8EEF2]">
                      {" "}
                      <History className="h-5 w-5 text-[#64FFDA]" /> Sub-Processor Change History
                    </CardTitle>{" "}
                    <CardDescription className="text-[#A0B1C0]">
                      Complete history of additions, modifications
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow className="border-[#2D3F54] hover:bg-transparent">
                          {" "}
                          <TableHead className="text-[#A0B1C0]">Change Type</TableHead>{" "}
                          <TableHead className="text-[#A0B1C0]">Sub-Processor</TableHead>{" "}
                          <TableHead className="text-[#A0B1C0]">Change Date</TableHead>{" "}
                          <TableHead className="text-[#A0B1C0]">Effective Date</TableHead>{" "}
                          <TableHead className="text-[#A0B1C0]">Description</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        {changeHistory.length > 0 ? (
                          changeHistory.map((change, idx) => (
                            <TableRow key={idx} className="border-[#2D3F54] hover:bg-[#243447]">
                              {" "}
                              <TableCell>
                                {" "}
                                <Badge
                                  className={
                                    change.changeType === "added"
                                      ? "bg-green-500/20 text-green-400 border-green-500/30"
                                      : "bg-[#0D1117] text-[#A0B1C0] border-[#2D3F54]"
                                  }
                                >
                                  {" "}
                                  {change.changeType}
                                </Badge>{" "}
                              </TableCell>{" "}
                              <TableCell className="font-medium text-[#E8EEF2]">
                                {change.subProcessorName}
                              </TableCell>{" "}
                              <TableCell className="text-[#A0B1C0]">
                                {new Date(change.changeDate).toLocaleDateString()}
                              </TableCell>{" "}
                              <TableCell className="text-[#A0B1C0]">
                                {new Date(change.effectiveDate).toLocaleDateString()}
                              </TableCell>{" "}
                              <TableCell className="text-sm text-[#A0B1C0]">
                                {" "}
                                {change.description}
                              </TableCell>{" "}
                            </TableRow>
                          ))
                        ) : (
                          <TableRow className="border-[#2D3F54]">
                            {" "}
                            <TableCell colSpan={5} className="text-center text-[#A0B1C0] py-8">
                              {" "}
                              No change history available yet.
                            </TableCell>{" "}
                          </TableRow>
                        )}
                      </TableBody>{" "}
                    </Table>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </TabsContent>{" "}
              <TabsContent value="compliance" className="space-y-6">
                {" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-[#E8EEF2]">GDPR Compliance</CardTitle>{" "}
                    <CardDescription className="text-[#A0B1C0]">
                      How we comply with GDPR Article
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div>
                      {" "}
                      <h4 className="font-semibold mb-2 text-[#E8EEF2]">
                        Article 28(2) Requirements
                      </h4>{" "}
                      <p className="text-sm text-[#A0B1C0] mb-4">
                        {" "}
                        GDPR Article 28(2) requires data processors to obtain prior authorization
                        before engaging sub-processors and to inform data controllers of any
                        changes.
                      </p>{" "}
                      <ul className="space-y-2 text-sm">
                        {" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                          <span className="text-[#A0B1C0]">
                            Public registry maintained at halogate.io/legal/subprocessors
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                          <span className="text-[#A0B1C0]">
                            30 days advance notice before engaging new sub-processors
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                          <span className="text-[#A0B1C0]">
                            14-day objection period for customers to raise concerns
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                          <span className="text-[#A0B1C0]">
                            All sub-processors bound by GDPR-compliant Data Processing Agreements
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                          <span className="text-[#A0B1C0]">
                            Standard Contractual Clauses for international transfers
                          </span>{" "}
                        </li>{" "}
                      </ul>{" "}
                    </div>{" "}
                    <div className="pt-4 border-t border-[#2D3F54]">
                      {" "}
                      <h4 className="font-semibold mb-2 text-[#E8EEF2]">Objection Process</h4>{" "}
                      <p className="text-sm text-[#A0B1C0] mb-4">
                        {" "}
                        If you object to the use of a new sub-processor based on data protection
                        concerns:
                      </p>{" "}
                      <ol className="space-y-2 text-sm list-decimal list-inside text-[#A0B1C0]">
                        {" "}
                        <li>
                          Submit your objection in writing to{" "}
                          <a
                            href="mailto:privacy@halogate.io"
                            className="text-[#64FFDA] hover:underline"
                            data-testid="link-objection-email"
                          >
                            privacy@halogate.io
                          </a>{" "}
                          within 14 days
                        </li>{" "}
                        <li>Provide specific data protection concerns in your objection</li>{" "}
                        <li>Our legal team will respond within 2 business days</li>{" "}
                        <li>
                          If we cannot resolve your concerns, you may terminate affected services
                          without penalty
                        </li>{" "}
                      </ol>{" "}
                    </div>{" "}
                    <div className="pt-4 border-t border-[#2D3F54]">
                      {" "}
                      <h4 className="font-semibold mb-2 text-[#E8EEF2]">
                        Sub-Processor Security Requirements
                      </h4>{" "}
                      <p className="text-sm text-[#A0B1C0]">
                        {" "}
                        All sub-processors must meet minimum security requirements including:
                      </p>{" "}
                      <ul className="space-y-1 text-sm mt-2 text-[#A0B1C0]">
                        {" "}
                        <li>• Data encryption in transit (TLS 1.2+) and at rest (AES-256)</li>{" "}
                        <li>• SOC 2 Type II or ISO 27001 certification (or equivalent)</li>{" "}
                        <li>• GDPR-compliant Data Processing Agreement</li>{" "}
                        <li>• Regular security audits and vulnerability assessments</li>{" "}
                        <li>• Incident response and breach notification procedures</li>{" "}
                        <li>• Data retention and deletion capabilities</li>{" "}
                      </ul>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-[#E8EEF2]">Contact Information</CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-2 text-sm">
                    {" "}
                    <p className="text-[#A0B1C0]">
                      <strong className="text-[#E8EEF2]">Data Protection Officer:</strong>{" "}
                      <a
                        href="mailto:dpo@halogate.io"
                        className="text-[#64FFDA] hover:underline"
                        data-testid="link-dpo-email"
                      >
                        dpo@halogate.io
                      </a>
                    </p>{" "}
                    <p className="text-[#A0B1C0]">
                      <strong className="text-[#E8EEF2]">Legal Inquiries:</strong>{" "}
                      <a
                        href="mailto:legal@halogate.io"
                        className="text-[#64FFDA] hover:underline"
                        data-testid="link-legal-email"
                      >
                        legal@halogate.io
                      </a>
                    </p>{" "}
                    <p className="text-[#A0B1C0]">
                      <strong className="text-[#E8EEF2]">Security Inquiries:</strong>{" "}
                      <a
                        href="mailto:security@halogate.io"
                        className="text-[#64FFDA] hover:underline"
                        data-testid="link-security-email"
                      >
                        security@halogate.io
                      </a>
                    </p>{" "}
                    <p className="pt-4 text-[#A0B1C0]">
                      {" "}
                      For questions about our sub-processor registry, data processing practices, or
                      to submit an objection, please contact{" "}
                      <a
                        href="mailto:privacy@halogate.io"
                        className="text-[#64FFDA] hover:underline"
                        data-testid="link-contact-email"
                      >
                        privacy@halogate.io
                      </a>{" "}
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </TabsContent>{" "}
            </Tabs>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
