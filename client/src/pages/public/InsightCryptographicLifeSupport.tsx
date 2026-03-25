import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  FileText,
  Clock,
  Calendar,
  Key,
  History,
  ShieldCheck,
  Lock,
  ArrowLeft,
  Timer,
  CheckCircle2,
  Trash2,
  Zap,
  Shield
} from "lucide-react";

export default function InsightCryptographicLifeSupport() {
  useEffect(() => {
    document.title = "Cryptographic Life-Support: Managing Data Expiry with Keys | Halogate Research";
    const descriptionContent = "Data doesn't expire—it just accumulates. Learn how encryption keys can give data a mathematically enforced expiry date, ensuring GDPR data minimization and reducing liability.";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }
    
    return () => {
      document.title = "Halogate";
    };
  }, []);

  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "Cryptographic Life-Support" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-cryptographic-life-support">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 14 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              Cryptographic Life-Support: Why Encryption Keys Are the Only Way to Manage Data 'Expiry'
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Data doesn't expire — it just accumulates. Encryption keys can give data a mathematically enforced expiry date.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "When you control the key, you control the lifetime of the data."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The accumulation of legacy data is a significant source of liability for modern enterprises. Traditional data retention policies, which rely on administrative deletion or physical media rotation, are difficult to enforce consistently across complex, multi-cloud environments.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper proposes "Cryptographic Life-Support," a framework for managing data retention through encryption key lifecycles. We explore how automated key rotation, time-locked encryption, and scheduled key destruction can be used to enforce data minimization principles at a mathematical level. We also analyze the alignment with GDPR requirements for data minimization and purpose limitation.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Data Retention</Badge>
                <Badge variant="secondary">Key Lifecycle</Badge>
                <Badge variant="secondary">GDPR Minimization</Badge>
                <Badge variant="secondary">Crypto-Shredding</Badge>
                <Badge variant="secondary">Sovereignty</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Timer className="h-7 w-7 text-teal-500" /> 1. The Data Retention Problem
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Modern data is like a biological organism that refuses to die. It exists in primary storage, backups, snapshots, and development environments. Forcing its death through administrative deletion is an uphill battle that most organizations are losing.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2">Liability Accumulation</h3>
                  <p className="text-sm text-gray-600">Every byte of personal data you retain beyond its necessary life is a byte of regulatory exposure. In the event of a breach, you are liable for everything you held—even the data you should have deleted years ago.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2">Policy Failures</h3>
                  <p className="text-sm text-gray-600">Manual deletion processes are rarely 100% effective. Data hidden in unallocated space or secondary systems often survives the "delete" command.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Key className="h-7 w-7 text-blue-500" /> 2. Managing Data via Key Lifecycles
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Cryptographic Life-Support shifts the focus from the data itself to the keys used to unlock it. By linking data groups to specific encryption keys with defined lifespans, an organization can enforce retention policies with mathematical certainty.
            </p>
            <div className="space-y-4 mb-8">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <History className="h-5 w-5 text-blue-500" /> Key Rotation as Versioning
                </p>
                <p className="text-sm text-gray-600">Regularly rotating keys ensures that only current data is accessible with the most active key. Older keys can be phased out and eventually destroyed on a fixed schedule.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <Trash2 className="h-5 w-5 text-blue-500" /> Scheduled Key Destruction
                </p>
                <p className="text-sm text-gray-600">The most effective data minimization tool is the automated destruction of the encryption key. Once the key is gone, the data is functionally erased across all copies and backups.</p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Lock className="h-7 w-7 text-purple-500" /> 3. Time-Locked Encryption
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Time-locked encryption allows data to be "locked" until a specific date or to automatically become "un-lockable" after a certain period. This is essential for:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 ml-4 mb-8">
              <li><strong>Legal Hold:</strong> Ensuring data cannot be deleted until a specific date.</li>
              <li><strong>Regulatory Submissions:</strong> Automating the expiry of evidence after the audit cycle.</li>
              <li><strong>Consent-Driven Access:</strong> Linking key validity to the duration of user consent.</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <ShieldCheck className="h-7 w-7 text-indigo-500" /> 4. GDPR Alignment
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              GDPR Article 5(1)(c) mandates data minimization. Article 5(1)(e) requires that data be kept in a form which permits identification of data subjects for no longer than is necessary.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Cryptographic Life-Support provides the technical proof of compliance with these principles. When a regulator asks, "How do you ensure data is deleted after 7 years?", the answer is no longer a policy document—it's a verifiable key management log showing the destruction of the 7-year-old master key.
            </p>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Master Your Data Lifecycle</h2>
              <p className="text-xl mb-8 opacity-90">
                Start managing data expiry with Halogate's cryptographic orchestration.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Demo
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-hash">
                    Explore Truth Layer
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Shield className="h-6 w-6 text-gray-400" />
              </div>
              <div>
                <p className="font-bold">Geoffrey Madu</p>
                <p className="text-sm text-gray-500">Founder & CEO, Halogate</p>
              </div>
            </div>
            <Link href="/insights">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="h-4 w-4" /> Back to Insights
              </Button>
            </Link>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
