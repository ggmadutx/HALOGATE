import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NetworkVisualization } from "@/components/ui/NetworkVisualization";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import chainEvidenceMeshImg from "@/assets/images/chain-evidence-mesh.png";
import sovereignReportingImg from "@/assets/images/sovereign-reporting.png";
import dsarAutomationImg from "@/assets/images/dsar-automation.png";
import controlsLibraryImg from "@/assets/images/controls-library.png";
import privacyVaultImg from "@/assets/images/privacy-vault.png";
import {
  ArrowRight, Check, X, ChevronRight, Menu,
  Fingerprint, Network, FileSearch, Lock, ClipboardCheck,
  Workflow, Target, BarChart3,
  Briefcase, Gavel, ShieldCheck, Settings2,
  Brain, Building2,
  Trash2
} from "lucide-react";

function HalogateLogo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <img
      src="/images/halogate-logo.jpg"
      alt="Halogate"
      className={`${className} object-contain`}
    />
  );
}

const features = [
  {
    id: "chain-evidence",
    label: "Auditor-Ready Evidence",
    icon: Network,
    description: "Every compliance action generates a tamper-evident audit trail anchored to the blockchain. No more screenshot scrambles before audits.",
    bullets: ["Tamper-evident audit trails", "No more screenshot scrambles", "Works across 30+ chains"],
    image: chainEvidenceMeshImg,
  },
  {
    id: "controls",
    label: "Pre-Built Controls",
    icon: ClipboardCheck,
    description: "2,000+ controls mapped across 75+ frameworks. One control satisfies MiCA, DORA, OCC, NDPA, and GDPR simultaneously. No framework switching.",
    bullets: ["One control = multiple regulations", "75+ frameworks, one dashboard", "MiCA + GDPR + OCC + NDPA + more"],
    image: controlsLibraryImg,
  },
  {
    id: "dsar",
    label: "Data Requests",
    icon: FileSearch,
    description: "Find PII across every system, generate response packages automatically, and close DSARs in hours instead of weeks.",
    bullets: ["Find PII across systems", "Generate response packages", "Close requests in hours"],
    image: dsarAutomationImg,
  },
  {
    id: "privacy-vault",
    label: "Prove Deletion",
    icon: Lock,
    description: "Cryptographic proof that data was actually deleted. GDPR Article 17 compliance with auditor-ready deletion certificates.",
    bullets: ["Deletion certificates", "GDPR Article 17 ready", "The hard problem, solved"],
    image: privacyVaultImg,
  },
  {
    id: "reporting",
    label: "Board Reports",
    icon: BarChart3,
    description: "Multi-framework compliance reports for any jurisdiction, generated in minutes. No more last-minute scrambling before board meetings.",
    bullets: ["Multi-framework reports", "Any jurisdiction", "Generated in minutes"],
    image: sovereignReportingImg,
  },
  {
    id: "pii-scanner",
    label: "PII Scanner",
    icon: FileSearch,
    description: "Paste any text and see what we catch. SSNs, credit cards, PHI, emails — all detected in milliseconds. Free, private, no data stored.",
    bullets: ["SSN, CC, Emails, PHI detection", "Runs in milliseconds", "No data storage"],
    image: null,
    isTool: true,
    toolHref: "/free-scanner",
    toolBadge: "Free Tool",
  },
  {
    id: "proof-verifier",
    label: "Proof Verifier",
    icon: Fingerprint,
    description: "Independently verify any cryptographic proof. No trust required — just math. See how audit evidence becomes tamper-evident.",
    bullets: ["RFC 3161 timestamps", "SHA-256 verification", "Independent verification"],
    image: null,
    isTool: true,
    toolHref: "/verify",
    toolBadge: "Free Tool",
  },
];

const personas = [
  {
    title: "Web3 Founders",
    subtitle: "Expand globally without compliance chaos",
    pain: "MiCA + DORA + OCC + NDPA, all in one dashboard",
    icon: Brain,
  },
  {
    title: "Compliance Officers",
    subtitle: "Multi-framework mapping made real",
    pain: "One control, many jurisdictions. No tool switching.",
    icon: Gavel,
  },
  {
    title: "Security Leaders",
    subtitle: "Get your weekends back",
    pain: "Evidence collection runs in the background",
    icon: ShieldCheck,
  },
  {
    title: "Bank Innovation",
    subtitle: "Enter digital assets with confidence",
    pain: "OCC custody compliance mapped out",
    icon: Building2,
  },
  {
    title: "Legal & Counsel",
    subtitle: "Sleep better before audits",
    pain: "Audit trails that actually hold up",
    icon: Briefcase,
  },
];

