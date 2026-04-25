/**
 * Halogate Client Onboarding Checklist Service
 *
 * A comprehensive onboarding workflow system designed for lean teams (1-3 engineers).
 * Bridges legal protection with technical resilience for multi-tenant SaaS operations.
 */

export interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  automatable: boolean;
  automationScript?: string;
  required: boolean;
  order: number;
}

export interface OnboardingPhase {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  order: number;
  tasks: OnboardingTask[];
}

export interface ClientOnboarding {
  id: string;
  clientName: string;
  clientEmail: string;
  slaTier: "platinum" | "gold" | "silver" | "bronze" | "free";
  region: string;
  contractValue: number;
  startedAt: string;
  completedAt: string | null;
  status: "in_progress" | "completed" | "on_hold" | "cancelled";
  phases: OnboardingPhaseProgress[];
  notes: string;
  assignedTo: string;
  postMortemScheduled: string | null;
  postMortemCompleted: boolean;
  source: "direct" | "partner";
  partnerName?: string;
}

export interface OnboardingPhaseProgress {
  phaseId: string;
  status: "pending" | "in_progress" | "completed";
  startedAt: string | null;
  completedAt: string | null;
  tasks: OnboardingTaskProgress[];
}

export interface OnboardingTaskProgress {
  taskId: string;
  completed: boolean;
  completedAt: string | null;
  completedBy: string | null;
  notes: string | null;
  automationResult?: {
    success: boolean;
    output: string;
    executedAt: string;
  };
}

