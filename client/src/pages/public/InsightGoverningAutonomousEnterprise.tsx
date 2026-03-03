import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowRight,
  FileText,
  Clock,
  Calendar,
  CheckCircle2,
  Shield,
  AlertTriangle,
  Users,
  Bot,
  Brain,
  Key,
  Eye,
  Lock,
  ShieldCheck,
  Layers,
  Target,
  Zap,
  Network,
  Fingerprint,
  ClipboardCheck,
  Scale,
} from "lucide-react";

export default function InsightGoverningAutonomousEnterprise() {
  useEffect(() => {
    document.title = "Governing the Autonomous Enterprise | Halogate Research Whitepaper";
    const metaDescription = document.querySelector('meta[name="description"]');
    const descriptionContent =
      "A comprehensive framework for extending SOC 2, ISO 27001, NIST CSF, and GDPR controls to autonomous AI agents. Includes control-by-control mapping, non-human identity management taxonomy, accountability models, and evidence requirements.";
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:title");
      meta.content = "Governing the Autonomous Enterprise: Mapping Compliance Controls to AI Agent Architectures | Halogate";
      document.head.appendChild(meta);
    }

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:description");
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
        { label: "Governing the Autonomous Enterprise" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-governing-autonomous-enterprise">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" />
                Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" />
                40 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" />
                February 2026
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              Governing the Autonomous Enterprise
            </h1>

            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              A Framework for Mapping Traditional Compliance Controls to AI Agent Architectures
            </p>

            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              How GRC, Legal, and Cybersecurity Teams Can Prepare for AI Agent Governance Before Auditors Come Asking
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                Every compliance framework in production today{"\u2014"}SOC 2, ISO 27001, NIST CSF, GDPR{"\u2014"}was
                designed around a fundamental assumption: humans make decisions, and systems execute them.
                AI agents break this model. They interpret context, make autonomous decisions, access data
                dynamically, and trigger actions without direct human instruction.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                This whitepaper provides a comprehensive framework for extending traditional compliance
                controls to autonomous AI agents. It includes a control-by-control mapping across four
                major frameworks, a taxonomy of non-human identities, accountability models for
                human-agent hybrid workflows, and proposed control extensions for AI agent governance.
              </p>
            </CardContent>
          </Card>

          <Card className="my-12 border-gray-200 dark:border-white/10">
            <CardContent className="py-6">
              <h3 className="font-bold mb-4 text-gray-900 dark:text-white">Table of Contents</h3>
              <ol className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex gap-2"><span className="font-mono">1.0</span> <a href="#assumption-broke" className="hover:text-teal-500">The Assumption That Broke</a></li>
                <li className="flex gap-2"><span className="font-mono">2.0</span> <a href="#agent-taxonomy" className="hover:text-teal-500">Taxonomy of AI Agents in Enterprise Environments</a></li>
                <li className="flex gap-2"><span className="font-mono">3.0</span> <a href="#control-mapping" className="hover:text-teal-500">Control-by-Control Mapping</a></li>
                <li className="flex gap-2"><span className="font-mono">4.0</span> <a href="#nhi-problem" className="hover:text-teal-500">The Non-Human Identity Problem</a></li>
                <li className="flex gap-2"><span className="font-mono">5.0</span> <a href="#evidence-auditability" className="hover:text-teal-500">Evidence and Auditability</a></li>
                <li className="flex gap-2"><span className="font-mono">6.0</span> <a href="#accountability" className="hover:text-teal-500">Accountability Frameworks</a></li>
                <li className="flex gap-2"><span className="font-mono">7.0</span> <a href="#control-extensions" className="hover:text-teal-500">Proposed Control Extensions</a></li>
                <li className="flex gap-2"><span className="font-mono">8.0</span> <a href="#halogate-solution" className="hover:text-teal-500">How Halogate Addresses This</a></li>
              </ol>
            </CardContent>
          </Card>

          <div className="mb-12 p-6 rounded-xl bg-gradient-to-r from-teal-500/10 to-cyan-500/10 border border-teal-500/20">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Map your AI agent controls now</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Start building your AI governance framework today</p>
              </div>
              <Button className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0" data-testid="button-cta-ai-governance" asChild>
                <Link href="/request-demo">
                  Request a Demo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

          <div className="prose prose-lg dark:prose-invert max-w-none">

            <div id="assumption-broke">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">1.0</span> The Assumption That Broke
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Every compliance framework assumes human actors make decisions and systems execute them.
                AI agents fundamentally break this model. They interpret context, make autonomous decisions,
                access data dynamically, and trigger actions without direct human instruction. This isn't
                a future problem{"\u2014"}organizations are already deploying AI agents for customer service,
                document processing, compliance monitoring, and financial operations.
              </p>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The regulatory response has been slow. The EU AI Act addresses AI system classification
                but doesn't provide granular control mapping guidance. SOC 2, ISO 27001, and NIST CSF
                were written before autonomous agents existed in enterprise environments. The gap between
                what these frameworks require and what AI agent governance demands is the defining
                compliance challenge of the next decade.
              </p>

              <Card className="my-8 border-amber-500/20 bg-amber-500/5">
                <CardContent className="py-6">
                  <h4 className="font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    The Governance Gap
                  </h4>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h5 className="font-semibold text-teal-600 dark:text-teal-400 mb-2">What Frameworks Assume</h5>
                      <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <Users className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                          <span>Humans initiate all actions</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Users className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                          <span>Access is role-based and static</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Users className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                          <span>Decision-makers can be interviewed</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Users className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                          <span>Accountability maps to individuals</span>
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h5 className="font-semibold text-amber-600 dark:text-amber-400 mb-2">What AI Agents Do</h5>
                      <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <Bot className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                          <span>Initiate actions autonomously</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Bot className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                          <span>Access data dynamically based on context</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Bot className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                          <span>Cannot explain decisions in human terms</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Bot className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                          <span>Accountability is distributed across systems</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            <div id="agent-taxonomy">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">2.0</span> Taxonomy of AI Agents in Enterprise Environments
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                Not all AI agents carry the same risk. A deterministic rule-based bot processing
                invoices against a fixed schema is fundamentally different from an autonomous agent
                making credit decisions. Governance requirements must scale with agent autonomy.
              </p>

              <div className="grid gap-4 my-8">
                {[
                  {
                    level: "Level 1",
                    name: "Rule-Based Agents",
                    risk: "Lowest Risk",
                    riskColor: "text-green-500",
                    description: "Deterministic, script-like execution. Follow explicit if/then rules with no deviation. Examples include invoice processing bots, form validation agents, and scheduled report generators.",
                    icon: ClipboardCheck,
                  },
                  {
                    level: "Level 2",
                    name: "Copilots",
                    risk: "Low-Medium Risk",
                    riskColor: "text-blue-500",
                    description: "AI-assisted human decision-making. Provide recommendations, draft content, or suggest actions, but a human makes the final decision. Examples include code completion tools, document drafting assistants, and compliance recommendation engines.",
                    icon: Users,
                  },
                  {
                    level: "Level 3",
                    name: "Semi-Autonomous Agents",
                    risk: "Medium Risk",
                    riskColor: "text-amber-500",
                    description: "Operate independently within defined boundaries. Can make decisions and take actions within a constrained scope, but escalate to humans when encountering edge cases. Examples include customer service agents with defined response parameters and data classification tools.",
                    icon: Shield,
                  },
                  {
                    level: "Level 4",
                    name: "Autonomous Agents",
                    risk: "High Risk",
                    riskColor: "text-orange-500",
                    description: "Full decision-making authority within their operational scope. Interpret context, select strategies, and execute multi-step workflows without human intervention. Examples include autonomous trading systems, dynamic pricing engines, and self-healing infrastructure agents.",
                    icon: Brain,
                  },
                  {
                    level: "Level 5",
                    name: "Multi-Agent Systems",
                    risk: "Critical Risk",
                    riskColor: "text-red-500",
                    description: "Multiple agents coordinating autonomously to achieve complex goals. Agents delegate tasks to other agents, negotiate resource allocation, and make collective decisions. Examples include supply chain optimization networks, autonomous security response systems, and multi-model AI pipelines.",
                    icon: Network,
                  },
                ].map((agent) => (
                  <Card key={agent.level} className="border-gray-200 dark:border-white/10">
                    <CardContent className="py-6">
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        <agent.icon className="h-5 w-5 text-teal-500" />
                        <span className="font-mono text-sm text-gray-500 dark:text-gray-400">{agent.level}</span>
                        <h4 className="font-bold text-gray-900 dark:text-white">{agent.name}</h4>
                        <Badge variant="outline" className={agent.riskColor}>{agent.risk}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{agent.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            <div id="control-mapping">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">3.0</span> Control-by-Control Mapping
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                The following table maps traditional compliance controls to their AI agent equivalents.
                Each row represents a control that must be extended{"\u2014"}not replaced{"\u2014"}to account for
                autonomous agent behavior. Organizations should use this mapping as a starting point
                for gap analysis.
              </p>

              <div className="overflow-x-auto my-8">
                <table className="w-full text-sm border-collapse" data-testid="table-control-mapping">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-white/10">
                      <th className="text-left py-3 px-3 font-semibold text-gray-900 dark:text-white">Framework</th>
                      <th className="text-left py-3 px-3 font-semibold text-gray-900 dark:text-white">Control</th>
                      <th className="text-left py-3 px-3 font-semibold text-gray-900 dark:text-white">Traditional Requirement</th>
                      <th className="text-left py-3 px-3 font-semibold text-gray-900 dark:text-white">AI Agent Requirement</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      {
                        framework: "SOC 2",
                        control: "CC6.1 - Logical Access",
                        traditional: "User authentication, MFA, access reviews",
                        agent: "Agent credential management, token rotation, scope limitation, non-human identity lifecycle",
                      },
                      {
                        framework: "SOC 2",
                        control: "CC6.3 - Segregation of Duties",
                        traditional: "No single user can initiate and approve",
                        agent: "Agent action boundaries, approval gates, human-in-the-loop checkpoints",
                      },
                      {
                        framework: "SOC 2",
                        control: "CC7.2 - System Monitoring",
                        traditional: "Log user actions, detect anomalies",
                        agent: "Agent decision logging, output monitoring, behavioral drift detection",
                      },
                      {
                        framework: "SOC 2",
                        control: "CC8.1 - Change Management",
                        traditional: "Approve and test changes before deployment",
                        agent: "Model update versioning, prompt change tracking, A/B testing of agent behavior",
                      },
                      {
                        framework: "SOC 2",
                        control: "CC7.3 - Incident Response",
                        traditional: "Defined response procedures",
                        agent: "Agent kill switches, rollback capabilities, automated quarantine",
                      },
                      {
                        framework: "ISO 27001",
                        control: "A.9.2.3 - Privileged Access",
                        traditional: "Restrict and monitor elevated access",
                        agent: "Agent elevated permission management, just-in-time access",
                      },
                      {
                        framework: "ISO 27001",
                        control: "A.12.4.1 - Event Logging",
                        traditional: "Log security events",
                        agent: "Agent decision audit trail with cryptographic evidence",
                      },
                      {
                        framework: "ISO 27001",
                        control: "A.14.2.2 - System Change Control",
                        traditional: "Formal change procedures",
                        agent: "Model retraining approvals, prompt versioning",
                      },
                      {
                        framework: "NIST CSF",
                        control: "PR.AC-1 - Identity Management",
                        traditional: "Manage identities for authorized devices and users",
                        agent: "Non-human identity registry, agent credential lifecycle",
                      },
                      {
                        framework: "NIST CSF",
                        control: "DE.CM-1 - Network Monitoring",
                        traditional: "Monitor network for cybersecurity events",
                        agent: "Agent communication monitoring, API call auditing",
                      },
                      {
                        framework: "GDPR",
                        control: "Art. 5 - Data Minimization",
                        traditional: "Collect only necessary data",
                        agent: "Agent data access scope limitation, purpose-bound data retrieval",
                      },
                      {
                        framework: "GDPR",
                        control: "Art. 22 - Automated Decision-Making",
                        traditional: "Rights regarding automated decisions",
                        agent: "Agent decision explainability, human override mechanisms",
                      },
                      {
                        framework: "GDPR",
                        control: "Art. 30 - Records of Processing",
                        traditional: "Maintain processing records",
                        agent: "Agent processing activity logs with data lineage",
                      },
                    ].map((row, idx) => (
                      <tr key={idx} className="border-b border-gray-100 dark:border-white/5">
                        <td className="py-3 px-3 text-gray-600 dark:text-gray-400 font-medium">{row.framework}</td>
                        <td className="py-3 px-3 text-gray-700 dark:text-gray-300 font-mono text-xs">{row.control}</td>
                        <td className="py-3 px-3 text-gray-600 dark:text-gray-400">{row.traditional}</td>
                        <td className="py-3 px-3 text-teal-600 dark:text-teal-400 font-medium">{row.agent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            <div id="nhi-problem">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">4.0</span> The Non-Human Identity Problem
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                AI agents represent a new category: non-human identities (NHIs). Traditional Identity
                and Access Management (IAM) was built for people{"\u2014"}individuals who authenticate with
                passwords, respond to MFA challenges, and whose access can be reviewed in periodic
                campaigns. NHIs break every assumption in this model.
              </p>

              <div className="grid gap-4 my-8">
                {[
                  {
                    icon: Key,
                    title: "Credential Management Without Passwords",
                    description: "AI agents authenticate via API tokens, service accounts, OAuth client credentials, and certificate-based identities. These credentials must be rotated automatically, scoped narrowly, and revocable instantly.",
                  },
                  {
                    icon: Target,
                    title: "Dynamic Scope Based on Task, Not Role",
                    description: "Unlike human users who hold a static role, AI agents may need different permissions for different tasks within the same session. Scope must be granted per-task and revoked upon completion.",
                  },
                  {
                    icon: Layers,
                    title: "Lifecycle Management",
                    description: "NHIs require formal lifecycle processes: creation with justification, continuous monitoring during operation, regular rotation of credentials, and documented decommissioning when agents are retired.",
                  },
                  {
                    icon: Fingerprint,
                    title: "Attestation and Accountability Chains",
                    description: "Every action taken by an NHI must be traceable to the agent that performed it, the model version that drove the decision, the data it accessed, and the human who authorized the agent's deployment.",
                  },
                  {
                    icon: Network,
                    title: "Federation Across Multi-Agent Systems",
                    description: "When agents delegate to other agents, identity must federate across systems. Trust boundaries must be enforced, and credential chains must maintain integrity across agent-to-agent interactions.",
                  },
                ].map((item) => (
                  <Card key={item.title} className="border-gray-200 dark:border-white/10">
                    <CardContent className="py-6">
                      <div className="flex items-start gap-4">
                        <div className="p-2 rounded-lg bg-teal-500/10 flex-shrink-0">
                          <item.icon className="h-5 w-5 text-teal-500" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-1">{item.title}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{item.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            <div id="evidence-auditability">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">5.0</span> Evidence and Auditability
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                When an auditor asks "who made this decision and why?", the answer cannot be "the AI
                did it." Autonomous decisions require a new standard of proof{"\u2014"}one that is machine-generated,
                cryptographically verifiable, and auditor-readable.
              </p>

              <div className="grid md:grid-cols-2 gap-4 my-8">
                {[
                  {
                    icon: FileText,
                    title: "Decision Logs",
                    items: ["Input data and context provided", "Output and action taken", "Reasoning chain or model weights", "Data sources accessed during decision"],
                  },
                  {
                    icon: Lock,
                    title: "Cryptographic Evidence",
                    items: ["Tamper-proof audit trail", "Hash-chained decision records", "Timestamped and signed outputs", "Immutable evidence for regulators"],
                  },
                  {
                    icon: Eye,
                    title: "Behavioral Baselines",
                    items: ["Expected vs actual agent behavior", "Statistical drift detection", "Anomaly scoring per decision", "Threshold-based alerting"],
                  },
                  {
                    icon: Users,
                    title: "Escalation Records",
                    items: ["When agents elevated to human oversight", "Why escalation was triggered", "Human decision and rationale", "Time-to-resolution metrics"],
                  },
                ].map((category) => (
                  <Card key={category.title} className="border-gray-200 dark:border-white/10">
                    <CardContent className="py-6">
                      <div className="flex items-center gap-2 mb-3">
                        <category.icon className="h-5 w-5 text-teal-500" />
                        <h4 className="font-bold text-gray-900 dark:text-white">{category.title}</h4>
                      </div>
                      <ul className="space-y-1">
                        {category.items.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <CheckCircle2 className="h-3.5 w-3.5 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            <div id="accountability">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">6.0</span> Accountability Frameworks
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                AI agents create a new accountability challenge: when an agent makes a decision that
                causes harm, who is responsible? The RACI model must be adapted for human-agent
                hybrid workflows where responsibility is distributed across the agent, its owner,
                the security team, and compliance.
              </p>

              <Card className="my-8 border-teal-500/20 bg-teal-500/5">
                <CardContent className="py-6">
                  <h4 className="font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                    <Scale className="h-5 w-5 text-teal-500" />
                    RACI Model for Human-Agent Hybrid Workflows
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse" data-testid="table-raci-model">
                      <thead>
                        <tr className="border-b border-teal-500/20">
                          <th className="text-left py-3 px-3 font-semibold text-gray-900 dark:text-white">Scenario</th>
                          <th className="text-center py-3 px-2 font-semibold text-gray-900 dark:text-white">Responsible</th>
                          <th className="text-center py-3 px-2 font-semibold text-gray-900 dark:text-white">Accountable</th>
                          <th className="text-center py-3 px-2 font-semibold text-gray-900 dark:text-white">Consulted</th>
                          <th className="text-center py-3 px-2 font-semibold text-gray-900 dark:text-white">Informed</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-teal-500/10">
                          <td className="py-3 px-3 text-gray-700 dark:text-gray-300 font-medium">Agent deploys action</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">Agent</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">Owner</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">Security</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">Compliance</td>
                        </tr>
                        <tr className="border-b border-teal-500/10">
                          <td className="py-3 px-3 text-gray-700 dark:text-gray-300 font-medium">Data breach by agent</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">Incident Team</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">CISO</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">Legal</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">Agent Owner</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-3 text-gray-700 dark:text-gray-300 font-medium">Model update</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">ML Team</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">Change Board</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">Security</td>
                          <td className="py-3 px-2 text-center text-gray-600 dark:text-gray-400">Compliance</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The critical distinction: the agent is never "accountable" in the RACI sense. A human
                must always hold accountability for autonomous decisions. This is both a regulatory
                requirement (GDPR Article 22) and a practical necessity{"\u2014"}agents cannot be held legally
                liable, so accountability must flow to the humans who deployed, configured, and
                authorized them.
              </p>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            <div id="control-extensions">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">7.0</span> Proposed Control Extensions
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                Traditional frameworks need extension, not replacement. The following eight controls
                address governance gaps that no existing framework adequately covers. Organizations
                should implement these as supplementary controls within their existing compliance programs.
              </p>

              <div className="space-y-4 my-8">
                {[
                  {
                    id: "AI-AGT-01",
                    title: "Agent Registry and Classification",
                    description: "Maintain a centralized registry of all AI agents operating in the enterprise. Each agent must be classified by autonomy level, data access scope, decision authority, and risk rating. The registry must be updated in real-time as agents are deployed, modified, or decommissioned.",
                    icon: ClipboardCheck,
                  },
                  {
                    id: "AI-AGT-02",
                    title: "Non-Human Identity Lifecycle Management",
                    description: "Implement formal lifecycle processes for all non-human identities associated with AI agents. This includes provisioning with documented justification, continuous credential rotation, access reviews at defined intervals, and documented decommissioning procedures.",
                    icon: Fingerprint,
                  },
                  {
                    id: "AI-AGT-03",
                    title: "Agent Decision Audit Trail",
                    description: "All agent decisions must produce a cryptographically signed audit trail including input data, model version, reasoning chain, output, and downstream actions. Audit trails must be tamper-proof and retained according to regulatory requirements.",
                    icon: FileText,
                  },
                  {
                    id: "AI-AGT-04",
                    title: "Behavioral Drift Detection",
                    description: "Establish behavioral baselines for each agent and implement continuous monitoring for statistical drift. Alert thresholds must be defined, and drift beyond acceptable parameters must trigger automatic escalation or agent quarantine.",
                    icon: Eye,
                  },
                  {
                    id: "AI-AGT-05",
                    title: "Agent Scope Enforcement",
                    description: "Enforce strict scope boundaries for agent data access, decision authority, and action capabilities. Scope must be defined per-task, enforced at runtime, and logged for audit. Scope escalation must require explicit authorization.",
                    icon: Shield,
                  },
                  {
                    id: "AI-AGT-06",
                    title: "Human Override Mechanisms",
                    description: "All autonomous agents must have kill switches, pause capabilities, and rollback mechanisms. Human override must be available at all times, and escalation paths must be documented and tested regularly through tabletop exercises.",
                    icon: Zap,
                  },
                  {
                    id: "AI-AGT-07",
                    title: "Multi-Agent Coordination Governance",
                    description: "When agents delegate to or coordinate with other agents, governance must extend across the entire agent chain. Trust boundaries must be enforced, credential delegation must be logged, and the full coordination graph must be auditable.",
                    icon: Network,
                  },
                  {
                    id: "AI-AGT-08",
                    title: "Agent Data Access Minimization",
                    description: "AI agents must follow the principle of least privilege for data access. Agents should only access data necessary for their immediate task, access should be time-bound, and all data access must be logged with purpose justification.",
                    icon: Lock,
                  },
                ].map((control) => (
                  <Card key={control.id} className="border-gray-200 dark:border-white/10">
                    <CardContent className="py-6">
                      <div className="flex items-start gap-4">
                        <div className="p-2 rounded-lg bg-teal-500/10 flex-shrink-0">
                          <control.icon className="h-5 w-5 text-teal-500" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20 font-mono text-xs">
                              {control.id}
                            </Badge>
                            <h4 className="font-bold text-gray-900 dark:text-white">{control.title}</h4>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{control.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            <div id="halogate-solution">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">8.0</span> How Halogate Addresses This
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
                Halogate's platform was built to handle the convergence of traditional compliance
                and emerging AI governance requirements. Our approach extends existing frameworks
                rather than replacing them, ensuring organizations can maintain audit continuity
                while adapting to autonomous systems.
              </p>

              <div className="grid md:grid-cols-2 gap-4 my-8">
                {[
                  {
                    icon: ClipboardCheck,
                    title: "AI Agent Registry",
                    description: "Centralized inventory and classification of all AI agents with real-time status, risk scoring, and autonomy-level tracking.",
                  },
                  {
                    icon: Layers,
                    title: "Control Mapping Engine",
                    description: "Extends 75+ compliance frameworks to AI agents with automated gap analysis and remediation guidance.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Cryptographic Audit Evidence",
                    description: "Hash-chained, tamper-proof evidence collection for agent decisions with blockchain-anchored timestamps.",
                  },
                  {
                    icon: Fingerprint,
                    title: "Non-Human Identity Management",
                    description: "Full lifecycle management for agent identities integrated with compliance scoring and access reviews.",
                  },
                  {
                    icon: FileText,
                    title: "Automated Policy Generation",
                    description: "AI-powered policy generation for agent governance that maps to your existing framework requirements.",
                  },
                  {
                    icon: Target,
                    title: "Adaptive Risk Assessment",
                    description: "Risk assessment workflows adapted for autonomous systems with behavioral drift detection and automated alerting.",
                  },
                ].map((capability) => (
                  <Card key={capability.title} className="border-gray-200 dark:border-white/10">
                    <CardContent className="py-6">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-teal-500/10 flex-shrink-0">
                          <capability.icon className="h-5 w-5 text-teal-500" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white mb-1">{capability.title}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{capability.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            <div className="my-12 p-8 rounded-xl bg-gradient-to-r from-teal-500/10 to-cyan-500/10 border border-teal-500/20 text-center">
              <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                Start mapping your AI agent controls today
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-xl mx-auto">
                Don't wait for auditors to ask about your AI agent governance. Halogate helps you
                extend your existing compliance programs to autonomous systems with
                control-by-control mapping and cryptographic evidence.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0" data-testid="button-cta-demo-bottom" asChild>
                  <Link href="/request-demo">
                    Request a Demo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" data-testid="button-back-insights" asChild>
                  <Link href="/insights">
                    Back to Insights
                  </Link>
                </Button>
              </div>
            </div>

          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