const stats = [
  { number: "2,000+", label: "controls — never start from a blank page" },
  { number: "75+", label: "frameworks — one mapping covers them all" },
  { number: "170+", label: "integrations — evidence collects itself" },
];

export default function LandingDatabox() {
  const [activeFeature, setActiveFeature] = useState("chain-evidence");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);
  const [featureImgLoaded, setFeatureImgLoaded] = useState(false);
  const [featureImgError, setFeatureImgError] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHeroVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setFeatureImgLoaded(false);
    setFeatureImgError(false);
  }, [activeFeature]);

  useEffect(() => {
    document.title = "Halogate | Compliance Platform for Crypto & Financial Institutions";

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? "property" : "name";
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };

    setMetaTag("description", "Enterprise compliance automation for crypto companies and financial institutions. ISO 27001, SOC 2, GDPR, MiCA readiness with blockchain-anchored evidence and cryptographic proof.", false);
    setMetaTag("og:title", "Halogate | Blockchain Compliance Platform");
    setMetaTag("og:description", "Blockchain compliance auditor-ready. Across 75+ frameworks — MiCA, GDPR, OCC, NDPA, DORA, and more. Bitcoin-anchored evidence. Cryptographic proof of compliance.");
    setMetaTag("og:type", "website");
    setMetaTag("og:url", "https://halogate.io");
    setMetaTag("og:site_name", "Halogate");
    setMetaTag("og:image", "https://halogate.io/halogate-logo.jpg");
    setMetaTag("og:image:width", "400");
    setMetaTag("og:image:height", "400");
    setMetaTag("og:image:type", "image/jpeg");
    setMetaTag("twitter:card", "summary_large_image", false);
    setMetaTag("twitter:title", "Halogate | Blockchain Compliance Platform", false);
    setMetaTag("twitter:description", "Blockchain compliance auditor-ready. Across 75+ frameworks — MiCA, GDPR, OCC, NDPA, DORA, and more.", false);
    setMetaTag("twitter:image", "https://halogate.io/halogate-logo.jpg", false);

    return () => { document.title = "Halogate"; };
  }, []);

  const currentFeature = features.find((f) => f.id === activeFeature) || features[0];
  const FeatureIcon = currentFeature.icon;

  const navLinks = [
    { label: "Features", href: "#features", isAnchor: true },
    { label: "Verify", href: "/verify", isAnchor: false },
    { label: "Networks", href: "/chain-networks", isAnchor: false },
    { label: "Security", href: "/security", isAnchor: false },
    { label: "Trust Center", href: "/trust", isAnchor: false },
    { label: "Insights", href: "/insights", isAnchor: false },
    { label: "MiCA Readiness", href: "/mica-readiness", isAnchor: false },
    { label: "Pricing", href: "/pricing", isAnchor: false },
    { label: "Live Demos", href: "/demos", isAnchor: false },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0a0f] text-gray-900 dark:text-white relative">
      <div className="fixed inset-0 pointer-events-none z-0">
        <NetworkVisualization className="opacity-40 dark:opacity-50" />
      </div>

      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/5" role="navigation" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <HalogateLogo className="w-9 h-9" />
            <span className="text-xl font-semibold tracking-tight">Halogate</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) =>
              link.isAnchor ? (
                <a key={link.label} href={link.href} className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors" data-testid={`nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}>{link.label}</a>
              ) : (
                <Link key={link.label} href={link.href} className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors" data-testid={`nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}>{link.label}</Link>
              )
            )}
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button variant="ghost" size="sm" className="hidden sm:block text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button size="sm" className="hidden sm:block bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 text-white" asChild>
              <Link href="/request-demo">Get Started<ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
            <button
              className="md:hidden p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-[#0a0a0f] border-t border-gray-200 dark:border-white/5 animate-in slide-in-from-top-2">
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) =>
                link.isAnchor ? (
                  <a key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5 rounded-md transition-colors" data-testid={`mobile-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}>{link.label}</a>
                ) : (
                  <Link key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5 rounded-md transition-colors" data-testid={`mobile-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}>{link.label}</Link>
                )
              )}
              <div className="pt-2 border-t border-gray-200 dark:border-white/10 space-y-2">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
                </Button>
                <Button className="w-full bg-gradient-to-r from-teal-600 to-teal-500" asChild>
                  <Link href="/request-demo" onClick={() => setMobileMenuOpen(false)}>Get Started<ArrowRight className="w-4 h-4 ml-1" /></Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      <section className="pt-36 pb-24 px-6 relative z-10" aria-label="Hero">
        <div
          className="max-w-4xl mx-auto text-center relative z-10 transition-all duration-700 ease-out"
          style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? "translateY(0)" : "translateY(16px)",
          }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 mb-8">
            <span className="text-xs font-medium text-teal-600 dark:text-teal-400 font-mono">FOR CRYPTO COMPANIES & REGULATED FINANCIAL INSTITUTIONS</span>
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight mb-8">
            {"Blockchain compliance "}
            <span style={{ background: "linear-gradient(135deg, #2dd4bf 0%, #14b8a6 50%, #64FFDA 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>auditor-ready.</span>
            <br />
            <span className="text-gray-500 dark:text-gray-400">Across every jurisdiction.</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10">
            Get audit-ready across 75+ frameworks — whether you're navigating MiCA, GDPR, or OCC custody requirements.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <Button
              size="lg"
              className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 h-13 px-10 text-base text-white shadow-lg shadow-teal-500/20"
              data-testid="button-request-demo"
              asChild
            >
              <Link href="/request-demo">See Where You Stand<ArrowRight className="w-5 h-5 ml-2" /></Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 hover:border-amber-500/60 h-13 px-8 text-base"
              data-testid="button-mica-assessment"
              asChild
            >
              <Link href="/mica-assessment">MiCA authorisation required? Free assessment →</Link>
            </Button>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-500 mb-16">
            {"We use Halogate ourselves. "}
            <Link href="/trust" className="text-teal-600 dark:text-teal-400 hover:underline">See our Trust Center →</Link>
          </p>

          <div className="max-w-4xl mx-auto rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02] overflow-hidden shadow-2xl shadow-black/5 dark:shadow-black/30">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-white/[0.04] border-b border-gray-200 dark:border-white/10">
              <div className="w-3 h-3 rounded-full bg-red-400/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-400/70" />
              <div className="w-3 h-3 rounded-full bg-green-400/70" />
              <span className="text-xs text-gray-400 ml-2 font-mono">halogate — compliance dashboard</span>
            </div>
            <div className="p-6 md:p-8 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg bg-white dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 p-4">
                  <div className="text-xs text-gray-500 mb-1 font-mono">Compliance Score</div>
                  <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">94%</div>
                  <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <div className="bg-teal-500 h-1.5 rounded-full" style={{ width: "94%" }} />
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 p-4">
                  <div className="text-xs text-gray-500 mb-1 font-mono">Active Frameworks</div>
                  <div className="text-2xl font-bold">12</div>
                  <div className="flex gap-1 mt-2">
                    {["SOC 2", "GDPR", "MiCA"].map((f) => (
                      <span key={f} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">{f}</span>
                    ))}
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">+9</span>
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 p-4">
                  <div className="text-xs text-gray-500 mb-1 font-mono">Evidence Anchored</div>
                  <div className="text-2xl font-bold">847</div>
                  <div className="flex items-center gap-1 mt-2">
                    <Fingerprint className="w-3 h-3 text-teal-500" />
                    <span className="text-[9px] font-mono text-gray-500">Bitcoin-verified</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: "Controls Mapped", value: "312/340", pct: 92 },
                  { label: "DSARs Resolved", value: "28/30", pct: 93 },
                  { label: "Risk Items", value: "3 open", pct: 85 },
                  { label: "Audit Ready", value: "On track", pct: 100 },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg bg-white dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 p-3">
                    <div className="text-[10px] text-gray-500 font-mono mb-1">{item.label}</div>
                    <div className="text-sm font-semibold">{item.value}</div>
                    <div className="mt-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                      <div className="bg-teal-500 h-1 rounded-full" style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-28 px-6 relative z-10" aria-label="Features">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <Target className="w-3.5 h-3.5 text-teal-500" />
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">Platform</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything you need. Nothing you don't.
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              Product capabilities, free tools, and proof verification — all in one place.
            </p>
          </div>

          <div className="grid lg:grid-cols-[280px_1fr] gap-8">
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
              {features.map((feature) => {
                const Icon = feature.icon;
                const isActive = activeFeature === feature.id;
                return (
                  <button
                    key={feature.id}
                    onClick={() => setActiveFeature(feature.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left whitespace-nowrap lg:whitespace-normal transition-all flex-shrink-0 ${
                      isActive
                        ? "bg-teal-500/10 border border-teal-500/30 text-gray-900 dark:text-white"
                        : "bg-transparent border border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/[0.03]"
                    }`}
                    data-testid={`feature-tab-${feature.id}`}
                  >
                    <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-teal-500" : "text-gray-400"}`} />
                    <span className="text-sm font-medium">{feature.label}</span>
                    {"isTool" in feature && feature.isTool && (
                      <Badge variant="outline" className="ml-auto text-[9px] bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20 font-mono">FREE</Badge>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] overflow-hidden">
              <div className="p-8 md:p-10">
                <div className="flex items-start gap-4 mb-6">
                  <div className="p-2.5 rounded-lg bg-teal-500/10 border border-teal-500/20 flex-shrink-0">
                    <FeatureIcon className="w-6 h-6 text-teal-500" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-1">{currentFeature.label}</h3>
                    {"isTool" in currentFeature && currentFeature.isTool && (
                      <Badge variant="outline" className="bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20 font-mono text-[10px] uppercase">
                        {(currentFeature as any).toolBadge}
                      </Badge>
                    )}
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-6 text-base leading-relaxed">
                  {currentFeature.description}
                </p>
                <ul className="space-y-3 mb-8">
                  {currentFeature.bullets.map((bullet, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700 dark:text-gray-300">{bullet}</span>
                    </li>
                  ))}
                </ul>
                {"isTool" in currentFeature && currentFeature.isTool ? (
                  <Button className="bg-teal-600 hover:bg-teal-500 text-white border-0" data-testid={`button-tool-${currentFeature.id}`} asChild>
                    <Link href={(currentFeature as any).toolHref}>
                      {"Try it free"}
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                ) : currentFeature.image ? (
                  <div className="rounded-lg border border-gray-200 dark:border-white/10 overflow-hidden bg-gray-50 dark:bg-gray-900/50">
                    <img
                      src={currentFeature.image}
                      alt={currentFeature.label}
                      className={`w-full h-auto max-h-[320px] object-cover transition-opacity duration-300 ${featureImgLoaded ? "opacity-100" : "opacity-0"}`}
                      onLoad={() => setFeatureImgLoaded(true)}
                      onError={() => setFeatureImgError(true)}
                    />
                    {!featureImgLoaded && !featureImgError && (
                      <div className="h-[200px] flex items-center justify-center">
                        <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-6 px-6 relative z-10">
        <div className="max-w-4xl mx-auto">
          <Link href="/occ-crypto-custody-audit-program" className="block" data-testid="link-occ-banner">
            <div className="flex items-center justify-between gap-4 px-6 py-4 rounded-xl border border-indigo-500/30 bg-white dark:bg-white/[0.02] hover:border-indigo-500/50 transition-all group">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex-shrink-0">
                  <Building2 className="w-5 h-5 text-indigo-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">OCC Crypto Custody Audit Program</span>
                    <Badge variant="outline" className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20 font-mono text-[9px] uppercase">For Banks</Badge>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">127 controls across 8 examination domains for banks entering digital asset custody</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 transition-colors flex-shrink-0" />
            </div>
          </Link>
        </div>
      </section>

      <section className="py-28 px-6 relative z-10" aria-label="Proof of Deletion">
        <div className="max-w-5xl mx-auto">
          <div className="rounded-xl border border-purple-500/30 bg-gradient-to-br from-purple-950/20 via-gray-900/80 to-indigo-950/20 overflow-hidden">
            <div className="p-8 md:p-12">
              <div className="grid md:grid-cols-[1fr_auto] gap-10 items-center">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 mb-6">
                    <span className="text-xs font-mono font-medium text-purple-300 uppercase tracking-wider">Our Unfair Advantage</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                    Blockchain is forever.<br />GDPR demands deletion.
                  </h2>
                  <p className="text-gray-300 mb-8 text-lg">
                    We solved both.
                  </p>
                  <ul className="space-y-4 mb-8">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-purple-300 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-200">Cryptographic proof of deletion — not just "trust us"</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-purple-300 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-200">Auditor-ready deletion certificates that hold up</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-purple-300 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-200">GDPR Article 17 + blockchain, fully reconciled</span>
                    </li>
                  </ul>
                  <p className="text-sm text-purple-200/70">
                    {"Want to see it work? "}
                    <Link href="/demos" className="text-purple-300 hover:text-purple-100 underline underline-offset-2">Try the live demo</Link>
                  </p>
                </div>
                <div className="hidden md:flex flex-col items-center text-center gap-6">
                  <div className="w-28 h-28 rounded-full bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border border-purple-400/30 flex items-center justify-center">
                    <Trash2 className="w-12 h-12 text-purple-300" />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-2xl font-bold text-white">GDPR Art. 17</p>
                      <p className="text-gray-400 text-xs">Right to Erasure</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white">RFC 3161</p>
                      <p className="text-gray-400 text-xs">Timestamped certificates</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 relative z-10" aria-label="Who it's for">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Built for the people who do the work</h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">From founders facing their first audit to compliance teams managing dozens of frameworks.</p>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory -mx-6 px-6">
            {personas.map((persona) => {
              const Icon = persona.icon;
              return (
                <div
                  key={persona.title}
                  className="flex-shrink-0 w-[240px] snap-start rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] p-6 hover:border-teal-500/30 transition-all"
                >
                  <div className="w-10 h-10 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-teal-500" />
                  </div>
                  <h3 className="font-semibold mb-1">{persona.title}</h3>
                  <p className="text-sm text-teal-600 dark:text-teal-400 font-medium mb-3">{persona.subtitle}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{persona.pain}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">One platform. Four breakthroughs.</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: ClipboardCheck, color: "teal", title: "Unified GRC", stat: "2,000+ controls", desc: "Map once, satisfy many. The end of compliance silos." },
              { icon: Workflow, color: "purple", title: "Automation", stat: "170+ integrations", desc: "Evidence collected automatically. Audit packages in minutes." },
              { icon: Brain, color: "blue", title: "Agentic AI", stat: "Real-time detection", desc: "Detects PII, flags gaps, drafts remediations — you stay in control." },
              { icon: Network, color: "amber", title: "Blockchain Native", stat: "30+ chains", desc: "MiCA, DORA, Travel Rule, OCC Custody — built in from day one." },
            ].map((pillar) => {
              const Icon = pillar.icon;
              const colorMap: Record<string, string> = {
                teal: "from-teal-500/20 to-teal-600/10 border-teal-500/30 text-teal-500 hover:border-teal-500/50",
                purple: "from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-500 hover:border-purple-500/50",
                blue: "from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-500 hover:border-blue-500/50",
                amber: "from-amber-500/20 to-amber-600/10 border-amber-500/30 text-amber-500 hover:border-amber-500/50",
              };
              const colors = colorMap[pillar.color] || colorMap.teal;
              const iconColor = colors.split(" ").find(c => c.startsWith("text-")) || "text-teal-500";
              return (
                <div key={pillar.title} className={`p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 ${colors.includes("hover:") ? colors.split(" ").filter(c => c.startsWith("hover:")).join(" ") : ""} transition-all`}>
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${colors.split(" ").slice(0, 3).join(" ")} flex items-center justify-center mb-4`}>
                    <Icon className={`w-6 h-6 ${iconColor}`} />
                  </div>
                  <h3 className="text-lg font-semibold mb-1">{pillar.title}</h3>
                  <p className="text-sm font-mono text-teal-600 dark:text-teal-400 mb-2">{pillar.stat}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 border-y border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02] relative z-10">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div
                  className="text-4xl md:text-5xl font-bold mb-2"
                  style={{
                    background: "linear-gradient(135deg, #2dd4bf 0%, #14b8a6 50%, #64FFDA 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {stat.number}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-28 px-6 relative z-10" aria-label="Final CTA">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">See where you stand</h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
            Get a clear picture of your compliance posture across every framework that matters to your business.
          </p>
          <Button
            size="lg"
            className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 h-13 px-10 text-base text-white shadow-lg shadow-teal-500/20"
            data-testid="button-final-cta"
            asChild
          >
            <Link href="/request-demo">Get Started<ArrowRight className="w-5 h-5 ml-2" /></Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-gray-200 dark:border-white/5 py-12 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <HalogateLogo className="w-7 h-7" />
              <span className="text-sm font-medium">Halogate</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6">
              {[
                { label: "Trust Center", href: "/trust" },
                { label: "Security", href: "/security" },
                { label: "Pricing", href: "/pricing" },
                { label: "Verify", href: "/verify" },
                { label: "Live Demos", href: "/demos" },
              ].map((link) => (
                <Link key={link.label} href={link.href} className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors" data-testid={`footer-${link.label.toLowerCase().replace(/\s/g, "-")}`}>{link.label}</Link>
              ))}
            </div>
            <p className="text-xs text-gray-400">Halogate, Inc.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
