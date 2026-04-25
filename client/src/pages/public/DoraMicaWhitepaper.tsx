import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  Shield,
  AlertTriangle,
  Users,
  Building2,
  Layers,
  Globe,
  DollarSign,
  BarChart3,
  BookOpen,
  Scale,
  Network,
  Lock,
  Server,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";

export default function DoraMicaWhitepaper() {
  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "DORA-MiCA Compliance Stack" },
      ]}
    >
      {" "}
      <article className="py-16 px-4 sm:px-6" data-testid="dora-mica-whitepaper-page">
        {" "}
        <div className="max-w-4xl mx-auto">
          {" "}
          <div className="mb-6">
            {" "}
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-back"
              asChild
              aria-label="Go back"
            >
              <Link href="/insights">
                {" "}
                <ArrowLeft className="h-5 w-5" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
          {/* Header */}
          <div className="mb-12">
            {" "}
            <div className="mb-6 flex flex-wrap items-center gap-3">
              {" "}
              <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                {" "}
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>{" "}
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                {" "}
                <Clock className="h-3 w-3" /> 25 min read
              </span>{" "}
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                {" "}
                <Calendar className="h-3 w-3" /> February 2026
              </span>{" "}
            </div>{" "}
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              {" "}
              The DORA-MiCA Compliance Stack: A Unified Framework for Crypto-Asset Service Providers
            </h1>{" "}
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4">
              {" "}
              Why running parallel compliance programs is a structural failure — and how to build
              one operating system that satisfies both regimes simultaneously
            </p>{" "}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mt-6">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {" "}
                  <strong className="text-gray-900 dark:text-white">Author:</strong> Geoffrey Madu,
                  Founder & CEO, Halogate
                </p>{" "}
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {" "}
                  <strong className="text-gray-900 dark:text-white">Contributor:</strong>{" "}
                  <a
                    href="https://www.linkedin.com/in/aamusategui"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                    data-testid="link-contributor-linkedin"
                  >
                    {" "}
                    Antonio Batalla
                  </a>{" "}
                  |{" "}
                  <a
                    href="https://www.linkedin.com/newsletters/legaltech-digital-businesses-7349087077604429825/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                    data-testid="link-contributor-newsletter"
                  >
                    {" "}
                    LegalTech & Digital Businesses Newsletter
                  </a>{" "}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          {/* Abstract Box */}
          <Card
            className="my-12 border-blue-500/30 bg-gradient-to-r from-blue-500/5 to-cyan-500/5"
            data-testid="card-abstract"
          >
            {" "}
            <CardContent className="py-8">
              {" "}
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
                Abstract
              </h2>{" "}
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                {" "}
                Every Crypto-Asset Service Provider (CASP) authorized under MiCA (Regulation (EU)
                2023/1114) is simultaneously subject to DORA (Regulation (EU) 2022/2554) as a
                "financial entity." In practice, this means dual regulatory obligations from day one
                of authorization — yet most firms are building two parallel compliance programs with
                approximately 60% overlap in governance documentation, vendor assessments, and
                incident response workflows.
              </p>{" "}
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                {" "}
                This whitepaper presents a five-layer regulatory integration framework that
                eliminates this duplication by building compliance from a common ICT governance
                foundation upward through operational resilience, third-party risk, CASP
                authorization, and cross-border market access. The framework reduces compliance
                overhead by 30-40% for mid-size CASPs while producing stronger regulatory outcomes
                by calibrating every control to the higher standard across both regimes.
              </p>{" "}
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {" "}
                We argue that the firms that treat regulation as configuration — rather than as
                organizational structure — will scale across markets without linearly scaling
                compliance headcount.
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          {/* Table of Contents */}
          <Card className="my-12 border-gray-200 dark:border-white/10" data-testid="card-toc">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h3 className="font-bold mb-4 text-gray-900 dark:text-white">
                Table of Contents
              </h3>{" "}
              <ol className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                {" "}
                <li className="flex gap-2">
                  <span className="font-mono">1.0</span>{" "}
                  <a href="#executive-summary" className="hover:text-blue-500">
                    Executive Summary
                  </a>
                </li>{" "}
                <li className="flex gap-2">
                  <span className="font-mono">2.0</span>{" "}
                  <a href="#regulatory-landscape" className="hover:text-blue-500">
                    The Regulatory Landscape: DORA and MiCA in Context
                  </a>
                </li>{" "}
                <li className="flex gap-2">
                  <span className="font-mono">3.0</span>{" "}
                  <a href="#double-layer-problem" className="hover:text-blue-500">
                    The "Double Layer" Problem: Why Parallel Programs Fail
                  </a>
                </li>{" "}
                <li className="flex gap-2">
                  <span className="font-mono">4.0</span>{" "}
                  <a href="#five-layer-stack" className="hover:text-blue-500">
                    The Five-Layer Regulatory Integration Stack
                  </a>
                </li>{" "}
                <li className="flex gap-2">
                  <span className="font-mono">5.0</span>{" "}
                  <a href="#implementation-guide" className="hover:text-blue-500">
                    Layer-by-Layer Implementation Guide
                  </a>
                </li>{" "}
                <li className="flex gap-2">
                  <span className="font-mono">6.0</span>{" "}
                  <a href="#organizational-model" className="hover:text-blue-500">
                    The Organizational Model: Functions Over Regulations
                  </a>
                </li>{" "}
                <li className="flex gap-2">
                  <span className="font-mono">7.0</span>{" "}
                  <a href="#cross-border" className="hover:text-blue-500">
                    Cross-Border Portability Analysis
                  </a>
                </li>{" "}
                <li className="flex gap-2">
                  <span className="font-mono">8.0</span>{" "}
                  <a href="#roadmap-cost" className="hover:text-blue-500">
                    Implementation Roadmap & Cost Analysis
                  </a>
                </li>{" "}
                <li className="flex gap-2">
                  <span className="font-mono">9.0</span>{" "}
                  <a href="#conclusion" className="hover:text-blue-500">
                    Conclusion & Recommendations
                  </a>
                </li>{" "}
              </ol>{" "}
            </CardContent>{" "}
          </Card>{" "}
          {/* Quick CTA */}
          <div className="mb-12 p-6 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
            {" "}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {" "}
              <div>
                {" "}
                <p className="font-semibold">See the unified compliance framework in action</p>{" "}
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Explore how Halogate automates DORA-MiCA integration
                </p>{" "}
              </div>{" "}
              <Button
                className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white border-0"
                data-testid="button-cta-demo-top"
                asChild
              >
                <Link href="/request-demo">
                  {" "}
                  Request a Demo
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
          <Separator className="my-12 bg-gray-200 dark:bg-white/10" /> {/* Content */}
          <div className="prose prose-lg dark:prose-invert max-w-none">
            {" "}
            {/* Section 1: Executive Summary */}
            <div id="executive-summary">
              {" "}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                {" "}
                <span className="text-blue-500">1.0</span> Executive Summary
              </h2>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {" "}
                The European Union has constructed two regulatory pillars that apply simultaneously
                to every digital asset service provider operating within its borders. MiCA
                (Regulation (EU) 2023/1114) establishes the authorization, conduct, and consumer
                protection framework for CASPs. DORA (Regulation (EU) 2022/2554) imposes ICT risk
                management, incident reporting, resilience testing, and third-party risk
                requirements on all financial entities — a category that explicitly includes
                authorized CASPs.
              </p>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {" "}
                The result is a compliance environment where every CASP must satisfy both regimes
                from day one of authorization. Yet the overwhelming majority of firms are building
                two separate compliance programs — one "MiCA team" focused on authorization and
                conduct, and one "DORA team" focused on ICT risk and resilience. This approach
                duplicates approximately 60% of governance documentation, creates parallel vendor
                assessment frameworks, and produces redundant incident response workflows.
              </p>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {" "}
                For mid-size CASPs, this duplication translates to 30-40% excess compliance overhead
                — measured in headcount, legal costs, and operational complexity. More critically,
                parallel programs create governance gaps at the seams: when the MiCA team and the
                DORA team both assume the other is handling a cross-cutting requirement, neither
                does.
              </p>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {" "}
                This whitepaper introduces the five-layer regulatory integration stack — a unified
                framework that builds compliance from a common ICT governance foundation upward
                through operational resilience, third-party risk management, CASP authorization, and
                cross-border market access. By calibrating every control to the higher standard
                across both regulations, the framework eliminates duplication while producing
                stronger regulatory outcomes.
              </p>{" "}
              <Card
                className="my-8 border-blue-500/20 bg-blue-500/5"
                data-testid="card-key-findings"
              >
                {" "}
                <CardContent className="py-6">
                  {" "}
                  <h4 className="font-bold mb-4 text-gray-900 dark:text-white">
                    Key Findings
                  </h4>{" "}
                  <ul className="space-y-3 text-gray-700 dark:text-gray-300 text-sm">
                    {" "}
                    <li className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        Every CASP authorized under MiCA is simultaneously subject to DORA as a
                        "financial entity" under Article 2 — creating dual obligations from day one
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        Parallel compliance programs produce approximately 60% duplication in
                        governance documentation, vendor assessments, and incident response
                        frameworks
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        The five-layer integration stack reduces compliance overhead by 30-40% for
                        mid-size CASPs while producing stronger regulatory outcomes
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        Calibrating to the higher standard (typically DORA) automatically satisfies
                        MiCA requirements as a subset — eliminating the need for separate control
                        sets
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        Unified FTE requirements: 3-5 compliance staff for an integrated program vs.
                        5-8 for parallel programs at comparable CASP scale
                      </span>{" "}
                    </li>{" "}
                  </ul>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />{" "}
            {/* Section 2: The Regulatory Landscape */}
            <div id="regulatory-landscape">
              {" "}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                {" "}
                <span className="text-blue-500">2.0</span> The Regulatory Landscape: DORA and MiCA
                in Context
              </h2>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                {" "}
                Understanding the five-layer stack requires understanding what DORA and MiCA each
                accomplish independently — and where they intersect to create the dual-regulation
                challenge.
              </p>{" "}
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5 text-cyan-500" /> DORA: Regulation (EU) 2022/2554
              </h3>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {" "}
                The Digital Operational Resilience Act became effective on January 17, 2025. It is a
                horizontal regulation applying to virtually all EU financial entities — credit
                institutions, investment firms, insurance undertakings, payment institutions, and
                critically, digital asset service providers. DORA establishes five interconnected
                pillars:
              </p>{" "}
              <div className="space-y-3 mb-6">
                {" "}
                <div className="flex items-start gap-3 p-3 bg-cyan-50 dark:bg-cyan-900/10 border border-cyan-200 dark:border-cyan-800/30 rounded-md">
                  {" "}
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold text-sm mt-0.5">
                    I
                  </span>{" "}
                  <div>
                    {" "}
                    <p className="font-semibold text-sm">
                      ICT Risk Management (Articles 5-16)
                    </p>{" "}
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      ICT risk management framework including identification, protection, detection,
                      response, and recovery
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3 p-3 bg-cyan-50 dark:bg-cyan-900/10 border border-cyan-200 dark:border-cyan-800/30 rounded-md">
                  {" "}
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold text-sm mt-0.5">
                    II
                  </span>{" "}
                  <div>
                    {" "}
                    <p className="font-semibold text-sm">
                      ICT-Related Incident Reporting (Articles 17-23)
                    </p>{" "}
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Classification, reporting, and notification of major ICT-related incidents to
                      competent authorities
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3 p-3 bg-cyan-50 dark:bg-cyan-900/10 border border-cyan-200 dark:border-cyan-800/30 rounded-md">
                  {" "}
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold text-sm mt-0.5">
                    III
                  </span>{" "}
                  <div>
                    {" "}
                    <p className="font-semibold text-sm">
                      Digital Operational Resilience Testing (Articles 24-27)
                    </p>{" "}
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Vulnerability assessments, scenario-based testing, and threat-led penetration
                      testing (TLPT) for significant entities
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3 p-3 bg-cyan-50 dark:bg-cyan-900/10 border border-cyan-200 dark:border-cyan-800/30 rounded-md">
                  {" "}
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold text-sm mt-0.5">
                    IV
                  </span>{" "}
                  <div>
                    {" "}
                    <p className="font-semibold text-sm">
                      Third-Party ICT Risk Management (Articles 28-44)
                    </p>{" "}
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Oversight of critical ICT third-party service providers, contractual
                      requirements, and concentration risk management
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3 p-3 bg-cyan-50 dark:bg-cyan-900/10 border border-cyan-200 dark:border-cyan-800/30 rounded-md">
                  {" "}
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold text-sm mt-0.5">
                    V
                  </span>{" "}
                  <div>
                    {" "}
                    <p className="font-semibold text-sm">
                      Information Sharing (Articles 45-46)
                    </p>{" "}
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Voluntary arrangements for sharing cyber threat intelligence and vulnerability
                      information among financial entities
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
                {" "}
                <Scale className="h-5 w-5 text-blue-500" /> MiCA: Regulation (EU) 2023/1114
              </h3>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {" "}
                The Markets in Crypto-Assets Regulation became fully effective in stages — June 30,
                2024 for stablecoins (Titles III and IV) and December 30, 2024 for CASPs (Title V).
                MiCA is the first regulatory framework for crypto-assets globally. Title V governs
                CASP authorization and ongoing operating conditions, establishing requirements for:
              </p>{" "}
              <ul className="space-y-2 text-gray-600 dark:text-gray-400 mb-6 ml-4">
                {" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <CheckCircle2 className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />{" "}
                  <span>
                    Authorization by national competent authorities (NCAs) with minimum capital
                    requirements
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <CheckCircle2 className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />{" "}
                  <span>
                    Conduct of business rules including best execution, order handling, and conflict
                    of interest management
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <CheckCircle2 className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />{" "}
                  <span>
                    Consumer protection including transparent fee disclosure and complaint handling
                    procedures
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <CheckCircle2 className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />{" "}
                  <span>Custody and safeguarding of client crypto-assets (Article 75)</span>{" "}
                </li>{" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <CheckCircle2 className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />{" "}
                  <span>
                    Governance arrangements including fit-and-proper requirements for management
                  </span>{" "}
                </li>{" "}
              </ul>{" "}
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
                {" "}
                <Network className="h-5 w-5 text-purple-500" /> The Intersection: Dual Obligations
                from Day One
              </h3>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                {" "}
                CASPs are explicitly classified as "financial entities" under DORA Article 2(1)(i).
                This means that from the moment a CASP receives MiCA authorization, it is
                simultaneously subject to all five DORA pillars. There is no phase-in period, no
                proportionality exemption for smaller CASPs, and no opt-out. The dual-regulation is
                structural.
              </p>{" "}
              {/* DORA vs MiCA Comparison */}
              <Card
                className="my-8 border-gray-200 dark:border-white/10"
                data-testid="card-comparison-table"
              >
                {" "}
                <CardContent className="py-6">
                  {" "}
                  <h4 className="font-bold mb-4 text-gray-900 dark:text-white">
                    DORA vs. MiCA: Side-by-Side Comparison
                  </h4>{" "}
                  <div className="overflow-x-auto">
                    {" "}
                    <table className="w-full text-sm">
                      {" "}
                      <thead>
                        {" "}
                        <tr className="border-b border-gray-200 dark:border-white/10">
                          {" "}
                          <th className="text-left py-3 pr-4 font-semibold text-gray-900 dark:text-white">
                            Dimension
                          </th>{" "}
                          <th className="text-left py-3 pr-4 font-semibold text-cyan-600 dark:text-cyan-400">
                            DORA
                          </th>{" "}
                          <th className="text-left py-3 font-semibold text-blue-600 dark:text-blue-400">
                            MiCA
                          </th>{" "}
                        </tr>{" "}
                      </thead>{" "}
                      <tbody className="text-gray-600 dark:text-gray-400">
                        {" "}
                        <tr className="border-b border-gray-100 dark:border-white/5">
                          {" "}
                          <td className="py-3 pr-4 font-medium">Scope</td>{" "}
                          <td className="py-3 pr-4">All EU financial entities (horizontal)</td>{" "}
                          <td className="py-3">Crypto-asset issuers and CASPs (vertical)</td>{" "}
                        </tr>{" "}
                        <tr className="border-b border-gray-100 dark:border-white/5">
                          {" "}
                          <td className="py-3 pr-4 font-medium">Primary Focus</td>{" "}
                          <td className="py-3 pr-4">ICT risk and operational resilience</td>{" "}
                          <td className="py-3">
                            Authorization, conduct, and consumer protection
                          </td>{" "}
                        </tr>{" "}
                        <tr className="border-b border-gray-100 dark:border-white/5">
                          {" "}
                          <td className="py-3 pr-4 font-medium">Key Articles</td>{" "}
                          <td className="py-3 pr-4">
                            Art. 5-16 (ICT risk), Art. 28-44 (third-party)
                          </td>{" "}
                          <td className="py-3">Art. 59-74 (CASP auth), Art. 75 (custody)</td>{" "}
                        </tr>{" "}
                        <tr className="border-b border-gray-100 dark:border-white/5">
                          {" "}
                          <td className="py-3 pr-4 font-medium">Effective Date</td>{" "}
                          <td className="py-3 pr-4">January 17, 2025</td>{" "}
                          <td className="py-3">June 30, 2024 / December 30, 2024</td>{" "}
                        </tr>{" "}
                        <tr className="border-b border-gray-100 dark:border-white/5">
                          {" "}
                          <td className="py-3 pr-4 font-medium">Enforcement</td>{" "}
                          <td className="py-3 pr-4">NCAs + ESAs oversight framework</td>{" "}
                          <td className="py-3">NCAs + ESMA coordination</td>{" "}
                        </tr>{" "}
                        <tr>
                          {" "}
                          <td className="py-3 pr-4 font-medium">Governance Model</td>{" "}
                          <td className="py-3 pr-4">Board-level ICT risk accountability</td>{" "}
                          <td className="py-3">Fit-and-proper + governance arrangements</td>{" "}
                        </tr>{" "}
                      </tbody>{" "}
                    </table>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />{" "}
            {/* Section 3: The Double Layer Problem */}
            <div id="double-layer-problem">
              {" "}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                {" "}
                <span className="text-blue-500">3.0</span> The "Double Layer" Problem: Why Parallel
                Programs Fail
              </h2>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {" "}
                The structural failure mode is predictable and pervasive. A CASP assembles its
                compliance function along regulatory lines: a "MiCA team" handles authorization
                applications, conduct of business rules, and consumer protection. A separate "DORA
                team" focuses on ICT risk management frameworks, incident reporting, and resilience
                testing. Both teams report to the same Chief Compliance Officer, but they operate
                with separate workstreams, separate documentation, and separate vendor
                relationships.
              </p>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                {" "}
                As{" "}
                <a
                  href="https://www.linkedin.com/in/aamusategui"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Antonio Batalla
                </a>{" "}
                has identified in his analysis of EU regulatory frameworks, this parallel structure
                creates a "double layer" problem — where two compliance teams independently develop
                overlapping controls, each assuming the other is handling shared requirements. The
                result is simultaneously redundant and incomplete.
              </p>{" "}
              <div className="space-y-4 mb-8">
                {" "}
                <Card className="border-red-500/20 bg-red-500/5">
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <XCircle className="h-6 w-6 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                          Failure Mode 1: Duplicate Governance Documentation
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {" "}
                          The MiCA team produces a governance framework for CASP authorization
                          (Article 68). The DORA team produces an ICT governance framework (Article
                          5). Both documents address board accountability, risk appetite, structures
                          — but neither references the other. The result: two governance frameworks
                          operating in parallel, with 60% content overlap and inconsistent
                          terminology. Board members receive two sets of committee reporting with
                          different metrics and different escalation criteria.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="border-red-500/20 bg-red-500/5">
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <XCircle className="h-6 w-6 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                          Failure Mode 2: Parallel Vendor Assessment Frameworks
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {" "}
                          The DORA team develops a third-party ICT risk assessment framework per
                          Articles 28-30. The MiCA team assesses custody technology providers under
                          Article 75. The same vendor — a key management infrastructure provider —
                          is assessed twice using different methodologies, different risk rating
                          scales, and different contractual templates. Neither assessment captures
                          the full picture because each team only evaluates through its regulatory
                          lens.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="border-red-500/20 bg-red-500/5">
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <XCircle className="h-6 w-6 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                          Failure Mode 3: Redundant Incident Classification Schemes
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {" "}
                          A security incident occurs. The DORA team classifies it under DORA's
                          incident taxonomy and prepares notifications per Articles 19-20. The MiCA
                          team independently assesses whether it constitutes a "material incident"
                          requiring client and NCA notification. Two parallel investigations run
                          simultaneously — with different severity classifications, different
                          escalation timelines, and different stakeholder communications. Critical
                          information falls between the gap.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="border-red-500/20 bg-red-500/5">
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <AlertTriangle className="h-6 w-6 text-amber-500 mt-0.5 flex-shrink-0" />{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                          Failure Mode 4: The Governance Gap at the Seams
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {" "}
                          The most dangerous outcome is not duplication — it is the gap that appears
                          when both teams assume the other is handling a cross-cutting requirement.
                          Business continuity planning that spans both ICT resilience (DORA) and
                          service continuity to clients (MiCA) is a common example. Each team
                          addresses its half; neither owns the whole. The board receives assurance
                          from both sides without realizing the integrated view has never been
                          constructed.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
              <Card className="my-8 border-amber-500/20 bg-amber-500/5">
                {" "}
                <CardContent className="py-6">
                  {" "}
                  <h4 className="font-bold mb-3 text-gray-900 dark:text-white">
                    Quantifying the Cost of Duplication
                  </h4>{" "}
                  <div className="grid sm:grid-cols-3 gap-4 mt-4">
                    {" "}
                    <div className="text-center">
                      {" "}
                      <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">
                        60%
                      </p>{" "}
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        governance documentation overlap
                      </p>{" "}
                    </div>{" "}
                    <div className="text-center">
                      {" "}
                      <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">
                        30-40%
                      </p>{" "}
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        excess compliance overhead
                      </p>{" "}
                    </div>{" "}
                    <div className="text-center">
                      {" "}
                      <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">
                        2x
                      </p>{" "}
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        vendor assessment workflows
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />{" "}
            {/* Section 4: The Five-Layer Stack */}
            <div id="five-layer-stack">
              {" "}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                {" "}
                <span className="text-blue-500">4.0</span> The Five-Layer Regulatory Integration
                Stack
              </h2>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                {" "}
                The solution is architectural: build compliance from the bottom up, with each layer
                depending on the one below it. Calibrate every control to the higher standard across
                both regulations — typically DORA, which imposes more prescriptive requirements for
                ICT risk — and MiCA requirements are automatically satisfied as a subset.
              </p>{" "}
              {/* Visual Diagram */}
              <div className="my-8 space-y-2" data-testid="diagram-five-layer-stack">
                {" "}
                <div className="p-4 rounded-md border-2 border-purple-500/40 bg-purple-500/10">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Globe className="h-6 w-6 text-purple-500 flex-shrink-0" />{" "}
                    <div>
                      {" "}
                      <p className="font-bold text-purple-700 dark:text-purple-300 text-sm">
                        LAYER 5: Cross-Border Market Access
                      </p>{" "}
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Passporting (MiCA Art. 65), mutual recognition, US/EU regulatory equivalence
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-4 rounded-md border-2 border-blue-500/40 bg-blue-500/10">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Scale className="h-6 w-6 text-blue-500 flex-shrink-0" />{" "}
                    <div>
                      {" "}
                      <p className="font-bold text-blue-700 dark:text-blue-300 text-sm">
                        LAYER 4: CASP Authorization / MiCA
                      </p>{" "}
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Authorization, conduct of business, consumer protection, reserve management
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-4 rounded-md border-2 border-cyan-500/40 bg-cyan-500/10">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Shield className="h-6 w-6 text-cyan-500 flex-shrink-0" />{" "}
                    <div>
                      {" "}
                      <p className="font-bold text-cyan-700 dark:text-cyan-300 text-sm">
                        LAYER 3: Operational Resilience / DORA
                      </p>{" "}
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        ICT risk management, incident reporting, digital operational resilience
                        testing
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-4 rounded-md border-2 border-teal-500/40 bg-teal-500/10">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Server className="h-6 w-6 text-teal-500 flex-shrink-0" />{" "}
                    <div>
                      {" "}
                      <p className="font-bold text-teal-700 dark:text-teal-300 text-sm">
                        LAYER 2: Third-Party & Infrastructure Risk
                      </p>{" "}
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Critical ICT providers, custody technology, concentration risk management
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-4 rounded-md border-2 border-emerald-500/40 bg-emerald-500/10">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Lock className="h-6 w-6 text-emerald-500 flex-shrink-0" />{" "}
                    <div>
                      {" "}
                      <p className="font-bold text-emerald-700 dark:text-emerald-300 text-sm">
                        LAYER 1: ICT Governance Foundation
                      </p>{" "}
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Governance framework, risk appetite, board accountability, information
                        security baseline
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <Card className="my-8 border-blue-500/20 bg-blue-500/5">
                {" "}
                <CardContent className="py-6">
                  {" "}
                  <h4 className="font-bold mb-3 text-gray-900 dark:text-white">
                    The Key Insight: Build Bottom-Up, Calibrate to the Higher Standard
                  </h4>{" "}
                  <p className="text-gray-700 dark:text-gray-300 text-sm mb-3">
                    {" "}
                    Each layer depends on the one below it. Layer 3 (DORA operational resilience)
                    cannot function without Layer 1 (ICT governance) and Layer 2 (third-party risk
                    management) already in place. Layer 4 (MiCA authorization) draws on evidence
                    from all three layers below it. Layer 5 (cross-border access) is only achievable
                    once the domestic stack is complete.
                  </p>{" "}
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    {" "}
                    The critical design principle: calibrate every control to whichever regulation
                    imposes the higher standard. For ICT governance, DORA is typically more
                    prescriptive. For consumer protection, MiCA is more detailed. By building to the
                    higher bar, the lower-standard requirements are automatically satisfied —
                    eliminating the need to maintain two separate control sets.
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />{" "}
            {/* Section 5: Layer-by-Layer Implementation Guide */}
            <div id="implementation-guide">
              {" "}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                {" "}
                <span className="text-blue-500">5.0</span> Layer-by-Layer Implementation Guide
              </h2>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                {" "}
                Each layer is detailed below with its primary regulatory driver, intersection points
                across DORA and MiCA, the unified approach, and key controls and deliverables.
              </p>{" "}
              {/* 5.1 Layer 1 */}
              <div className="mb-10">
                {" "}
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  {" "}
                  <span className="text-emerald-500 font-mono">5.1</span>{" "}
                  <Lock className="h-5 w-5 text-emerald-500" /> Layer 1: ICT Governance Foundation
                </h3>{" "}
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  {" "}
                  <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-md">
                    {" "}
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      Primary Driver
                    </p>{" "}
                    <p className="text-sm text-gray-900 dark:text-white">
                      DORA Articles 5-6 (ICT risk management framework and governance)
                    </p>{" "}
                  </div>{" "}
                  <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-md">
                    {" "}
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      MiCA Intersection
                    </p>{" "}
                    <p className="text-sm text-gray-900 dark:text-white">
                      Articles 68-70 (governance arrangements, fit-and-proper, organizational
                      requirements)
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4 text-sm">
                  {" "}
                  <strong>Unified Approach:</strong> Establish a single ICT governance framework
                  that satisfies DORA's prescriptive requirements for board-level ICT risk
                  accountability while simultaneously meeting MiCA's governance arrangement
                  expectations. The DORA standard is typically higher — requiring the management
                  body to define, approve, oversee, and be accountable for the ICT risk management
                  framework. MiCA's governance requirements are satisfied as a subset.
                </p>{" "}
                <div className="space-y-2 mb-4">
                  {" "}
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Key Controls & Deliverables:
                  </p>{" "}
                  <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400 ml-4">
                    {" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Unified ICT risk management policy with board-approved risk appetite
                        statement
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Single governance committee structure with dual-regulation reporting mandate
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Information security baseline aligned to ISO 27001 and DORA Article 9
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Integrated roles and responsibilities matrix mapping to both DORA and MiCA
                        articles
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Annual ICT risk management training program for the management body
                      </span>
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
              </div>{" "}
              {/* 5.2 Layer 2 */}
              <div className="mb-10">
                {" "}
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  {" "}
                  <span className="text-teal-500 font-mono">5.2</span>{" "}
                  <Server className="h-5 w-5 text-teal-500" /> Layer 2: Third-Party & Infrastructure
                  Risk
                </h3>{" "}
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  {" "}
                  <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-md">
                    {" "}
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      Primary Driver
                    </p>{" "}
                    <p className="text-sm text-gray-900 dark:text-white">
                      DORA Articles 28-30 (third-party ICT risk), Article 29 (concentration risk)
                    </p>{" "}
                  </div>{" "}
                  <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-md">
                    {" "}
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      MiCA Intersection
                    </p>{" "}
                    <p className="text-sm text-gray-900 dark:text-white">
                      Article 75 (custody and safeguarding), Article 68 (outsourcing arrangements)
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4 text-sm">
                  {" "}
                  <strong>Unified Approach:</strong> Custody technology is the acute pain point in
                  this layer. CASPs under MiCA Article 75 rely on key management infrastructure —
                  hardware security modules (HSMs), multi-party computation (MPC) systems, and cold
                  storage solutions — typically provided by third-party ICT providers. DORA Article
                  29 applies concentration risk requirements to these same providers. A unified
                  vendor register and assessment framework evaluates each provider once, against the
                  higher standard from either regulation.
                </p>{" "}
                <Card className="my-4 border-teal-500/20 bg-teal-500/5">
                  {" "}
                  <CardContent className="py-4">
                    {" "}
                    <h4 className="font-bold text-sm mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                      {" "}
                      <AlertTriangle className="h-4 w-4 text-teal-600" /> Custody Technology: The
                      Acute Pain Point
                    </h4>{" "}
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {" "}
                      A CASP's key management infrastructure provider is simultaneously a "critical
                      ICT third-party service provider" under DORA and a "custody arrangement" under
                      MiCA. Assessing this vendor twice with different frameworks is not just
                      wasteful — it actively creates risk by producing two incomplete assessments.
                      The unified approach assesses once against the combined DORA+MiCA standard,
                      producing a single risk profile that satisfies both regulatory submissions.
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <div className="space-y-2 mb-4">
                  {" "}
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Key Controls & Deliverables:
                  </p>{" "}
                  <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400 ml-4">
                    {" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Unified ICT third-party register per DORA Article 28(3) — including MiCA
                        custody providers
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Integrated vendor risk assessment framework combining DORA and MiCA
                        requirements
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Concentration risk analysis and exit strategy documentation per DORA Article
                        29
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Contractual templates with mandatory DORA clauses (Art. 30) and MiCA custody
                        requirements
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                      <span>Sub-outsourcing chain mapping and ongoing monitoring procedures</span>
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
              </div>{" "}
              {/* 5.3 Layer 3 */}
              <div className="mb-10">
                {" "}
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  {" "}
                  <span className="text-cyan-500 font-mono">5.3</span>{" "}
                  <Shield className="h-5 w-5 text-cyan-500" /> Layer 3: Operational Resilience /
                  DORA
                </h3>{" "}
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  {" "}
                  <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-md">
                    {" "}
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      Primary Driver
                    </p>{" "}
                    <p className="text-sm text-gray-900 dark:text-white">
                      DORA Articles 17-23 (incident reporting), Articles 24-27 (resilience testing)
                    </p>{" "}
                  </div>{" "}
                  <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-md">
                    {" "}
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      MiCA Intersection
                    </p>{" "}
                    <p className="text-sm text-gray-900 dark:text-white">
                      Article 68 (service continuity), Article 75 (custody resilience)
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4 text-sm">
                  {" "}
                  <strong>Unified Approach:</strong> The incident reporting requirement illustrates
                  the power of integration. DORA mandates a precise reporting timeline: initial
                  notification within 4 hours of incident classification, intermediate report within
                  72 hours, and final report within 1 month. MiCA requires notification to
                  supervisors and affected clients for "material incidents." The unified approach:
                  one incident, one investigation, one classification — with automated dual-path
                  output that generates both the DORA regulatory notification and the MiCA client
                  communication from the same underlying data.
                </p>{" "}
                <Card className="my-4 border-cyan-500/20 bg-cyan-500/5">
                  {" "}
                  <CardContent className="py-4">
                    {" "}
                    <h4 className="font-bold text-sm mb-3 text-gray-900 dark:text-white">
                      Incident Reporting: The Dual-Path Engine
                    </h4>{" "}
                    <div className="grid sm:grid-cols-2 gap-4">
                      {" "}
                      <div>
                        {" "}
                        <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 uppercase mb-2">
                          DORA Timeline
                        </p>{" "}
                        <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                          {" "}
                          <li>Initial notification: within 4 hours of classification</li>{" "}
                          <li>Intermediate report: within 72 hours</li>{" "}
                          <li>Final report: within 1 month</li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase mb-2">
                          MiCA Requirements
                        </p>{" "}
                        <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                          {" "}
                          <li>Material incident notification to NCA</li>{" "}
                          <li>Client notification for affected users</li>{" "}
                          <li>Remediation evidence to supervisor</li>{" "}
                        </ul>{" "}
                      </div>{" "}
                    </div>{" "}
                    <p className="text-sm text-gray-700 dark:text-gray-300 mt-3 italic">
                      {" "}
                      One incident. One investigation. One classification. Multiple regulatory
                      outputs generated automatically.
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <div className="space-y-2 mb-4">
                  {" "}
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Key Controls & Deliverables:
                  </p>{" "}
                  <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400 ml-4">
                    {" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Unified incident classification taxonomy mapping to both DORA and MiCA
                        severity criteria
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Automated dual-path notification engine (DORA to NCA, MiCA to clients)
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Digital operational resilience testing program per DORA Articles 24-27
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Business continuity and disaster recovery plans spanning ICT and client
                        service continuity
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Threat-led penetration testing (TLPT) program for entities meeting
                        significance thresholds
                      </span>
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
              </div>{" "}
              {/* 5.4 Layer 4 */}
              <div className="mb-10">
                {" "}
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  {" "}
                  <span className="text-blue-500 font-mono">5.4</span>{" "}
                  <Scale className="h-5 w-5 text-blue-500" /> Layer 4: CASP Authorization / MiCA
                </h3>{" "}
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  {" "}
                  <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-md">
                    {" "}
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      Primary Driver
                    </p>{" "}
                    <p className="text-sm text-gray-900 dark:text-white">
                      MiCA Articles 59-74 (CASP authorization and operating conditions)
                    </p>{" "}
                  </div>{" "}
                  <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-md">
                    {" "}
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      DORA Integration
                    </p>{" "}
                    <p className="text-sm text-gray-900 dark:text-white">
                      Evidence from Layers 1-3 feeds directly into NCA authorization applications
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4 text-sm">
                  {" "}
                  <strong>Unified Approach:</strong> By the time a CASP reaches Layer 4, it has
                  already built the ICT governance framework (Layer 1), vendor risk management
                  system (Layer 2), and operational resilience program (Layer 3) that DORA requires.
                  The MiCA authorization application becomes an overlay — adding conduct-of-business
                  rules, consumer protection measures, and capital requirements on top of an
                  already-robust operational foundation.
                </p>{" "}
                <Card className="my-4 border-blue-500/20 bg-blue-500/5">
                  {" "}
                  <CardContent className="py-4">
                    {" "}
                    <h4 className="font-bold text-sm mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                      {" "}
                      <ShieldCheck className="h-4 w-4 text-blue-600" /> NCA Application Strategy:
                      Integrated Evidence as a Signal
                    </h4>{" "}
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {" "}
                      Presenting an integrated DORA+MiCA evidence package to the national competent
                      authority is strategically persuasive. It signals regulatory maturity —
                      demonstrating that the applicant understands the interdependencies between
                      operational resilience and CASP authorization. NCAs reviewing hundreds of
                      applications will differentiate between firms that treat DORA as a separate
                      checkbox and firms that have built it into their operational DNA. The
                      integrated approach is a competitive advantage in the authorization process.
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <div className="space-y-2 mb-4">
                  {" "}
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Key Controls & Deliverables:
                  </p>{" "}
                  <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400 ml-4">
                    {" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>
                        NCA authorization application with integrated DORA evidence package
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Conduct of business policies (best execution, order handling, conflict
                        management)
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Consumer protection framework including fee transparency and complaint
                        handling
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>Minimum capital adequacy documentation per MiCA Article 67</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>Fit-and-proper assessments for management body members</span>
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
              </div>{" "}
              {/* 5.5 Layer 5 */}
              <div className="mb-10">
                {" "}
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  {" "}
                  <span className="text-purple-500 font-mono">5.5</span>{" "}
                  <Globe className="h-5 w-5 text-purple-500" /> Layer 5: Cross-Border Market Access
                </h3>{" "}
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  {" "}
                  <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-md">
                    {" "}
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      Primary Driver
                    </p>{" "}
                    <p className="text-sm text-gray-900 dark:text-white">
                      MiCA Article 65 (passporting), third-country equivalence frameworks
                    </p>{" "}
                  </div>{" "}
                  <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-md">
                    {" "}
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                      DORA Integration
                    </p>{" "}
                    <p className="text-sm text-gray-900 dark:text-white">
                      Layers 1-3 provide portable operational foundation for multi-jurisdiction
                      compliance
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4 text-sm">
                  {" "}
                  <strong>Unified Approach:</strong> Once the domestic four-layer stack is complete,
                  cross-border expansion becomes a calibration exercise rather than a rebuild.
                  MiCA's passporting mechanism (Article 65) allows authorized CASPs to operate
                  across EU member states. For non-EU expansion, Layers 1-2 are approximately 80%
                  portable — ICT governance standards and vendor risk frameworks converge globally.
                  Layer 3 onward requires local regulatory calibration for incident reporting
                  timelines, resilience testing requirements, and jurisdiction-specific
                  authorization procedures.
                </p>{" "}
                <div className="space-y-2 mb-4">
                  {" "}
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Key Controls & Deliverables:
                  </p>{" "}
                  <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400 ml-4">
                    {" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                      <span>EU passporting notification package per MiCA Article 65</span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Regulatory gap analysis for target jurisdictions (US, UK, Singapore, UAE)
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                      <span>
                        Portability assessment documenting which layers transfer and which require
                        local calibration
                      </span>
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                      <span>Cross-border data transfer and regulatory reporting arrangements</span>
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />{" "}
            {/* Section 6: The Organizational Model */}
            <div id="organizational-model">
              {" "}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                {" "}
                <span className="text-blue-500">6.0</span> The Organizational Model: Functions Over
                Regulations
              </h2>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {" "}
                The five-layer stack implies a corresponding organizational structure. Instead of
                organizing compliance teams by regulation (a "MiCA team" and a "DORA team"), the
                integrated model organizes by function. Each function satisfies multiple regulatory
                articles simultaneously. Regulation becomes metadata — a tag that determines which
                reporting template to use for which supervisor — rather than the organizing
                principle for teams, documentation, or workflows.
              </p>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                {" "}
                Five core functions cover the full scope of both regulations:
              </p>{" "}
              <div className="space-y-4 mb-8">
                {" "}
                <Card
                  className="border-gray-200 dark:border-white/10"
                  data-testid="card-function-1"
                >
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex-shrink-0 w-10 h-10 rounded-md bg-emerald-500/10 flex items-center justify-center">
                        {" "}
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          1
                        </span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                          ICT Governance
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {" "}
                          Owns the unified governance framework, risk appetite statement, board
                          reporting, and information security baseline. Satisfies DORA Articles 5-6
                          and MiCA Articles 68-70 simultaneously. Produces one governance document
                          set, one risk register, one committee structure — with regulatory-specific
                          annotations where requirements diverge.
                        </p>{" "}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          <Badge
                            variant="outline"
                            className="text-xs bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20"
                          >
                            DORA Art. 5-6
                          </Badge>{" "}
                          <Badge
                            variant="outline"
                            className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                          >
                            MiCA Art. 68-70
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card
                  className="border-gray-200 dark:border-white/10"
                  data-testid="card-function-2"
                >
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex-shrink-0 w-10 h-10 rounded-md bg-teal-500/10 flex items-center justify-center">
                        {" "}
                        <span className="text-teal-600 dark:text-teal-400 font-bold">2</span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                          Vendor & Third-Party Risk
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {" "}
                          Maintains the unified vendor register, conducts integrated risk
                          assessments, manages contractual frameworks, and monitors concentration
                          risk. Covers DORA's third-party ICT risk requirements (Articles 28-44) and
                          MiCA's custody and outsourcing obligations simultaneously. Each vendor is
                          assessed once, rated once, and monitored through a single lifecycle.
                        </p>{" "}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          <Badge
                            variant="outline"
                            className="text-xs bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20"
                          >
                            DORA Art. 28-44
                          </Badge>{" "}
                          <Badge
                            variant="outline"
                            className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                          >
                            MiCA Art. 75
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card
                  className="border-gray-200 dark:border-white/10"
                  data-testid="card-function-3"
                >
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex-shrink-0 w-10 h-10 rounded-md bg-cyan-500/10 flex items-center justify-center">
                        {" "}
                        <span className="text-cyan-600 dark:text-cyan-400 font-bold">3</span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                          Incident Management
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {" "}
                          Operates the unified incident detection, classification, investigation,
                          and reporting pipeline. One incident triggers one investigation workflow
                          that produces multiple regulatory outputs — DORA notifications to the
                          competent authority on DORA timelines, MiCA notifications to clients as
                          required. Eliminates the parallel investigation problem entirely.
                        </p>{" "}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          <Badge
                            variant="outline"
                            className="text-xs bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20"
                          >
                            DORA Art. 17-23
                          </Badge>{" "}
                          <Badge
                            variant="outline"
                            className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                          >
                            MiCA Art. 68
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card
                  className="border-gray-200 dark:border-white/10"
                  data-testid="card-function-4"
                >
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex-shrink-0 w-10 h-10 rounded-md bg-blue-500/10 flex items-center justify-center">
                        {" "}
                        <span className="text-blue-600 dark:text-blue-400 font-bold">4</span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                          Resilience Testing
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {" "}
                          Plans and executes the digital operational resilience testing program
                          required by DORA Articles 24-27 — including vulnerability assessments,
                          scenario-based testing, and threat-led penetration testing where
                          applicable. Testing results feed directly into the risk management
                          framework (Function 1) and vendor risk assessments (Function 2), creating
                          a continuous improvement loop.
                        </p>{" "}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          <Badge
                            variant="outline"
                            className="text-xs bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20"
                          >
                            DORA Art. 24-27
                          </Badge>{" "}
                          <Badge
                            variant="outline"
                            className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                          >
                            MiCA Art. 68
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card
                  className="border-gray-200 dark:border-white/10"
                  data-testid="card-function-5"
                >
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex-shrink-0 w-10 h-10 rounded-md bg-purple-500/10 flex items-center justify-center">
                        {" "}
                        <span className="text-purple-600 dark:text-purple-400 font-bold">
                          5
                        </span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                          Market Conduct & Authorization
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {" "}
                          Manages the MiCA-specific requirements that do not overlap with DORA:
                          conduct of business rules, consumer protection, digital asset disclosures,
                          marketing communications, complaint handling, and NCA authorization
                          maintenance. This function consumes outputs from Functions 1-4 as evidence
                          for regulatory submissions and draws on the operational foundation they
                          provide.
                        </p>{" "}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          <Badge
                            variant="outline"
                            className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                          >
                            MiCA Art. 59-74
                          </Badge>{" "}
                          <Badge
                            variant="outline"
                            className="text-xs bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
                          >
                            MiCA Art. 65 (passporting)
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
            </div>{" "}
            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />{" "}
            {/* Section 7: Cross-Border Portability */}
            <div id="cross-border">
              {" "}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                {" "}
                <span className="text-blue-500">7.0</span> Cross-Border Portability Analysis
              </h2>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {" "}
                The five-layer stack is not limited to EU compliance. Its architecture is designed
                for portability — the ability to extend a compliance program to new jurisdictions
                without rebuilding from scratch. The portability analysis reveals an asymmetric
                landscape that has strategic implications for both EU-based and US-based CASPs.
              </p>{" "}
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4">
                EU Passporting Under MiCA Article 65
              </h3>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                {" "}
                Within the EU, the integrated stack enables seamless passporting. A CASP authorized
                in one member state can notify its home NCA and begin operating in any other EU
                member state. The unified evidence package — governance framework, vendor register,
                incident management system, and authorization documentation — transfers directly. No
                layer needs to be rebuilt; only local operational arrangements (language
                requirements, local representative) require calibration.
              </p>{" "}
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4">
                Transatlantic Analysis: US/EU Regulatory Divergence
              </h3>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {" "}
                The portability picture changes significantly at the transatlantic level. US firms
                entering the EU market face a well-defined regulatory perimeter (MiCA + DORA) but
                often arrive with deep compliance resources — SOC 2 Type II certifications, NYDFS
                Part 500 compliance, OCC-supervised frameworks — that map substantially to Layers
                1-2 of the stack.
              </p>{" "}
              <Card className="my-6 border-gray-200 dark:border-white/10">
                {" "}
                <CardContent className="py-6">
                  {" "}
                  <h4 className="font-bold mb-4 text-gray-900 dark:text-white">
                    Layer Portability Across Jurisdictions
                  </h4>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="w-24 text-sm font-medium text-gray-900 dark:text-white">
                        Layers 1-2
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <div className="h-6 bg-gray-100 dark:bg-white/5 rounded-md overflow-hidden">
                          {" "}
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-md"
                            style={{ width: "80%" }}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="w-16 text-sm text-right text-gray-600 dark:text-gray-400">
                        ~80%
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="w-24 text-sm font-medium text-gray-900 dark:text-white">
                        Layer 3
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <div className="h-6 bg-gray-100 dark:bg-white/5 rounded-md overflow-hidden">
                          {" "}
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-md"
                            style={{ width: "50%" }}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="w-16 text-sm text-right text-gray-600 dark:text-gray-400">
                        ~50%
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="w-24 text-sm font-medium text-gray-900 dark:text-white">
                        Layer 4
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <div className="h-6 bg-gray-100 dark:bg-white/5 rounded-md overflow-hidden">
                          {" "}
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-md"
                            style={{ width: "20%" }}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="w-16 text-sm text-right text-gray-600 dark:text-gray-400">
                        ~20%
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="w-24 text-sm font-medium text-gray-900 dark:text-white">
                        Layer 5
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <div className="h-6 bg-gray-100 dark:bg-white/5 rounded-md overflow-hidden">
                          {" "}
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-md"
                            style={{ width: "10%" }}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="w-16 text-sm text-right text-gray-600 dark:text-gray-400">
                        ~10%
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-4 italic">
                    {" "}
                    Approximate portability of each layer when expanding from EU to non-EU
                    jurisdictions. Layers 1-2 (ICT governance and vendor risk) converge globally;
                    Layers 4-5 require jurisdiction-specific implementation.
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {" "}
                The relevant US regulatory frameworks for comparison include the GENIUS Act
                (stablecoin regulation), OCC chartering frameworks for crypto-native firms, NYDFS
                Part 500 cybersecurity requirements, and at the global level, MAS Technology Risk
                Management Guidelines (Singapore) and VARA frameworks (UAE).
              </p>{" "}
              <Card className="my-6 border-amber-500/20 bg-amber-500/5">
                {" "}
                <CardContent className="py-5">
                  {" "}
                  <h4 className="font-bold text-sm mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                    {" "}
                    <AlertTriangle className="h-4 w-4 text-amber-600" /> The Competitive Asymmetry
                  </h4>{" "}
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {" "}
                    As{" "}
                    <a
                      href="https://www.linkedin.com/in/aamusategui"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Antonio Batalla
                    </a>{" "}
                    has observed, there is a meaningful competitive asymmetry in cross-border
                    compliance. US firms with deep compliance resources — particularly those already
                    supervised by the OCC or NYDFS — can absorb the cost of building an integrated
                    DORA+MiCA stack as a market entry investment. Smaller EU-native CASPs face
                    proportionally higher burdens, as the same integrated stack represents a larger
                    share of their operating budget. The unified framework mitigates this asymmetry
                    by reducing the total cost, but the structural advantage for well-resourced US
                    importers remains.
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />{" "}
            {/* Section 8: Implementation Roadmap & Cost Analysis */}
            <div id="roadmap-cost">
              {" "}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                {" "}
                <span className="text-blue-500">8.0</span> Implementation Roadmap & Cost Analysis
              </h2>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                {" "}
                A phased 12-month implementation roadmap builds the five-layer stack from the
                foundation upward, delivering compliance readiness in stages while managing resource
                constraints typical of mid-size CASPs.
              </p>{" "}
              <div className="space-y-4 mb-8" data-testid="roadmap-phases">
                {" "}
                <Card className="border-emerald-500/20 bg-emerald-500/5">
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex-shrink-0 w-10 h-10 rounded-md bg-emerald-500/20 flex items-center justify-center">
                        {" "}
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                          P1
                        </span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                          Phase 1: Foundation (Months 1-3)
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {" "}
                          Establish the Layer 1 ICT governance framework and begin Layer 2 vendor
                          register construction. Deliverables include the unified governance policy,
                          risk appetite statement, board reporting template, and initial vendor
                          inventory. This phase sets the foundation that all subsequent layers
                          depend on.
                        </p>{" "}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          <Badge variant="outline" className="text-xs">
                            Layer 1 + Layer 2 foundations
                          </Badge>{" "}
                          <Badge variant="outline" className="text-xs">
                            ~25% of total effort
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="border-cyan-500/20 bg-cyan-500/5">
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex-shrink-0 w-10 h-10 rounded-md bg-cyan-500/20 flex items-center justify-center">
                        {" "}
                        <span className="text-cyan-600 dark:text-cyan-400 font-bold text-sm">
                          P2
                        </span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                          Phase 2: Resilience (Months 4-6)
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {" "}
                          Build the Layer 3 operational resilience program: unified incident
                          management pipeline, dual-path reporting engine, business continuity
                          plans, and initial resilience testing. Complete the Layer 2 vendor risk
                          assessment framework with integrated DORA+MiCA evaluation criteria.
                        </p>{" "}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          <Badge variant="outline" className="text-xs">
                            Layer 2 completion + Layer 3
                          </Badge>{" "}
                          <Badge variant="outline" className="text-xs">
                            ~30% of total effort
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="border-blue-500/20 bg-blue-500/5">
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex-shrink-0 w-10 h-10 rounded-md bg-blue-500/20 flex items-center justify-center">
                        {" "}
                        <span className="text-blue-600 dark:text-blue-400 font-bold text-sm">
                          P3
                        </span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                          Phase 3: Authorization (Months 7-9)
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {" "}
                          Apply the Layer 4 MiCA-specific overlay: conduct of business rules,
                          consumer protection framework, capital adequacy documentation, and
                          fit-and-proper assessments. Prepare the integrated NCA authorization
                          application using evidence from Layers 1-3 as the operational foundation.
                        </p>{" "}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          <Badge variant="outline" className="text-xs">
                            Layer 4 + NCA preparation
                          </Badge>{" "}
                          <Badge variant="outline" className="text-xs">
                            ~30% of total effort
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="border-purple-500/20 bg-purple-500/5">
                  {" "}
                  <CardContent className="py-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex-shrink-0 w-10 h-10 rounded-md bg-purple-500/20 flex items-center justify-center">
                        {" "}
                        <span className="text-purple-600 dark:text-purple-400 font-bold text-sm">
                          P4
                        </span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                          Phase 4: Expansion (Months 10-12)
                        </h4>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {" "}
                          Execute Layer 5 cross-border market access assessment: EU passporting
                          preparation, regulatory gap analysis for target jurisdictions, and
                          portability evaluation for non-EU markets. Refine and optimize the
                          integrated program based on NCA feedback and operational experience from
                          the first three phases.
                        </p>{" "}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          <Badge variant="outline" className="text-xs">
                            Layer 5 + optimization
                          </Badge>{" "}
                          <Badge variant="outline" className="text-xs">
                            ~15% of total effort
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
              {/* Cost Comparison */}
              <Card
                className="my-8 border-gray-200 dark:border-white/10"
                data-testid="card-cost-comparison"
              >
                {" "}
                <CardContent className="py-6">
                  {" "}
                  <h4 className="font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                    {" "}
                    <DollarSign className="h-5 w-5 text-blue-500" /> Cost Comparison: Unified vs.
                    Parallel Programs
                  </h4>{" "}
                  <div className="overflow-x-auto">
                    {" "}
                    <table className="w-full text-sm">
                      {" "}
                      <thead>
                        {" "}
                        <tr className="border-b border-gray-200 dark:border-white/10">
                          {" "}
                          <th className="text-left py-3 pr-4 font-semibold text-gray-900 dark:text-white">
                            Dimension
                          </th>{" "}
                          <th className="text-left py-3 pr-4 font-semibold text-red-600 dark:text-red-400">
                            Parallel Programs
                          </th>{" "}
                          <th className="text-left py-3 font-semibold text-blue-600 dark:text-blue-400">
                            Unified Stack
                          </th>{" "}
                        </tr>{" "}
                      </thead>{" "}
                      <tbody className="text-gray-600 dark:text-gray-400">
                        {" "}
                        <tr className="border-b border-gray-100 dark:border-white/5">
                          {" "}
                          <td className="py-3 pr-4 font-medium">Compliance FTEs</td>{" "}
                          <td className="py-3 pr-4">5-8 FTEs</td>{" "}
                          <td className="py-3">3-5 FTEs</td>{" "}
                        </tr>{" "}
                        <tr className="border-b border-gray-100 dark:border-white/5">
                          {" "}
                          <td className="py-3 pr-4 font-medium">Governance Documents</td>{" "}
                          <td className="py-3 pr-4">2 separate frameworks</td>{" "}
                          <td className="py-3">1 unified framework</td>{" "}
                        </tr>{" "}
                        <tr className="border-b border-gray-100 dark:border-white/5">
                          {" "}
                          <td className="py-3 pr-4 font-medium">Vendor Assessments</td>{" "}
                          <td className="py-3 pr-4">2x per critical vendor</td>{" "}
                          <td className="py-3">1x per vendor (integrated)</td>{" "}
                        </tr>{" "}
                        <tr className="border-b border-gray-100 dark:border-white/5">
                          {" "}
                          <td className="py-3 pr-4 font-medium">Incident Workflows</td>{" "}
                          <td className="py-3 pr-4">2 parallel investigations</td>{" "}
                          <td className="py-3">1 investigation, dual output</td>{" "}
                        </tr>{" "}
                        <tr className="border-b border-gray-100 dark:border-white/5">
                          {" "}
                          <td className="py-3 pr-4 font-medium">Board Reporting</td>{" "}
                          <td className="py-3 pr-4">2 separate committee streams</td>{" "}
                          <td className="py-3">1 integrated dashboard</td>{" "}
                        </tr>{" "}
                        <tr>
                          {" "}
                          <td className="py-3 pr-4 font-medium">Estimated Annual Savings</td>{" "}
                          <td className="py-3 pr-4">Baseline</td>{" "}
                          <td className="py-3 font-semibold text-blue-600 dark:text-blue-400">
                            30-40% reduction
                          </td>{" "}
                        </tr>{" "}
                      </tbody>{" "}
                    </table>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />{" "}
            {/* Section 9: Conclusion & Recommendations */}
            <div id="conclusion">
              {" "}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                {" "}
                <span className="text-blue-500">9.0</span> Conclusion & Recommendations
              </h2>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {" "}
                The dual DORA-MiCA regulatory environment is not a temporary condition. It is the
                permanent operating context for every CASP in the European Union. Firms that
                continue to treat these as separate compliance challenges will scale linearly —
                adding headcount and cost with every new market, every new product, and every
                regulatory update.
              </p>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {" "}
                The firms that build regulations-as-configuration — encoding regulatory requirements
                as parameters within a unified operational architecture — will scale across markets
                without linearly scaling compliance headcount. When a new regulation applies, it
                becomes a calibration exercise within the existing framework rather than a ground-up
                program build.
              </p>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                {" "}
                The five-layer stack is the first step toward that architecture. It is not a
                theoretical model — it is a practical implementation blueprint that CASPs can begin
                building today, starting with the governance foundation and working upward through
                each layer in a phased 12-month program.
              </p>{" "}
              <Card
                className="my-8 border-blue-500/20 bg-blue-500/5"
                data-testid="card-recommendations"
              >
                {" "}
                <CardContent className="py-6">
                  {" "}
                  <h4 className="font-bold mb-4 text-gray-900 dark:text-white">
                    Recommendations
                  </h4>{" "}
                  <ul className="space-y-3 text-gray-700 dark:text-gray-300 text-sm">
                    {" "}
                    <li className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        <strong>Audit your current structure.</strong> Map your existing compliance
                        activities to the five-layer model. Identify where you have duplication and
                        where you have gaps — the seams where neither team owns the integrated
                        requirement.
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        <strong>Reorganize by function, not by regulation.</strong> Consolidate your
                        MiCA and DORA teams into the five functional areas: ICT Governance, Vendor
                        Risk, Incident Management, Resilience Testing, and Market Conduct. Each
                        function owns its deliverables across both regulations.
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        <strong>Calibrate to the higher standard.</strong> For every control,
                        determine which regulation imposes the more prescriptive requirement and
                        build to that standard. The lower-standard regulation is automatically
                        satisfied.
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        <strong>Invest in the governance foundation first.</strong> Layer 1 is the
                        dependency for everything above it. Do not rush to Layer 4 (NCA
                        authorization) before Layers 1-3 are operational — you will build on sand.
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        <strong>Design for portability from day one.</strong> Build Layers 1-2 with
                        global standards (ISO 27001, NIST CSF) so they transfer to new jurisdictions
                        without rebuilding. Treat Layers 3-5 as jurisdiction-specific calibration on
                        a portable foundation.
                      </span>{" "}
                    </li>{" "}
                  </ul>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                {" "}
                This analysis was developed in collaboration with{" "}
                <a
                  href="https://www.linkedin.com/in/aamusategui"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Antonio Batalla
                </a>
                , whose work on EU regulatory frameworks and the "double layer" problem has been
                instrumental in identifying the structural challenges that the five-layer stack
                addresses. For ongoing analysis of legaltech and digital business regulation, see
                his{" "}
                <a
                  href="https://www.linkedin.com/newsletters/legaltech-digital-businesses-7349087077604429825/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  LegalTech & Digital Businesses newsletter
                </a>
                .
              </p>{" "}
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {" "}
                We welcome industry engagement on this framework. If you are building a CASP
                compliance program, navigating NCA authorization, or evaluating cross-border
                expansion strategies, we are interested in hearing how the five-layer model maps to
                your operational reality.
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <Separator className="my-12 bg-gray-200 dark:bg-white/10" /> {/* Author Box */}
          <Card className="my-12 border-gray-200 dark:border-white/10" data-testid="card-author">
            {" "}
            <CardContent className="py-6">
              {" "}
              <div className="flex flex-col sm:flex-row gap-6">
                {" "}
                <div className="flex-shrink-0">
                  {" "}
                  <div className="w-16 h-16 rounded-md bg-blue-500/10 flex items-center justify-center">
                    {" "}
                    <Users className="h-8 w-8 text-blue-500" />{" "}
                  </div>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h4 className="font-bold text-gray-900 dark:text-white mb-1">
                    About the Author
                  </h4>{" "}
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {" "}
                    <strong>Geoffrey Madu</strong> is the Founder & CEO of Halogate, a regulatory
                    technology platform for digital asset compliance. He works with CASPs, financial
                    institutions, and regulatory bodies to build scalable compliance architectures
                    that satisfy multiple regulatory regimes simultaneously.
                  </p>{" "}
                  <h4 className="font-bold text-gray-900 dark:text-white mb-1">Contributor</h4>{" "}
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {" "}
                    <a
                      href="https://www.linkedin.com/in/aamusategui"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                      data-testid="link-author-contributor-linkedin"
                    >
                      Antonio Batalla
                    </a>{" "}
                    is a legal technology expert specializing in EU regulatory frameworks for
                    digital businesses. His analysis of the "double layer" compliance problem
                    informed the structural framework presented in this whitepaper. Subscribe to his{" "}
                    <a
                      href="https://www.linkedin.com/newsletters/legaltech-digital-businesses-7349087077604429825/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                      data-testid="link-author-contributor-newsletter"
                    >
                      LegalTech & Digital Businesses newsletter
                    </a>{" "}
                    for ongoing regulatory analysis.
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          {/* Companion Article Link */}
          <div className="my-8 p-6 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-white/5 dark:to-white/[0.02] border border-gray-200 dark:border-white/10">
            {" "}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <BookOpen className="h-6 w-6 text-blue-500 flex-shrink-0" />{" "}
                <div>
                  {" "}
                  <p className="font-semibold text-gray-900 dark:text-white">
                    Read the companion article
                  </p>{" "}
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    A concise overview of the DORA-MiCA integration framework
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <Button variant="outline" data-testid="button-companion-article" asChild>
                <Link href="/blog/dora-mica-unified-compliance-stack">
                  {" "}
                  Read Article
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
          {/* CTA */}
          <Card
            className="my-12 border-blue-500/30 bg-gradient-to-r from-blue-500/10 to-cyan-500/10"
            data-testid="card-cta-bottom"
          >
            {" "}
            <CardContent className="py-8 text-center">
              {" "}
              <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                {" "}
                See how Halogate automates DORA-MiCA compliance
              </h3>{" "}
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
                {" "}
                From unified vendor registers to dual-path incident reporting, the Halogate platform
                implements the five-layer integration stack so your team can focus on the business —
                not on maintaining parallel compliance programs.
              </p>{" "}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                {" "}
                <Button
                  className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white border-0"
                  data-testid="button-cta-demo-bottom"
                  asChild
                >
                  <Link href="/request-demo">
                    {" "}
                    Book a Consultation
                    <ArrowRight className="ml-2 h-4 w-4" />{" "}
                  </Link>
                </Button>{" "}
                <Button variant="outline" data-testid="button-cta-tour" asChild>
                  <Link href="/product-tour">
                    {" "}
                    Explore the Platform
                    <ExternalLink className="ml-2 h-4 w-4" />{" "}
                  </Link>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </article>{" "}
    </PublicLayout>
  );
}
