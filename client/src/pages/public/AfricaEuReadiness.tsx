import { Link } from "wouter";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Globe2,
  Shield,
  FileCheck2,
  Repeat,
  ListChecks,
  Building2,
  Sparkles,
  Layers,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  FileDown,
  Scale,
  MapPin,
  Network,
} from "lucide-react";

const localFrameworks = [
  { code: "POPIA", region: "South Africa", note: "Protection of Personal Information Act" },
  { code: "NDPA", region: "Nigeria", note: "Nigeria Data Protection Act 2023" },
  { code: "FSCA", region: "South Africa", note: "Financial Sector Conduct Authority" },
  { code: "Kenya DPA", region: "Kenya", note: "Data Protection Act 2019" },
  {
    code: "VAITOS",
    region: "Mauritius",
    note: "Virtual Asset & Initial Token Offering Services Act",
  },
  { code: "Rwanda DPP", region: "Rwanda", note: "Data Protection & Privacy Law" },
];

const euFrameworks = [
  { code: "GDPR", note: "Regulation (EU) 2016/679" },
  { code: "MiCA", note: "Regulation (EU) 2023/1114" },
  { code: "DORA", note: "Regulation (EU) 2022/2554" },
  { code: "NIS2", note: "Directive (EU) 2022/2555" },
];

const outputs = [
  {
    icon: ListChecks,
    title: "Cross-mapped control library",
    body: "Every control in your local framework lit up against its GDPR, MiCA, DORA, and NIS2 equivalent. Implement once, satisfy everywhere.",
  },
  {
    icon: AlertTriangle,
    title: "Africa → EU gap report",
    body: "Auto-generated readiness gap analysis showing exactly what's missing to satisfy EU obligations on top of your existing local posture.",
  },
  {
    icon: FileDown,
    title: "Auditor-ready evidence pack",
    body: "Big 4–formatted exports (Deloitte, PwC, EY, KPMG) covering both your local regulator and any EU counterpart, signed and timestamped.",
  },
  {
    icon: Repeat,
    title: "Continuous change monitoring",
    body: "When MiCA Level 2/3 measures or GDPR guidance changes, you don't redo the work — the mesh re-maps and flags only the deltas.",
  },
];

const steps = [
  {
    n: "01",
    title: "Connect your local posture",
    body: "Import existing POPIA, NDPA, FSCA, Kenya DPA, or VAITOS controls — or start from a template. Halogate fingerprints what you already have.",
  },
  {
    n: "02",
    title: "Pick your EU corridor",
    body: "Tell us where you're heading: GDPR for data flows, MiCA for crypto-asset services, DORA for financial resilience, NIS2 for critical entities.",
  },
  {
    n: "03",
    title: "Halogate cross-maps automatically",
    body: "The jurisdiction mesh resolves equivalences across frameworks, surfaces collisions, and proposes the shortest path to dual readiness.",
  },
  {
    n: "04",
    title: "Export, prove, and maintain",
    body: "Generate the audit pack for your local regulator and EU counterpart in the same workflow. Stay synced as either side updates.",
  },
];

const buyers = [
  { icon: Building2, label: "African fintechs expanding to EU" },
  { icon: TrendingUp, label: "Payments & remittance corridors" },
  { icon: Globe2, label: "Crypto exchanges, custodians & VASPs" },
  { icon: Scale, label: "BPOs & processors handling EU data" },
  { icon: Sparkles, label: "African SaaS selling to EU customers" },
  { icon: Network, label: "Banks bridging US ↔ EU ↔ Africa" },
];

