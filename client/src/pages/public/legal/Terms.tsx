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
  FileText,
  Scale,
  CreditCard,
  Shield,
  Gavel,
  Users,
  Server,
  AlertTriangle,
  CheckCircle2,
  Lock,
  FileCheck,
  Ban,
  RefreshCw,
  Mail,
  Globe,
  BookOpen,
  Handshake,
} from "lucide-react";

export default function Terms() {
  const breadcrumbs = [{ label: "Legal" }, { label: "Terms of Service" }];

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
              <h1 className="text-4xl font-bold text-[#E8EEF2]"> Terms of Service</h1>{" "}
            </div>{" "}
            <p className="text-xl text-[#A0B1C0] mb-8">
              {" "}
              Clear terms, fair practices, and mutual respect for our compliance automation
              platform.
            </p>{" "}
            <div className="grid md:grid-cols-4 gap-4 mb-12">
              {" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <FileCheck className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-[#E8EEF2] text-sm">Fair Terms</div>{" "}
                      <div className="text-xs text-[#A0B1C0]">No hidden clauses</div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <CreditCard className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-[#E8EEF2] text-sm">
                        Transparent Pricing
                      </div>{" "}
                      <div className="text-xs text-[#A0B1C0]">30 days notice</div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Server className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-[#E8EEF2] text-sm">Your Data</div>{" "}
                      <div className="text-xs text-[#A0B1C0]">Export anytime</div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Lock className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-[#E8EEF2] text-sm">
                        Enterprise-Grade
                      </div>{" "}
                      <div className="text-xs text-[#A0B1C0]">99.9% uptime target</div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Accordion type="multiple" defaultValue={["acceptance"]} className="space-y-4">
              {" "}
              <AccordionItem
                value="acceptance"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-acceptance"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Handshake className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">1. Acceptance of Terms</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    {" "}
                    By accessing or using Halogate's enterprise compliance automation platform
                    ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you
                    are using the Service on behalf of an organization, you represent that you have
                    authority to bind that organization to these Terms.
                  </p>{" "}
                  <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <AlertTriangle className="h-5 w-5 text-amber-400" />{" "}
                      <span className="font-semibold text-amber-400">Important</span>{" "}
                    </div>{" "}
                    <p className="text-sm">
                      If you do not agree to these Terms, you may not access or use the Service.
                    </p>{" "}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="service"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-service"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Server className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">2. Description of Service</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    Halogate provides an enterprise compliance automation platform for regulated
                    industries, including:
                  </p>{" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {" "}
                    {[
                      "Data Subject Access Request (DSAR) management",
                      "Cryptographic key management and data minimization",
                      "Data inventory and classification tools",
                      "Privacy impact assessment workflows",
                      "Compliance training and certification",
                      "Policy management and documentation",
                      "Incident response and breach notification",
                      "Audit logging and SOC 2 preparation",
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
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="account"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-account"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Users className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">3. Account Registration</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    To use the Service, you must register for an account and provide accurate
                    information. You are responsible for:
                  </p>{" "}
                  <ul className="space-y-2">
                    {" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Maintaining the confidentiality of your account credentials</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>All activities that occur under your account</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />
                      <span>Notifying us immediately of any unauthorized use</span>
                    </li>{" "}
                  </ul>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="pricing"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-pricing"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <CreditCard className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">4. Pricing and Payment</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    Subscription fees are based on your selected plan and are billed in advance. We
                    will provide at least 30 days' notice before any price changes.
                  </p>{" "}
                  <div className="mt-4 p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                    {" "}
                    <h4 className="font-medium text-[#E8EEF2] mb-2 flex items-center gap-2">
                      {" "}
                      <RefreshCw className="h-4 w-4 text-[#64FFDA]" /> Refund Policy
                    </h4>{" "}
                    <ul className="space-y-2 text-sm">
                      {" "}
                      <li className="flex items-start gap-2">
                        {" "}
                        <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                        <span>
                          <strong>14-day money-back guarantee</strong> on first annual contract
                          purchase from date of subscription
                        </span>{" "}
                      </li>{" "}
                      <li className="flex items-start gap-2">
                        {" "}
                        <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                        <span>
                          <strong>Monthly subscriptions</strong> can be cancelled anytime with no
                          penalty; cancellation takes effect at end of current billing period
                        </span>{" "}
                      </li>{" "}
                      <li className="flex items-start gap-2">
                        {" "}
                        <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                        <span>
                          No refunds after 14-day window, but you may cancel and will not be charged
                          for subsequent periods
                        </span>{" "}
                      </li>{" "}
                      <li className="flex items-start gap-2">
                        {" "}
                        <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                        <span>
                          For refund requests, contact{" "}
                          <a
                            href="mailto:billing@halogate.io"
                            className="text-[#64FFDA] hover:underline"
                            data-testid="link-email-billing-refund"
                          >
                            billing@halogate.io
                          </a>{" "}
                          with your subscription details
                        </span>{" "}
                      </li>{" "}
                      <li className="flex items-start gap-2">
                        {" "}
                        <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                        <span>
                          Refunds processed within 5-7 business days to original payment method
                        </span>{" "}
                      </li>{" "}
                    </ul>{" "}
                  </div>{" "}
                  <div className="mt-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    {" "}
                    <h4 className="font-medium text-blue-400 mb-2 flex items-center gap-2">
                      {" "}
                      <Globe className="h-4 w-4" /> AWS Marketplace Subscriptions
                    </h4>{" "}
                    <p className="text-sm">
                      {" "}
                      For subscriptions purchased through AWS Marketplace, billing and subscription
                      management are handled by AWS. AWS Marketplace Terms and Conditions apply to
                      payment processing. Refund requests for AWS Marketplace subscriptions should
                      be submitted through AWS Marketplace support.
                    </p>{" "}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="data"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-data"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <FileText className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">5. Your Data</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    You retain all rights to your data. We process your data only to provide the
                    Service and as described in our Privacy Policy. You may export your data at any
                    time, and we will provide your data within 7 business days of a written request
                    upon termination.
                  </p>{" "}
                  <div className="mt-4 p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                    {" "}
                    <h4 className="font-medium text-[#E8EEF2] mb-2">
                      Data Retention After Termination
                    </h4>{" "}
                    <p className="text-sm">
                      Upon termination, customer data is retained for 90 days for retrieval, then
                      securely deleted. You may request immediate deletion by contacting{" "}
                      <a
                        href="mailto:privacy@halogate.io"
                        className="text-[#64FFDA] hover:underline"
                        data-testid="link-email-privacy-deletion"
                      >
                        privacy@halogate.io
                      </a>
                      . Audit logs are retained for 7 years to comply with regulatory requirements.
                    </p>{" "}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="ip"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-ip"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <BookOpen className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">6. Intellectual Property</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p>
                    The Service and its original content, features, and functionality are owned by
                    Halogate and are protected by international copyright, trademark, and other
                    intellectual property laws. You may not copy, modify, or distribute any part of
                    the Service without our prior written consent.
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="sla"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-sla"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Server className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">7. Service Level Agreement</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    We commit to maintaining high platform availability and responsive support.
                    Service level commitments vary by subscription tier:
                  </p>{" "}
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    {" "}
                    <Card className="bg-[#0D1117] border-[#2D3F54]">
                      {" "}
                      <CardContent className="p-4">
                        {" "}
                        <h4 className="font-medium text-[#E8EEF2] mb-2">Uptime Commitment</h4>{" "}
                        <ul className="text-sm space-y-1">
                          {" "}
                          <li>Pro: 99.5% monthly uptime</li>{" "}
                          <li>Enterprise: 99.9% monthly uptime</li>{" "}
                          <li>Enterprise Plus: 99.95% monthly uptime</li>{" "}
                        </ul>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    <Card className="bg-[#0D1117] border-[#2D3F54]">
                      {" "}
                      <CardContent className="p-4">
                        {" "}
                        <h4 className="font-medium text-[#E8EEF2] mb-2">Support Response</h4>{" "}
                        <ul className="text-sm space-y-1">
                          {" "}
                          <li>Critical: 2-4 hours</li> <li>High: 4-8 hours</li>{" "}
                          <li>Medium: 24 hours</li>{" "}
                        </ul>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                  </div>{" "}
                  <p className="text-sm">
                    {" "}
                    For detailed SLA terms, including service credits and exclusions, see our{" "}
                    <a
                      href="/sla"
                      className="text-[#64FFDA] hover:underline"
                      data-testid="link-sla"
                    >
                      Service Level Agreement
                    </a>
                    .
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="liability"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-liability"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Scale className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">8. Limitation of Liability</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p>
                    To the maximum extent permitted by law, Halogate shall not be liable for any
                    indirect, incidental, special, consequential, or punitive damages. Our total
                    liability shall not exceed the amount paid by you in the twelve months preceding
                    the claim.
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="termination"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-termination"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Ban className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">9. Termination</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p>
                    Either party may terminate this agreement with 30 days' written notice. Upon
                    termination, your access to the Service will cease, and we will provide your
                    data export within 7 business days of request. Sections regarding intellectual
                    property, limitation of liability, and governing law survive termination.
                  </p>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="general"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger
                  className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4"
                  data-testid="accordion-general"
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Gavel className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">10. General Provisions</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <div className="grid md:grid-cols-2 gap-4">
                    {" "}
                    <div>
                      {" "}
                      <h4 className="font-medium text-[#E8EEF2] mb-2">Governing Law</h4>{" "}
                      <p className="text-sm">
                        These Terms are governed by the laws of the State of Texas, USA, without
                        regard to conflict of law principles. Any disputes shall be resolved through
                        binding arbitration.
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium text-[#E8EEF2] mb-2">Entire Agreement</h4>{" "}
                      <p className="text-sm">
                        These Terms constitute the entire agreement between you and Halogate
                        regarding the Service. If any provision is found unenforceable, the
                        remaining provisions remain in effect.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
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
                    <span className="font-semibold">11. Contact</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">For questions about these Terms, please contact us:</p>{" "}
                  <Card className="bg-[#0D1117] border-[#2D3F54]">
                    {" "}
                    <CardContent className="p-4">
                      {" "}
                      <div className="font-medium text-[#E8EEF2] mb-2">
                        Halogate Support Team
                      </div>{" "}
                      <p className="text-sm">
                        Email:{" "}
                        <a
                          href="mailto:legal@halogate.io"
                          className="text-[#64FFDA] hover:underline"
                          data-testid="link-email-legal-contact"
                        >
                          legal@halogate.io
                        </a>
                      </p>{" "}
                      <p className="text-sm mt-2">Dallas, TX 75228, United States</p>{" "}
                      <p className="text-sm mt-2 text-[#64FFDA]">
                        Governing Law: State of Texas, USA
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
