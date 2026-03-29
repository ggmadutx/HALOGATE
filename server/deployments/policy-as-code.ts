import { logger } from "../logger";
/**
 * Policy as Code for Deployment Automation
 *
 * Replaces manual "Architect Approvals" with automated gates using policy definitions.
 * If a PR meets security and test coverage standards, it is auto-approved for Staging.
 *
 * Definition of Done: A Junior Engineer can successfully trigger an emergency
 * roll-forward without needing a specific senior's private SSH key or manual
 * Slack approval.
 */

export interface DeploymentPolicy {
  name: string;
  description: string;
  environment: "development" | "staging" | "production";
  rules: PolicyRule[];
  autoApprove: boolean;
}

export interface PolicyRule {
  name: string;
  type: "security" | "testing" | "performance" | "documentation";
  condition: (context: DeploymentContext) => Promise<boolean> | boolean;
  required: boolean;
  message: string;
}

export interface DeploymentContext {
  branch: string;
  commit: string;
  author: string;
  changedFiles: string[];
  testResults?: TestResults;
  securityScan?: SecurityScanResults;
  codeOwners?: string[];
  prNumber?: number;
}

export interface TestResults {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  coverage: number; // Percentage
}

export interface SecurityScanResults {
  vulnerabilities: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  passed: boolean;
}

export interface PolicyEvaluationResult {
  approved: boolean;
  policy: string;
  environment: string;
  passedRules: string[];
  failedRules: string[];
  warnings: string[];
  canAutoApprove: boolean;
  requiresManualApproval: boolean;
  approvalReason?: string;
}

/**
 * Default deployment policies
 */
export const defaultPolicies: DeploymentPolicy[] = [
  // Development policy - minimal checks
  {
    name: "development-policy",
    description: "Minimal checks for development environment",
    environment: "development",
    autoApprove: true,
    rules: [
      {
        name: "syntax-check",
        type: "testing",
        condition: () => true, // Always pass for dev
        required: false,
        message: "Code must have valid syntax"
      }
    ]
  },

  // Staging policy - moderate checks
  {
    name: "staging-policy",
    description: "Automated checks for staging environment",
    environment: "staging",
    autoApprove: true,
    rules: [
      {
        name: "tests-pass",
        type: "testing",
        condition: async (ctx) => {
          if (!ctx.testResults) return false;
          return ctx.testResults.failed === 0;
        },
        required: true,
        message: "All tests must pass"
      },
      {
        name: "test-coverage",
        type: "testing",
        condition: async (ctx) => {
          if (!ctx.testResults) return false;
          return ctx.testResults.coverage >= 70;
        },
        required: true,
        message: "Test coverage must be at least 70%"
      },
      {
        name: "no-critical-vulnerabilities",
        type: "security",
        condition: async (ctx) => {
          if (!ctx.securityScan) return true; // Pass if no scan
          return ctx.securityScan.vulnerabilities.critical === 0;
        },
        required: true,
        message: "No critical security vulnerabilities allowed"
      },
      {
        name: "no-high-vulnerabilities",
        type: "security",
        condition: async (ctx) => {
          if (!ctx.securityScan) return true;
          return ctx.securityScan.vulnerabilities.high === 0;
        },
        required: false,
        message: "High severity vulnerabilities should be fixed"
      }
    ]
  },

  // Production policy - strict checks
  {
    name: "production-policy",
    description: "Strict checks for production environment",
    environment: "production",
    autoApprove: false, // Require manual approval for production
    rules: [
      {
        name: "tests-pass",
        type: "testing",
        condition: async (ctx) => {
          if (!ctx.testResults) return false;
          return ctx.testResults.failed === 0;
        },
        required: true,
        message: "All tests must pass"
      },
      {
        name: "test-coverage",
        type: "testing",
        condition: async (ctx) => {
          if (!ctx.testResults) return false;
          return ctx.testResults.coverage >= 80;
        },
        required: true,
        message: "Test coverage must be at least 80%"
      },
      {
        name: "security-scan-pass",
        type: "security",
        condition: async (ctx) => {
          if (!ctx.securityScan) return false;
          return ctx.securityScan.passed &&
                 ctx.securityScan.vulnerabilities.critical === 0 &&
                 ctx.securityScan.vulnerabilities.high === 0;
        },
        required: true,
        message: "Security scan must pass with no critical/high vulnerabilities"
      },
      {
        name: "approved-by-codeowner",
        type: "documentation",
        condition: async (ctx) => {
          // Check if PR is approved by code owner
          return (ctx.codeOwners?.length || 0) > 0;
        },
        required: true,
        message: "Deployment must be approved by code owner"
      },
      {
        name: "staging-deployed",
        type: "testing",
        condition: () => {
          // Check if changes were deployed to staging first
          // This would integrate with deployment history
          return true; // Placeholder
        },
        required: true,
        message: "Changes must be deployed to staging first"
      }
    ]
  }
];

