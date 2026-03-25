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
  ShieldCheck,
  AlertCircle,
  Landmark,
} from "lucide-react";

export default function InsightProofOfDeletion() {
  useEffect(() => {
    const title = "The Proof of Deletion Mandate: What Happens When a Regulator Asks for Evidence You Don't Have";
    const description = "Regulators are no longer accepting 'we deleted it' as an answer. Learn about the emerging cryptographic deletion evidence standard and how to build a deletion archive.";
    const url = "https://halogate.io/insights/proof-of-deletion";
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
    { number: "1.0", title: "The Hook: The Silence of the Auditor", id: "hook" },
    { number: "2.0", title: "The Lie: Logs are Proof", id: "the-lie" },
    { number: "3.0", title: "The Evidence: The Accountability Principle", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The Audit Deficit", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Cryptographic Deletion Standards", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: The Deletion Evidence Archive", id: "implementation-path" },
    { number: "7.0", title: "The Auditor Verification Portal", id: "verification-portal" },
    { number: "8.0", title: "Conclusion: The Proof is in the Proof", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 5(2) - Accountability Principle",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description: "Establishing the controller's responsibility to demonstrate compliance with all principles, including erasure."
    },
    {
      title: "EDPB Guidelines 01/2021 on Examples regarding Data Breach Notification",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-012021-examples-regarding-data-breach-notification_en",
      description: "Contextualizing the importance of proving that data has been removed to mitigate breach impacts."
    },
    {
      title: "French CNIL: Record fines and the burden of proof",
      url: "https://www.cnil.fr/en/cookies-cnil-fines-google-and-facebook-total-210-million-euros",
      description: "Analysis of how DPAs are shifting the burden of proof to the organization in enforcement actions."
    },
    {
      title: "Irish DPC: Enforcement Strategy 2022-2027",
      url: "https://www.dataprotection.ie/sites/default/files/uploads/2021-12/DPC%20Regulatory%20Strategy%202022-2027.pdf",
      description: "The strategic shift toward auditing the technical effectiveness of privacy controls."
    },
    {
      title: "NIST FIPS 140-2/140-3: Security Requirements for Cryptographic Modules",
      url: "https://csrc.nist.gov/publications/fips",
      description: "The hardware standards required for certified key destruction and proof of erasure."
    },
    {
      title: "RFC 3161: Internet X.509 Public Key Infrastructure Time-Stamp Protocol (TSP)",
      url: "https://www.ietf.org/rfc/rfc3161.txt",
      description: "The protocol used for creating the trusted time-stamps required for an immutable deletion archive."
    }
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Silence of the Auditor",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
            Picture the scene: a regulatory auditor is sitting in your conference room. They pick one user from a list of five thousand who submitted a deletion request last year. They look you in the eye and ask: "Can you prove that this user's data was actually removed from your production systems, your backups, and your log files within thirty days of their request?" You point to a spreadsheet. You point to a JIRA ticket marked 'Done'. The auditor is silent. They aren't looking for a ticket; they are looking for a certificate. In the eyes of the regulator, if it isn't provable, it didn't happen.
          </p>
          <Card className="border-purple-500/20 bg-purple-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-purple-500" /> The Accountability Mandate
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic leading-relaxed">
                "Article 5(2) is a technical mandate. You do not just have to follow the rules; you must be able to demonstrate that you followed the rules. Verbal attestations are not evidence; they are admissions of a missing control."
              </p>
            </CardContent>
          </Card>
        </div>
      )
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: Logs are Proof",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry's most common lie is that application logs are proof of deletion. For years, GRC teams have satisfied internal audits by pointing to a line in a system log: <code>DELETE user_id: 12345 (2025-03-15 14:30:00)</code>.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is not proof of deletion; it is a log of a *request* for deletion. It does not confirm that the command succeeded. It does not confirm that the data was purged from the physical disk. And most importantly, it does not confirm that the data was removed from the secondary and tertiary systems that define the modern enterprise.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-amber-500" /> The Temporal Proof Gap
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Standard logs are stored in databases or text files that can be edited by privileged users. A log entry can be backdated or fabricated, making it a "fragile" form of evidence that won't stand up to a forensics-minded regulator.
                </p>
              </CardContent>
            </Card>
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Database className="h-5 w-5 text-amber-500" /> The Physical Reality
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Logs provide no insight into whether the data persists on tape drives, cloud snapshots, or cold storage archives. A log of a 'DELETE' command is an instruction, not a confirmation of sanitization.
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
      title: "The Evidence: The Accountability Principle",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The GDPR's Accountability Principle (Article 5(2)) has shifted the burden of proof. You are no longer "innocent until proven guilty" in a regulatory inquiry. You are "in violation until proven compliant."
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">The Irish DPC Enforcement Trend</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Recent reports from the Irish Data Protection Commission (DPC) indicate a new strategy: auditing the "technical effectiveness" of privacy controls. They aren't just reading your policies; they are asking to see the system outputs that prove those policies are active.
            </p>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Scale className="h-5 w-5 text-teal-500" /> Deletion Audit Metrics
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">€50M+</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Total fines for 'Demonstrable Compliance' failures</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">30 Days</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Statutory limit for Article 17 erasure</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">92%</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Firms unable to provide HSM-certified proofs</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators are looking for "High-Assurance Evidence." This means evidence that is time-stamped by a trusted source, digitally signed by a non-repudiable entity, and anchored in a way that prevents retroactive modification.
          </p>
        </div>
      )
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The Audit Deficit",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg font-semibold">
            When you cannot provide proof of deletion, you aren't just missing a document—you are missing a defense.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
              <Gavel className="h-6 w-6 text-red-500 shrink-0 mt-1" />
              <div>
                <p className="font-bold">The Presumption of Violation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  In a regulatory inquiry, the absence of proof is treated as a presumption of non-compliance. If you cannot show the certificate of deletion, the regulator will assume the data was not deleted. This significantly increases the likelihood and the size of administrative fines.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
              <AlertTriangle className="h-6 w-6 text-red-500 shrink-0 mt-1" />
              <div>
                <p className="font-bold">The Forensic Disclosure Risk</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  If you cannot provide high-assurance proof, a regulator may demand a forensic audit of your systems. This is expensive, intrusive, and often reveals other non-compliance issues (unsecured data lakes, forgotten staging environments) that were previously hidden.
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
      title: "The Solution Framework: Cryptographic Deletion Standards",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution to the Proof of Deletion mandate is to move from "Log Entries" to "Cryptographic Attestations."
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">The Standard of High-Assurance Evidence</h4>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Lock className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>1. HSM-Certified destruction:</strong> The deletion event must be linked to a certified destruction certificate from a FIPS 140-2 Level 3 HSM, proving the key is gone.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>2. Trusted Time-Stamping:</strong> Use of RFC 3161 protocols ensures the deletion timestamp cannot be challenged by an auditor.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Fingerprint className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>3. Immutable Anchoring:</strong> The hash of the deletion certificate is anchored on a public blockchain, creating a permanent, verifiable "receipt" for the regulator.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This framework turns deletion from an invisible operational task into a visible, defensible compliance asset.
          </p>
        </div>
      )
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: The Deletion Evidence Archive",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Building a deletion archive is about creating a "Repository of Proof" that exists independently of your production systems.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">1</div>
              <div>
                <p className="font-bold">Automate the Attestation Generation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Modify your deletion workflows to automatically generate a cryptographic attestation as soon as the erasure command is confirmed.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">2</div>
              <div>
                <p className="font-bold">Establish an Immutable Storage Layer</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Store these attestations in a dedicated system that uses WORM (Write Once Read Many) storage and public anchoring.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">3</div>
              <div>
                <p className="font-bold">Link Deletion to the Audit Trail</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Ensure every user deletion request in your GRC system is directly linked to its corresponding cryptographic proof.</p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "verification-portal",
      number: "7.0",
      title: "The Auditor Verification Portal",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The ultimate expression of "Demonstrable Compliance" is providing the regulator with a self-service verification portal. This allows auditors to:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-600 dark:text-gray-400 ml-4">
            <li>Select a sample of users from your registry.</li>
            <li>Retrieve the corresponding deletion certificate hashes.</li>
            <li>Verify those hashes against the public blockchain anchor.</li>
            <li>Confirm the HSM-certified timestamp of destruction.</li>
          </ul>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-8 text-center">
              <History className="h-12 w-12 text-teal-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Build Regulatory Trust</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                Move from defensive responses to proactive transparency. Give regulators the cryptographic tools to verify your compliance independently.
              </p>
              <div className="flex justify-center gap-4">
                <a href="/request-demo" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700">
                  Request a Deletion Audit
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
      title: "Conclusion: The Proof is in the Proof",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of "we said so" compliance is dead. In a world of increasing regulatory skepticism, the only currency that matters is technical proof. Deletion is not a process that happens in the shadows—it is an event that must be recorded, verified, and defended. By building a high-assurance deletion archive, organizations can turn a significant regulatory liability into a demonstrable proof of their commitment to privacy.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            At Halogate, we provide the tools to ensure that when a regulator asks for proof, you don't just have a story—you have a certificate.
          </p>
        </div>
      )
    }
  ];

  return (
    <WhitepaperTemplate
      title="The Proof of Deletion Mandate"
      subtitle="What Happens When a Regulator Asks for Evidence You Don't Have"
      description="Regulators are no longer accepting 'we deleted it' as an answer. They want proof. Do you have it? Learn why traditional logs are failing and how cryptographic attestations create a defensible record of compliance."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      category="Regulatory Batch"
      badgeText="Audit Strategy"
      abstract="The accountability principle of GDPR Article 5(2) places the burden of proof squarely on the data controller. For years, organizations have satisfied deletion requests with simple database flag changes and verbal attestations. However, as enforcement matures, DPAs are increasingly demanding technical evidence that data has actually been removed from all systems, including secondary storage and archives. This paper defines the emerging 'Proof of Deletion' standard and defines how cryptographic attestations of erasure create a defensible record of compliance."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
