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
  Workflow, Target, BarChart3, Megaphone,
  Briefcase, Gavel, ShieldCheck, Settings2,
  Link2, MapPin, Eye, Brain, Send, Calendar,
  Shield, CheckCircle2, Trash2, Building2, Users,
  ListChecks, FileCheck, SearchCheck, BookOpen
} from "lucide-react";

const rotatingWords = ["crypto companies", "banks", "fintechs", "custodians", "regulated institutions"];

function RotatingText() {
  const [index, setIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % rotatingWords.length);
        setIsAnimating(false);
      }, 300);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="relative inline-block min-w-[280px]">
      <span
        className={`inline-block transition-all duration-300 ${
          isAnimating ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
        }`}
        style={{
          background: "linear-gradient(135deg, #2dd4bf 0%, #14b8a6 50%, #64FFDA 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        {rotatingWords[index]}
      </span>
    </span>
  );
}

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
    description: "Tired of auditors asking for the same screenshots again? We generate tamper-evident evidence that helps streamline audits.",
    bullets: ["Tamper-evident audit trails", "No more screenshot scrambles", "Works across 30+ chains"],
    image: chainEvidenceMeshImg,
  },
  {
    id: "controls",
    label: "Pre-Built Controls",
    icon: ClipboardCheck,
    description: "Writing controls from scratch takes months. We have 2,000+ ready to go—just pick the ones that apply to you.",
    bullets: ["SOC 2, MiCA, DORA covered", "One control, many frameworks", "Skip the blank page problem"],
    image: controlsLibraryImg,
  },
  {
    id: "dsar",
    label: "Data Requests",
    icon: FileSearch,
    description: "Someone requests their data under GDPR. Instead of a week-long treasure hunt, you find it in one place.",
    bullets: ["Find PII across systems", "Generate response packages", "Stop dreading the inbox"],
    image: dsarAutomationImg,
  },
  {
    id: "privacy-vault",
    label: "Prove Deletion",
    icon: Lock,
    description: "Blockchain is forever. GDPR says delete. Our crypto-shredding approach gives you both—with tamper-evident proof.",
    bullets: ["Deletion certificates", "GDPR Article 17 ready", "The hard problem, solved"],
    image: privacyVaultImg,
  },
  {
    id: "reporting",
    label: "Board Reports",
    icon: BarChart3,
    description: "Board meeting tomorrow and someone just asked about compliance status. Generate the report, not the excuse.",
    bullets: ["Multi-framework reports", "Any jurisdiction", "Less last-minute scrambling"],
    image: sovereignReportingImg,
  },
];

const personas = [
  {
    title: "Founders",
    subtitle: "Stop dreading the compliance question",
    bullets: [
      "Have an answer when investors ask about SOC 2",
      "Board decks with real compliance data",
      "Turn compliance into a trust signal, not a blocker",
    ],
    icon: Briefcase,
  },
  {
    title: "Legal & Counsel",
    subtitle: "Sleep better before audits",
    bullets: [
      "Audit trails that actually hold up",
      "DSAR responses without the treasure hunt",
      "Deletion proof that satisfies regulators",
    ],
    icon: Gavel,
  },
  {
    title: "Security Leaders",
    subtitle: "Get your weekends back",
    bullets: [
      "Evidence collection that runs in the background",
      "Tamper-evident audit trails",
      "Less quarterly scrambling",
    ],
    icon: ShieldCheck,
  },
  {
    title: "Bank Innovation Leaders",
    subtitle: "Enter digital assets with confidence",
    bullets: [
      "OCC custody and fiduciary compliance mapped out",
      "NIST 800-57 key management readiness paths",
      "Bridge traditional banking supervision to blockchain",
    ],
    icon: Building2,
  },
  {
    title: "Compliance Teams",
    subtitle: "Focus on strategy, not spreadsheets",
    bullets: [
      "One control, many frameworks",
      "Audit packages without the copy-paste",
      "Do the work that matters",
    ],
    icon: Settings2,
  },
];