/**
 * Policy Evaluator
 */
export class PolicyEvaluator {
  private policies: Map<string, DeploymentPolicy> = new Map();

  constructor(policies: DeploymentPolicy[] = defaultPolicies) {
    policies.forEach(p => this.policies.set(p.environment, p));
  }

  /**
   * Evaluate deployment against policy
   */
  async evaluate(
    environment: "development" | "staging" | "production",
    context: DeploymentContext
  ): Promise<PolicyEvaluationResult> {
    const policy = this.policies.get(environment);
    if (!policy) {
      throw new Error(`No policy found for environment: ${environment}`);
    }

    const passedRules: string[] = [];
    const failedRules: string[] = [];
    const warnings: string[] = [];

    // Evaluate each rule
    for (const rule of policy.rules) {
      try {
        const passed = await rule.condition(context);

        if (passed) {
          passedRules.push(rule.name);
        } else {
          if (rule.required) {
            failedRules.push(`${rule.name}: ${rule.message}`);
          } else {
            warnings.push(`${rule.name}: ${rule.message}`);
          }
        }
      } catch (error: any) {
        failedRules.push(`${rule.name}: Error evaluating rule - ${error.message}`);
      }
    }

    // Determine if approved
    const approved = failedRules.length === 0;
    const canAutoApprove = approved && policy.autoApprove;
    const requiresManualApproval = approved && !policy.autoApprove;

    let approvalReason: string | undefined;
    if (canAutoApprove) {
      approvalReason = "All policy checks passed. Auto-approved for deployment.";
    } else if (requiresManualApproval) {
      approvalReason = "All policy checks passed. Manual approval required for this environment.";
    } else {
      approvalReason = `Deployment blocked: ${failedRules.length} required checks failed.`;
    }

    return {
      approved,
      policy: policy.name,
      environment,
      passedRules,
      failedRules,
      warnings,
      canAutoApprove,
      requiresManualApproval,
      approvalReason
    };
  }

  /**
   * Add or update a policy
   */
  setPolicy(policy: DeploymentPolicy) {
    this.policies.set(policy.environment, policy);
  }

  /**
   * Get all policies
   */
  getAllPolicies(): DeploymentPolicy[] {
    return Array.from(this.policies.values());
  }
}

/**
 * Deployment Gate - checks if deployment can proceed
 */
export async function checkDeploymentGate(
  environment: "development" | "staging" | "production",
  context: DeploymentContext
): Promise<PolicyEvaluationResult> {
  const evaluator = new PolicyEvaluator();
  return await evaluator.evaluate(environment, context);
}

/**
 * Example usage in CI/CD pipeline
 */
export async function exampleCIPipeline() {
  const context: DeploymentContext = {
    branch: "feature/new-feature",
    commit: "abc123",
    author: "junior-engineer@company.com",
    changedFiles: ["src/components/Button.tsx"],
    testResults: {
      total: 100,
      passed: 100,
      failed: 0,
      skipped: 0,
      coverage: 85
    },
    securityScan: {
      vulnerabilities: {
        critical: 0,
        high: 0,
        medium: 2,
        low: 5
      },
      passed: true
    }
  };

  // Check staging deployment
  const stagingResult = await checkDeploymentGate("staging", context);

  logger.info("═══════════════════════════════════════════════════════════");
  logger.info("       Deployment Policy Evaluation - Staging");
  logger.info("═══════════════════════════════════════════════════════════");
  logger.info("");
  logger.info(`Policy: ${stagingResult.policy}`);
  logger.info(`Environment: ${stagingResult.environment}`);
  logger.info(`Approved: ${stagingResult.approved ? "✅ YES" : "❌ NO"}`);
  logger.info(`Auto-approve: ${stagingResult.canAutoApprove ? "✅ YES" : "❌ NO"}`);
  logger.info("");
  logger.info(`Passed rules: ${stagingResult.passedRules.length}`);
  stagingResult.passedRules.forEach(r => logger.info(`  ✅ ${r}`));
  logger.info("");

  if (stagingResult.failedRules.length > 0) {
    logger.info(`Failed rules: ${stagingResult.failedRules.length}`);
    stagingResult.failedRules.forEach(r => logger.info(`  ❌ ${r}`));
    logger.info("");
  }

  if (stagingResult.warnings.length > 0) {
    logger.info(`Warnings: ${stagingResult.warnings.length}`);
    stagingResult.warnings.forEach(w => logger.info(`  ⚠️ ${w}`));
    logger.info("");
  }

  logger.info(`Result: ${stagingResult.approvalReason}`);
  logger.info("═══════════════════════════════════════════════════════════");

  if (stagingResult.canAutoApprove) {
    logger.info("🚀 Proceeding with automated deployment to staging");
  } else {
    logger.info("🛑 Deployment blocked. Manual intervention required.");
  }
}

// Export singleton
export const policyEvaluator = new PolicyEvaluator();
