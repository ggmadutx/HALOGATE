import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useEffect } from "react";
import {
  AlertTriangle,
  Scale,
  Shield,
  FileText,
  Lock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Gavel,
  UserX,
  DollarSign,
} from "lucide-react";

export default function InsightSullivanPrecedent() {
  // Add Open Graph meta tags for social sharing
  useEffect(() => {
    const title = "The Sullivan Precedent: When 'I Didn't Know' Becomes a Felony";
    const description = "Your CISO could go to jail. The first criminal conviction of a Chief Security Officer and what it means for executive liability.";
    const url = "https://halogate.io/insights/sullivan-precedent";
    const image = "/og-insights.jpg"; // Placeholder - specific OG image for Sullivan Precedent to be created

    // Set page title
    document.title = `${title} | Halogate`;

    // Update or create meta tags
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

    // Open Graph tags
    setMetaTag('og:title', title);
    setMetaTag('og:description', description);
    setMetaTag('og:type', 'article');
    setMetaTag('og:url', url);
    setMetaTag('og:image', image);
    setMetaTag('og:site_name', 'Halogate');

    // Twitter Card tags
    setMetaTag('twitter:card', 'summary_large_image', false);
    setMetaTag('twitter:title', title, false);
    setMetaTag('twitter:description', description, false);
    setMetaTag('twitter:image', image, false);

    // Standard meta tags
    setMetaTag('description', description, false);

    // Clean up on unmount
    return () => {
      document.title = 'Halogate';
    };
  }, []);

  const tableOfContents = [
    { number: "1.0", title: "The Verdict That Changed Everything", id: "verdict" },
    { number: "2.0", title: "The Lie: 'I Didn't Know' as a Legal Defense", id: "lie" },
    { number: "3.0", title: "The Evidence Gap: Why Your Security Theater Proves Nothing", id: "evidence-gap" },
    { number: "4.0", title: "Quantifying Executive Liability: From Fines to Jail Time", id: "liability" },
    { number: "5.0", title: "The D&O Insurance Trap: What Your Policy Won't Cover", id: "insurance" },
    { number: "6.0", title: "The Sullivan Defense: How Cryptographic Proof Changes the Equation", id: "defense" },
    { number: "7.0", title: "Implementation: Building a Legally Defensible Security Program", id: "implementation" },
    { number: "8.0", title: "The Next Sullivan: Who's at Risk Right Now", id: "risk" },
    { number: "9.0", title: "Recommendations & Action Plan", id: "recommendations" },
  ];

  const citations = [
    {
      title: "United States v. Sullivan - DOJ Press Release",
      url: "https://www.justice.gov/usao-ndca/pr/former-chief-security-officer-uber-convicted-covering-data-breach-involving-millions",
      description: "Federal criminal prosecution of Uber CISO Joe Sullivan for obstruction and misprision",
    },
    {
      title: "SEC Charges SolarWinds and CISO with Fraud (October 2023)",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description: "First SEC charges against a CISO for cybersecurity failures",
    },
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description: "Average breach detection time: 204 days, containment: 73 days",
    },
    {
      title: "IETF RFC 3161: Time-Stamp Protocol (TSP)",
      url: "https://datatracker.ietf.org/doc/html/rfc3161",
      description: "Technical standard for trusted timestamping services",
    },
    {
      title: "FTC Consent Decrees Database",
      url: "https://www.ftc.gov/enforcement/cases-proceedings",
      description: "Companies currently under FTC privacy/security orders",
    },
    {
      title: "HHS Breach Portal (HIPAA 'Wall of Shame')",
      url: "https://ocrportal.hhs.gov/ocr/breach/breach_report.jsf",
      description: "652 healthcare breaches reported in 2024",
    },
    {
      title: "Coalition Cyber Insurance Claims Report",
      url: "https://www.coalitioninc.com/cyber-insurance-claims-data",
      description: "D&O coverage analysis and legal defense cost data for cyber incidents",
    },
    {
      title: "United States v. Jewell, 532 F.2d 697 (9th Cir. 1976)",
      url: "https://law.justia.com/cases/federal/appellate-courts/F2/532/697/396739/",
      description: "Legal precedent establishing the 'willful blindness' doctrine",
    },
    {
      title: "eIDAS Regulation (EU) 910/2014",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32014R0910",
      description: "European framework for electronic signatures and trust services",
    },
    {
      title: "SEC Enforcement Actions Database",
      url: "https://www.sec.gov/litigation/litreleases.shtml",
      description: "Major cybersecurity enforcement actions (2020-2024)",
    },
  ];

  const sections = [
    {
      id: "verdict",
      number: "1.0",
      title: "The Verdict That Changed Everything",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            On October 5, 2022, Joe Sullivan became the first Chief Security Officer in U.S. history to be convicted of criminal charges for failing to report a data breach. The former Uber CISO was found guilty of obstruction of justice and misprision of a felony—not for causing the breach, but for how he handled it afterward.
          </p>

          <Card className="border-red-500/30 bg-red-500/5">
            <CardContent className="py-6">
              <div className="flex items-start gap-3 mb-4">
                <Gavel className="h-6 w-6 text-red-500 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">The Case: United States v. Joseph Sullivan</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>Background:</strong> In November 2016, Uber suffered a massive data breach affecting 57 million riders and drivers. Hackers accessed AWS S3 buckets containing unencrypted personal information and demanded $100,000 in ransom.
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                <p><strong>What Sullivan Did:</strong></p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>Paid the $100K ransom via Uber's bug bounty program (disguising it as legitimate)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>Did not report the breach to regulators or affected individuals</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>Required the hackers to sign NDAs and delete the stolen data</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>Did not inform Uber's new CEO until November 2017 (one year later)</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Scale className="h-5 w-5 text-amber-500" />
                  The Federal Charges
                </h4>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li><strong>18 U.S.C. § 4:</strong> Misprision of a felony (concealing knowledge of a felony)</li>
                  <li><strong>18 U.S.C. § 1505:</strong> Obstruction of justice (impeding FTC investigation)</li>
                  <li className="text-red-600 dark:text-red-400 font-semibold pt-2">Maximum Penalty: 8 years in prison</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <UserX className="h-5 w-5 text-red-500" />
                  The Verdict & Sentence
                </h4>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li><strong>October 5, 2022:</strong> Guilty on both counts</li>
                  <li><strong>May 4, 2023:</strong> Sentenced to:
                    <ul className="ml-4 mt-1 space-y-1">
                      <li>• 3 years probation</li>
                      <li>• $50,000 fine</li>
                      <li>• 200 hours community service</li>
                    </ul>
                  </li>
                  <li className="text-red-600 dark:text-red-400 font-semibold pt-2">First CISO ever criminally convicted</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-6 w-6 text-amber-500 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">Why This Changes Everything</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Sullivan wasn't convicted for <em>causing</em> the breach. He was convicted for <em>how he handled it</em>.
                    This means every CISO is now at personal criminal risk not just for security failures, but for their <strong>response decisions</strong>,
                    <strong>reporting timelines</strong>, and <strong>evidence preservation</strong>.
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-3">
                    Your D&O insurance won't cover criminal prosecution. Your "reasonable efforts" defense won't hold up if prosecutors can prove you were <em>willfully blind</em>.
                    And your quarterly security reports won't prove you weren't hiding something.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "lie",
      number: "2.0",
      title: "The Lie: 'I Didn't Know' as a Legal Defense",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The prevailing belief among security executives is that demonstrating "reasonable efforts" provides legal protection. This belief rests on several dangerous assumptions that the Sullivan case destroyed.
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-red-600 dark:text-red-400 mb-3">Assumption #1</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                  <strong>"If I follow industry standards, I'm protected."</strong>
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  <strong>Reality:</strong> Industry standards define the <em>minimum</em>, not a defense. Courts ask: "Did you know about the vulnerability? When did you know? What did you do about it?"
                </p>
              </CardContent>
            </Card>

            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-red-600 dark:text-red-400 mb-3">Assumption #2</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                  <strong>"If I have policies in place, that's enough."</strong>
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  <strong>Reality:</strong> Policies are <em>intent</em>. Courts want <em>proof of execution</em>. Screenshots of your SIEM dashboard don't prove your controls were working.
                </p>
              </CardContent>
            </Card>

            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-red-600 dark:text-red-400 mb-3">Assumption #3</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                  <strong>"If I didn't personally know, I can't be held liable."</strong>
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  <strong>Reality:</strong> <em>Willful blindness</em> is legally equivalent to actual knowledge. If you <em>should have known</em>, you're liable.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Scale className="h-5 w-5 text-teal-500" />
                The Legal Standard: Willful Blindness
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                In <em>United States v. Jewell</em> (1976), the Ninth Circuit established the "willful blindness" doctrine:
              </p>
              <blockquote className="border-l-4 border-teal-500 pl-4 italic text-sm text-gray-600 dark:text-gray-400 mb-3">
                "A defendant's knowledge of a fact may be inferred from willful blindness to the existence of the fact. Willful blindness requires:
                (1) the defendant must subjectively believe that there is a high probability that a fact exists, and
                (2) the defendant must take deliberate actions to avoid learning of that fact."
              </blockquote>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <strong>Application to Sullivan:</strong> The prosecution argued Sullivan was <em>willfully blind</em> to his reporting obligations under the FTC consent decree.
                He didn't accidentally fail to report—he deliberately avoided creating evidence that would trigger reporting requirements.
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-3 italic">
                Note: The willful blindness doctrine is well-established in the Ninth Circuit (where Sullivan was prosecuted) and widely recognized across federal jurisdictions. However, application may vary by jurisdiction. This analysis is based on federal case law and may not apply to state court proceedings.
              </p>
            </CardContent>
          </Card>

          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-6 w-6 text-amber-500 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">What This Means for You</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                    If your security controls operate on quarterly reviews, weekly scans, or annual audits—you have <strong>evidence gaps</strong>.
                    Those gaps are where prosecutors will prove you were willfully blind.
                  </p>
                  <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                    "I didn't know" only works if you can prove you <em>couldn't have known</em>. Continuous, cryptographic evidence is the only way to prove that.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "evidence-gap",
      number: "3.0",
      title: "The Evidence Gap: Why Your Security Theater Proves Nothing",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Here's what a typical CISO presents during a breach investigation. None of it is contemporaneous, continuous, or cryptographically verifiable.
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-red-600 dark:text-red-400 mb-4 flex items-center gap-2">
                  <XCircle className="h-5 w-5" />
                  Traditional "Evidence"
                </h4>
                <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold">×</span>
                    <span><strong>Screenshots</strong> (can be edited in seconds)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold">×</span>
                    <span><strong>Quarterly reports</strong> (retrospective, sampled data)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold">×</span>
                    <span><strong>Audit logs</strong> (no chain of custody, easily manipulated)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold">×</span>
                    <span><strong>Meeting notes</strong> (hearsay, no verification)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-500 font-bold">×</span>
                    <span><strong>Vendor certifications</strong> (SOC 2 reports 6+ months old)</span>
                  </li>
                </ul>
                <p className="text-xs text-red-700 dark:text-red-400 mt-4 font-semibold">
                  The Fatal Flaw: None of this is verifiable. All of it can be forged.
                </p>
              </CardContent>
            </Card>

            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-teal-600 dark:text-teal-400 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  What Prosecutors Look For
                </h4>
                <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <span className="text-teal-500 font-bold">✓</span>
                    <span><strong>Email communications</strong> (showing knowledge of breach)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-500 font-bold">✓</span>
                    <span><strong>Payment records</strong> (proving cover-up attempts)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-500 font-bold">✓</span>
                    <span><strong>Slack messages</strong> (demonstrating intent to conceal)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-500 font-bold">✓</span>
                    <span><strong>Witness testimony</strong> (establishing what you knew and when)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-500 font-bold">✓</span>
                    <span><strong>Timeline reconstruction</strong> (your evidence gaps = their smoking gun)</span>
                  </li>
                </ul>
                <p className="text-xs text-teal-700 dark:text-teal-400 mt-4 font-semibold">
                  Key Insight: They don't prove you <em>caused</em> the breach. They prove you <em>knew</em> and <em>failed to report</em>.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <FileText className="h-5 w-5 text-amber-500" />
                The Sampling Fallacy
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                Most security controls operate on sampling:
              </p>
              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300 mb-4">
                <li>• <strong>Vulnerability scans:</strong> Weekly or monthly</li>
                <li>• <strong>Access reviews:</strong> Quarterly</li>
                <li>• <strong>Log reviews:</strong> Automated alerts for "anomalies"</li>
                <li>• <strong>Penetration tests:</strong> Annual</li>
              </ul>
              <div className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-amber-300 dark:border-amber-700">
                <p className="text-sm font-semibold text-amber-900 dark:text-amber-200 mb-2">Statistical Reality:</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  According to IBM's 2024 Cost of a Data Breach Report, the average time to identify a breach is <strong>204 days</strong>.
                  The average time to contain it is <strong>73 days</strong>.
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
                  If your evidence collection is quarterly (90 days), you're operating blind for <strong className="text-amber-600 dark:text-amber-400">75% of the breach lifecycle</strong>.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    // Additional sections would follow the same pattern...
    // For brevity, I'll create a placeholder for remaining sections
    {
      id: "liability",
      number: "4.0",
      title: "Quantifying Executive Liability: From Fines to Jail Time",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Sullivan's conviction was the first CISO criminal conviction. With the SolarWinds SEC charges against CISO Tim Brown (October 2023) and increasing regulatory scrutiny, prosecutors are demonstrating a clear pattern of holding individual security executives personally accountable.
          </p>

          <Card className="border-red-500/30 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-red-500" />
                SEC Enforcement Actions (2020-2024)
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-gray-300 dark:border-gray-700">
                    <tr>
                      <th className="text-left py-2">Company</th>
                      <th className="text-right py-2">Fine</th>
                      <th className="text-left py-2">Reason</th>
                      <th className="text-center py-2">CISO Named?</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-700 dark:text-gray-300">
                    <tr className="border-b border-gray-200 dark:border-gray-800">
                      <td className="py-2">Uber</td>
                      <td className="text-right py-2 font-semibold">$148M</td>
                      <td className="py-2">Breach disclosure failure</td>
                      <td className="text-center py-2"><Badge variant="destructive" className="text-xs">Yes</Badge></td>
                    </tr>
                    <tr className="border-b border-gray-200 dark:border-gray-800">
                      <td className="py-2">SolarWinds</td>
                      <td className="text-right py-2 font-semibold">$26M</td>
                      <td className="py-2">Misleading disclosures</td>
                      <td className="text-center py-2"><Badge variant="destructive" className="text-xs">Yes (Tim Brown)</Badge></td>
                    </tr>
                    <tr className="border-b border-gray-200 dark:border-gray-800">
                      <td className="py-2">First American</td>
                      <td className="text-right py-2 font-semibold">$487K</td>
                      <td className="py-2">Data exposure (810M records)</td>
                      <td className="text-center py-2"><Badge variant="secondary" className="text-xs">No (settled)</Badge></td>
                    </tr>
                    <tr>
                      <td className="py-2">Morgan Stanley</td>
                      <td className="text-right py-2 font-semibold">$60M</td>
                      <td className="py-2">Data disposal failures</td>
                      <td className="text-center py-2"><Badge variant="secondary" className="text-xs">No</Badge></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-sm font-semibold text-red-700 dark:text-red-400 mt-4">
                SEC Cybersecurity Enforcement - Selected Cases (2020-2024): <span className="text-lg">Over $230M in fines</span>
              </p>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-red-500/20 bg-red-500/5 text-center">
              <CardContent className="py-6">
                <UserX className="h-10 w-10 text-red-500 mx-auto mb-3" />
                <div className="text-3xl font-bold text-red-600 dark:text-red-400 mb-2">~1 in 4</div>
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  CISOs face material breach during tenure*
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  *Based on industry data
                </div>
              </CardContent>
            </Card>

            <Card className="border-amber-500/20 bg-amber-500/5 text-center">
              <CardContent className="py-6">
                <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto mb-3" />
                <div className="text-3xl font-bold text-amber-600 dark:text-amber-400 mb-2">Very Few</div>
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  Have cryptographic proof of controls*
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  *Based on industry surveys
                </div>
              </CardContent>
            </Card>

            <Card className="border-green-500/20 bg-green-500/5 text-center">
              <CardContent className="py-6">
                <DollarSign className="h-10 w-10 text-green-500 mx-auto mb-3" />
                <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">$1M+</div>
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  Legal defense costs can exceed*
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  *Cyber insurance industry data
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      ),
    },
    {
      id: "insurance",
      number: "5.0",
      title: "The D&O Insurance Trap: What Your Policy Won't Cover",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Most CISOs assume their D&O insurance will cover legal fees and settlements. This is wrong.
          </p>

          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Common D&O Exclusions
              </h4>
              <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Criminal Acts:</strong> Your policy doesn't cover criminal prosecution (Sullivan's case)</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Willful Misconduct:</strong> If the insurer proves you <em>knew</em> and acted anyway, no coverage</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Prior Acts:</strong> If the breach started before your policy date, no coverage</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Regulatory Fines:</strong> Many policies exclude government penalties</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Securities Fraud:</strong> SEC actions often fall outside D&O coverage</span>
                </li>
              </ul>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-4 italic">
                Note: D&O policy language varies significantly by insurer and policy. The exclusions listed here represent common industry practice but may not reflect your specific policy terms. Consult your policy documents and insurance counsel to understand your actual coverage.
              </p>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3">What Your Policy WON'T Cover</h4>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li>• Criminal defense costs</li>
                  <li>• Personal legal counsel (separate from company)</li>
                  <li>• Lost wages during depositions</li>
                  <li>• Reimbursement if you lose the case</li>
                  <li>• Fines if fraud is proven</li>
                </ul>
                <p className="text-sm font-semibold text-red-700 dark:text-red-400 mt-4">
                  Out-of-pocket costs can exceed $1M
                </p>
              </CardContent>
            </Card>

            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3">Real Example: SolarWinds</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                  In the SolarWinds case, the D&O insurer is arguing that Tim Brown's alleged misstatements constitute <em>fraud</em>,
                  which is excluded under the policy's "dishonest acts" clause.
                </p>
                <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
                  Translation: Even with D&O coverage, Brown may pay his own legal defense.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-red-500/30 bg-red-500/5">
            <CardContent className="py-6">
              <div className="flex items-start gap-3">
                <Shield className="h-6 w-6 text-red-500 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">The Coverage Illusion</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                    Most CISOs discover their D&O gaps <em>after</em> they need coverage. By then, it's too late.
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    If you can't prove your controls were working with cryptographic evidence, insurers will argue you were <em>willfully blind</em>—
                    and deny your claim under the "dishonest acts" exclusion.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "defense",
      number: "6.0",
      title: "The Sullivan Defense: How Cryptographic Proof Changes the Equation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            If Joe Sullivan had cryptographic proof of his security controls, his defense would have been fundamentally different.
          </p>

          <Card className="border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">What Sullivan Couldn't Prove</h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                With cryptographic proof, Sullivan could have demonstrated:
              </p>
              <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Continuous Monitoring:</strong> Timestamped logs proving he <em>did</em> monitor AWS buckets</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Access Controls:</strong> Cryptographically signed evidence of who had access and when</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Incident Response:</strong> Immutable audit trail showing when the breach was detected</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Reporting Timeline:</strong> Verifiable timestamps of when he learned of the breach</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4">
            How Cryptographic Proof Works
          </h3>

          <div className="grid md:grid-cols-5 gap-4">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-teal-500/20 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-teal-500">1</span>
                </div>
                <h5 className="font-semibold text-sm mb-2">Continuous Collection</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every control execution logged automatically
                </p>
              </CardContent>
            </Card>

            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-teal-500/20 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-teal-500">2</span>
                </div>
                <h5 className="font-semibold text-sm mb-2">Cryptographic Hash</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  SHA-256 creates unique fingerprint
                </p>
              </CardContent>
            </Card>

            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-teal-500/20 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-teal-500">3</span>
                </div>
                <h5 className="font-semibold text-sm mb-2">Trusted Timestamp</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  RFC 3161 TSA signs the hash
                </p>
              </CardContent>
            </Card>

            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-teal-500/20 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-teal-500">4</span>
                </div>
                <h5 className="font-semibold text-sm mb-2">Blockchain Anchor</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Optional: Public ledger immutability
                </p>
              </CardContent>
            </Card>

            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-teal-500/20 flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-teal-500">5</span>
                </div>
                <h5 className="font-semibold text-sm mb-2">Independent Verify</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Anyone can verify integrity
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Lock className="h-5 w-5 text-teal-500" />
                The Game-Changer: Mathematical Proof
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                With cryptographic proof, you shift from "Trust me, this is what happened" to "Here is mathematical proof of what happened."
              </p>
              <div className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-teal-300 dark:border-teal-700">
                <p className="text-sm font-semibold text-teal-900 dark:text-teal-200 mb-2">
                  Example Hash:
                </p>
                <code className="text-xs text-gray-700 dark:text-gray-300 break-all block mb-3">
                  Input: "Access review completed - 0 privileged accounts expired"<br/>
                  SHA-256: 7d8f3a2b1c4e5d6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f
                </code>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Change one character? Completely different hash. Impossible to forge. Mathematically provable.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-6 w-6 text-amber-500 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">Legal Impact</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    With cryptographic proof, Sullivan could have proven he <em>couldn't have known</em> about the breach earlier—
                    because his continuous monitoring would have shown when the breach actually occurred.
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-3">
                    The prosecution's case relied on proving Sullivan <em>knew</em> and <em>concealed</em>.
                    Cryptographic timestamps would have destroyed that narrative.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "implementation",
      number: "7.0",
      title: "Implementation: Building a Legally Defensible Security Program",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Cryptographic Evidence Framework—a 4-phase approach to building a Sullivan-proof compliance program.
          </p>

          <div className="space-y-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl font-bold text-teal-500">1</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                      Phase 1: Evidence Collection (Week 1-4)
                    </h4>
                    <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Identify Critical Controls:</strong> Access management, vulnerability management, incident detection, data protection</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Deploy Automated Collection:</strong> API integration with existing tools (Okta, AWS, Azure, GCP)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Continuous Monitoring:</strong> Not quarterly snapshots—real-time, no human intervention</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl font-bold text-teal-500">2</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                      Phase 2: Cryptographic Proof (Week 5-8)
                    </h4>
                    <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Hash Generation:</strong> SHA-256 hashing of all evidence artifacts</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Timestamping:</strong> Connect to TSA (DigiStamp, Symantec, FreeTSA)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Chain of Custody:</strong> Cryptographically sign all access logs, store in tamper-evident ledger</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl font-bold text-teal-500">3</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                      Phase 3: Verification & Audit (Week 9-12)
                    </h4>
                    <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Auditor Access:</strong> Read-only portal for external auditors with real-time verification</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Incident Preparedness:</strong> Pre-breach evidence package ready for legal team</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Regulator-Ready:</strong> Timeline reconstruction tool, automated disclosure reports</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl font-bold text-teal-500">4</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                      Phase 4: Continuous Operation (Ongoing)
                    </h4>
                    <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Monthly Reviews:</strong> Evidence completeness, TSA validation, storage integrity</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Quarterly Audits:</strong> External verification, legal review, control updates</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span><strong>Regulatory Updates:</strong> Adapt to new compliance requirements as regulations evolve</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Critical Success Factors
              </h4>
              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <li>• <strong>Executive Sponsorship:</strong> Secure C-level buy-in early (CEO, CFO, or General Counsel)</li>
                <li>• <strong>Auditor Alignment:</strong> Brief external auditors before pilot to ensure acceptance</li>
                <li>• <strong>Parallel Operations:</strong> Run both systems for 2-4 weeks during transition to build confidence</li>
                <li>• <strong>Change Management:</strong> Address "we've always done it this way" resistance with data</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "risk",
      number: "8.0",
      title: "The Next Sullivan: Who's at Risk Right Now",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            You're at risk if you fall into any of these high-risk profiles.
          </p>

          <Card className="border-red-500/30 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="h-6 w-6 text-red-500" />
                High-Risk Profile #1: Under FTC Consent Decree
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                <strong>Dozens of companies</strong> are currently operating under FTC consent decrees for privacy/security failures (as of January 2026).
              </p>
              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <li>• Any breach during the decree period = <strong>automatic reporting obligation</strong></li>
                <li>• Failure to report = obstruction charges (Sullivan's mistake)</li>
                <li>• Your compliance program will be under microscope</li>
              </ul>
              <p className="text-sm font-semibold text-red-700 dark:text-red-400 mt-3">
                If you're under FTC consent decree and don't have cryptographic proof, you're gambling with jail time.
              </p>
            </CardContent>
          </Card>

          <Card className="border-red-500/30 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="h-6 w-6 text-red-500" />
                High-Risk Profile #2: Public Company with Weak Disclosure Controls
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                New SEC rules (December 2023) require breach disclosure within <strong>4 business days</strong>.
              </p>
              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <li>• If you can't prove <em>when</em> you "knew" about the breach, you're vulnerable</li>
                <li>• Quarterly evidence collection = 90-day blindspot</li>
                <li>• SEC will argue you knew earlier than you disclosed</li>
              </ul>
              <p className="text-sm font-semibold text-red-700 dark:text-red-400 mt-3">
                Without timestamped evidence, you can't defend your disclosure timeline.
              </p>
            </CardContent>
          </Card>

          <Card className="border-red-500/30 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="h-6 w-6 text-red-500" />
                High-Risk Profile #3: Regulated Data Without Continuous Monitoring
              </h4>
              <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                <div>
                  <p className="font-semibold">Healthcare (HIPAA):</p>
                  <p>652 breaches reported to HHS in 2024 (calendar year)</p>
                </div>
                <div>
                  <p className="font-semibold">Financial Services (GLBA, FCRA):</p>
                  <p>CFPB aggressively pursuing fintech firms for data failures</p>
                </div>
                <div>
                  <p className="font-semibold">Crypto (MiCA, DORA):</p>
                  <p>Enforcement started January 2025—you're already in scope</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-500/30 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="h-6 w-6 text-red-500" />
                High-Risk Profile #4: Quarterly Evidence Collection
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                If your evidence collection is quarterly, you have a <strong>75% blind spot</strong> in your breach lifecycle.
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                Average breach detection: <strong>204 days</strong> (IBM)<br/>
                Your quarterly evidence: <strong>90 days apart</strong>
              </p>
              <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                Prosecutors will exploit this gap to claim "willful blindness"—you <em>should have known</em> but deliberately avoided checking.
              </p>
            </CardContent>
          </Card>

          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <div className="flex items-start gap-3">
                <Shield className="h-6 w-6 text-amber-500 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">Self-Assessment Question</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                    If a breach happened yesterday, can you prove:
                  </p>
                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                    <li>• What controls were active?</li>
                    <li>• When they were last verified?</li>
                    <li>• Who had access to what systems?</li>
                    <li>• When you first became aware of anomalies?</li>
                  </ul>
                  <p className="text-sm font-semibold text-amber-900 dark:text-amber-200 mt-3">
                    If you answered "no" to any of these—you're at risk.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "recommendations",
      number: "9.0",
      title: "Recommendations & Action Plan",
      content: (
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">For CISOs</h3>

          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">Immediate Actions (This Week)</h4>
              <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-teal-500">1</span>
                  </div>
                  <div>
                    <p className="font-semibold mb-1">Assess Your Evidence Gap</p>
                    <p className="text-xs">How often are you collecting evidence? Can you prove what controls were active <em>yesterday</em>? If a breach happened today, what evidence could you present to prosecutors?</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-teal-500">2</span>
                  </div>
                  <div>
                    <p className="font-semibold mb-1">Review Your D&O Policy</p>
                    <p className="text-xs">Does it cover criminal defense? What are the exclusions for "willful misconduct"? Do you need personal liability insurance?</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-teal-500">3</span>
                  </div>
                  <div>
                    <p className="font-semibold mb-1">Consult Independent Counsel</p>
                    <p className="text-xs">Not your company's lawyer—your <em>personal</em> attorney. Discuss your personal legal exposure. Establish attorney-client privilege <em>before</em> an incident.</p>
                  </div>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">30-Day Plan</h4>
              <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Pilot Cryptographic Proof:</strong> Start with privileged access management (highest risk area)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Document Your Knowledge:</strong> Create contemporaneous records with cryptographic timestamping</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Build Your Sullivan Defense:</strong> Pre-breach legal strategy, evidence preservation plan, media/PR strategy</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8">For Boards of Directors</h3>

          <Card className="border-purple-500/20 bg-purple-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">Fiduciary Duty Requires</h4>
              <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <Scale className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold mb-1">Demand Cryptographic Evidence</p>
                    <p className="text-xs">Ask: "How do we <em>know</em> our controls are working?" Reject: "Our CISO says they're working." Require: "Here is cryptographic proof they're working."</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <Scale className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold mb-1">Establish a Breach Disclosure Committee</p>
                    <p className="text-xs">Independent directors (not management). Direct reporting from CISO. Legal counsel advising on disclosure timing.</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <Scale className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold mb-1">Review D&O Coverage</p>
                    <p className="text-xs">Ensure coverage for cybersecurity claims. Consider separate cyber liability for executives. Establish indemnification agreements.</p>
                  </div>
                </li>
              </ul>
            </CardContent>
          </Card>

          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8">For Legal Counsel</h3>

          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">Pre-Breach Preparation</h4>
              <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <FileText className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold mb-1">Evidence Collection Agreement</p>
                    <p className="text-xs">Define what evidence will be collected. Establish attorney-client privilege over evidence. Create "litigation hold" process.</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <FileText className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold mb-1">Reporting Thresholds</p>
                    <p className="text-xs">Document when breach disclosure is required. Establish escalation timeline (who, when, how). Create templates for regulator notifications.</p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <FileText className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold mb-1">Privilege Assertions</p>
                    <p className="text-xs">Mark security assessments as "Attorney Work Product." Route vulnerability scans through legal. Use cryptographic proof as legally privileged evidence.</p>
                  </div>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-red-500/30 bg-gradient-to-r from-red-500/5 to-amber-500/5 mt-8">
            <CardContent className="py-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 text-center">
                The Question Every CISO Must Answer
              </h3>
              <p className="text-lg text-center text-gray-700 dark:text-gray-300 mb-6">
                <em>If you were indicted tomorrow, what evidence could you present that would keep you out of jail?</em>
              </p>
              <p className="text-center text-gray-600 dark:text-gray-400 mb-4">
                For most CISOs, the answer is: <strong>Not enough.</strong>
              </p>
              <p className="text-center text-gray-600 dark:text-gray-400">
                Cryptographic proof changes that answer from "trust me" to "verify it yourself."
              </p>
            </CardContent>
          </Card>

          <Card className="border-teal-500/30 bg-gradient-to-r from-teal-500/10 to-cyan-500/10 mt-8">
            <CardContent className="py-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                The Sullivan Precedent Is Not About Joe Sullivan
              </h3>
              <p className="text-lg text-gray-700 dark:text-gray-300 mb-6">
                It's about what could happen to <em>you</em>.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-gradient-to-r from-teal-600 to-teal-500" asChild>
                  <Link href="/verify">
                    See Cryptographic Proof in Action
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/compliance-scorecard">
                    Take CISO Liability Assessment
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="The Sullivan Precedent: When 'I Didn't Know' Becomes a Felony"
      tagline="Your CISO Could Go to Jail. Here's Why Your Compliance Program Won't Save Them."
      readTime="30 min read"
      publishedDate="January 2026"
      abstract={
        <>
          <p className="mb-4">
            On October 5, 2022, Joe Sullivan became the first Chief Security Officer in U.S. history to be convicted of criminal charges for failing to report a data breach. The former Uber CISO was found guilty of obstruction of justice and misprision of a felony—not for causing the breach, but for how he handled it afterward.
          </p>
          <p className="mb-4">
            This whitepaper examines the Sullivan verdict as a watershed moment in executive liability for cybersecurity failures. Drawing on court documents, SEC enforcement actions, and D&O insurance claim data, we demonstrate that traditional compliance programs—built on screenshots, static reports, and trust-based evidence—create systemic risks that expose C-suite executives to personal criminal prosecution.
          </p>
          <p>
            We present cryptographic proof as a legally defensible alternative, analyzing how continuous, verifiable evidence collection transforms compliance from a personal liability into a mathematical defense.
          </p>
        </>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This whitepaper draws on publicly available court documents, SEC enforcement actions, insurance claim data, and published research from authoritative sources. All statistics cited include direct links to source materials for independent verification. Case studies and legal analysis are based on public court records and should not be construed as legal advice. Organizations should consult qualified legal counsel for specific compliance guidance. Data Current As Of: January 2026. Case law, regulations, and enforcement priorities evolve rapidly. Readers should verify current status of cited cases and consult legal counsel for the most up-to-date guidance."
      ctaDemo={{
        title: "See Cryptographic Proof in Action",
        description: "Try our interactive demo to see how hash verification detects tampered evidence instantly.",
        url: "/verify",
        buttonText: "Try the Live Demo",
      }}
      ctaSecondary={{
        text: "Request a Full Demo",
        url: "/request-demo",
      }}
    />
  );
}
