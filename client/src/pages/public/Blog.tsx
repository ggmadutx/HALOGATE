import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PublicLayout } from "@/components/public/PublicLayout";
import { DataCollectionDisclaimer } from "@/components/ui/data-collection-disclaimer";
import { ArrowRight, FileText, Clock, Calendar, TrendingUp, Zap, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BlogPost {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  readTime: string;
  publishedDate: string;
  slug: string;
  href?: string;
  featured?: boolean;
}

const blogPosts: BlogPost[] = [
  {
    id: "10",
    title: "The EU AI Act Just Made Your AML Engine a Compliance Liability",
    tagline: "Your AI scores risk, flags transactions, and screens customers. Brussels now regulates all of it.",
    description: "The EU AI Act classifies AI systems used in credit scoring, transaction monitoring, and AML screening as high-risk. For crypto firms deploying machine learning in compliance workflows, that means mandatory risk assessments, human oversight obligations, and full algorithmic transparency. Here's what CASPs need to implement before enforcement bites.",
    category: "AI Governance",
    readTime: "10 min",
    publishedDate: "February 2026",
    slug: "eu-ai-act-crypto-compliance",
    featured: true,
  },
  {
    id: "9",
    title: "Your Auditor Still Accepts Screenshots? That's the Problem.",
    tagline: "The industry's gold standard for audit evidence is a right-click away from fraud.",
    description: "Screenshots are editable, undated, and unverifiable. Yet they remain the default evidence format in most compliance audits. Cryptographic attestation with blockchain anchoring produces tamper-evident, timestamped, independently verifiable compliance evidence that eliminates the 'screenshot problem' entirely. If your evidence can be fabricated in Photoshop, it isn't evidence.",
    category: "Evidence & Attestation",
    readTime: "12 min",
    publishedDate: "February 2026",
    slug: "cryptographic-evidence-attestation",
    featured: true,
  },
  {
    id: "8",
    title: "ESMA and the SEC: Same Mission, Different Playbooks \u2014 What It Means for Your Compliance Program",
    tagline: "Both agencies want to protect investors. Their approaches couldn't be more different.",
    description: "Both ESMA and the SEC regulate crypto markets, but their approaches diverge sharply on classification, enforcement, and stablecoin oversight. Here's what dual-jurisdiction compliance actually requires.",
    category: "Regulatory Intelligence",
    readTime: "10 min",
    publishedDate: "February 2026",
    slug: "esma-sec-convergence",
    featured: true,
  },
  {
    id: "7",
    title: "The AI Agent Compliance Gap: Why Your Controls Framework Isn't Ready",
    tagline: "If you're in GRC, legal, or cybersecurity — this is your warning.",
    description: "AI agents are entering enterprise workflows. They make decisions, access data, and trigger actions autonomously. Most compliance frameworks have zero guidance on governing them. Your auditors are going to ask — and 'we're figuring it out' won't pass muster.",
    category: "AI Governance",
    readTime: "8 min",
    publishedDate: "February 2026",
    slug: "ai-agent-compliance-gap",
    featured: true,
  },
  {
    id: "6",
    title: "The DORA-MiCA Compliance Stack: A Unified Framework for CASPs",
    tagline: "Why running parallel compliance programs is a structural failure — and how to build one operating system that satisfies both regimes simultaneously.",
    description: "A rigorous five-layer framework for integrating DORA's ICT risk management requirements with MiCA's CASP authorization — eliminating the dual-layer compliance trap that inflates costs and fragments governance. Co-developed with Antonio Batalla.",
    category: "MiCA/DORA",
    readTime: "18 min",
    publishedDate: "February 2026",
    slug: "dora-mica-unified-compliance-stack",
    featured: true,
  },
  {
    id: "5",
    title: "5 Crypto Companies Just Became Banks. Here's Why Your Bank Should Be Worried.",
    tagline: "While traditional banks debated forming digital asset committees, BitGo, Paxos, and Ripple built purpose-built compliance from day one.",
    description: "In December 2025, the OCC approved five crypto-native firms as national trust banks. An accessible analysis for bank CCOs covering OCC charter approvals, the GENIUS Act timeline, and what traditional banks must do in the next 90 days.",
    category: "OCC/Banking",
    readTime: "12 min",
    publishedDate: "February 2026",
    slug: "banks-crypto-reversal",
    href: "/insights/banks-crypto-reversal",
    featured: true,
  },
  {
    id: "1",
    title: "MiCA Authorization: The €15M License Nobody's Ready For",
    tagline: "Your CASP application will fail. Here's why—and what to do about it.",
    description: "January 2025: MiCA is in force. Crypto firms are scrambling for authorization. Most will be rejected. This is the no-BS guide to avoiding that fate.",
    category: "MiCA",
    readTime: "22 min",
    publishedDate: "January 2026",
    slug: "mica-authorization-casps-guide",
    featured: true,
  },
  {
    id: "2",
    title: "DORA: Crypto Firms Are One Incident Away From Regulatory Hell",
    tagline: "The EU's new operational resilience law doesn't care if you're 'decentralized'",
    description: "DORA enforcement started in January 2025. Your incident response plan is probably compliant on paper—and completely useless in practice.",
    category: "DORA",
    readTime: "25 min",
    publishedDate: "January 2026",
    slug: "dora-ict-risk-management-crypto",
    featured: true,
  },
  {
    id: "3",
    title: "The Travel Rule: Why Most Crypto Exchanges Are Breaking the Law",
    tagline: "FATF doesn't negotiate. Neither do the regulators coming after you.",
    description: "Spoiler: Your 'Travel Rule solution' is probably theater. Here's how to actually implement FATF R.16 without torpedoing user experience.",
    category: "AML/CFT",
    readTime: "28 min",
    publishedDate: "January 2026",
    slug: "travel-rule-implementation-checklist",
  },
  {
    id: "4",
    title: "Your DAO Isn't Decentralized—It's Just Unregulated (For Now)",
    tagline: "EU regulators are coming for DAOs. Your 'legal wrapper' won't save you.",
    description: "Token classification. Governance liability. MiCA implications. The uncomfortable truth about DAOs under EU law—and the narrow window to get compliant.",
    category: "Legal & Governance",
    readTime: "30 min",
    publishedDate: "January 2026",
    slug: "dao-governance-eu-regulation",
  },
  {
    id: "11",
    title: "The Rise of the \"Digital Insider\": Why Your AI Agents Have Too Much Privilege",
    tagline: "Your AI agents have more access than your most trusted employees. And nobody is auditing them.",
    description: "Every enterprise deploying AI agents faces an invisible threat: agents with persistent, privileged access that would never be tolerated for human employees. Non-human identities outnumber humans 45:1 to 144:1, and 97% have excessive privileges. The insider threat analogy isn't a metaphor — it's a precise description of the risk.",
    category: "AI Governance",
    readTime: "14 min",
    publishedDate: "February 2026",
    slug: "digital-insider-ai-agents-privilege",
    featured: true,
  },
  {
    id: "12",
    title: "AI \"Hallucinations\" in GRC: When Your Compliance Tool \"Thinks\" You're Safe, But You Aren't",
    tagline: "Your AI-powered GRC platform just told you that you're SOC 2 compliant. It's wrong.",
    description: "AI-powered GRC tools can hallucinate compliance — generating confident assessments that are factually wrong. RAG-based legal tools hallucinate 17-34% of the time. In a SOC 2 audit with 50 control points, that means 8-9 controls receive incorrect assessments. False assurance is more dangerous than known non-compliance.",
    category: "AI Governance",
    readTime: "12 min",
    publishedDate: "February 2026",
    slug: "ai-hallucinations-grc-compliance",
    featured: true,
  },
  {
    id: "13",
    title: "Prompt Injection as a Data Leak: Why Your AI Chatbot Is a Window Into Your PII",
    tagline: "A single crafted prompt can extract your customer records, compliance documents, and internal policies. Your DLP tools will not catch it.",
    description: "Every enterprise AI chatbot with access to internal data is a potential data breach vector. Prompt injection bypasses application-layer access controls entirely. Traditional DLP tools have zero visibility into AI chatbot exfiltration. OWASP ranks prompt injection as the #1 LLM vulnerability — and it's an architectural limitation, not a patchable bug.",
    category: "AI Governance",
    readTime: "15 min",
    publishedDate: "February 2026",
    slug: "prompt-injection-data-leak-pii",
  },
  {
    id: "14",
    title: "The \"Swiss Cheese\" Defense: Layering Security for Agents That Act on Their Own",
    tagline: "You have one or two safety layers around your AI agents. You need at least five. Here is why the holes are already aligned.",
    description: "Aviation learned decades ago that no single safety barrier is sufficient. Professor James Reason's Swiss Cheese Model proves that catastrophic failures occur when holes in defensive layers align. Most organizations have one or two AI agent safety layers. They need five or more — and cryptographic proof that each layer is functioning.",
    category: "AI Governance",
    readTime: "10 min",
    publishedDate: "February 2026",
    slug: "swiss-cheese-defense-ai-agents",
  },
];

export default function Blog() {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Blog | Halogate - Compliance & Regulatory Insights";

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

    const description = "Expert analysis on blockchain compliance, privacy regulation, and enterprise security. Stay ahead of GDPR, MiCA, ISO 27001, and emerging crypto regulatory frameworks.";
    setMetaTag('description', description, false);
    setMetaTag('og:title', 'Blog | Halogate - Compliance & Regulatory Insights');
    setMetaTag('og:description', description);
    setMetaTag('og:type', 'website');
    setMetaTag('og:site_name', 'Halogate');

    return () => {
      document.title = "Halogate";
    };
  }, []);
  const featuredPosts = blogPosts.filter(post => post.featured);
  const allRegularPosts = blogPosts.filter(post => !post.featured);
  const regularPosts = selectedCategory 
    ? allRegularPosts.filter(post => post.category === selectedCategory)
    : allRegularPosts;

  const categories = Array.from(new Set(blogPosts.map(post => post.category)));

  const [newsletterEmail, setNewsletterEmail] = useState("");

  const handleNewsletterSubscribe = () => {
    if (!newsletterEmail.trim()) {
      toast({
        title: "Email required",
        description: "Please enter your email address to subscribe.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Thanks for subscribing!",
      description: "You'll receive our weekly regulatory updates and compliance insights.",
    });
    setNewsletterEmail("");
  };

  return (
    <PublicLayout breadcrumbs={[{ label: "Blog" }]}>
      <div className="py-16 px-4 sm:px-6" data-testid="blog-page">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 animate-in fade-in-0 duration-700">
            <Badge className="mb-4 bg-purple-500/10 text-purple-400 border-purple-500/20" data-testid="badge-page-header">
              <Zap className="h-3 w-3 mr-1" />
              Regulatory Reality Check
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-page-title">
              Blog
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-2">
              Compliance Guides for Crypto Firms Who Don't Have Time to Fail
            </p>
            <p className="text-base text-gray-500 dark:text-gray-500 max-w-2xl mx-auto">
              No fluff. No jargon. Just actionable intelligence on MiCA, DORA, Travel Rule, and the regulations that will shut you down if you ignore them.
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-2 mb-8" data-testid="category-filter">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
              data-testid="filter-all"
            >
              All
            </Button>
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                data-testid={`filter-${category.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
              >
                {category}
              </Button>
            ))}
          </div>

          {/* Featured Posts */}
          {featuredPosts.length > 0 && !selectedCategory && (
            <div className="mb-16">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="h-5 w-5 text-purple-500" />
                <h2 className="text-2xl font-bold">Featured Guides</h2>
              </div>
              <div className="grid lg:grid-cols-2 gap-6">
                {featuredPosts.map((post) => (
                  <Card
                    key={post.id}
                    className="group overflow-visible hover-elevate transition-all bg-teal-500/[0.03] dark:bg-teal-500/[0.02] border-gray-200 dark:border-white/10"
                    data-testid={`card-featured-${post.id}`}
                  >
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="secondary" className="bg-purple-500/10 text-purple-500 border-purple-500/20">
                          {post.category}
                        </Badge>
                        <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {post.readTime}
                        </span>
                      </div>
                      <CardTitle className="text-2xl group-hover:text-purple-500 transition-colors mb-3">
                        <Link href={post.href || `/blog/${post.slug}`}>
                          {post.title}
                        </Link>
                      </CardTitle>
                      <p className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-3 italic">
                        "{post.tagline}"
                      </p>
                      <CardDescription className="text-base">
                        {post.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {post.publishedDate}
                        </span>
                        <Button variant="ghost" size="sm" asChild data-testid={`button-read-${post.id}`}>
                          <Link href={post.href || `/blog/${post.slug}`}>
                            Read Guide
                            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* All Posts */}
          {regularPosts.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-6">
                <FileText className="h-5 w-5 text-purple-500" />
                <h2 className="text-2xl font-bold">All Guides</h2>
              </div>
              <div className="space-y-6">
                {regularPosts.map((post) => (
                  <Card
                    key={post.id}
                    className="group overflow-visible hover-elevate transition-all bg-white/50 dark:bg-white/[0.02] border-gray-200 dark:border-white/10"
                    data-testid={`card-post-${post.id}`}
                  >
                    <CardHeader>
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary" className="bg-purple-500/10 text-purple-500 border-purple-500/20">
                              {post.category}
                            </Badge>
                            <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {post.readTime}
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {post.publishedDate}
                            </span>
                          </div>
                          <CardTitle className="text-xl group-hover:text-purple-500 transition-colors mb-2">
                            <Link href={post.href || `/blog/${post.slug}`}>
                              {post.title}
                            </Link>
                          </CardTitle>
                          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 italic">
                            "{post.tagline}"
                          </p>
                          <CardDescription>{post.description}</CardDescription>
                        </div>
                        <Button variant="outline" asChild className="flex-shrink-0" data-testid={`button-read-post-${post.id}`}>
                          <Link href={post.href || `/blog/${post.slug}`}>
                            Read Guide
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <Card className="mt-20 bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold mb-4">
                Reading About Compliance ≠ Being Compliant
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
                These guides show you the problems. Halogate solves them. Get cryptographic proof, continuous monitoring, and audit-ready evidence—automatically.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" asChild className="bg-gradient-to-r from-purple-600 to-purple-500" data-testid="button-free-assessment">
                  <Link href="/compliance-scorecard">
                    Take Free Assessment
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild data-testid="button-book-demo">
                  <Link href="/request-demo">
                    Book a Demo
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Newsletter Signup */}
          <Card className="mt-8 border-gray-200 dark:border-white/10" data-testid="card-newsletter">
            <CardContent className="p-8">
              <div className="flex flex-col gap-4">
                <div>
                  <h3 className="text-xl font-bold mb-2">Get New Guides in Your Inbox</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Weekly regulatory updates, compliance deep-dives, and no-BS analysis. Unsubscribe anytime.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Input
                    type="email"
                    placeholder="you@company.com"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="flex-1"
                    data-testid="input-newsletter-email"
                  />
                  <Button size="lg" onClick={handleNewsletterSubscribe} data-testid="button-subscribe-newsletter">
                    <Mail className="mr-2 h-4 w-4" />
                    Subscribe
                  </Button>
                </div>
                <DataCollectionDisclaimer variant="minimal" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
