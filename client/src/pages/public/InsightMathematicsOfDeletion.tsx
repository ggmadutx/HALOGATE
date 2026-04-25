import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  Archive,
  ArrowRight,
  Binary,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  Eraser,
  FileCheck,
  FileText,
  Fingerprint,
  Gavel,
  Hash,
  Key,
  Lock,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function InsightMathematicsOfDeletion() {
  useEffect(() => {
    const title = "The Mathematics of Deletion: Why the 'Delete' Button is a Lie";
    const description =
      "Why clicking delete doesn't make data disappear in modern distributed systems. Exploring the math of crypto-shredding, GDPR Article 17, and NIST SP 800-88 standards.";
    const url = "https://halogate.io/insights/mathematics-of-deletion";
    const image = "/og-insights.jpg";

    document.title = `${title} | Halogate`;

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

    setMetaTag("og:title", title);
    setMetaTag("og:description", description);
    setMetaTag("og:type", "article");
    setMetaTag("og:url", url);
    setMetaTag("og:image", image);
    setMetaTag("og:site_name", "Halogate");
    setMetaTag("twitter:card", "summary_large_image", false);
    setMetaTag("twitter:title", title, false);
    setMetaTag("twitter:description", description, false);
    setMetaTag("twitter:image", image, false);
    setMetaTag("description", description, false);

    return () => {
      document.title = "Halogate";
    };
  }, []);

  const tableOfContents = [
    { number: "1.0", title: "The Deletion Lie: Logical vs. Physical Reality", id: "deletion-lie" },
    {
      number: "2.0",
      title: "GDPR Article 17: The Legal Standard for Erasure",
      id: "gdpr-standard",
    },
    { number: "3.0", title: "The persistence of Ghost Data: Backups and Caches", id: "ghost-data" },
    { number: "4.0", title: "NIST SP 800-88: Defining Sanitization", id: "nist-standard" },
    { number: "5.0", title: "The Mathematics of Crypto-Shredding", id: "math-of-shredding" },
    {
      number: "6.0",
      title: "FIPS 140-2: Hardware-Backed Key Destruction",
      id: "hardware-destruction",
    },
    {
      number: "7.0",
      title: "Operationalizing Deletion: The Halogate Architecture",
      id: "halogate-architecture",
    },
    { number: "8.0", title: "Conclusion: Achieving Mathematical Impossibility", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 17: Right to Erasure ('Right to be Forgotten')",
      url: "https://gdpr-info.eu/art-17-gdpr/",
      description:
        "Establishing the data subject's right to have personal data erased without undue delay.",
    },
    {
      title: "NIST SP 800-88 Revision 1: Guidelines for Media Sanitization",
      url: "https://csrc.nist.gov/publications/detail/sp/800-88/rev-1/final",
      description:
        "The gold standard for defining how data is physically removed from various media types.",
    },
    {
      title: "ICO Guidance on the Right to Erasure",
      url: "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-erasure/",
      description:
        "The UK Information Commissioner's Office guidance on practical implementation of Article 17.",
    },
    {
      title: "ENISA Report on Data Pseudonymisation and Deletion",
      url: "https://www.enisa.europa.eu/publications/data-pseudonymisation-principles-and-technologies",
      description: "Technical report on cryptographic techniques for data protection and erasure.",
    },
    {
      title: "EDPB Guidelines 4/2019 on Article 25 Data Protection by Design and by Default",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-42019-article-25-data-protection-design-and_en",
      description: "Mandating erasure as a core design requirement of IT systems.",
    },
    {
      title: "FIPS 140-3: Security Requirements for Cryptographic Modules",
      url: "https://csrc.nist.gov/publications/detail/fips/140/3/final",
      description:
        "Standards for hardware modules that handle key lifecycle, including destruction.",
    },
  ];

  const sections = [
    {
      id: "deletion-lie",
      number: "1.0",
      title: "The Deletion Lie: Logical vs. Physical Reality",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In 99% of modern software applications, the "Delete" button is a UI element, not a
            physical operation. When you click delete, the system doesn't erase anything; it merely
            flips a bit in a database—a "logical deletion" or "soft delete."
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> The Lie
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Data doesn't die; it just waits. If you can't prove the mathematical impossibility
                of recovery, you haven't deleted anything."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The record disappears from the user's view, but it remains fully intact on the server's
            disk, in the transaction logs, in the read replicas, and in the weekly backups. To the
            user, it is gone. To the database, it is "archived." To a hacker or a regulator with a
            subpoena, it is a target.
          </p>
        </div>
      ),
    },
    {
      id: "gdpr-standard",
      number: "2.0",
      title: "GDPR Article 17: The Legal Standard for Erasure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            <strong>GDPR Article 17</strong> (Right to Erasure) requires that personal data be
            erased "without undue delay." However, the regulation doesn't just ask for a UI change;
            it asks for a state where data "can no longer be processed or accessed" (ICO Guidance).
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators have repeatedly held that "archiving" data or "marking it as inactive" does
            not satisfy the requirements of Article 17. The data must be <strong>sanitized</strong>.
            If an organization restores a backup to recover from a ransomware attack, and that
            backup contains "deleted" PII, they have effectively re-processed that data in violation
            of the law.
          </p>
        </div>
      ),
    },
    {
      id: "ghost-data",
      number: "3.0",
      title: "The persistence of Ghost Data: Backups and Caches",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The physical reality of modern distributed systems makes true deletion nearly impossible
            with traditional methods. Data is replicated for durability, cached for performance, and
            backed up for resilience.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-amber-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h4 className="font-bold mb-3 flex items-center gap-2">
                  <Database className="h-4 w-4 text-amber-500" /> Immutable Backups
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Enterprise backups are often immutable and retained for 7+ years. Manually finding
                  and removing a single record from an encrypted tape backup is technically
                  infeasible.
                </p>
              </CardContent>
            </Card>
            <Card className="border-amber-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h4 className="font-bold mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-500" /> Distributed Caches
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Data propagates to Redis, Memcached, and CDNs. Clearing the primary database
                  doesn't clear the edge, leaving PII exposed at the network periphery.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "nist-standard",
      number: "4.0",
      title: "NIST SP 800-88: Defining Sanitization",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The US <strong>NIST SP 800-88 Revision 1</strong> guidelines define three levels of
            media sanitization: Clear, Purge, and Destroy.
          </p>
          <ul className="space-y-4">
            <li className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0">
                <Shield className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold text-sm">Clear</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Protecting data against robust keyboard attacks (e.g., standard deletion). Not
                  sufficient for PII in 2026.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold text-sm">Purge</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Protecting data against laboratory attacks (e.g., degaussing or Cryptographic
                  Erasure). This is the minimum regulatory standard.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0">
                <Trash2 className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold text-sm">Destroy</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Physical destruction of the media. Infeasible for cloud-based storage.
                </p>
              </div>
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "math-of-shredding",
      number: "5.0",
      title: "The Mathematics of Crypto-Shredding",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In a cloud environment, you cannot physically destroy the disk. You must use{" "}
            <strong>Crypto-Shredding</strong> (Cryptographic Erasure). This involves encrypting
            every user's data with a unique key, and then destroying that key when the user requests
            deletion.
          </p>
          <div className="bg-blue-600/10 border border-blue-600/20 rounded-lg p-8">
            <h4 className="font-bold text-center mb-6">The Combinatorial Impossibility</h4>
            <div className="flex justify-center items-center gap-12 flex-wrap">
              <div className="text-center">
                <p className="text-4xl font-bold text-blue-600 mb-2">
                  2<sup>256</sup>
                </p>
                <p className="text-xs uppercase font-bold tracking-widest">Key Space</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-bold text-blue-600 mb-2">
                  1.15 x 10<sup>77</sup>
                </p>
                <p className="text-xs uppercase font-bold tracking-widest">Combinations</p>
              </div>
            </div>
            <p className="mt-8 text-sm text-gray-600 dark:text-gray-400 leading-relaxed italic">
              To brute-force a single destroyed AES-256 key would require more energy than the total
              solar output of our sun over its entire 10-billion-year lifespan. With proper key
              destruction, data recovery is not just "hard"—it is mathematically impossible.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "hardware-destruction",
      number: "6.0",
      title: "FIPS 140-2: Hardware-Backed Key Destruction",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Software-based key deletion is an improvement, but it still leaves traces on the disk.
            For true compliance, keys must be managed in a{" "}
            <strong>FIPS 140-2 Level 3 Hardware Security Module (HSM)</strong>.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Lock className="h-4 w-4 text-teal-500" /> Hardware Zeroization
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  When a key is "deleted" in an HSM, the physical memory holding the key is zeroized
                  (overwritten with zeros) at the transistor level, ensuring no electronic trace
                  remains.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-teal-500" /> Tamper Response
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Level 3 HSMs physically destroy all keys if they detect any attempt to open or
                  probe the hardware, preventing physical extraction of "deleted" keys.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "halogate-architecture",
      number: "7.0",
      title: "Operationalizing Deletion: The Halogate Architecture",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Halogate's Sentinel architecture automates the crypto-shredding lifecycle. We provide
            the <strong>Cryptographic Attestation of Erasure</strong>—the mathematical equivalent of
            a certificate of destruction.
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
              <Fingerprint className="h-6 w-6 text-teal-500 shrink-0" />
              <div>
                <p className="font-bold mb-1">Key-Per-Subject Mapping</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  We automatically manage the mapping between data subjects and their unique
                  encryption keys in a high-security hardware vault.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
              <Activity className="h-6 w-6 text-teal-500 shrink-0" />
              <div>
                <p className="font-bold mb-1">Automated Deletion Propagation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  When a deletion request is validated, the key is destroyed across all instances
                  simultaneously. The data in your backups becomes instant garbage.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "8.0",
      title: "Conclusion: Achieving Mathematical Impossibility",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the 2026 regulatory environment, "we tried our best to delete it" is a losing
            argument. The only defensible position is "it is mathematically impossible to recover
            it."
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            "Stop clicking 'Delete' and start shredding keys," says Geoffrey Madu, CEO of Halogate.
            "The companies that thrive will be those that embrace the math of privacy."
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4">Stop Guessing, Start Proving</h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto">
                Ready to achieve mathematically provable deletion? Let us show you how to automate
                crypto-shredding across your entire distributed stack.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="font-bold"
                    data-testid="button-request-demo"
                  >
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                    data-testid="button-verify-deletion"
                  >
                    Verify Deletion Proof
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="The Mathematics of Deletion: Why the 'Delete' Button is a Lie"
      subtitle="Clicking delete doesn't make data disappear. Here's the math that proves it."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      abstract="Your data subject requests deletion under GDPR Article 17. Your team clicks 'Delete' in the application. The record disappears from the UI. But the data never left. This paper explores the persistence of data across backups, replicas, and caches, and demonstrates why traditional deletion methods fail regulatory standards. We present the mathematical framework for 'Crypto-Shredding' (Cryptographic Erasure) as the only viable path to compliance in distributed systems."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
    />
  );
}
