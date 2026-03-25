import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  FileText,
  Gavel,
  HardDrive,
  History,
  Key,
  Landmark,
  Link2,
  Lock,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Timer,
  Trash2,
  XCircle,
  Zap,
} from "lucide-react"

export default function InsightCryptographicLifeSupport() {
  useEffect(() => {
    const title = "Cryptographic Life-Support: Why Encryption Keys Are the Only Way to Manage Data 'Expiry'";
    const description = "Data doesn't expire—it just accumulates. Learn how encryption keys can give data a mathematically enforced expiry date, ensuring GDPR data minimization and reducing liability.";
    const url = "https://halogate.io/insights/cryptographic-life-support";
    const image = "/og-insights.jpg";

    document.title = `${title} | Halogate`;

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

    setMetaTag('og:title', title);
    setMetaTag('og:description', description);
    setMetaTag('og:type', 'article');
    setMetaTag('og:url', url);
    setMetaTag('og:image', image);
    setMetaTag('og:site_name', 'Halogate');
    setMetaTag('twitter:card', 'summary_large_image', false);
    setMetaTag('twitter:title', title, false);
    setMetaTag('twitter:description', description, false);
    setMetaTag('twitter:image', image, false);
    setMetaTag('description', description, false);

    return () => { document.title = 'Halogate'; };
  }, []);

  const tableOfContents = [
    { number: "1.0", title: "The Problem of Perpetual Data", id: "problem-perpetual-data" },
    { number: "2.0", title: "The Lie: Retention Policies are Self-Enforcing", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Liability Accumulation and Policy Failures", id: "evidence" },
    { number: "4.0", title: "The Liability: Stale Data is a Breach Magnet", id: "liability" },
    { number: "5.0", title: "The Solution: Cryptographic Life-Support", id: "solution-framework" },
    { number: "6.0", title: "Technical Pillars: Automated Key Lifecycles", id: "pillars" },
    { number: "7.0", title: "Time-Locked Encryption: Forward-Looking Compliance", id: "time-lock" },
    { number: "8.0", title: "Implementation Path: Enforcing Expiry", id: "implementation" },
    { number: "9.0", title: "Conclusion: Managing the End of Life", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 5(1)(c): Data Minimisation",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description: "Mandates that personal data must be adequate, relevant, and limited to what is necessary.",
    },
    {
      title: "GDPR Article 5(1)(e): Storage Limitation",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description: "Requires that data be kept in a form which permits identification for no longer than is necessary.",
    },
    {
      title: "NIST Special Publication 800-57 Part 1: Key Management Lifecycles",
      url: "https://csrc.nist.gov/publications/detail/sp/800-57/part-1/rev-5/final",
      description: "Guidelines for defining cryptoperiods and managing the transition from active to destroyed states.",
    },
    {
      title: "ENISA Report on Data Deletion and Erasure in Cloud Computing",
      url: "https://www.enisa.europa.eu/publications/data-deletion-and-erasure-in-cloud-computing",
      description: "Analysis of the technical difficulties of data deletion in distributed systems.",
    },
    {
      title: "IBM Cost of Data Breach Report 2024 - Data Retention Impact",
      url: "https://www.ibm.com/reports/data-breach",
      description: "Statistics showing that organizations with excessive data retention face significantly higher breach costs.",
    },
  ];

  const sections = [
    {
      id: "problem-perpetual-data",
      number: "1.0",
      title: "The Problem of Perpetual Data",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm">
                <Timer className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">"Modern data is like a biological organism that refuses to die. When you control the key, you control the lifetime of the data. Without cryptographic enforcement, retention is just a wish."</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">— Geoffrey Madu, Founder & CEO, Halogate</p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Modern data accumulation is a silent crisis. Organizations are generating more data than ever before, but they have no effective mechanism for making it go away. Data exists in primary storage, backups, snapshots, development environments, and logs. It persists across multi-cloud regions and multi-tenant platforms. Forcing its death through administrative deletion is an uphill battle that most organizations are losing.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">This accumulation is not an asset; it is a massive source of liability. Every byte of personal data you retain beyond its necessary life is a byte of regulatory exposure. In the event of a breach, you are liable for everything you held—even the data you should have deleted years ago. Traditional retention policies, which rely on manual deletion or batch scripts, are no longer sufficient for the scale and complexity of the modern enterprise.</p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: Retention Policies are Self-Enforcing",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The GRC industry has sold a lie: that a well-written data retention policy is the same as data minimization. Organizations spend thousands of hours drafting policies that say data will be deleted after seven years, but they lack the technical tools to actually enforce that policy across their entire infrastructure. They rely on "Administrative Hope"—the hope that a database administrator will run the right script, or that a cloud provider's auto-delete setting will work as advertised.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">This lie ignores the reality of "Zombie Data." In multiple audits, organizations that claimed to have a seven-year retention policy were found to be holding records from 2012 in their cold-storage tiers or in forgotten developer sandboxes. A policy that cannot be technically enforced is not a control; it is a document that will be used against you in a court of law to prove that you knew you should have deleted the data, but failed to do so.</p>
        </div>
      ),
    },
    {
      id: "evidence",
      number: "3.0",
      title: "The Evidence: Liability Accumulation and Policy Failures",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The evidence of retention failure is found in the rising cost of data breaches. According to the 2024 IBM Cost of Data Breach report, breaches involving "stale data" (data older than the stated retention period) cost 25% more than average. This is because attackers prioritize searching for legacy archives, which are often less protected and contain a higher density of sensitive information.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <ShieldAlert className="h-5 w-5 text-red-500" /> Liability Accumulation
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every byte of personal data retained beyond its necessary life is a byte of regulatory exposure.
                </p>
              </CardContent>
            </Card>
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <XCircle className="h-5 w-5 text-red-500" /> Policy Failures
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Manual deletion processes are rarely 100% effective. Data hidden in backups often survives the 'delete' command.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Furthermore, regulators are no longer accepting "we have a policy" as a valid defense. In 2023, a European Data Protection Authority fined a telecommunications provider $10M specifically for failing to technically enforce their data minimization policy. The regulator ruled that the mere existence of a policy document was irrelevant if the data remained accessible in secondary systems.</p>
        </div>
      ),
    },
    {
      id: "liability",
      number: "4.0",
      title: "The Liability: Stale Data is a Breach Magnet",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">For the CISO, stale data is a career-ending liability. In a breach investigation, the first thing a regulator will do is compare the stolen data against your published retention policy. If they find data that should have been deleted, you are in a state of gross negligence. You have failed to follow your own internal controls, and you have violated the data minimization principles of GDPR Article 5.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">This liability is compounded by the rise of "Right to be Forgotten" requests. If a user withdraws consent and you "delete" them from your CRM, but their data persists in a backup that is later stolen, you are legally liable for a breach of data that you had no legal right to hold in the first place. Without a way to mathematically enforce data expiry, you are in a state of permanent, growing liability.</p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2 text-sm">
                <Gavel className="h-5 w-5 text-amber-500" /> The Legal Standard
              </h4>
              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">"Personal data shall be... kept in a form which permits identification... for no longer than is necessary..." (GDPR Art 5.1.e). The burden of proof is on the controller to demonstrate that they have technically prevented identification after the retention period has ended.</p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution: Cryptographic Life-Support",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The solution is "Cryptographic Life-Support"—a framework for managing data retention through encryption key lifecycles. It shifts the focus from the data itself to the keys used to unlock it. If you can ensure that the key used to encrypt a specific group of records is destroyed on a fixed schedule, you have effectively and mathematically erased that data across all copies and backups.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">The 3 Pillars of Cryptographic Life-Support</h4>
            <div className="space-y-3">
              {[
                { title: "Key-Linked Retention", desc: "Data is encrypted with unique keys that have a defined lifespan mapped to the retention policy.", icon: Key },
                { title: "Automated Lifecycle Orchestration", desc: "Keys automatically move from 'Active' to 'Archived' to 'Destroyed' states without human intervention.", icon: History },
                { title: "Verifiable Cryptographic Erasure", desc: "The destruction of a master key in a FIPS 140-2 Level 3 HSM provides a mathematical certificate of data expiry.", icon: Trash2 },
              ].map((pillar) => (
                <div key={pillar.title} className="flex gap-4 p-4 rounded-lg bg-teal-500/5 border border-teal-500/20">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500"><pillar.icon className="h-4 w-4" /></div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">{pillar.title}</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "pillars",
      number: "6.0",
      title: "Technical Pillars: Automated Key Lifecycles",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Cryptographic Life-Support utilizes "Envelope Encryption" to manage data groups. Instead of one master key for the whole database, you use a hierarchy of keys that allows for surgical, time-based destruction.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">Active Lifecycle</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Keys are rotated regularly. New data is encrypted with the current key. Older data remains readable with previous keys.</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> NIST-compliant rotation</li>
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> Versioned key access</li>
                  <li className="flex items-center gap-2 text-[10px] text-teal-500"><CheckCircle2 className="h-3 w-3" /> Minimum privileged access</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">Expiry Lifecycle</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">When the retention period ends, the Master Encryption Key (MEK) for that period is zeroized in the Sovereign HSM.</p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Mathematical erasure</li>
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Permanent irretrievability</li>
                  <li className="flex items-center gap-2 text-[10px] text-green-500"><CheckCircle2 className="h-3 w-3" /> Immutable destruction logs</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "time-lock",
      number: "7.0",
      title: "Time-Locked Encryption: Forward-Looking Compliance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Advanced Cryptographic Life-Support utilizes "Time-Locked Encryption." This allows data to be "locked" until a specific date or to automatically become "un-lockable" after a certain period. This is essential for managing legal holds and multi-jurisdictional retention requirements.</p>
          <div className="space-y-3">
            {[
              { title: "Legal Hold Enforcement", desc: "Ensures data cannot be deleted (keys cannot be destroyed) until a specific legal date is reached.", icon: Scale },
              { title: "Regulatory Auto-Expiry", desc: "Automating the destruction of evidence after the audit cycle has been completed and signed off.", icon: Gavel },
              { title: "Consent-Driven Access", desc: "Linking key validity directly to the duration of user consent, ensuring data becomes unreadable the moment consent expires.", icon: Zap },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500"><item.icon className="h-3 w-3" /></div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white text-xs">{item.title}</div>
                  <p className="text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "implementation",
      number: "8.0",
      title: "Implementation Path: Enforcing Expiry",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Transitioning to Cryptographic Life-Support is a journey from "Policies on Paper" to "Policies in Code." It requires moving from a centralized key model to a distributed, per-user or per-period key model.</p>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { step: "1. Data Inventory", desc: "Map data groups to their legal retention periods (e.g., 7 years for tax, 30 days for marketing).", icon: Database },
                { step: "2. Key Partitioning", desc: "Implement unique encryption keys for each data/period combination.", icon: HardDrive },
                { step: "3. Sovereign HSM Control", desc: "Hold the Master keys in a FIPS 140-2 Level 3 HSM to ensure verifiable destruction.", icon: Landmark },
                { step: "4. Lifecycle Automation", desc: "Connect your GRC platform directly to the HSM to trigger automated key destruction.", icon: Timer },
              ].map((item) => (
                <div key={item.step} className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-white/10">
                  <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-1 flex items-center gap-2">
                    <item.icon className="h-4 w-4 text-teal-500" /> {item.step}
                  </h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "9.0",
      title: "Conclusion: Managing the End of Life",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The era of "Forever Data" is ending. Regulators are demanding proof of minimization, and the financial cost of retaining stale data is becoming unsustainable. Cryptographic Life-Support is the only way to manage the end-of-life process for data with mathematical certainty and legal defensibility.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">At Halogate, we believe that the lifetime of your data should be determined by your policy, not by the limitations of your infrastructure. Our Sovereign Key Orchestration platform provides the tools to build a truly resilient, self-minimizing enterprise. Don't wait for your stale data to become a breach magnet. Start enforcing your expiry today.</p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Request Demo</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">See how Halogate implements Cryptographic Life-Support for global enterprises.</p>
                <a href="/request-demo" className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold text-sm">
                  Book a Consultation <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
            <Card className="flex-1 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Verify Lifecycle</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Visit the Verifier and see how cryptographic lifecycle events create an immutable audit trail.</p>
                <a href="/verify-hash" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-sm">
                  Try the Verifier <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Cryptographic Life-Support: Why Encryption Keys Are the Only Way to Manage Data 'Expiry'"
      subtitle="Data doesn't expire — it just accumulates. Encryption keys can give data a mathematically enforced expiry date."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      readTime="14 min read"
      abstract="The accumulation of legacy data is a significant source of liability for modern enterprises. Traditional data retention policies, which rely on administrative deletion or physical media rotation, are difficult to enforce consistently across complex, multi-cloud environments. This whitepaper proposes 'Cryptographic Life-Support,' a framework for managing data retention through encryption key lifecycles. We explore how automated key rotation, time-locked encryption, and scheduled key destruction can be used to enforce data minimization principles at a mathematical level."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      category="Cryptographic Architecture"
      tags={["Data Retention", "Key Lifecycle", "GDPR Minimization", "Crypto-Shredding", "Sovereignty"]}
    />
  );
}