const onboardingPhases: OnboardingPhase[] = [
  {
    id: "phase-1-legal",
    name: "Legal & Compliance",
    shortName: "Legal",
    description: 'The "Guardrails" - Before a single byte of data is moved',
    icon: "Scale",
    order: 1,
    tasks: [
      {
        id: "task-1-1",
        title: "Contract Execution",
        description: "MSA, SOW, and NDA signed and stored in the central repository",
        automatable: false,
        required: true,
        order: 1,
      },
      {
        id: "task-1-2",
        title: "DPA Alignment",
        description:
          "Verify if the client has specific regional requirements (e.g., data must stay in EU) that differ from your standard setup",
        automatable: false,
        required: true,
        order: 2,
      },
      {
        id: "task-1-3",
        title: "SLA Tier Assignment",
        description:
          'Tag the client in your CRM/Ticketing system (e.g., "Gold", "Silver", "Free") to automate alert priority',
        automatable: true,
        automationScript: "assign_sla_tier.py",
        required: true,
        order: 3,
      },
    ],
  },
  {
    id: "phase-2-provisioning",
    name: "Technical Provisioning",
    shortName: "Provisioning",
    description: 'The "Sandbox" - Automated setup to prevent human error',
    icon: "Server",
    order: 2,
    tasks: [
      {
        id: "task-2-1",
        title: "Tenant ID Allocation",
        description:
          "Generate a unique tenant_id and initialize their logical partition in the database",
        automatable: true,
        automationScript: "provision_tenant.py --allocate-id",
        required: true,
        order: 1,
      },
      {
        id: "task-2-2",
        title: "Encryption Key Generation",
        description:
          "Create a unique KMS (Key Management Service) key for this tenant's data-at-rest",
        automatable: true,
        automationScript: "provision_tenant.py --generate-keys",
        required: true,
        order: 2,
      },
      {
        id: "task-2-3",
        title: "Resource Quotas",
        description:
          'Apply the "Noisy Neighbor" guardrails at the API Gateway level (e.g., set their specific RPS limit based on their contract)',
        automatable: true,
        automationScript: "provision_tenant.py --set-quotas",
        required: true,
        order: 3,
      },
    ],
  },
  {
    id: "phase-3-migration",
    name: "Data Migration & Stress Check",
    shortName: "Migration",
    description: "Ensuring they don't break the system on Day 1",
    icon: "Database",
    order: 3,
    tasks: [
      {
        id: "task-3-1",
        title: "Schema Validation",
        description: 'Run a test import of the client\'s data into a "Staging" environment',
        automatable: true,
        automationScript: "validate_schema.py --staging",
        required: true,
        order: 1,
      },
      {
        id: "task-3-2",
        title: "Regulatory Scan",
        description:
          "Run an automated scan (e.g., PII detection) to ensure the client isn't uploading prohibited data types",
        automatable: true,
        automationScript: "scan_pii.py --enforce-policy",
        required: true,
        order: 2,
      },
      {
        id: "task-3-3",
        title: "Integrity Verification",
        description: "Check that the migrated row counts match the source manifest",
        automatable: true,
        automationScript: "verify_migration.py --compare-counts",
        required: true,
        order: 3,
      },
    ],
  },
  {
    id: "phase-4-observability",
    name: "Observability Integration",
    shortName: "Monitoring",
    description: 'The "Monitoring" - Ensuring the team isn\'t "blind" to the new user',
    icon: "Activity",
    order: 4,
    tasks: [
      {
        id: "task-4-1",
        title: "Dashboard Update",
        description:
          'Ensure the "Morning Pulse" script and Grafana boards automatically pick up the new tenant_id',
        automatable: true,
        automationScript: "update_dashboards.py --add-tenant",
        required: true,
        order: 1,
      },
      {
        id: "task-4-2",
        title: "Custom Alerts",
        description:
          "If the client has a specific SLA, set up a dedicated alert for their P99 latency",
        automatable: true,
        automationScript: "configure_alerts.py --sla-based",
        required: false,
        order: 2,
      },
      {
        id: "task-4-3",
        title: "Log Filtering",
        description: "Verify that logs are correctly tagged with the new tenant_id for easy triage",
        automatable: true,
        automationScript: "verify_log_tagging.py",
        required: true,
        order: 3,
      },
    ],
  },
  {
    id: "phase-5-handover",
    name: "Handover & Training",
    shortName: "Handover",
    description: "Finalizing the human element",
    icon: "Users",
    order: 5,
    tasks: [
      {
        id: "task-5-1",
        title: "Support Documentation",
        description:
          'Create a 1-page "Tenant Profile" for the on-call team (e.g., "This client uses a custom legacy API version, expect higher latencies")',
        automatable: false,
        required: true,
        order: 1,
      },
      {
        id: "task-5-2",
        title: "Client Welcome Kit",
        description:
          'Send the client their access credentials and the "How to Report a Bug" guide (aligning with your SLA)',
        automatable: true,
        automationScript: "send_welcome_kit.py --include-credentials",
        required: true,
        order: 2,
      },
    ],
  },
];

const slaTierConfig = {
  platinum: { rpsLimit: 10000, p99Threshold: 100, alertPriority: "critical", supportHours: "24/7" },
  gold: { rpsLimit: 5000, p99Threshold: 200, alertPriority: "high", supportHours: "24/7" },
  silver: { rpsLimit: 2000, p99Threshold: 500, alertPriority: "medium", supportHours: "business" },
  bronze: { rpsLimit: 500, p99Threshold: 1000, alertPriority: "low", supportHours: "business" },
  free: { rpsLimit: 100, p99Threshold: 2000, alertPriority: "low", supportHours: "best-effort" },
};

const regionConfig = {
  "us-east": { datacenter: "US East (Virginia)", gdprCompliant: false, dataResidency: "US" },
  "us-west": { datacenter: "US West (Oregon)", gdprCompliant: false, dataResidency: "US" },
  "eu-west": { datacenter: "EU West (Ireland)", gdprCompliant: true, dataResidency: "EU" },
  "eu-central": { datacenter: "EU Central (Frankfurt)", gdprCompliant: true, dataResidency: "EU" },
  "ap-southeast": {
    datacenter: "Asia Pacific (Singapore)",
    gdprCompliant: false,
    dataResidency: "APAC",
  },
};

