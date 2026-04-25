import { PublicLayout } from "@/components/public/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowLeft,
  Shield,
  Eye,
  Lock,
  Database,
  Globe,
  FileText,
  Cookie,
  Users,
  RefreshCw,
  Mail,
  CheckCircle2,
  Server,
  Key,
  UserCheck,
  Heart,
} from "lucide-react";

export default function PrivacyPolicy() {
  const breadcrumbs = [{ label: "Legal" }, { label: "Privacy Policy" }];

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
              Last Updated: April 2026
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
              <h1 className="text-4xl font-bold text-[#E8EEF2]"> Privacy Policy</h1>{" "}
            </div>{" "}
            <p className="text-xl text-[#A0B1C0] mb-8">
              {" "}
              We practice what we preach. Your privacy is protected with the same rigor we help you
              apply to your users.
            </p>{" "}
            <div className="grid md:grid-cols-4 gap-4 mb-12">
              {" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4 text-center">
                  {" "}
                  <Shield className="h-6 w-6 text-[#64FFDA] mx-auto mb-2" />{" "}
                  <div className="font-medium text-[#E8EEF2] text-sm">GDPR Compliant</div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4 text-center">
                  {" "}
                  <Lock className="h-6 w-6 text-[#64FFDA] mx-auto mb-2" />{" "}
                  <div className="font-medium text-[#E8EEF2] text-sm">Encrypted Data</div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4 text-center">
                  {" "}
                  <UserCheck className="h-6 w-6 text-[#64FFDA] mx-auto mb-2" />{" "}
                  <div className="font-medium text-[#E8EEF2] text-sm">Your Rights</div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4 text-center">
                  {" "}
                  <Globe className="h-6 w-6 text-[#64FFDA] mx-auto mb-2" />{" "}
                  <div className="font-medium text-[#E8EEF2] text-sm">Data Residency</div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Accordion type="multiple" defaultValue={["introduction"]} className="space-y-4">
              {" "}
              <AccordionItem
                value="introduction"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-introduction"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <FileText className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">1. Introduction</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    {" "}
                    Halogate ("we", "our", or "us") is committed to protecting your privacy. This
                    Privacy Policy explains how we collect, use, disclose, and safeguard your
                    information when you use our enterprise privacy compliance platform.
                  </p>{" "}
                  <p>
                    {" "}
                    We process personal data as both a data controller (for our own business
                    operations) and as a data processor (on behalf of our customers for their
                    compliance programs).
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="collection"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-collection"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Database className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">2. Data Collection</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    We collect information you provide directly, including:
                  </p>{" "}
                  <div className="grid md:grid-cols-2 gap-3 mb-4">
                    {" "}
                    {[
                      "Account information (name, email, organization)",
                      "Billing and payment information",
                      "Communications and support requests",
                      "Usage data and platform interactions",
                      "Device and browser information",
                      "IP addresses and access logs",
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 p-3 rounded-lg bg-[#0D1117]/50"
                      >
                        {" "}
                        <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                        <span className="text-sm">{item}</span>{" "}
                      </div>
                    ))}
                  </div>{" "}
                  <p className="text-sm">
                    {" "}
                    Customer data processed on behalf of our customers remains under their control
                    and is subject to their privacy policies.
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="usage"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-usage"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Server className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">3. Data Usage</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">We use your information to:</p>{" "}
                  <ul className="space-y-2">
                    {" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Provide and maintain the Service</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Process transactions and send related information</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Send administrative and promotional communications</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Respond to support requests and inquiries</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Improve and optimize our platform</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Comply with legal obligations</span>
                    </li>{" "}
                  </ul>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="retention"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-retention"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <RefreshCw className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">4. Data Retention</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    {" "}
                    We retain your personal data only for as long as necessary to fulfill the
                    purposes for which it was collected, including to satisfy legal, accounting, or
                    reporting requirements.
                  </p>{" "}
                  <div className="grid md:grid-cols-2 gap-4">
                    {" "}
                    <Card className="bg-[#0D1117] border-[#2D3F54]">
                      {" "}
                      <CardContent className="p-4">
                        {" "}
                        <h4 className="font-medium text-[#E8EEF2] mb-2">Account Data</h4>{" "}
                        <p className="text-sm">
                          Retained while your account is active, plus 30 days after deletion request
                        </p>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    <Card className="bg-[#0D1117] border-[#2D3F54]">
                      {" "}
                      <CardContent className="p-4">
                        {" "}
                        <h4 className="font-medium text-[#E8EEF2] mb-2">Audit Logs</h4>{" "}
                        <p className="text-sm">7 years for compliance purposes</p>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="security"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-security"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Lock className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">5. Security</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    We implement enterprise-grade security measures including:
                  </p>{" "}
                  <div className="grid md:grid-cols-2 gap-3">
                    {" "}
                    {[
                      "AES-256 encryption at rest and in transit",
                      "Multi-tenant data isolation",
                      "Role-based access controls",
                      "Regular security audits and penetration testing",
                      "24/7 infrastructure monitoring",
                      "Incident response procedures",
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 p-3 rounded-lg bg-[#0D1117]/50"
                      >
                        {" "}
                        <Key className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                        <span className="text-sm">{item}</span>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="rights"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-rights"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <UserCheck className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">6. Your Rights</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    Depending on your location, you may have the right to:
                  </p>{" "}
                  <ul className="space-y-2 mb-4">
                    {" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>
                        <strong>Access</strong> - Request a copy of your personal data
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>
                        <strong>Rectification</strong> - Request correction of inaccurate data
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>
                        <strong>Erasure</strong> - Request deletion of your personal data
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>
                        <strong>Portability</strong> - Receive your data in a structured format
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>
                        <strong>Objection</strong> - Object to certain processing activities
                      </span>
                    </li>{" "}
                  </ul>{" "}
                  <p className="text-sm">
                    {" "}
                    To exercise these rights, submit a request through our{" "}
                    <a
                      href="/dsar-portal"
                      className="text-[#64FFDA] hover:underline"
                      data-testid="link-dsar-portal"
                    >
                      DSAR Portal
                    </a>{" "}
                    or email{" "}
                    <a
                      href="mailto:dpo@halogate.io"
                      className="text-[#64FFDA] hover:underline"
                      data-testid="link-email-support-rights"
                    >
                      dpo@halogate.io
                    </a>
                    .
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="transfers"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-transfers"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Globe className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">7. International Transfers</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    {" "}
                    We may transfer data to countries outside your jurisdiction. When we do, we
                    ensure adequate safeguards through:
                  </p>{" "}
                  <ul className="space-y-2">
                    {" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Standard Contractual Clauses (SCCs)</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Data Processing Agreements with subprocessors</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Data residency options for enterprise customers</span>
                    </li>{" "}
                  </ul>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="third-party"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-third-party"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Users className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">8. Third Parties</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    {" "}
                    We share data with third parties only as necessary to provide our services. All
                    subprocessors are bound by data processing agreements. See our{" "}
                    <a
                      href="/subprocessors"
                      className="text-[#64FFDA] hover:underline"
                      data-testid="link-subprocessors"
                    >
                      Subprocessors page
                    </a>{" "}
                    for a complete list.
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="cookies"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-cookies"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Cookie className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">9. Cookies</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p>
                    {" "}
                    We use minimal, privacy-respecting cookies. For details, see our{" "}
                    <a
                      href="/cookie-policy"
                      className="text-[#64FFDA] hover:underline"
                      data-testid="link-cookie-policy"
                    >
                      Cookie Policy
                    </a>
                    .
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="children"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-children"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Heart className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">10. Children's Privacy</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p>
                    {" "}
                    Our Service is not intended for individuals under 18. We do not knowingly
                    collect personal information from children. If you believe we have collected
                    data from a minor, please contact us immediately.
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="changes"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-changes"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <RefreshCw className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">11. Policy Updates</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p>
                    {" "}
                    We may update this Privacy Policy periodically. We will notify you of material
                    changes via email or platform notification at least 30 days before they take
                    effect. Continued use of the Service after changes constitutes acceptance.
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="contact"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-contact"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Mail className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">12. Contact Us</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">For privacy inquiries or to exercise your rights:</p>{" "}
                  <Card className="bg-[#0D1117] border-[#2D3F54]">
                    {" "}
                    <CardContent className="p-4">
                      {" "}
                      <div className="font-medium text-[#E8EEF2] mb-2">
                        Halogate Privacy Team
                      </div>{" "}
                      <p className="text-sm">
                        Email:{" "}
                        <a
                          href="mailto:dpo@halogate.io"
                          className="text-[#64FFDA] hover:underline"
                          data-testid="link-email-support-contact"
                        >
                          dpo@halogate.io
                        </a>
                      </p>{" "}
                      <p className="text-sm mt-2">
                        {" "}
                        Or submit a request through our{" "}
                        <a
                          href="/dsar-portal"
                          className="text-[#64FFDA] hover:underline"
                          data-testid="link-dsar-portal-contact"
                        >
                          Privacy Request Portal
                        </a>{" "}
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
            </Accordion>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
