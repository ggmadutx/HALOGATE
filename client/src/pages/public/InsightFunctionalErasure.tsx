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
  FileSearch,
  FileText,
  Gavel,
  History,
  Landmark,
  Link2,
  Lock,
  Scale,
  Server,
  Shield,
  ShieldCheck,
  Target,
  Timer,
  Trash2,
  XCircle,
  Zap,
} from "lucide-react"

export default function InsightFunctionalErasure() {
  useEffect(() => {
    const title = "Functional Erasure: The Legal Standard for 'Beyond Recovery' That Most IT Teams Miss";
    const description = "GDPR doesn't require physical destruction of media. It requires that data be functionally unrecoverable. Learn why cryptographic erasure is the only scalable path to compliance.";
    const url = "https://halogate.io/insights/functional-erasure";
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
    { number: "1.0", title: "The Deletion Delusion", id: "deletion-delusion" },
    { number: "2.0", title: "The Lie: 'Delete' Means It's Gone", id: "the-lie" },
    { number: "3.0", title: "The Evidence: NIST SP 800-88 and GDPR Art 17", id: "evidence" },
    { number: "4.0", title: "The Liability: Persistent Data in the Cloud", id: "liability" },
    { number: "5.0", title: "The Solution: Functional Erasure via Cryptography", id: "solution-framework" },
    { number: "6.0", title: "Technical Architecture: Crypto-Shredding at Scale", id: "architecture" },
    { number: "7.0", title: "Verifiable Destruction Certificates", id: "verification" },
    { number: "8.0", title: "Implementation Path: Building an Erasure Program", id: "implementation" },
    { number: "9.0", title: "Conclusion: Data Minimization as a Service", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 17: Right to Erasure ('Right to be Forgotten')",
      url: "https://gdpr-info.eu/art-17-gdpr/",
      description: "The primary legal mandate requiring organizations to delete personal data without undue delay.",
    },
    {
      title: "NIST Special Publication 800-88 Revision 1: Guidelines for Media Sanitization",
      url: "https://csrc.nist.gov/publications/detail/sp/800-88/rev-1/final",
      description: "The technical gold standard for defining Clear, Purge, and Destroy levels of data sanitization.",
    },
    {
      title: "EDPB Guidelines 05/2020 on Consent under Regulation 2016/679",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en",
      description: "Details the requirements for immediate erasure upon withdrawal of user consent.",
    },
    {
      title: "ISO/IEC 27040:2024 - Storage Security",
      url: "https://www.iso.org/standard/83236.html",
      description: "International standard for secure storage, including requirements for cryptographic erasure.",
    },
    {
      title: "The high cost of data accumulation (IBM Cost of Data Breach 2024)",
      url: "https://www.ibm.com/reports/data-breach",
      description: "Analysis of how retaining stale data increases the total financial impact of a breach.",
    },
  ];

  const sections = [
    {
      id: "deletion-delusion",
      number: "1.0",
      title: "The Deletion Delusion",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm">
                <Trash2 className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">"Data is not deleted until it is cryptographically impossible to retrieve. In the age of cloud and multi-tenancy, 'Delete' is just a suggestion. Functional Erasure is the law."</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">— Geoffrey Madu, Founder & CEO, Halogate</p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The "Right to be Forgotten" (Article 17 of the GDPR) has created a significant technical challenge for organizations. While many IT teams rely on simple database deletes, these actions rarely meet the legal standard of erasure. Data persists in backups, logs, and unallocated disk space. In a distributed cloud environment, a single "Delete" command at the application layer leaves a massive tail of persistent, recoverable PII.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Functional Erasure is the transition from "Administrative Deletion" to "Mathematical Certainty." It recognizes that in a modern infrastructure, you cannot physically destroy the media, and you often cannot guarantee that an overwrite command actually reached the underlying bits on a flash-based storage array. Instead, you must render the data functionally unrecoverable by destroying the only key that can unlock it.</p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: 'Delete' Means It's Gone",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The technology industry has sold a comforting lie: that the "Delete" button is a final act. For decades, we have trained users and executives to believe that once a record is removed from a UI, it has ceased to exist. This lie ignores the fundamental reality of modern storage architecture.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Modern storage arrays utilize "wear leveling" and "copy-on-write" file systems. When you "overwrite" a file, the storage controller often writes the new data to a different physical location and merely marks the old location as "invalid." The original data remains intact until it is eventually garbage-collected—a process that can take weeks or months. In the cloud, your data is replicated across zones and regions, and stored in "immutable" backups that were never designed to support surgical deletion. To tell a regulator that data is "deleted" when it still exists in three different backup vaults is an admission of technical ignorance.</p>
        </div>
      ),
    },
    {
      id: "evidence",
      number: "3.0",
      title: "The Evidence: NIST SP 800-88 and GDPR Art 17",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Regulators and standards bodies have already defined what "gone" actually means. NIST SP 800-88 defines "Sanitization" as a process that renders data access infeasible for a given level of effort. It explicitly recognizes that physical destruction is not always possible in cloud environments.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6 text-center">
                <FileSearch className="h-8 w-8 text-blue-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">NIST 'Clear'</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Logical deletion. Protects against simple non-invasive data recovery techniques.</p>
              </CardContent>
            </Card>
            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6 text-center">
                <ShieldCheck className="h-8 w-8 text-blue-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">NIST 'Purge'</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Rendering data unrecoverable even against laboratory forensics. Includes Cryptographic Erasure.</p>
              </CardContent>
            </Card>
            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6 text-center">
                <Trash2 className="h-8 w-8 text-blue-500 mx-auto mb-3" />
                <h3 className="font-bold mb-2 text-gray-900 dark:text-white text-sm">NIST 'Destroy'</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">Physical destruction of the media. Often impossible in multi-tenant cloud environments.</p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Under GDPR, the standard is "Irretrievability." If data can be retrieved using reasonable means, it has not been erased. The 2024 fine against a major EU retailer specifically cited their failure to delete data from secondary support systems, even though it had been "deleted" from the primary CRM. The regulator ruled that the data was still "processed" because it was still "available."</p>
        </div>
      ),
    },
    {
      id: "liability",
      number: "4.0",
      title: "The Liability: Persistent Data in the Cloud",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">For the CISO and General Counsel, persistent data is a liability that grows every day. In the event of a breach, you are legally and financially liable for ALL data stolen, including data that should have been deleted years ago. If a hacker steals a backup from 2019 that contains PII of customers who invoked their "Right to be Forgotten" in 2021, you are in a state of gross negligence.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">This liability is compounded in regulated sectors like healthcare and finance. Under MiCA and DORA, the failure to enforce data lifecycle policies is a violation of operational resilience requirements. The inability to prove that data was erased is, in the eyes of a regulator, the same as a refusal to erase it.</p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2 text-sm">
                <Gavel className="h-5 w-5 text-red-500" /> The Legal Ticking Bomb
              </h4>
              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">"The data controller shall... erase personal data without undue delay..." (GDPR Art 17). If a regulator asks for proof of erasure and you provide a log saying 'Row 123 Deleted,' they will ask: 'How do you know it's not in the backup?' If you can't answer, the fine starts at 4% of global turnover.</p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution: Functional Erasure via Cryptography",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The solution is "Functional Erasure," also known as Cryptographic Erasure or Crypto-Shredding. It is the only way to achieve surgical deletion at scale in a cloud-native environment. Instead of trying to find and destroy every bit of data, you encrypt the data at the moment of creation with a unique, per-user or per-purpose key.</p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">The 3 Pillars of Functional Erasure</h4>
            <div className="space-y-3">
              {[
                { title: "Granular Encryption", desc: "Data is encrypted at the record or field level with unique keys managed by the data owner.", icon: Lock },
                { title: "Key-Linked Lifecycle", desc: "The validity of the encryption key is linked to the legal basis for processing (e.g., consent duration).", icon: History },
                { title: "Verifiable Destruction", desc: "Erasure is performed by destroying the key in a FIPS 140-2 Level 3 HSM, rendering all data copies instantly unrecoverable.", icon: Zap },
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
      id: "architecture",
      number: "6.0",
      title: "Technical Architecture: Crypto-Shredding at Scale",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Implementing crypto-shredding requires a move beyond "Full Disk Encryption" (FDE) or "Database-Level Encryption." These legacy models protect the entire volume but do not allow for the deletion of individual records. Functional Erasure requires an "Envelope Encryption" model.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">The 'Envelope' Process</h4>
                <ol className="space-y-2 text-[10px] text-gray-600 dark:text-gray-400">
                  <li>1. Generate a unique Data Encryption Key (DEK) for the record.</li>
                  <li>2. Encrypt the record with the DEK.</li>
                  <li>3. Wrap (encrypt) the DEK with a Key Encryption Key (KEK) linked to the user.</li>
                  <li>4. Store the wrapped DEK with the record.</li>
                </ol>
              </CardContent>
            </Card>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">The 'Shredding' Process</h4>
                <ol className="space-y-2 text-[10px] text-gray-600 dark:text-gray-400">
                  <li>1. Receive erasure request for User A.</li>
                  <li>2. Destroy the KEK for User A in the Sovereign HSM.</li>
                  <li>3. The DEKs for all User A's records are now permanently unwrappable.</li>
                  <li>4. All User A's data is now mathematically erased across all storage and backups.</li>
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "verification",
      number: "7.0",
      title: "Verifiable Destruction Certificates",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">The final piece of the puzzle is "Verifiability." In an audit, you must be able to prove that the key was destroyed. In a Truth Layer architecture, the destruction of a key is a "Lifecycle Event" that is cryptographically signed by the HSM and anchored to a public blockchain.</p>
          <div className="space-y-3">
            {[
              { title: "HSM Attestation", desc: "The hardware module generates a signed certificate proving the key material has been zeroized.", icon: ShieldCheck },
              { title: "Immutable Anchor", desc: "The certificate hash is anchored to the Bitcoin blockchain, creating a permanent, timestamped proof of destruction.", icon: Landmark },
              { title: "Auditor Verification", desc: "Regulators can verify the proof independently using a public verifier, without needing access to the organization's systems.", icon: Scale },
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
      title: "Implementation Path: Building an Erasure Program",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Transitioning to Functional Erasure is a journey of engineering maturity. It requires a shift in how applications are architected and how keys are managed.</p>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { step: "1. Data Mapping", desc: "Identify all fields containing PII subject to Article 17 erasure requests.", icon: Database },
                { step: "2. Envelope Integration", desc: "Update application code to use envelope encryption for PII records.", icon: Target },
                { step: "3. Sovereign KMS", desc: "Deploy a key management system that supports cryptographic erasure via HSM zeroization.", icon: Server },
                { step: "4. Lifecycle Automation", desc: "Connect erasure requests directly to key destruction triggers.", icon: Timer },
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
      title: "Conclusion: Data Minimization as a Service",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Functional Erasure is not just a compliance requirement; it is a core component of operational resilience. By ensuring that data is truly deleted when its purpose has ended, organizations reduce their breach surface area, lower their storage costs, and eliminate their biggest regulatory liability.</p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">At Halogate, we believe that "Delete" should be a mathematical fact, not an administrative hope. Our Sovereign Key Orchestration platform provides the foundation for verifiable Functional Erasure at global scale. Don't wait for a regulator to ask for proof you don't have. Start building your verifiable erasure program today.</p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Request Strategy Session</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Learn how to implement Functional Erasure and eliminate persistent data liability.</p>
                <a href="/request-demo" className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold text-sm">
                  Book a Strategy Session <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
            <Card className="flex-1 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Verify Destruction</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Visit the Verifier and see how cryptographic destruction certificates replace legacy logs.</p>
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
      title="Functional Erasure: The Legal Standard for 'Beyond Recovery' That Most IT Teams Miss"
      subtitle="GDPR doesn't require physical destruction. It requires that data be functionally unrecoverable."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      readTime="15 min read"
      abstract="The 'Right to be Forgotten' (Article 17 of the GDPR) has created a significant technical challenge for organizations. While many IT teams rely on simple database deletes, these actions rarely meet the legal standard of erasure, as data often persists in backups, logs, and unallocated disk space. This whitepaper explores the concept of 'Functional Erasure.' We analyze the NIST SP 800-88 guidelines for media sanitization and examine how cryptographic erasure provides a scalable, verifiable path to compliance."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      category="Cryptographic Architecture"
      tags={["Functional Erasure", "GDPR Article 17", "NIST SP 800-88", "Cryptographic Erasure", "Data Sovereignty"]}
    />
  );
}
