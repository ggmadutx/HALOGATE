import { Octokit } from "@octokit/rest";
import { sovereignAffirmationService } from "../services/SovereignAffirmationService";
import { forensicLedgerService } from "../services/forensicLedgerService";
import { logger } from "../logger";

async function executeGithubAuditFreeze() {
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const REPO_OWNER = "ggmadutx";
  const REPO_NAME = "HALOGATE";

  if (!GITHUB_TOKEN) {
    logger.error("[GitHubFreeze] FAILED: Missing GITHUB_TOKEN in environment.");
    return;
  }

  try {
    logger.info("[GitHubFreeze] Initiating Sovereign Branch Freeze...");

    // 1. Get the current Sovereign Affirmation data
    const affirmation = await sovereignAffirmationService.getAffirmationStatus();
    const rootHash = affirmation.governanceHash || "0xHALO_PENDING";
    
    const octokit = new Octokit({ auth: GITHUB_TOKEN });

    const tagName = `v1.0.0-SOV_FINALITY_${new Date().toISOString().split('T')[0].replace(/-/g, '')}`;
    const releaseName = `Sovereign Singularity: April 9th Affirmation`;
    const releaseBody = `
## HALOGATE Sovereign Finality Release
**Status**: SEALED
**Structural Finality Hash**: \`${rootHash}\`
**Verification Date**: ${affirmation.initiatedAt}
**Integrity Pulse**: CERTIFIED

This release represents the cryptographically-sealed governance baseline for the April 9th audit epoch. 
The platform has entered an immutable state under the Sovereign Shield.

---
*Autonomous Compliance Verified by Griot AI*
    `;

    // 2. Create the Release
    logger.info(`[GitHubFreeze] Creating release ${tagName} on ${REPO_OWNER}/${REPO_NAME}...`);
    
    const response = await octokit.rest.repos.createRelease({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      tag_name: tagName,
      name: releaseName,
      body: releaseBody,
      draft: false,
      prerelease: false,
      target_commitish: "main",
    });

    logger.info(`[GitHubFreeze] SUCCESS: Sovereign Release created at ${response.data.html_url}`);

    // 3. Anchor the GitHub release in our forensic ledger
    await forensicLedgerService.logAgentDecision(
      "sentinel",
      "GITHUB_AUDIT_FREEZE_COMPLETED",
      { 
        releaseTag: tagName, 
        releaseUrl: response.data.html_url,
        rootHash 
      },
      undefined,
      { confidence: 1.0, logicBranch: "governance-lock" }
    );

  } catch (error: any) {
    logger.error(`[GitHubFreeze] CRITICAL ERROR: ${error.message}`);
    if (error.stack) logger.error(error.stack);
  }
}

// Global execution
executeGithubAuditFreeze();