const stats = [
  { number: "2,000+", label: "Compliance Controls" },
  { number: "75+", label: "Regulatory Frameworks" },
  { number: "170+", label: "Integrations" },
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
      const attr = isProperty ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    setMetaTag('description', 'Enterprise compliance automation for crypto companies and financial institutions. ISO 27001, SOC 2, GDPR, MiCA readiness with blockchain-anchored evidence and cryptographic proof.', false);
    setMetaTag('og:title', 'Halogate | Compliance Platform for Crypto & Financial Institutions');
    setMetaTag('og:description', 'Enterprise compliance automation for crypto companies and financial institutions. ISO 27001, SOC 2, GDPR, MiCA readiness with blockchain-anchored evidence and cryptographic proof.');
    setMetaTag('og:type', 'website');
    setMetaTag('og:url', 'https://halogate.io');
    setMetaTag('og:site_name', 'Halogate');
    setMetaTag('twitter:card', 'summary_large_image', false);
    setMetaTag('twitter:title', 'Halogate | Compliance Platform for Crypto & Financial Institutions', false);
    setMetaTag('twitter:description', 'Enterprise compliance automation for crypto companies and financial institutions. ISO 27001, SOC 2, GDPR, MiCA readiness with blockchain-anchored evidence and cryptographic proof.', false);

    return () => {
      document.title = 'Halogate';
    };
  }, []);
  const currentFeature = features.find((f) => f.id === activeFeature) || features[0];
  const FeatureIcon = currentFeature.icon;

  const navLinks = [
    { label: "Features", href: "#features", isAnchor: true },
    { label: "Verify", href: "/verify", isAnchor: false },
    { label: "Networks", href: "/chain-networks", isAnchor: false },
    { label: "Trust Center", href: "/trust", isAnchor: false },
    { label: "Insights", href: "/insights", isAnchor: false },
    { label: "Security", href: "/security", isAnchor: false },
    { label: "Pricing", href: "/pricing", isAnchor: false },
    { label: "Live Demos", href: "/demos", isAnchor: false },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0a0f] text-gray-900 dark:text-white relative">
      {/* Network background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <NetworkVisualization className="opacity-40 dark:opacity-50" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/5" role="navigation" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <HalogateLogo className="w-9 h-9" />
            <span className="text-xl font-semibold tracking-tight">Halogate</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              link.isAnchor ? (
                <a key={link.label} href={link.href} className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors" data-testid={`nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}>{link.label}</a>
              ) : (
                <Link key={link.label} href={link.href} className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors" data-testid={`nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}>{link.label}</Link>
              )
            ))}
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button variant="ghost" size="sm" className="hidden sm:block text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white" asChild>
              <Link href="/login">
                Sign In
              </Link>
            </Button>
            <Button 
              size="sm" 
              className="hidden sm:block bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 text-white"
              asChild
            >
              <Link href="/request-demo">
                Get Started
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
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
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-[#0a0a0f] border-t border-gray-200 dark:border-white/5 animate-in slide-in-from-top-2">
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                link.isAnchor ? (
                  <a key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5 rounded-md transition-colors" data-testid={`mobile-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}>{link.label}</a>
                ) : (
                  <Link key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5 rounded-md transition-colors" data-testid={`mobile-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}>{link.label}</Link>
                )
              ))}
              <div className="pt-2 border-t border-gray-200 dark:border-white/10 space-y-2">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
                </Button>
                <Button className="w-full bg-gradient-to-r from-teal-600 to-teal-500" asChild>
                  <Link href="/request-demo" onClick={() => setMobileMenuOpen(false)}>
                    Get Started
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative z-10" aria-label="Hero">

        <div
          className="max-w-5xl mx-auto text-center relative z-10 transition-all duration-[600ms] ease-out"
          style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? "translateY(0)" : "translateY(16px)",
          }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 mb-6">
            <span className="text-xs font-medium text-teal-600 dark:text-teal-400 font-mono">FOR CRYPTO COMPANIES & REGULATED FINANCIAL INSTITUTIONS</span>
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight mb-6">
            Your investors asked about{" "}
            <span style={{
              background: "linear-gradient(135deg, #2dd4bf 0%, #14b8a6 50%, #64FFDA 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>SOC 2.</span>
            <br />
            Your regulators asked about{" "}
            <span style={{
              background: "linear-gradient(135deg, #818cf8 0%, #6366f1 50%, #a78bfa 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>OCC.</span>
            <br />
            <span className="text-gray-500 dark:text-gray-400">Now what?</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-8">
            We help crypto companies AND traditional banks get audit-ready—whether you're navigating MiCA or OCC custody requirements.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <Button
              size="lg"
              className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 h-12 px-8 text-base text-white shadow-lg shadow-teal-500/20"
              data-testid="button-request-demo"
              asChild
            >
              <Link href="/request-demo">
                See Where You Stand
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-8 text-base border-gray-300 dark:border-white/20 hover:bg-gray-100 dark:hover:bg-white/5 shadow-sm" data-testid="button-our-compliance" asChild>
              <Link href="/trust">
                How We Use It
              </Link>
            </Button>
          </div>

          {/* Trust Signal - concise */}
          <p className="text-sm text-gray-500 dark:text-gray-500 mb-12">
            We use Halogate ourselves. <Link href="/trust" className="text-teal-600 dark:text-teal-400 hover:underline">See our Trust Center for details →</Link>
          </p>

          <div className="mb-8">
            <p className="text-sm text-gray-500 dark:text-gray-500 mb-4 font-semibold">See it in action:</p>
          </div>

          {/* Blockchain Evidence Verification */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="p-1.5 rounded-md bg-teal-500/10 border border-teal-500/20">
              <Fingerprint className="w-4 h-4 text-teal-500" />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              All compliance evidence is blockchain-anchored for independent verification.{" "}
              <Link href="/verify" className="text-teal-600 dark:text-teal-400 font-medium hover:underline" data-testid="link-verify-on-chain">
                Verify compliance evidence on-chain <ChevronRight className="w-3 h-3 inline" />
              </Link>
            </p>
          </div>

          {/* Trust Anchor: Free Tools - Prove We Aren't Lying */}
          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto mb-8 px-4">
            {/* PII Scanner Card */}
            <div className="group rounded-xl border border-teal-500/30 bg-white dark:bg-gray-900/40 p-1 flex flex-col transition-all hover:border-teal-500/60">
              <div className="p-6 flex flex-col h-full bg-white dark:bg-[#0d0d14] rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-teal-500/10 border border-teal-500/20">
                    <FileSearch className="w-6 h-6 text-teal-500" />
                  </div>
                  <Badge variant="outline" className="bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20 font-mono text-[10px] uppercase">Free • Private</Badge>
                </div>
                <h3 className="text-xl font-bold mb-2">Test Our PII Detection</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 flex-grow">
                  See what we catch that you missed. SSNs, credit cards, PHI—all detected in milliseconds. No data storage required.
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {["SSN", "CC", "Emails", "PHI"].map(tag => (
                    <span key={tag} className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 border border-gray-200 dark:border-gray-700">
                      {tag}
                    </span>
                  ))}
                </div>
                <Button className="w-full bg-teal-600 hover:bg-teal-500 text-white border-0 group/btn h-10" asChild>
                  <Link href="/free-scanner">
                    Run Free Scan
                    <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Proof Verifier Card */}
            <div className="group rounded-xl border border-blue-500/30 bg-white dark:bg-gray-900/40 p-1 flex flex-col transition-all hover:border-blue-500/60">
              <div className="p-6 flex flex-col h-full bg-white dark:bg-[#0d0d14] rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <CheckCircle2 className="w-6 h-6 text-blue-500" />
                  </div>
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 font-mono text-[10px] uppercase">Independent</Badge>
                </div>
                <h3 className="text-xl font-bold mb-2">Verify Any Proof</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 flex-grow">
                  Independently verify cryptographic proof. No trust required—just math. See how audit evidence becomes tamper-evident.
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {["RFC 3161", "SHA-256", "Immutable"].map(tag => (
                    <span key={tag} className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 border border-gray-200 dark:border-gray-700">
                      {tag}
                    </span>
                  ))}
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-500 text-white border-0 group/btn h-10" asChild>
                  <Link href="/verify">
                    Verify Evidence
                    <Fingerprint className="ml-2 w-4 h-4 transition-transform group-hover/btn:scale-110" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* OCC Crypto Custody Audit Program - Flagship Banking Product */}
          <div className="max-w-5xl mx-auto mb-8 px-4">
            <div className="group rounded-xl border border-indigo-500/30 bg-white dark:bg-gray-900/40 p-1 transition-all hover:border-indigo-500/60">
              <div className="p-6 md:p-8 bg-white dark:bg-[#0d0d14] rounded-lg">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                        <Building2 className="w-6 h-6 text-indigo-500" />
                      </div>
                      <Badge variant="outline" className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20 font-mono text-[10px] uppercase">For Banks</Badge>
                      <Badge variant="outline" className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 font-mono text-[10px] uppercase">Flagship</Badge>
                    </div>
                    <h3 className="text-2xl font-bold mb-3">OCC Crypto Custody Audit Program</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      The complete examination readiness tool for banks entering digital asset custody. 127 controls across 8 domains, mapped to OCC Interpretive Letters and Handbook sections.
                    </p>
                    <ul className="space-y-2 mb-6">
                      {[
                        "8 examination domains with 65 procedures",
                        "RACI matrix, committee structures, staffing models",
                        "Implementation timeline and readiness self-assessment",
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <Check className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <Button className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white border-0 group/btn" data-testid="button-occ-audit-program" asChild>
                      <Link href="/occ-crypto-custody-audit-program">
                        Explore the Program
                        <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                      </Link>
                    </Button>
                  </div>
                  <div className="hidden md:block">
                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-5 border border-indigo-500/20">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                        <span className="text-xs text-gray-500 ml-2 font-mono">occ-examination-readiness</span>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono text-gray-400">Domains Covered</span>
                          <span className="text-xs font-mono text-indigo-400 font-bold">8/8</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-1.5">
                          <div className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-1.5 rounded-full" style={{ width: "100%" }} />
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                            <span className="text-gray-400">Governance</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                            <span className="text-gray-400">Key Management</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                            <span className="text-gray-400">BSA/AML</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                            <span className="text-gray-400">Asset Custody</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                            <span className="text-gray-400">Risk Assessment</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                            <span className="text-gray-400">Third-Party</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                            <span className="text-gray-400">Technology</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                            <span className="text-gray-400">Audit & Reporting</span>
                          </div>
                        </div>
                        <div className="pt-2 border-t border-gray-700 flex items-center justify-between">
                          <span className="text-xs text-gray-500 font-mono">OCC IL 1170-1188</span>
                          <span className="text-xs text-indigo-400 font-mono font-bold">127 Controls</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="text-center text-sm text-gray-500 dark:text-gray-500 italic mb-16">
            75+ frameworks. 2,000+ controls. Less audit stress.
          </p>
        </div>
      </section>


      {/* Proof of Deletion - The Moat */}
      <section className="py-20 px-6 relative z-10" aria-label="Proof of Deletion">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-xl border-2 border-purple-500/50 bg-gradient-to-br from-purple-950/30 via-gray-900/90 to-indigo-950/30">
            <div className="p-8 md:p-12">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 mb-4">
                    <span className="text-xs font-mono font-medium text-purple-300 uppercase tracking-wider">Our Unfair Advantage</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                    The Eternal Ledger Problem, Solved
                  </h2>
                  <p className="text-gray-200 text-lg mb-4 font-semibold">
                    Everyone said you can't have both. We proved them wrong.
                  </p>
                  <p className="text-gray-300 mb-6">
                    Blockchain is forever. GDPR demands deletion. Traditional compliance tools force you to choose between innovation and compliance.
                  </p>
                  <p className="text-gray-300 mb-6">
                    Halogate's <span className="text-purple-300 font-semibold">Proof of Deletion</span> architecture bridges the gap between permanent ledgers and Right to be Forgotten laws. We make your Web3 operations defensible in any jurisdiction.
                  </p>
                  <ul className="space-y-3 mb-6">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-purple-300 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-200">Cryptographic proof of data deletion (not just "we deleted it, trust us")</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-purple-300 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-200">Auditor-ready deletion certificates that hold up in court</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-purple-300 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-200">A compliance foundation for enterprises and banks entering Web3</span>
                    </li>
                  </ul>
                  <div className="bg-purple-900/30 border border-purple-500/30 rounded-lg p-4">
                    <p className="text-sm text-purple-200 italic">
                      Want to see how Proof of Deletion works? <Link href="/demos" className="text-purple-300 underline hover:text-purple-100">Try our live demo</Link>
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500/30 to-indigo-500/30 border-2 border-purple-400/50 flex items-center justify-center mb-6">
                    <Trash2 className="w-16 h-16 text-purple-300" />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-3xl font-bold text-white mb-1">GDPR Art. 17</p>
                      <p className="text-gray-300 text-sm">Right to Erasure compliance built-in</p>
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-white mb-1">RFC 3161</p>
                      <p className="text-gray-300 text-sm">Timestamped deletion certificates</p>
                    </div>
                    <div className="pt-4 border-t border-purple-500/30">
                      <p className="text-xs text-purple-300 font-semibold">Verifiable by any auditor</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Pillars of Innovation */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <Target className="w-3.5 h-3.5 text-teal-500" />
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">Four Pillars</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              One Platform. Four Breakthroughs.
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-3xl mx-auto">
              We unified what nobody else could: enterprise GRC, intelligent automation, AI-powered workflows, and native blockchain compliance.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-teal-500/40 transition-all group">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-teal-500/20 to-teal-600/10 border border-teal-500/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <ClipboardCheck className="w-6 h-6 text-teal-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Unified GRC</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                75+ frameworks unified. 2,000+ controls deduplicated. Map once, satisfy many. The end of compliance silos.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-purple-500/40 transition-all group">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-500/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Workflow className="w-6 h-6 text-purple-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Automation Engine</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                150+ integrations. Evidence collected automatically. Audit packages in minutes. Your team focuses on strategy, not spreadsheets.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-blue-500/40 transition-all group">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Brain className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Agentic AI</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                AI that detects PII, flags policy gaps, drafts remediations, and generates reports—with you in control.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-amber-500/40 transition-all group">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Network className="w-6 h-6 text-amber-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Blockchain Native</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                MiCA, DORA, GENIUS Act, OCC Custody, Travel Rule—built in from day one. Cryptographic proof that auditors can verify independently.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 p-8 text-center">
            <p className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Every compliance action generates proof. Every proof is independently verifiable.
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              That's the Halogate difference.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 border-y border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02] relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-3 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div
                  className="text-4xl md:text-5xl font-bold"
                  style={{
                    background: "linear-gradient(135deg, #2dd4bf 0%, #14b8a6 50%, #64FFDA 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {stat.number}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Traditional GRC Value Prop - For Banks, Healthcare, Enterprise */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <Shield className="w-3.5 h-3.5 text-teal-500" />
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">Unified GRC Platform</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Stop Paying for Point Solutions
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-3xl mx-auto">
              VRM and DSAR automation included--competitors typically charge extra. One platform, 75+ frameworks, no integration headaches.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Piecemeal Problem */}
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex items-center gap-2 mb-4">
                <X className="w-5 h-5 text-red-500" />
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-400">The Piecemeal Problem</h3>
              </div>
              <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>Typical SOC 2 tool + VRM add-on + Privacy tool</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>Multiple logins, data silos, integration nightmares</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>Limited frameworks—you outgrow them fast</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>Screenshot-based evidence that auditors question</span>
                </li>
              </ul>
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-white/10">
                <p className="text-sm font-semibold text-red-600 dark:text-red-400">Adds up fast—VRM and privacy often sold separately</p>
              </div>
            </div>

            {/* Halogate Solution */}
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
              <div className="flex items-center gap-2 mb-4">
                <Check className="w-5 h-5 text-teal-500" />
                <h3 className="text-lg font-semibold text-teal-700 dark:text-teal-400">Halogate Unified</h3>
              </div>
              <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                  <span>75+ frameworks: SOC 2, GDPR, HIPAA, ISO 27001, PCI DSS, OCC...</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                  <span>Vendor Risk Management included</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                  <span>Full DSAR automation included</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                  <span>Cryptographic proof—evidence that proves itself</span>
                </li>
              </ul>
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-white/10">
                <p className="text-sm font-semibold text-teal-600 dark:text-teal-400">One platform. Complete coverage.</p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">Built for banks, fintechs, healthcare, and enterprise</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Badge variant="outline" className="text-xs">GDPR</Badge>
              <Badge variant="outline" className="text-xs">SOC 2</Badge>
              <Badge variant="outline" className="text-xs">ISO 27001</Badge>
              <Badge variant="outline" className="text-xs">HIPAA</Badge>
              <Badge variant="outline" className="text-xs">PCI DSS</Badge>
              <Badge variant="outline" className="text-xs">CCPA/CPRA</Badge>
              <Badge variant="outline" className="text-xs">NIST CSF</Badge>
              <Badge variant="outline" className="text-xs">OCC</Badge>
              <Badge variant="outline" className="text-xs">NIST 800-57</Badge>
              <Badge variant="outline" className="text-xs">+67 more</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Chain Evidence Mesh - Headline Differentiator */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20">
                  <Network className="w-3.5 h-3.5 text-teal-500" />
                  <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">Chain Evidence Mesh</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  <span className="text-xs font-mono font-medium text-green-600 dark:text-green-400 uppercase tracking-wider">Mainnet Ready</span>
                </div>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Compliance Evidence<br />
                <span className="text-amber-500">Anchored on Real Blockchains</span>
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
                Every compliance action generates cryptographic proof anchored across 30+ blockchain networks. Regulators and auditors can independently verify your evidence without trusting your word.
              </p>
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                    <Link2 className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Testnet Demos, Mainnet Production</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Try live on testnets including VTRS (COMPLiQ)—production deployments anchor to Ethereum, Polygon, Base, Arbitrum mainnets</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Integrates with Chainalysis, TRM Labs, Notabene</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Orchestrates your existing blockchain compliance tools into a unified audit trail</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">MiCA, DORA, GENIUS Act, Travel Rule</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Native blockchain regulation support built into the GRC platform</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white border-0" data-testid="button-try-live-anchoring" asChild>
                  <Link href="/demos/live-anchoring">
                    Try Live Blockchain Anchoring
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button variant="outline" className="border-amber-500/30 text-amber-600 dark:text-amber-400" data-testid="button-blockchain-demos" asChild>
                  <Link href="/demos">
                    Explore All Demos
                  </Link>
                </Button>
              </div>
            </div>
            <div>
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 border border-amber-500/20">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-xs text-gray-500 ml-2 font-mono">chain-evidence-mesh.log</span>
                </div>
                <div className="font-mono text-xs space-y-2 text-gray-300">
                  <p><span className="text-amber-400">[12:34:56]</span> Evidence anchored to Sepolia</p>
                  <p><span className="text-gray-500">→</span> tx: <span className="text-teal-400">0x7a3b...9f2d</span></p>
                  <p><span className="text-gray-500">→</span> block: <span className="text-white">19,847,231</span></p>
                  <p><span className="text-gray-500">→</span> type: <span className="text-purple-400">travel_rule_proof</span></p>
                  <p className="text-green-400">✓ Verified on Etherscan</p>
                  <p className="mt-4"><span className="text-amber-400">[12:34:58]</span> Multi-chain sync</p>
                  <p><span className="text-gray-500">→</span> Polygon Amoy: <span className="text-green-400">confirmed</span></p>
                  <p><span className="text-gray-500">→</span> Base Sepolia: <span className="text-green-400">confirmed</span></p>
                  <p><span className="text-gray-500">→</span> Arbitrum: <span className="text-green-400">confirmed</span></p>
                  <p><span className="text-gray-500">→</span> VTRS Testnet: <span className="text-green-400">confirmed</span> <span className="text-purple-400">(COMPLiQ)</span></p>
                  <p className="mt-4 text-amber-300">Chain Evidence Mesh: 5/5 networks verified</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What Makes Us Different - Capabilities Showcase */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <Brain className="w-3.5 h-3.5 text-teal-500" />
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">AI-Powered Compliance</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              The future of compliance is intelligent
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-3xl mx-auto">
              We built AI that handles the grunt work—detecting risks, collecting evidence, drafting reports—so your team can focus on decisions that matter.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* AI-Powered Agents */}
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-blue-500/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Breach Sentinel</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">AI that monitors, detects, and alerts your team</p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <span>24/7 threat monitoring</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <span>Intelligent incident triage</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <span>72-hour notification drafts</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <span>Multi-jurisdiction templates</span>
                </li>
              </ul>
            </div>

            {/* Risk Engine */}
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-purple-500/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4">
                <Target className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Risk Assessment Engine</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Continuous risk scoring and prioritization</p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                  <span>Real-time risk quantification</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                  <span>Third-party vendor scoring</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                  <span>AI-powered remediation paths</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                  <span>Board-ready risk reports</span>
                </li>
              </ul>
            </div>

            {/* Control Drift Monitor */}
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-teal-500/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center mb-4">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Control Drift Monitor</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Never lose compliance without knowing</p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                  <span>Continuous control testing</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                  <span>Configuration drift detection</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                  <span>Auto-remediation workflows</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                  <span>Evidence auto-collection</span>
                </li>
              </ul>
            </div>

            {/* AI Trust Governance */}
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-orange-500/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">AI Trust Governance</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Govern, monitor, and enforce AI agent compliance</p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                  <span>ISO 42001 & EU AI Act controls</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                  <span>Hallucination risk detection</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                  <span>Quarantine & escalate agents</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                  <span>Audit trail for every AI decision</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Tabs Section */}
      <section id="features" className="py-24 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything you need. Nothing you don't.
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              Five core capabilities that power the world's most advanced compliance platform.
            </p>
          </div>

          {/* Feature Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <button
                  key={feature.id}
                  onClick={() => setActiveFeature(feature.id)}
                  aria-pressed={activeFeature === feature.id}
                  aria-label={`Show ${feature.label} feature details`}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeFeature === feature.id
                      ? "bg-gradient-to-r from-teal-600 to-teal-500 text-white"
                      : "bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {feature.label}
                </button>
              );
            })}
          </div>

          {/* Feature Content */}
          <div
            key={activeFeature}
            className="grid md:grid-cols-2 gap-12 items-center"
            style={{
              animation: "featureFadeIn 400ms ease-out both",
            }}
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-600/20 to-teal-500/20 border border-teal-500/30 flex items-center justify-center">
                  <FeatureIcon className="w-5 h-5 text-teal-400" />
                </div>
                <h3 className="text-2xl font-bold">{currentFeature.label}</h3>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">{currentFeature.description}</p>
              <ul className="space-y-3">
                {currentFeature.bullets.map((bullet, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-teal-500/20 border border-teal-500/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-teal-400" />
                    </div>
                    <span className="text-gray-700 dark:text-gray-300">{bullet}</span>
                  </li>
                ))}
              </ul>
              <Button className="mt-8 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-900 dark:text-white border border-gray-200 dark:border-white/10" asChild>
                <Link href="/demos">
                  See Live Demo
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </div>
            <div className="bg-gradient-to-br from-teal-100 dark:from-teal-900/20 to-teal-50 dark:to-teal-800/10 rounded-2xl border border-teal-200 dark:border-teal-500/20 aspect-[4/3] flex items-center justify-center relative overflow-hidden">
              {featureImgError ? (
                <div className="w-full h-full bg-gradient-to-br from-teal-600/30 to-teal-400/10 flex items-center justify-center">
                  <FeatureIcon className="w-16 h-16 text-teal-400/60" />
                </div>
              ) : (
                <img 
                  src={currentFeature.image} 
                  alt={`${currentFeature.label} - ${currentFeature.description}`}
                  className="w-full h-full object-cover transition-opacity duration-500"
                  style={{ opacity: featureImgLoaded ? 1 : 0 }}
                  onLoad={() => setFeatureImgLoaded(true)}
                  onError={() => setFeatureImgError(true)}
                />
              )}
            </div>
          </div>
        </div>
      </section>




      {/* Persona Section */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <Users className="w-3.5 h-3.5 text-teal-500" />
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">Built For You</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              One platform for every stakeholder
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              Board members get visibility. Legal gets proof. Security gets automation. Compliance gets their weekends back.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {personas.map((persona, i) => {
              const PersonaIcon = persona.icon;
              return (
                <div
                  key={i}
                  className="p-8 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-teal-500/30 transition-all"
                >
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-600/20 to-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                      <PersonaIcon className="w-6 h-6 text-teal-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">{persona.title}</h3>
                      <p className="text-gray-600 dark:text-gray-500 text-sm">{persona.subtitle}</p>
                    </div>
                  </div>
                  <ul className="space-y-3">
                    {persona.bullets.map((bullet, j) => (
                      <li key={j} className="flex items-start gap-3">
                        <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-1" />
                        <span className="text-gray-600 dark:text-gray-400 text-sm">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform Capabilities */}
      <section className="py-20 px-6 bg-gray-50/50 dark:bg-white/[0.01] relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <Megaphone className="w-3.5 h-3.5 text-teal-500" />
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">Platform</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready for what's next
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              New regulations don't catch us off guard. We're built for the frameworks of today and tomorrow.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-teal-500/30 transition-all" data-testid="card-capability-mica">
              <div className="text-xs font-mono text-teal-600 dark:text-teal-400 mb-3 uppercase tracking-wider">MiCA & DORA Ready</div>
              <h3 className="text-lg font-semibold mb-2">Blockchain-Specific Frameworks</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Pre-built controls for MiCA, DORA, GENIUS Act, VASP licensing, and Travel Rule compliance with automated evidence collection.
              </p>
              <Link href="/demos/mica-readiness" className="text-sm text-teal-600 dark:text-teal-400 font-medium flex items-center gap-1 hover:gap-2 transition-all" data-testid="link-capability-mica">
                Explore MiCA readiness <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-teal-500/30 transition-all" data-testid="card-capability-proof">
              <div className="text-xs font-mono text-purple-600 dark:text-purple-400 mb-3 uppercase tracking-wider">Cryptographic Proof</div>
              <h3 className="text-lg font-semibold mb-2">Evidence That Auditors Can Verify</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Tamper-evident audit trails with independent verification. No more "trust me" compliance—just verifiable proof.
              </p>
              <Link href="/verify" className="text-sm text-purple-600 dark:text-purple-400 font-medium flex items-center gap-1 hover:gap-2 transition-all" data-testid="link-capability-proof">
                Verify independently <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-teal-500/30 transition-all" data-testid="card-capability-automation">
              <div className="text-xs font-mono text-blue-600 dark:text-blue-400 mb-3 uppercase tracking-wider">Automation Engine</div>
              <h3 className="text-lg font-semibold mb-2">75+ Frameworks, One Platform</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                2,000+ controls mapped across frameworks. Satisfy one control, satisfy many. Automated evidence collection and gap remediation.
              </p>
              <Link href="/demos" className="text-sm text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1 hover:gap-2 transition-all" data-testid="link-capability-automation">
                See live demos <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 hover:border-indigo-500/30 transition-all" data-testid="card-capability-banking">
              <div className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-3 uppercase tracking-wider">Banking Compliance</div>
              <h3 className="text-lg font-semibold mb-2">OCC & Traditional Bank Frameworks</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                7 OCC banking frameworks, NIST 800-57 key management, fiduciary compliance, and custody readiness paths for banks entering digital assets.
              </p>
              <Link href="/occ-crypto-custody-audit-program" className="text-sm text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1 hover:gap-2 transition-all" data-testid="link-capability-banking">
                Explore OCC Audit Program <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Built By Compliance Practitioners */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 p-8 rounded-xl bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
            <div className="flex -space-x-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-500 to-teal-600 border-2 border-white dark:border-gray-900 flex items-center justify-center text-white font-bold text-lg">GM</div>
            </div>
            <div className="text-center md:text-left">
              <h3 className="text-xl font-bold mb-1">Built by a compliance practitioner</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Geoffrey Madu founded Halogate after seeing firsthand how compliance programs at financial institutions were held together by spreadsheets and manual processes. We're building what he wished he had.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Badge variant="secondary" className="bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800">SOC 2</Badge>
              <Badge variant="secondary" className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">ISO 27001</Badge>
              <Badge variant="secondary" className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800">GDPR</Badge>
              <Badge variant="secondary" className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">OCC</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            The future of compliance is here.
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-4 max-w-2xl mx-auto">
            See unified GRC, agentic AI, and cryptographic proof working together—whether you're a crypto company or a bank entering digital assets.
          </p>
          <p className="text-xl font-semibold text-gray-900 dark:text-white mb-10">
            Let's show you what intelligent compliance looks like.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              className="bg-gradient-to-r from-teal-600 to-teal-500 border-0 h-14 px-10 text-lg text-white shadow-xl shadow-teal-500/30"
              data-testid="button-cta-request-demo"
              asChild
            >
              <Link href="/request-demo">
                Get Started
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-10 text-lg border-gray-300 dark:border-white/20" data-testid="button-cta-explore-demos" asChild>
              <Link href="/verify">
                Verify Our Evidence
              </Link>
            </Button>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-6">
            No pressure, no obligations. Just a conversation about your compliance challenges.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-12 py-12 px-4 sm:px-6 border-t border-gray-200 dark:border-white/10 relative z-10 bg-gray-50/80 dark:bg-[#0a0a0f]/90" role="contentinfo">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <HalogateLogo className="w-8 h-8" />
                <span className="text-lg font-semibold">Halogate</span>
              </div>
              <p className="text-gray-600 dark:text-gray-500 text-sm">
                Enterprise compliance automation with cryptographic proof.
              </p>
            </div>
            
            {/* Product */}
            <div>
              <h4 className="font-semibold mb-4 text-sm">Product</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-500">
                <li><a href="#features" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-features">Features</a></li>
                <li><Link href="/pricing" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-pricing">Pricing</Link></li>
                <li><Link href="/demos" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-demos">Live Demos</Link></li>
              </ul>
            </div>
            
            {/* Resources */}
            <div>
              <h4 className="font-semibold mb-4 text-sm">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-500">
                <li><Link href="/trust" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-trust">Trust Center</Link></li>
                <li><Link href="/case-studies" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-case-studies">Case Studies</Link></li>
                <li><Link href="/compliance-guide" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-compliance-guide">Compliance Guide</Link></li>
                <li><Link href="/blog" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-blog">Blog</Link></li>
                <li><Link href="/security" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-security">Security</Link></li>
                <li><Link href="/insights" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-insights">Insights</Link></li>
              </ul>
            </div>
            
            {/* Company */}
            <div>
              <h4 className="font-semibold mb-4 text-sm">Company</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-500">
                <li><Link href="/about" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-about">About</Link></li>
                <li><Link href="/partner-program" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-partners">Partners</Link></li>
                <li><Link href="/request-demo" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-contact">Contact</Link></li>
              </ul>
            </div>
            
            {/* Legal */}
            <div>
              <h4 className="font-semibold mb-4 text-sm">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-500">
                <li><Link href="/privacy-policy" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-privacy">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-terms">Terms of Service</Link></li>
                <li><Link href="/cookie-policy" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-cookies">Cookie Policy</Link></li>
                <li><Link href="/subprocessors" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-subprocessors">Subprocessors</Link></li>
                <li><Link href="/ai-transparency" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-link-ai">AI Transparency</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-gray-200 dark:border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-500 dark:text-gray-600">
            <span>&copy; 2026 Halogate, Inc. All rights reserved.</span>
            <div className="flex items-center gap-6">
              <Link href="/security" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-bottom-security">Security</Link>
              <Link href="/privacy-policy" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-bottom-privacy">Privacy</Link>
              <Link href="/terms" className="hover:text-gray-900 dark:hover:text-white transition-colors" data-testid="footer-bottom-terms">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