export default function AfricaEuReadiness() {
  return (
    <PublicLayout breadcrumbs={[{ label: "Africa → EU Readiness", href: "/africa-eu-readiness" }]}>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0a0a0f] text-white py-24 px-6 border-b border-white/5">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-transparent to-transparent"></div>
        </div>
        <div className="max-w-5xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 mb-8">
            <span className="text-xs font-medium text-teal-400 font-mono tracking-wider uppercase">
              Africa → EU Corridor · One Evidence Mesh
            </span>
          </div>
          <h1
            className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]"
            data-testid="text-hero-title"
          >
            African license.
            <br />
            <span className="text-gray-400">EU readiness, no rework.</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed">
            African firms spend months duplicating compliance work to satisfy GDPR, MiCA, and DORA
            on top of POPIA, NDPA, or FSCA. Halogate's jurisdiction mesh maps your local controls to
            EU obligations automatically — so you implement once and prove twice.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              asChild
              size="lg"
              className="min-h-12 px-8 text-base bg-teal-600 hover:bg-teal-500 text-white border-0 shadow-lg shadow-teal-500/20"
              data-testid="button-hero-scanner"
            >
              <Link href="/free-scanner">
                Run a free corridor scan
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="min-h-12 px-8 text-base border-white/15 text-white hover:bg-white/5"
              data-testid="button-hero-consultation"
            >
              <Link href="/consultation">Book a corridor walkthrough</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Problem strip */}
      <section className="py-16 px-6 border-b border-gray-200 dark:border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3" data-testid="text-problem-title">
              The duplication tax on African firms
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Most African firms run two parallel compliance programs — one for the local regulator,
              another for EU readiness. Same evidence, restated four different ways.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <Card className="bg-muted/30">
              <CardContent className="pt-6">
                <p className="text-3xl font-bold text-primary mb-2">6–9 mo</p>
                <p className="text-sm text-muted-foreground">
                  typical time spent re-mapping local controls to GDPR before the first EU customer
                  ships.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-6">
                <p className="text-3xl font-bold text-primary mb-2">3–4×</p>
                <p className="text-sm text-muted-foreground">
                  evidence is restated across local, GDPR, MiCA, and DORA workstreams when programs
                  run in parallel.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-6">
                <p className="text-3xl font-bold text-primary mb-2">Quarterly</p>
                <p className="text-sm text-muted-foreground">
                  EU regulators ship guidance updates that send local teams back to redo work they
                  already did.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* What's covered */}
      <section className="py-16 px-6 border-b border-gray-200 dark:border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3" data-testid="text-coverage-title">
              One mesh, both sides of the corridor
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Halogate already ships deep, per-article control libraries for the frameworks that
              matter on this corridor — and the cross-mappings between them.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  <CardTitle>African frameworks</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {localFrameworks.map((f) => (
                    <li
                      key={f.code}
                      className="flex items-start gap-3"
                      data-testid={`item-local-${f.code.toLowerCase().replace(/\s/g, "-")}`}
                    >
                      <Badge variant="outline" className="shrink-0 font-mono">
                        {f.code}
                      </Badge>
                      <div>
                        <p className="text-sm font-medium">{f.region}</p>
                        <p className="text-xs text-muted-foreground">{f.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-primary" />
                  <CardTitle>EU obligations</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {euFrameworks.map((f) => (
                    <li
                      key={f.code}
                      className="flex items-start gap-3"
                      data-testid={`item-eu-${f.code.toLowerCase()}`}
                    >
                      <Badge variant="outline" className="shrink-0 font-mono">
                        {f.code}
                      </Badge>
                      <div>
                        <p className="text-sm font-medium">{f.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-xs text-muted-foreground flex items-start gap-2">
                    <Layers className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    Plus Mauritius VAITOS as a recognised EU-bridge route under MiCA Article 60
                    third-country access provisions.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-6 border-b border-gray-200 dark:border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3" data-testid="text-how-title">
              How the corridor flow works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A single guided path takes you from local posture to EU-ready exports — without
              standing up a second compliance program.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((s) => (
              <Card key={s.n} className="hover-elevate" data-testid={`card-step-${s.n}`}>
                <CardContent className="pt-6">
                  <p className="text-xs font-mono text-primary mb-2">STEP {s.n}</p>
                  <p className="font-semibold mb-2">{s.title}</p>
                  <p className="text-sm text-muted-foreground">{s.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Outputs */}
      <section className="py-16 px-6 border-b border-gray-200 dark:border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3" data-testid="text-outputs-title">
              What you actually get
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Tangible outputs your auditors, buyers, and EU partners can act on — generated from
              your existing posture, not from scratch.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {outputs.map((o) => (
              <Card
                key={o.title}
                className="hover-elevate"
                data-testid={`card-output-${o.title.toLowerCase().replace(/\s/g, "-")}`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                      <o.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold mb-1">{o.title}</p>
                      <p className="text-sm text-muted-foreground">{o.body}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Buyers */}
      <section className="py-16 px-6 border-b border-gray-200 dark:border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3" data-testid="text-buyers-title">
              Built for the firms doing this work today
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              If you're answering EU due-diligence questionnaires from a local-only compliance
              posture, this corridor is for you.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {buyers.map((b) => (
              <div
                key={b.label}
                className="flex items-center gap-3 rounded-md border border-border bg-muted/20 px-4 py-3"
                data-testid={`item-buyer-${b.label
                  .toLowerCase()
                  .replace(/\s+/g, "-")
                  .replace(/[^\w-]/g, "")}`}
              >
                <b.icon className="w-5 h-5 text-primary shrink-0" />
                <span className="text-sm font-medium">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Halogate */}
      <section className="py-16 px-6 border-b border-gray-200 dark:border-white/5 bg-muted/20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3" data-testid="text-why-title">
              Why Halogate is the corridor translator
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                icon: Network,
                title: "Mesh, not checklists",
                body: "Frameworks are graph-connected, not stored as separate spreadsheets. Evidence flows where it's needed.",
              },
              {
                icon: Shield,
                title: "African-first, EU-native",
                body: "Built for firms operating across both — not an EU tool retrofitted with an Africa pack.",
              },
              {
                icon: FileCheck2,
                title: "Big-4 audit shape",
                body: "Exports already match the format Deloitte, PwC, EY, and KPMG ask for — useful on either side of the corridor.",
              },
            ].map((w) => (
              <Card
                key={w.title}
                className="bg-background"
                data-testid={`card-why-${w.title
                  .toLowerCase()
                  .replace(/\s+/g, "-")
                  .replace(/[^\w-]/g, "")}`}
              >
                <CardContent className="pt-6">
                  <w.icon className="w-6 h-6 text-primary mb-3" />
                  <p className="font-semibold mb-1">{w.title}</p>
                  <p className="text-sm text-muted-foreground">{w.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-cta-title">
            Stop running two compliance programs.
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Run a corridor scan in under 10 minutes — see exactly which of your existing controls
            already satisfy GDPR, MiCA, and DORA, and which gaps are real.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" className="min-h-12 px-8" data-testid="button-cta-scanner">
              <Link href="/free-scanner">
                Run free corridor scan
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="min-h-12 px-8"
              data-testid="button-cta-consultation"
            >
              <Link href="/consultation">Book a corridor walkthrough</Link>
            </Button>
          </div>
          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> POPIA · NDPA · FSCA · Kenya ·
              Mauritius
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> GDPR · MiCA · DORA · NIS2
            </span>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
