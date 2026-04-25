import { PublicLayout } from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "wouter";
import {
  ArrowLeft,
  FileText,
  Scale,
  Shield,
  Users,
  Server,
  Clock,
  CheckCircle2,
  Zap,
  Lock,
  FileCheck,
  HelpCircle,
  Building2,
  Bot,
  Download,
  Handshake,
  Settings,
  AlertTriangle,
  Mail,
} from "lucide-react";

export default function LicensingFAQ() {
  const breadcrumbs = [{ label: "Legal" }, { label: "Licensing FAQ" }];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="min-h-screen bg-[#0d1117]">
        {" "}
        <section className="py-20 px-4 sm:px-6">
          {" "}
          <div className="max-w-5xl mx-auto text-center">
            {" "}
            <div className="inline-flex items-center gap-3 mb-8">
              {" "}
              <div className="p-3 rounded-2xl bg-[#64FFDA]/15 border border-[#64FFDA]/30">
                {" "}
                <HelpCircle className="h-8 w-8 text-[#64FFDA]" />{" "}
              </div>{" "}
              <Badge className="bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
                {" "}
                Last Updated: April 2026
              </Badge>{" "}
            </div>{" "}
            <div className="flex items-center justify-center gap-4 mb-6">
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
              <h1 className="text-4xl md:text-5xl font-bold text-[#E8EEF2]"> Licensing FAQ</h1>{" "}
            </div>{" "}
            <p className="text-sm text-[#64FFDA] font-semibold mb-6 uppercase tracking-wider">
              {" "}
              Common Questions for Sales Conversations
            </p>{" "}
            <p className="text-xl text-[#A0B1C0] max-w-3xl mx-auto mb-10 leading-relaxed">
              {" "}
              Clear answers to licensing, ownership, and partnership questions to help close deals
              with confidence.
            </p>{" "}
            <div className="flex flex-wrap justify-center gap-4">
              {" "}
              <Badge className="bg-[#64FFDA]/20 text-[#64FFDA] border-[#64FFDA]/30 px-5 py-2.5 font-semibold">
                {" "}
                <Shield className="h-5 w-5 mr-2" /> Customer-Owned Data
              </Badge>{" "}
              <Badge className="bg-[#64FFDA]/20 text-[#64FFDA] border-[#64FFDA]/30 px-5 py-2.5 font-semibold">
                {" "}
                <FileCheck className="h-5 w-5 mr-2" /> Clear IP Rights
              </Badge>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-7xl mx-auto">
            {" "}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
              {" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="p-3 rounded-lg bg-[#64FFDA]/10">
                      {" "}
                      <Users className="h-6 w-6 text-[#64FFDA]" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h3 className="font-semibold text-[#64FFDA] mb-1">
                        {" "}
                        Customer Ownership
                      </h3>{" "}
                      <p className="text-sm text-[#A0B1C0]">
                        {" "}
                        Customers own their data and all outputs generated from it.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="p-3 rounded-lg bg-[#64FFDA]/10">
                      {" "}
                      <Server className="h-6 w-6 text-[#64FFDA]" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h3 className="font-semibold text-[#64FFDA] mb-1"> Platform IP</h3>{" "}
                      <p className="text-sm text-[#A0B1C0]">
                        {" "}
                        Halogate retains ownership of software, models, and templates.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="p-3 rounded-lg bg-[#64FFDA]/10">
                      {" "}
                      <Download className="h-6 w-6 text-[#64FFDA]" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h3 className="font-semibold text-[#64FFDA] mb-1"> Portable Outputs</h3>{" "}
                      <p className="text-sm text-[#A0B1C0]">
                        {" "}
                        30-day export window after termination in standard formats.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="p-3 rounded-lg bg-[#64FFDA]/10">
                      {" "}
                      <Handshake className="h-6 w-6 text-[#64FFDA]" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h3 className="font-semibold text-[#64FFDA] mb-1"> Partner Programs</h3>{" "}
                      <p className="text-sm text-[#A0B1C0]">
                        {" "}
                        15-30% bounty and 2-5% residual commissions available.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <div className="max-w-4xl mx-auto">
              {" "}
              <Accordion type="single" collapsible className="space-y-4">
                {" "}
                <AccordionItem
                  value="customer-owns"
                  className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
                >
                  {" "}
                  <AccordionTrigger
                    className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-6"
                    data-testid="accordion-customer-owns"
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-lg bg-[#64FFDA]/10">
                        {" "}
                        <Users className="h-5 w-5 text-[#64FFDA]" />{" "}
                      </div>{" "}
                      <span className="text-lg font-semibold">
                        What does the customer own?
                      </span>{" "}
                    </div>
                  </AccordionTrigger>{" "}
                  <AccordionContent className="text-[#A0B1C0] pb-6">
                    {" "}
                    <div className="space-y-4 pl-12">
                      {" "}
                      <p className="text-[#A0B1C0] font-medium mb-4">
                        {" "}
                        Customers retain full ownership of the following:
                      </p>{" "}
                      <ul className="space-y-3">
                        {" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">All data they submit</strong> —
                            Customer data remains their property at all times
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">
                              Reports, assessments, and policies
                            </strong>{" "}
                            — All documents generated using their data
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">AI-generated content</strong> — Any
                            content created specifically for the customer
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">Cryptographic attestations</strong> —
                            All compliance attestations and verification records
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">Exports and audit packages</strong> —
                            Complete ownership of all exported materials
                          </span>{" "}
                        </li>{" "}
                      </ul>{" "}
                    </div>{" "}
                  </AccordionContent>{" "}
                </AccordionItem>{" "}
                <AccordionItem
                  value="halogate-owns"
                  className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
                >
                  {" "}
                  <AccordionTrigger
                    className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-6"
                    data-testid="accordion-halogate-owns"
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-lg bg-[#64FFDA]/10">
                        {" "}
                        <Server className="h-5 w-5 text-[#64FFDA]" />{" "}
                      </div>{" "}
                      <span className="text-lg font-semibold">What does Halogate own?</span>{" "}
                    </div>
                  </AccordionTrigger>{" "}
                  <AccordionContent className="text-[#A0B1C0] pb-6">
                    {" "}
                    <div className="space-y-4 pl-12">
                      {" "}
                      <p className="text-[#A0B1C0] font-medium mb-4">
                        {" "}
                        Halogate retains intellectual property rights over:
                      </p>{" "}
                      <ul className="space-y-3">
                        {" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <Lock className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">
                              Platform software and algorithms
                            </strong>{" "}
                            — The underlying technology and codebase
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <Lock className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">Original templates</strong> — Base
                            templates before customer customization
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <Lock className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">AI models and training data</strong>{" "}
                            — Our proprietary machine learning assets
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <Lock className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">
                              Aggregated/anonymized benchmarks
                            </strong>{" "}
                            — Industry insights derived from anonymized data
                          </span>{" "}
                        </li>{" "}
                      </ul>{" "}
                    </div>{" "}
                  </AccordionContent>{" "}
                </AccordionItem>{" "}
                <AccordionItem
                  value="after-cancellation"
                  className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
                >
                  {" "}
                  <AccordionTrigger
                    className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-6"
                    data-testid="accordion-after-cancellation"
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-lg bg-[#64FFDA]/10">
                        {" "}
                        <Clock className="h-5 w-5 text-[#64FFDA]" />{" "}
                      </div>{" "}
                      <span className="text-lg font-semibold">
                        Can customers use deliverables after cancellation?
                      </span>{" "}
                    </div>
                  </AccordionTrigger>{" "}
                  <AccordionContent className="text-[#A0B1C0] pb-6">
                    {" "}
                    <div className="space-y-4 pl-12">
                      {" "}
                      <div className="bg-[#64FFDA]/10 border border-[#64FFDA]/30 rounded-lg p-4 mb-4">
                        {" "}
                        <p className="text-[#64FFDA] font-semibold flex items-center gap-2">
                          {" "}
                          <CheckCircle2 className="h-5 w-5" /> Yes, customers own their outputs
                          permanently
                        </p>{" "}
                      </div>{" "}
                      <ul className="space-y-3">
                        {" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <FileCheck className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">Permanent ownership</strong> — All
                            generated deliverables remain customer property forever
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <Clock className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">30-day export window</strong> — Full
                            access to export all data after termination
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <Download className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">Standard formats</strong> — Exports
                            available in PDF, CSV, and JSON formats
                          </span>{" "}
                        </li>{" "}
                      </ul>{" "}
                    </div>{" "}
                  </AccordionContent>{" "}
                </AccordionItem>{" "}
                <AccordionItem
                  value="ai-content"
                  className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
                >
                  {" "}
                  <AccordionTrigger
                    className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-6"
                    data-testid="accordion-ai-content"
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-lg bg-[#64FFDA]/10">
                        {" "}
                        <Bot className="h-5 w-5 text-[#64FFDA]" />{" "}
                      </div>{" "}
                      <span className="text-lg font-semibold">
                        What about AI-generated content?
                      </span>{" "}
                    </div>
                  </AccordionTrigger>{" "}
                  <AccordionContent className="text-[#A0B1C0] pb-6">
                    {" "}
                    <div className="space-y-4 pl-12">
                      {" "}
                      <p className="text-[#A0B1C0] font-medium mb-4">
                        {" "}
                        Our AI policy is customer-friendly and straightforward:
                      </p>{" "}
                      <ul className="space-y-3">
                        {" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">Customer ownership</strong> — Once AI
                            content is generated for a customer, they own it completely
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">No restrictions</strong> — Customers
                            can use AI-generated content however they see fit
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <span>
                            <strong className="text-[#E8EEF2]">Zero rights retained</strong> —
                            Halogate retains no rights to customer-specific AI outputs
                          </span>{" "}
                        </li>{" "}
                      </ul>{" "}
                    </div>{" "}
                  </AccordionContent>{" "}
                </AccordionItem>{" "}
                <AccordionItem
                  value="tier-triggers"
                  className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
                >
                  {" "}
                  <AccordionTrigger
                    className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-6"
                    data-testid="accordion-tier-triggers"
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-lg bg-[#64FFDA]/10">
                        {" "}
                        <Zap className="h-5 w-5 text-[#64FFDA]" />{" "}
                      </div>{" "}
                      <span className="text-lg font-semibold">Tier Upgrade Triggers</span>{" "}
                    </div>
                  </AccordionTrigger>{" "}
                  <AccordionContent className="text-[#A0B1C0] pb-6">
                    {" "}
                    <div className="pl-12">
                      {" "}
                      <p className="text-[#A0B1C0] font-medium mb-4">
                        {" "}
                        Understanding what triggers tier upgrades:
                      </p>{" "}
                      <div className="rounded-lg border border-[#2D3F54] overflow-hidden">
                        {" "}
                        <Table>
                          {" "}
                          <TableHeader className="bg-[#0D1117]">
                            {" "}
                            <TableRow className="border-[#2D3F54]">
                              {" "}
                              <TableHead className="text-[#64FFDA] font-semibold">
                                Feature
                              </TableHead>{" "}
                              <TableHead className="text-[#64FFDA] font-semibold">
                                Limit Type
                              </TableHead>{" "}
                              <TableHead className="text-[#64FFDA] font-semibold">
                                Behavior
                              </TableHead>{" "}
                            </TableRow>{" "}
                          </TableHeader>{" "}
                          <TableBody>
                            {" "}
                            <TableRow className="border-[#2D3F54]">
                              {" "}
                              <TableCell className="text-[#E8EEF2] font-medium">
                                Regulations
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                                  Hard Limit
                                </Badge>{" "}
                              </TableCell>{" "}
                              <TableCell className="text-[#A0B1C0]">
                                Must upgrade to add more regulations
                              </TableCell>{" "}
                            </TableRow>{" "}
                            <TableRow className="border-[#2D3F54]">
                              {" "}
                              <TableCell className="text-[#E8EEF2] font-medium">
                                Integrations
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                                  Hard Limit
                                </Badge>{" "}
                              </TableCell>{" "}
                              <TableCell className="text-[#A0B1C0]">
                                Must upgrade to add more integrations
                              </TableCell>{" "}
                            </TableRow>{" "}
                            <TableRow className="border-[#2D3F54]">
                              {" "}
                              <TableCell className="text-[#E8EEF2] font-medium">
                                DSARs
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                                  Soft Limit
                                </Badge>{" "}
                              </TableCell>{" "}
                              <TableCell className="text-[#A0B1C0]">
                                Overage pricing applies beyond limit
                              </TableCell>{" "}
                            </TableRow>{" "}
                            <TableRow className="border-[#2D3F54]">
                              {" "}
                              <TableCell className="text-[#E8EEF2] font-medium">
                                Users
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                                  Soft Limit
                                </Badge>{" "}
                              </TableCell>{" "}
                              <TableCell className="text-[#A0B1C0]">
                                Overage pricing applies beyond limit
                              </TableCell>{" "}
                            </TableRow>{" "}
                            <TableRow className="border-[#2D3F54]">
                              {" "}
                              <TableCell className="text-[#E8EEF2] font-medium">
                                AI Queries
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                                  Soft Limit
                                </Badge>{" "}
                              </TableCell>{" "}
                              <TableCell className="text-[#A0B1C0]">
                                Overage pricing applies beyond limit
                              </TableCell>{" "}
                            </TableRow>{" "}
                          </TableBody>{" "}
                        </Table>{" "}
                      </div>{" "}
                      <div className="mt-4 flex gap-4 text-sm">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                            Hard Limit
                          </Badge>{" "}
                          <span>Requires tier upgrade</span>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                            Soft Limit
                          </Badge>{" "}
                          <span>Overage pricing available</span>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </AccordionContent>{" "}
                </AccordionItem>{" "}
                <AccordionItem
                  value="partner-licensing"
                  className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
                >
                  {" "}
                  <AccordionTrigger
                    className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-6"
                    data-testid="accordion-partner-licensing"
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-lg bg-[#64FFDA]/10">
                        {" "}
                        <Handshake className="h-5 w-5 text-[#64FFDA]" />{" "}
                      </div>{" "}
                      <span className="text-lg font-semibold">Partner/Reseller Licensing</span>{" "}
                    </div>
                  </AccordionTrigger>{" "}
                  <AccordionContent className="text-[#A0B1C0] pb-6">
                    {" "}
                    <div className="space-y-4 pl-12">
                      {" "}
                      <p className="text-[#A0B1C0] font-medium mb-4">
                        {" "}
                        Partner program benefits and structure:
                      </p>{" "}
                      <ul className="space-y-3">
                        {" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <div>
                            {" "}
                            <strong className="text-[#E8EEF2]">Commission structure</strong>{" "}
                            <p className="text-sm mt-1">
                              15-30% bounty on initial deals, plus 2-5% residual on renewals
                            </p>{" "}
                          </div>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <div>
                            {" "}
                            <strong className="text-[#E8EEF2]">Partner portal access</strong>{" "}
                            <p className="text-sm mt-1">
                              Dedicated dashboard for deal registration, client management, and
                              performance tracking
                            </p>{" "}
                          </div>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] mt-0.5 shrink-0" />{" "}
                          <div>
                            {" "}
                            <strong className="text-[#E8EEF2]">White-label options</strong>{" "}
                            <p className="text-sm mt-1">
                              {" "}
                              <Badge className="bg-[#64FFDA]/20 text-[#64FFDA] border-[#64FFDA]/30 mr-2">
                                Platinum Only
                              </Badge>{" "}
                              Custom branding and domain options for top-tier partners
                            </p>{" "}
                          </div>{" "}
                        </li>{" "}
                      </ul>{" "}
                      <div className="mt-4 pt-4 border-t border-[#2D3F54]">
                        {" "}
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-[#64FFDA]/50 text-[#64FFDA] bg-transparent"
                          asChild
                        >
                          <a href="/partner-program" data-testid="link-partner-program">
                            {" "}
                            Learn more about the Partner Program
                          </a>
                        </Button>{" "}
                      </div>{" "}
                    </div>{" "}
                  </AccordionContent>{" "}
                </AccordionItem>{" "}
                <AccordionItem
                  value="enterprise-terms"
                  className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
                >
                  {" "}
                  <AccordionTrigger
                    className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-6"
                    data-testid="accordion-enterprise-terms"
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-lg bg-[#64FFDA]/10">
                        {" "}
                        <Building2 className="h-5 w-5 text-[#64FFDA]" />{" "}
                      </div>{" "}
                      <span className="text-lg font-semibold">Enterprise Custom Terms</span>{" "}
                    </div>
                  </AccordionTrigger>{" "}
                  <AccordionContent className="text-[#A0B1C0] pb-6">
                    {" "}
                    <div className="space-y-6 pl-12">
                      {" "}
                      <div>
                        {" "}
                        <h4 className="text-[#E8EEF2] font-semibold flex items-center gap-2 mb-3">
                          {" "}
                          <Settings className="h-5 w-5 text-[#64FFDA]" /> What's Negotiable
                        </h4>{" "}
                        <ul className="space-y-2">
                          {" "}
                          <li className="flex items-start gap-3">
                            {" "}
                            <CheckCircle2 className="h-5 w-5 text-green-400 mt-0.5 shrink-0" />{" "}
                            <span>
                              <strong className="text-[#E8EEF2]">Liability caps</strong> —
                              Adjustable based on contract value and risk profile
                            </span>{" "}
                          </li>{" "}
                          <li className="flex items-start gap-3">
                            {" "}
                            <CheckCircle2 className="h-5 w-5 text-green-400 mt-0.5 shrink-0" />{" "}
                            <span>
                              <strong className="text-[#E8EEF2]">SLAs</strong> — Custom uptime
                              guarantees, response times, and support tiers
                            </span>{" "}
                          </li>{" "}
                          <li className="flex items-start gap-3">
                            {" "}
                            <CheckCircle2 className="h-5 w-5 text-green-400 mt-0.5 shrink-0" />{" "}
                            <span>
                              <strong className="text-[#E8EEF2]">Data residency</strong> —
                              Region-specific data storage requirements
                            </span>{" "}
                          </li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      <div className="pt-4 border-t border-[#2D3F54]">
                        {" "}
                        <h4 className="text-[#E8EEF2] font-semibold flex items-center gap-2 mb-3">
                          {" "}
                          <AlertTriangle className="h-5 w-5 text-amber-400" /> What's Not Negotiable
                        </h4>{" "}
                        <ul className="space-y-2">
                          {" "}
                          <li className="flex items-start gap-3">
                            {" "}
                            <Shield className="h-5 w-5 text-amber-400 mt-0.5 shrink-0" />{" "}
                            <span>
                              <strong className="text-[#E8EEF2]">Security practices</strong> — Our
                              security standards are non-negotiable to protect all customers
                            </span>{" "}
                          </li>{" "}
                          <li className="flex items-start gap-3">
                            {" "}
                            <Lock className="h-5 w-5 text-amber-400 mt-0.5 shrink-0" />{" "}
                            <span>
                              <strong className="text-[#E8EEF2]">Core privacy commitments</strong> —
                              Fundamental privacy protections remain consistent
                            </span>{" "}
                          </li>{" "}
                        </ul>{" "}
                      </div>{" "}
                    </div>{" "}
                  </AccordionContent>{" "}
                </AccordionItem>{" "}
              </Accordion>{" "}
            </div>{" "}
            <div className="max-w-4xl mx-auto mt-12">
              {" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-8 text-center">
                  {" "}
                  <h3 className="text-2xl font-bold text-[#64FFDA] mb-4">
                    Need More Details?
                  </h3>{" "}
                  <p className="text-[#A0B1C0] mb-6">
                    {" "}
                    For specific licensing questions or custom enterprise agreements, our legal team
                    is here to help.
                  </p>{" "}
                  <div className="flex flex-wrap justify-center gap-4">
                    {" "}
                    <Button
                      className="bg-[#64FFDA] text-[#0A192F] font-semibold hover:bg-[#64FFDA]/90"
                      asChild
                    >
                      <a href="/terms" data-testid="button-full-terms">
                        {" "}
                        <Scale className="h-4 w-4 mr-2" /> View Full Terms
                      </a>
                    </Button>{" "}
                    <Button
                      variant="outline"
                      className="border-[#64FFDA]/50 text-[#64FFDA] bg-transparent font-semibold"
                      asChild
                    >
                      <a href="/request-demo" data-testid="button-request-demo">
                        {" "}
                        <FileText className="h-4 w-4 mr-2" /> Request Demo
                      </a>
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <div className="max-w-4xl mx-auto mt-8">
              {" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-center gap-3 mb-4">
                    {" "}
                    <Mail className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <h3 className="font-semibold text-[#E8EEF2]">Contact Us</h3>{" "}
                  </div>{" "}
                  <p className="text-[#A0B1C0] text-sm">
                    {" "}
                    For licensing inquiries, please contact us at{" "}
                    <a
                      href="mailto:sales@halogate.io"
                      className="text-[#64FFDA] hover:underline"
                      data-testid="link-email-support"
                    >
                      {" "}
                      sales@halogate.io
                    </a>{" "}
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
