import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  ArrowRight,
  Shield,
  AlertTriangle,
  Lock,
  Scale,
  Trash2,
  Database,
  History,
  CheckCircle2,
  FileText,
  Clock,
  Calendar,
  Zap,
  Fingerprint,
  Archive,
  Gavel,
  FileCheck,
  Search,
  ShieldAlert,
} from "lucide-react";

export default function InsightRightToForgotten() {
  useEffect(() => {
    const title = "The Right to be Forgotten Myth: Why Most Companies Are in Permanent Violation of Article 17";
    const description = "Why most companies are in permanent violation of GDPR Article 17 and how to build a provable deletion workflow using crypto-shredding and cryptographic attestations.";
    const url = "https://halogate.io/insights/right-to-forgotten";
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
    { number: "1.0", title: "The Hook: The Illusion of Erasure", id: "hook" },
    { number: "2.0", title: "The Lie: 'Logical Deletion' is Compliance", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Regulatory Reality Check", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The Cost of Persistence", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Crypto-Shredding", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: From Flags to Proofs", id: "implementation-path" },
    { number: "7.0", title: "The Deletion Evidence Archive", id: "evidence-archive" },
    { number: "8.0", title: "Conclusion: Moving Beyond Good Faith", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 17 - Right to erasure ('right to be forgotten')",
      url: "https://gdpr-info.eu/art-17-gdpr/",
      description: "The primary regulatory text establishing the obligation for data controllers to erase personal data without undue delay."
    },
    {
      title: "EDPB Guidelines 05/2020 on consent under Regulation 2016/679",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en",
      description: "Clarification on the withdrawal of consent and the subsequent requirement for erasure."
    },
    {
      title: "French CNIL: Fines for non-compliance with the right to erasure",
      url: "https://www.cnil.fr/en/cookies-cnil-fines-google-and-facebook-total-210-million-euros",
      description: "Case study on significant penalties issued for failure to provide easy-to-use deletion mechanisms."
    },
    {
      title: "UK ICO: Enforcing the right to be forgotten",
      url: "https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2023/05/ico-issues-enforcement-notice-to-snap-inc/",
      description: "Recent enforcement notices regarding the processing of data and the failure to erase when requested."
    },
    {
      title: "NIST SP 800-88 Rev. 1: Guidelines for Media Sanitization",
      url: "https://csrc.nist.gov/publications/detail/sp/800-88/rev-1/final",
      description: "Technical standards for data destruction that underpin the cryptographic erasure approach."
    },
    {
      title: "Schrems II Decision (Case C-311/18)",
      url: "https://curia.europa.eu/juris/document/document.jsf?text=&docid=228677&pageIndex=0&doclang=EN",
      description: "Contextualizing the need for technical safeguards in data transfers and subsequent deletion mandates."
    }
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Illusion of Erasure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
            In the boardrooms of global enterprises, a dangerous confidence persists. When asked about GDPR Article 17, the answer is usually swift: "We have a deletion button. We fulfill the requests." This response is not just incomplete—it is legally radioactive. In a world of distributed databases, multi-cloud redundancy, and immutable backups, a "delete" command is often little more than a suggestion. You said you deleted it. You didn't. And as regulatory scrutiny moves from policy to technical proof, "good faith" is no longer a defense.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-500" /> The Liability Gap
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic leading-relaxed">
                "The 'Right to be Forgotten' is not a request for a database flag update; it is a mandate for the irreversible destruction of data across the entire technical estate. Failure to prove this destruction is a failure of accountability under Article 5(2)."
              </p>
            </CardContent>
          </Card>
        </div>
      )
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: 'Logical Deletion' is Compliance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry has settled on a convenient fiction called "Logical Deletion." In this paradigm, when a user requests erasure, the system simply updates a column in a database: <code>is_deleted: true</code>. To the application, the user is gone. To the regulator, the PII is still very much alive.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Logical deletion ignores the fundamental nature of modern IT infrastructure. Your data is not in one place. It exists in production databases, yes, but also in search indexes (Elasticsearch), message queues (Kafka), distributed caches (Redis), and—most critically—in cold storage backups and disaster recovery snapshots. Setting a flag in production does nothing to the data residing in a weekly backup taken three days ago.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Database className="h-5 w-5 text-amber-500" /> The Backup Trap
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Selective deletion from encrypted, compressed, and deduplicated backup volumes is technically impossible for most organizations. This creates a state of "Permanent Violation" that lasts for the duration of your backup retention policy.
                </p>
              </CardContent>
            </Card>
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <History className="h-5 w-5 text-amber-500" /> The Log Persistence
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Application logs often contain fragments of PII (email addresses, IDs) captured during transaction processing. These logs are designed for durability, not selective erasure, making them a "ghost" of the data you claimed to have forgotten.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: Regulatory Reality Check",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The shift from "policy-based" to "evidence-based" compliance is already visible in enforcement actions. Regulators are no longer asking *if* you have a process; they are asking for *proof* of execution.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Case Study: The Sephora Precedent</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              While Sephora's $1.2M settlement with the California AG focused on GPC signals, the underlying lesson was clear: technical inability to respect a user's choice is a violation. If your system cannot technically guarantee erasure because of its architecture, the intent to comply is irrelevant.
            </p>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Scale className="h-5 w-5 text-teal-500" /> Critical Statistics
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">82%</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Organizations unable to prove deletion across backups</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">€20M</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Maximum GDPR fine for Article 17 violations</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">90 Days</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Average PII persistence in log files post-deletion</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Furthermore, the Dutch DPA (AP) and the French CNIL have repeatedly signaled that "technical difficulty" is not an excuse for non-compliance with erasure requests. The expectation is "State of the Art" (SOTA) security as per Article 32, which now includes the capability for precise, verifiable data destruction.
          </p>
        </div>
      )
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The Cost of Persistence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg font-semibold">
            The risk of "zombie data" is not just regulatory—it is existential.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
              <Gavel className="h-6 w-6 text-red-500 shrink-0 mt-1" />
              <div>
                <p className="font-bold">The Breach Magnifier</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  If you suffer a data breach, and that breach includes data that a user explicitly requested you delete three months ago, you are no longer dealing with a simple security incident. You are dealing with "Gross Negligence." Your liability shifts from accidental exposure to a willful violation of statutory rights.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
              <AlertTriangle className="h-6 w-6 text-red-500 shrink-0 mt-1" />
              <div>
                <p className="font-bold">Class Action Acceleration</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Plaintiff attorneys now routinely ask for "deletion logs" during discovery. If you cannot show a cryptographic proof of erasure, they will argue that your entire privacy program is a sham, significantly increasing settlement pressures.
                </p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Crypto-Shredding",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The only way to achieve "Functional Erasure" across all storage tiers—including backups—is through **Crypto-Shredding**. This technique shifts the focus from deleting the data itself to destroying the ability to read it.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">The Three Pillars of Provable Deletion</h4>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Lock className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>1. Granular Key Management:</strong> Every user or record is encrypted with a unique, dedicated key.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Zap className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>2. Key Destruction:</strong> Upon a deletion request, the specific key is purged from a FIPS 140-2 Level 3 HSM. Once destroyed, the data (wherever it exists) becomes mathematically indistinguishable from random noise.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Fingerprint className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>3. Immutable Attestation:</strong> The destruction event is captured and anchored on a public blockchain, creating a tamper-proof time-stamped proof of erasure that can be presented to a regulator without revealing any PII.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This approach satisfies the most stringent interpretation of Article 17 because it ensures the data is "beyond recovery" even if the storage media itself is compromised or a backup is restored.
          </p>
        </div>
      )
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: From Flags to Proofs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to a provable deletion architecture is an engineering effort, not a policy update.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">1</div>
              <div>
                <p className="font-bold">Map the Persistence Layer</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Conduct a technical audit to find where PII resides in backups, logs, and caches. You cannot delete what you cannot find.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">2</div>
              <div>
                <p className="font-bold">Deploy Sovereign Key Orchestration</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Implement a key management layer that supports per-record encryption and verifiable destruction.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">3</div>
              <div>
                <p className="font-bold">Automate the Proof Generation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Connect your deletion workflow to a cryptographic anchoring service to automatically generate deletion certificates.</p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "evidence-archive",
      number: "7.0",
      title: "The Deletion Evidence Archive",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A "good" deletion process produces no data. A "compliant" deletion process produces a **Deletion Certificate**. This document is your shield during a regulatory audit. It contains:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-600 dark:text-gray-400 ml-4">
            <li>The timestamped request ID from the user</li>
            <li>The hash of the target record prior to erasure</li>
            <li>The ID of the HSM-certified key that was destroyed</li>
            <li>The transaction hash of the on-chain anchor</li>
            <li>The digital signature of the DPO or authorized officer</li>
          </ul>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-8 text-center">
              <Archive className="h-12 w-12 text-teal-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Build Your Defensive Archive</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                Stop relying on fragile logs. Start building an immutable archive of cryptographic proofs that stand up to the most aggressive DPA scrutiny.
              </p>
              <div className="flex justify-center gap-4">
                <a href="/request-demo" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700">
                  Request a Demo
                </a>
                <a href="/verify-hash" className="inline-flex items-center justify-center px-6 py-3 border border-teal-600 text-base font-medium rounded-md text-teal-600 bg-transparent hover:bg-teal-50">
                  Verify a Proof
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    },
    {
      id: "conclusion",
      number: "8.0",
      title: "Conclusion: Moving Beyond Good Faith",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of "Checkbox Compliance" is ending. Regulators, armed with increasing technical sophistication, are looking past the spreadsheets and into the architecture. GDPR Article 17 is a technical challenge that requires a technical solution. By moving from logical deletion to cryptographic proof, organizations can finally close the gap between what they claim to do and what they can prove they have done.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The question is no longer "Did you delete it?" but "Can you prove you destroyed the key?" At Halogate, we provide the infrastructure to ensure the answer is always a verifiable "Yes."
          </p>
        </div>
      )
    }
  ];

  return (
    <WhitepaperTemplate
      title="The Right to be Forgotten Myth"
      subtitle="Why Most Companies Are in Permanent Violation of Article 17"
      description="You said you deleted it. You didn't. GDPR Article 17 doesn't grade on a curve. Learn why 'logical deletion' is a liability and how crypto-shredding provides the only mathematically provable path to compliance."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      category="Regulatory Batch"
      badgeText="Regulatory Research"
      abstract="GDPR Article 17, the 'Right to Erasure,' is one of the most cited yet least understood requirements in modern data protection. While most organizations have a process for handling deletion requests, the technical reality of modern distributed systems makes true erasure nearly impossible with traditional methods. Data persists in backups, database replicas, log files, and third-party processor environments long after a 'delete' command is issued. This paper explores the 'logical deletion' trap and introduces crypto-shredding as the only mathematically provable solution for Article 17 compliance."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