// In-memory storage for onboardings (would be database in production)
const onboardings: Map<string, ClientOnboarding> = new Map();

// Seed some demo onboardings
function seedDemoOnboardings() {
  const demoClients = [
    {
      id: "onb-001",
      clientName: "Acme Financial Services",
      clientEmail: "ops@acmefinancial.com",
      slaTier: "gold" as const,
      region: "us-east",
      contractValue: 150000,
      status: "in_progress" as const,
      assignedTo: "Platform Admin",
      currentPhase: 2,
      completedTasks: ["task-1-1", "task-1-2", "task-1-3", "task-2-1"],
      source: "direct" as const,
      partnerName: undefined,
      daysAgo: 25,
    },
    {
      id: "onb-002",
      clientName: "TechStart Inc",
      clientEmail: "admin@techstart.io",
      slaTier: "silver" as const,
      region: "us-west",
      contractValue: 36000,
      status: "in_progress" as const,
      assignedTo: "Platform Admin",
      currentPhase: 4,
      completedTasks: [
        "task-1-1",
        "task-1-2",
        "task-1-3",
        "task-2-1",
        "task-2-2",
        "task-2-3",
        "task-3-1",
        "task-3-2",
        "task-3-3",
        "task-4-1",
      ],
      source: "partner" as const,
      partnerName: "CompliancePro Partners",
      daysAgo: 15,
    },
    {
      id: "onb-003",
      clientName: "Global Healthcare Corp",
      clientEmail: "compliance@globalhc.com",
      slaTier: "platinum" as const,
      region: "eu-central",
      contractValue: 500000,
      status: "completed" as const,
      assignedTo: "Platform Admin",
      currentPhase: 5,
      completedTasks: onboardingPhases.flatMap((p) => p.tasks.map((t) => t.id)),
      source: "partner" as const,
      partnerName: "SecureGRC Solutions",
      daysAgo: 45,
    },
    {
      id: "onb-004",
      clientName: "Crypto Innovations LLC",
      clientEmail: "devops@cryptoinnovations.io",
      slaTier: "bronze" as const,
      region: "ap-southeast",
      contractValue: 12000,
      status: "on_hold" as const,
      assignedTo: "Platform Admin",
      currentPhase: 1,
      completedTasks: ["task-1-1"],
      source: "direct" as const,
      partnerName: undefined,
      daysAgo: 5,
    },
  ];

  const now = new Date();

  for (const client of demoClients) {
    const startedAt = new Date(now.getTime() - client.daysAgo * 24 * 60 * 60 * 1000);
    const completedAt =
      client.status === "completed"
        ? new Date(startedAt.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()
        : null;

    const phases: OnboardingPhaseProgress[] = onboardingPhases.map((phase) => {
      const phaseTasks = phase.tasks.map((task) => ({
        taskId: task.id,
        completed: client.completedTasks.includes(task.id),
        completedAt: client.completedTasks.includes(task.id)
          ? new Date(startedAt.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString()
          : null,
        completedBy: client.completedTasks.includes(task.id) ? "Platform Admin" : null,
        notes: null,
      }));

      const allCompleted = phaseTasks.every((t) => t.completed);
      const anyCompleted = phaseTasks.some((t) => t.completed);

      return {
        phaseId: phase.id,
        status: allCompleted
          ? ("completed" as const)
          : anyCompleted
            ? ("in_progress" as const)
            : ("pending" as const),
        startedAt: anyCompleted ? startedAt.toISOString() : null,
        completedAt: allCompleted
          ? new Date(startedAt.getTime() + phase.order * 24 * 60 * 60 * 1000).toISOString()
          : null,
        tasks: phaseTasks,
      };
    });

    const onboarding: ClientOnboarding = {
      id: client.id,
      clientName: client.clientName,
      clientEmail: client.clientEmail,
      slaTier: client.slaTier,
      region: client.region,
      contractValue: client.contractValue,
      startedAt: startedAt.toISOString(),
      completedAt,
      status: client.status,
      phases,
      notes: "",
      assignedTo: client.assignedTo,
      postMortemScheduled:
        client.status === "completed"
          ? new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()
          : null,
      postMortemCompleted: false,
      source: client.source,
      partnerName: client.partnerName,
    };

    onboardings.set(client.id, onboarding);
  }
}

// Initialize demo data
seedDemoOnboardings();

export const clientOnboardingService = {
  getPhases(): OnboardingPhase[] {
    return onboardingPhases;
  },

  getSlaTiers() {
    return slaTierConfig;
  },

  getRegions() {
    return regionConfig;
  },

  getAllOnboardings(): ClientOnboarding[] {
    return Array.from(onboardings.values()).sort(
      (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
    );
  },

  getOnboarding(id: string): ClientOnboarding | null {
    return onboardings.get(id) || null;
  },

  createOnboarding(data: {
    clientName: string;
    clientEmail: string;
    slaTier: ClientOnboarding["slaTier"];
    region: string;
    contractValue: number;
    notes?: string;
    assignedTo: string;
    source: "direct" | "partner";
    partnerName?: string;
  }): ClientOnboarding {
    const id = `onb-${Date.now().toString(36)}`;
    const now = new Date().toISOString();

    const phases: OnboardingPhaseProgress[] = onboardingPhases.map((phase) => ({
      phaseId: phase.id,
      status: phase.order === 1 ? "in_progress" : "pending",
      startedAt: phase.order === 1 ? now : null,
      completedAt: null,
      tasks: phase.tasks.map((task) => ({
        taskId: task.id,
        completed: false,
        completedAt: null,
        completedBy: null,
        notes: null,
      })),
    }));

    const onboarding: ClientOnboarding = {
      id,
      clientName: data.clientName,
      clientEmail: data.clientEmail,
      slaTier: data.slaTier,
      region: data.region,
      contractValue: data.contractValue,
      startedAt: now,
      completedAt: null,
      status: "in_progress",
      phases,
      notes: data.notes || "",
      assignedTo: data.assignedTo,
      postMortemScheduled: null,
      postMortemCompleted: false,
      source: data.source,
      partnerName: data.partnerName,
    };

    onboardings.set(id, onboarding);
    return onboarding;
  },

  updateTaskStatus(
    onboardingId: string,
    taskId: string,
    completed: boolean,
    completedBy: string,
    notes?: string,
  ): ClientOnboarding | null {
    const onboarding = onboardings.get(onboardingId);
    if (!onboarding) return null;

    const now = new Date().toISOString();

    for (const phase of onboarding.phases) {
      const task = phase.tasks.find((t) => t.taskId === taskId);
      if (task) {
        task.completed = completed;
        task.completedAt = completed ? now : null;
        task.completedBy = completed ? completedBy : null;
        if (notes) task.notes = notes;

        // Update phase status
        const allCompleted = phase.tasks.every((t) => t.completed);
        const anyCompleted = phase.tasks.some((t) => t.completed);

        if (allCompleted) {
          phase.status = "completed";
          phase.completedAt = now;

          // Start next phase if available
          const phaseIndex = onboarding.phases.indexOf(phase);
          if (phaseIndex < onboarding.phases.length - 1) {
            const nextPhase = onboarding.phases[phaseIndex + 1];
            if (nextPhase.status === "pending") {
              nextPhase.status = "in_progress";
              nextPhase.startedAt = now;
            }
          }
        } else if (anyCompleted) {
          phase.status = "in_progress";
          if (!phase.startedAt) phase.startedAt = now;
        }

        break;
      }
    }

    // Check if all phases are completed
    const allPhasesCompleted = onboarding.phases.every((p) => p.status === "completed");
    if (allPhasesCompleted && onboarding.status !== "completed") {
      onboarding.status = "completed";
      onboarding.completedAt = now;
      // Schedule post-mortem for 7 days after completion
      const postMortemDate = new Date();
      postMortemDate.setDate(postMortemDate.getDate() + 7);
      onboarding.postMortemScheduled = postMortemDate.toISOString();
    }

    onboardings.set(onboardingId, onboarding);
    return onboarding;
  },

  runAutomation(
    onboardingId: string,
    taskId: string,
    executedBy: string,
  ): { success: boolean; output: string; onboarding: ClientOnboarding | null } {
    const onboarding = onboardings.get(onboardingId);
    if (!onboarding) {
      return { success: false, output: "Onboarding not found", onboarding: null };
    }

    // Find the task
    let targetTask: OnboardingTaskProgress | null = null;
    let taskDef: OnboardingTask | null = null;

    for (const phase of onboarding.phases) {
      const task = phase.tasks.find((t) => t.taskId === taskId);
      if (task) {
        targetTask = task;
        const phaseDef = onboardingPhases.find((p) => p.id === phase.phaseId);
        taskDef = phaseDef?.tasks.find((t) => t.id === taskId) || null;
        break;
      }
    }

    if (!targetTask || !taskDef) {
      return { success: false, output: "Task not found", onboarding: null };
    }

    if (!taskDef.automatable) {
      return { success: false, output: "This task cannot be automated", onboarding: null };
    }

    // Simulate automation execution (always succeeds in demo mode)
    const success = true;
    const now = new Date().toISOString();

    const outputs = {
      "task-1-3": `SLA tier "${onboarding.slaTier}" assigned to ${onboarding.clientName} in CRM`,
      "task-2-1": `Tenant ID "tenant_${onboarding.id}" allocated and database partition initialized`,
      "task-2-2": `KMS key "key_${onboarding.id}" generated and stored in vault`,
      "task-2-3": `RPS limit set to ${slaTierConfig[onboarding.slaTier].rpsLimit} at API Gateway`,
      "task-3-1": `Schema validation passed - 0 errors, 0 warnings`,
      "task-3-2": `PII scan complete - 0 prohibited data types detected`,
      "task-3-3": `Row count verification: source=10,432, migrated=10,432 (100% match)`,
      "task-4-1": `Morning Pulse and Grafana dashboards updated with tenant_${onboarding.id}`,
      "task-4-2": `P99 latency alert configured: threshold=${slaTierConfig[onboarding.slaTier].p99Threshold}ms`,
      "task-4-3": `Log tagging verified - tenant_id correctly applied to all log streams`,
      "task-5-2": `Welcome kit sent to ${onboarding.clientEmail} with credentials and support guide`,
    };

    const output = success
      ? outputs[taskId as keyof typeof outputs] || `Task ${taskId} executed successfully`
      : `Automation failed: Connection timeout. Please retry or complete manually.`;

    targetTask.automationResult = {
      success,
      output,
      executedAt: now,
    };

    if (success) {
      this.updateTaskStatus(onboardingId, taskId, true, executedBy, `Automated: ${output}`);
    }

    onboardings.set(onboardingId, onboarding);
    return { success, output, onboarding };
  },

  updateOnboardingStatus(
    onboardingId: string,
    status: ClientOnboarding["status"],
  ): ClientOnboarding | null {
    const onboarding = onboardings.get(onboardingId);
    if (!onboarding) return null;

    onboarding.status = status;
    if (status === "completed") {
      onboarding.completedAt = new Date().toISOString();
    }

    onboardings.set(onboardingId, onboarding);
    return onboarding;
  },

  completePostMortem(
    onboardingId: string,
    results: {
      performanceCheck: boolean;
      supportCheck: boolean;
      legalCheck: boolean;
      notes: string;
    },
  ): ClientOnboarding | null {
    const onboarding = onboardings.get(onboardingId);
    if (!onboarding) return null;

    onboarding.postMortemCompleted = true;
    onboarding.notes += `\n\n--- Post-Mortem (${new Date().toISOString()}) ---\n`;
    onboarding.notes += `Performance Check: ${results.performanceCheck ? "PASS" : "FAIL"}\n`;
    onboarding.notes += `Support Check: ${results.supportCheck ? "PASS" : "FAIL"}\n`;
    onboarding.notes += `Legal Check: ${results.legalCheck ? "PASS" : "FAIL"}\n`;
    onboarding.notes += `Notes: ${results.notes}`;

    onboardings.set(onboardingId, onboarding);
    return onboarding;
  },

  getStats() {
    const all = Array.from(onboardings.values());
    const inProgress = all.filter((o) => o.status === "in_progress").length;
    const completed = all.filter((o) => o.status === "completed").length;
    const onHold = all.filter((o) => o.status === "on_hold").length;

    const totalTasks = onboardingPhases.reduce((sum, p) => sum + p.tasks.length, 0);
    const completedTasks = all.reduce(
      (sum, o) =>
        sum + o.phases.reduce((pSum, p) => pSum + p.tasks.filter((t) => t.completed).length, 0),
      0,
    );

    const avgCompletionDays = all
      .filter((o) => o.completedAt)
      .map((o) => {
        const start = new Date(o.startedAt).getTime();
        const end = new Date(o.completedAt!).getTime();
        return (end - start) / (1000 * 60 * 60 * 24);
      });

    return {
      total: all.length,
      inProgress,
      completed,
      onHold,
      totalTasks: totalTasks * all.length,
      completedTasks,
      avgCompletionDays:
        avgCompletionDays.length > 0
          ? Math.round(avgCompletionDays.reduce((a, b) => a + b, 0) / avgCompletionDays.length)
          : 0,
      automatableTasksPercent: Math.round(
        (onboardingPhases.reduce((sum, p) => sum + p.tasks.filter((t) => t.automatable).length, 0) /
          totalTasks) *
          100,
      ),
    };
  },

  generateProvisioningScript(onboardingId: string): string {
    const onboarding = onboardings.get(onboardingId);
    if (!onboarding) return "";

    const tierConfig = slaTierConfig[onboarding.slaTier];

    return `#!/usr/bin/env python3
"""
Lean Team Automation Script
Generated for: ${onboarding.clientName}
Tier: ${onboarding.slaTier.toUpperCase()}

Usage: python provision_tenant.py --name "${onboarding.clientName}" --tier "${onboarding.slaTier}"
"""

import argparse
from tenant_provisioner import TenantProvisioner
from monitoring_updater import MonitoringUpdater

def main():
    parser = argparse.ArgumentParser(description='Provision new tenant')
    parser.add_argument('--name', required=True, help='Client name')
    parser.add_argument('--tier', required=True, choices=['platinum', 'gold', 'silver', 'bronze', 'free'])
    args = parser.parse_args()

    # Phase 2: Technical Provisioning
    provisioner = TenantProvisioner()
    tenant_id = provisioner.allocate_id(args.name)
    provisioner.generate_kms_key(tenant_id)
    provisioner.set_quotas(tenant_id, rps_limit=${tierConfig.rpsLimit})

    # Phase 4: Observability Integration
    monitoring = MonitoringUpdater()
    monitoring.add_to_pulse(tenant_id)
    monitoring.configure_grafana(tenant_id)
    monitoring.setup_alerts(tenant_id, p99_threshold=${tierConfig.p99Threshold})
    monitoring.verify_log_tagging(tenant_id)

    print(f"[SUCCESS] Tenant {tenant_id} provisioned with {args.tier} tier")
    print(f"  - RPS Limit: ${tierConfig.rpsLimit}")
    print(f"  - P99 Threshold: ${tierConfig.p99Threshold}ms")
    print(f"  - Alert Priority: ${tierConfig.alertPriority}")

if __name__ == '__main__':
    main()
`;
  },
};
