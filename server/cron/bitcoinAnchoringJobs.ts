/**
 * Bitcoin Anchoring Scheduled Jobs
 *
 * Registers two jobs with the unified scheduler:
 *
 *   1. bitcoin-monthly-anchor  — 1st of each month, 00:00 UTC
 *      Builds the meta Merkle tree over all tenant roots and anchors it to
 *      Bitcoin via OP_RETURN. Real broadcast when BTC_KMS_KEY_ID or
 *      BTC_WALLET_WIF is set, otherwise simulation mode.
 *
 *   2. bitcoin-confirm-poller  — every 15 minutes
 *      Polls Blockstream for pending (non-simulated) Bitcoin transactions,
 *      updates confirmation counts, marks anchors confirmed at 6+, and
 *      fires stall alerts for anchors pending longer than STALL_HOURS.
 *
 * Monitoring:
 *   - Slack notifications for all significant events (success, failure, stall)
 *   - PagerDuty alerts for critical failures (broadcast error, insufficient funds)
 *   - All events also logged via the structured logger
 *
 * Env vars:
 *   BTC_KMS_KEY_ID            HSM signing via AWS KMS (takes precedence over WIF)
 *   BTC_WALLET_WIF            Local WIF signing fallback (absent = simulation mode)
 *   BTC_NETWORK               mainnet | testnet
 *   SLACK_WEBHOOK_URL         Slack channel for anchoring alerts
 *   PAGERDUTY_ROUTING_KEY     PagerDuty routing key for critical alerts
 *   BTC_STALL_HOURS           Hours before a pending anchor is flagged as stalled (default: 4)
 */

import { registerScheduledJob } from "../services/unifiedJobScheduler";
import { bitcoinAnchoringService } from "../services/bitcoinAnchoringService";
import { BitcoinTransactionBuilder } from "../services/bitcoinTransactionBuilder";
import { sendSlackNotification } from "../utils/notifications";
import pagerDutyService from "../services/pagerDutyService";
import { logger } from "../logger";
import { db } from "../db";
import { merkleTrees, anchoringCertificates } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { ethers } from "ethers";

function isEvmConfigured(): boolean {
  return !!(process.env.ETH_ANCHOR_PRIVATE_KEY && process.env.ETH_ANCHOR_RPC_URL);
}

// Minimum BTC balance before firing a low-balance warning (in sats)
// Default: 10,000 sats — covers ~7 monthly anchors at average fees
const BTC_LOW_BALANCE_THRESHOLD = parseInt(process.env.BTC_LOW_BALANCE_SATS || "10000", 10);

// Minimum ETH balance before firing a low-balance warning (in wei)
const ETH_LOW_BALANCE_THRESHOLD = ethers.parseEther(process.env.ETH_LOW_BALANCE_ETH || "0.005");

const STALL_HOURS = parseInt(process.env.BTC_STALL_HOURS || "4", 10);
const DEDUP_KEY_PREFIX = "bitcoin-anchoring";

// In-memory set of anchor IDs for which a stall alert has already been sent
// this session — prevents repeated alerts every 15 min for the same anchor.
const stalledAlertsSent = new Set<number>();

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isFeeCeilingError(err: Error): boolean {
  return err.message.includes("Fee ceiling breached");
}

function isInsufficientFundsError(err: Error): boolean {
  return err.message.includes("Insufficient funds") || err.message.includes("No confirmed UTXOs");
}

async function slackAlert(
  text: string,
  severity: "info" | "warning" | "critical",
  fields: Record<string, string | number | boolean> = {},
): Promise<void> {
  const attachments =
    Object.keys(fields).length > 0
      ? [
          {
            color: severity === "critical" ? "danger" : severity === "warning" ? "warning" : "good",
            fields: Object.entries(fields).map(([title, value]) => ({
              title,
              value: String(value),
              short: true,
            })),
          },
        ]
      : [];

  await sendSlackNotification({ text, severity, attachments }).catch((e) =>
    logger.warn("[BitcoinAnchoringJobs] Slack notification failed:", e),
  );
}

async function pagerDutyAlert(
  summary: string,
  severity: "critical" | "error" | "warning",
  details: Record<string, any> = {},
): Promise<void> {
  await pagerDutyService
    .triggerAlert({
      title: summary,
      description: summary,
      severity,
      source: "bitcoin-anchoring",
      component: "BitcoinAnchoringService",
      group: "blockchain",
      customDetails: {
        network: process.env.BTC_NETWORK || "mainnet",
        mode: BitcoinTransactionBuilder.isConfigured() ? "LIVE" : "SIMULATION",
        ...details,
      },
    })
    .catch((e) => logger.warn("[BitcoinAnchoringJobs] PagerDuty alert failed:", e));
}

// ─── Job 1: Monthly anchoring cycle ──────────────────────────────────────────

async function runMonthlyAnchoringCycle(): Promise<void> {
  const mode = BitcoinTransactionBuilder.isConfigured() ? "LIVE" : "SIMULATION";
  const network = process.env.BTC_NETWORK || "mainnet";
  logger.info(
    `[BitcoinAnchoringJobs] Starting monthly anchoring cycle (mode=${mode}, network=${network})`,
  );

  try {
    const result = await bitcoinAnchoringService.runAnchoringCycle();

    if (!result) {
      logger.info("[BitcoinAnchoringJobs] Monthly cycle: no Merkle trees found, skipping");
      await slackAlert(
        ":information_source: *Bitcoin Anchoring* — monthly cycle skipped: no Merkle trees found.",
        "info",
        { network, mode },
      );
      return;
    }

    logger.info(
      `[BitcoinAnchoringJobs] Monthly cycle complete: anchorId=${result.anchorId}, ` +
        `tenants=${result.tenantCount}, metaRoot=${result.metaRoot.slice(0, 16)}... mode=${mode}`,
    );

    await slackAlert(
      mode === "LIVE"
        ? `:white_check_mark: *Bitcoin Anchoring* — monthly anchor broadcast successfully.`
        : `:white_check_mark: *Bitcoin Anchoring* — monthly cycle complete (SIMULATION mode).`,
      "info",
      {
        network,
        mode,
        anchorId: result.anchorId,
        tenants: result.tenantCount,
        metaRoot: `${result.metaRoot.slice(0, 16)}...`,
        status: mode === "LIVE" ? "pending confirmation" : "simulated",
      },
    );
  } catch (err: any) {
    logger.error(`[BitcoinAnchoringJobs] Monthly cycle failed: ${err.message}`);

    if (isFeeCeilingError(err)) {
      // Fees too high — not critical, just deferred
      await slackAlert(
        `:warning: *Bitcoin Anchoring* — monthly anchor deferred: fee ceiling exceeded.`,
        "warning",
        {
          network,
          error: err.message,
          action: "Anchor will retry next month or trigger manually when fees normalise.",
        },
      );
    } else if (isInsufficientFundsError(err)) {
      // Wallet needs topping up — critical
      const summary = "Bitcoin anchoring wallet has insufficient funds";
      await slackAlert(
        `:rotating_light: *Bitcoin Anchoring* — CRITICAL: wallet insufficient funds. Top up required.`,
        "critical",
        { network, error: err.message, action: "Top up the Bitcoin funding wallet immediately." },
      );
      await pagerDutyAlert(summary, "critical", { error: err.message });
    } else {
      // Unknown failure — critical
      const summary = `Bitcoin monthly anchor cycle failed: ${err.message}`;
      await slackAlert(
        `:rotating_light: *Bitcoin Anchoring* — CRITICAL: monthly cycle failed.`,
        "critical",
        { network, mode, error: err.message },
      );
      await pagerDutyAlert(summary, "critical", { error: err.message, stack: err.stack });
    }

    throw err; // re-throw so the scheduler records the failure
  }
}

// ─── Job 2: Confirmation poller ───────────────────────────────────────────────

async function runConfirmationPoller(): Promise<void> {
  if (!BitcoinTransactionBuilder.isConfigured()) return; // nothing to poll in simulation mode

  try {
    await bitcoinAnchoringService.pollPendingAnchors();
  } catch (err: any) {
    // Poller failures are non-critical — log and alert but don't page
    logger.error(`[BitcoinAnchoringJobs] Confirmation poller error: ${err.message}`);
    await slackAlert(
      `:warning: *Bitcoin Anchoring* — confirmation poller encountered an error.`,
      "warning",
      { error: err.message, network: process.env.BTC_NETWORK || "mainnet" },
    );
    return;
  }

  // ── Stall detection ────────────────────────────────────────────────────────
  // Alert if any anchor has been pending longer than STALL_HOURS without
  // reaching 6 confirmations. Deduplicated per anchor ID for the process lifetime.
  try {
    const stalled = await bitcoinAnchoringService.getStalledAnchors(STALL_HOURS);

    for (const anchor of stalled) {
      if (stalledAlertsSent.has(anchor.id)) continue;
      stalledAlertsSent.add(anchor.id);

      const hoursElapsed = Math.round(
        (Date.now() - new Date(anchor.createdAt).getTime()) / 3_600_000,
      );
      const summary = `Bitcoin anchor #${anchor.id} stalled — pending ${hoursElapsed}h without confirmation`;

      logger.warn(`[BitcoinAnchoringJobs] ${summary} (txId=${anchor.bitcoinTxId.slice(0, 16)}...)`);

      await slackAlert(
        `:warning: *Bitcoin Anchoring* — anchor stalled with ${anchor.confirmations}/6 confirmations.`,
        "warning",
        {
          anchorId: anchor.id,
          txId: `${anchor.bitcoinTxId.slice(0, 16)}...`,
          hoursPending: hoursElapsed,
          confirmations: `${anchor.confirmations}/6`,
          network: process.env.BTC_NETWORK || "mainnet",
          action:
            "Check mempool — tx may have been dropped. May need fee-bump or manual re-anchor.",
        },
      );

      await pagerDutyAlert(summary, "warning", {
        anchorId: anchor.id,
        txId: anchor.bitcoinTxId,
        hoursPending: hoursElapsed,
        confirmations: anchor.confirmations,
      });
    }
  } catch (err: any) {
    logger.warn(`[BitcoinAnchoringJobs] Stall detection error: ${err.message}`);
  }
}

// ─── Job 3: Wallet balance pre-flight check (25th of each month) ─────────────

async function runWalletBalanceCheck(): Promise<void> {
  logger.info("[BitcoinAnchoringJobs] Running monthly wallet balance pre-flight check");
  const network = process.env.BTC_NETWORK || "mainnet";

  // ── Bitcoin ────────────────────────────────────────────────────────────────
  if (BitcoinTransactionBuilder.isConfigured()) {
    try {
      const builder = BitcoinTransactionBuilder.fromEnv();
      const balanceSats = await builder.getWalletBalanceSats();

      if (balanceSats < BTC_LOW_BALANCE_THRESHOLD) {
        const msg = `Bitcoin anchoring wallet low balance: ${balanceSats} sats (threshold: ${BTC_LOW_BALANCE_THRESHOLD} sats). Top up before the 1st.`;
        logger.warn(`[BitcoinAnchoringJobs] ${msg}`);
        await slackAlert(
          `:warning: *Bitcoin Anchoring* — wallet balance low ahead of monthly anchor.`,
          "warning",
          {
            network,
            balanceSats,
            thresholdSats: BTC_LOW_BALANCE_THRESHOLD,
            action: "Top up the Bitcoin funding wallet before the 1st of the month.",
          },
        );
        await pagerDutyAlert(msg, "warning", {
          balanceSats,
          thresholdSats: BTC_LOW_BALANCE_THRESHOLD,
        });
      } else {
        logger.info(`[BitcoinAnchoringJobs] BTC wallet balance OK: ${balanceSats} sats`);
        await slackAlert(
          `:white_check_mark: *Bitcoin Anchoring* — wallet balance pre-flight OK.`,
          "info",
          {
            network,
            balanceSats,
            thresholdSats: BTC_LOW_BALANCE_THRESHOLD,
          },
        );
      }
    } catch (err: any) {
      logger.warn(`[BitcoinAnchoringJobs] BTC balance check failed: ${err.message}`);
      await slackAlert(
        `:warning: *Bitcoin Anchoring* — could not fetch wallet balance.`,
        "warning",
        {
          network,
          error: err.message,
        },
      );
    }
  } else {
    logger.info("[BitcoinAnchoringJobs] BTC balance check skipped — simulation mode");
  }

  // ── EVM ───────────────────────────────────────────────────────────────────
  if (isEvmConfigured()) {
    try {
      const provider = new ethers.JsonRpcProvider(process.env.ETH_ANCHOR_RPC_URL);
      const signer = new ethers.Wallet(
        `0x${process.env.ETH_ANCHOR_PRIVATE_KEY!.replace(/^0x/, "")}`,
        provider,
      );
      const balanceWei = await provider.getBalance(signer.address);
      const evmNetwork = process.env.ETH_ANCHOR_NETWORK || "sepolia";

      if (balanceWei < ETH_LOW_BALANCE_THRESHOLD) {
        const balanceEth = ethers.formatEther(balanceWei);
        const msg = `EVM anchoring wallet low balance: ${balanceEth} ETH (threshold: ${ethers.formatEther(ETH_LOW_BALANCE_THRESHOLD)} ETH)`;
        logger.warn(`[BitcoinAnchoringJobs] ${msg}`);
        await slackAlert(`:warning: *EVM Anchoring* — wallet balance low.`, "warning", {
          network: evmNetwork,
          balanceEth,
          thresholdEth: ethers.formatEther(ETH_LOW_BALANCE_THRESHOLD),
          action: "Top up ETH_ANCHOR_PRIVATE_KEY wallet.",
        });
      } else {
        logger.info(
          `[BitcoinAnchoringJobs] EVM wallet balance OK: ${ethers.formatEther(balanceWei)} ETH`,
        );
      }
    } catch (err: any) {
      logger.warn(`[BitcoinAnchoringJobs] EVM balance check failed: ${err.message}`);
    }
  }
}

// ─── Job 4: EVM confirmation poller ──────────────────────────────────────────

async function runEvmConfirmationPoller(): Promise<void> {
  if (!isEvmConfigured()) return;

  // Find merkle trees anchored on EVM but awaiting block confirmation
  const pending = await db
    .select({
      id: merkleTrees.id,
      transactionHash: merkleTrees.transactionHash,
      chain: merkleTrees.chain,
    })
    .from(merkleTrees)
    .where(and(eq(merkleTrees.blockNumber, "pending")));

  if (pending.length === 0) return;

  logger.info(`[BitcoinAnchoringJobs] EVM poller: checking ${pending.length} pending tree(s)`);

  const provider = new ethers.JsonRpcProvider(process.env.ETH_ANCHOR_RPC_URL);

  for (const tree of pending) {
    if (!tree.transactionHash) continue;
    try {
      const receipt = await provider.getTransactionReceipt(tree.transactionHash);
      if (!receipt) continue; // still pending in mempool

      const blockNumber = String(receipt.blockNumber);

      // Update the merkle tree
      await db.update(merkleTrees).set({ blockNumber }).where(eq(merkleTrees.id, tree.id));

      // Update any certificates linked to this tree
      await db
        .update(anchoringCertificates)
        .set({ blockNumber })
        .where(eq(anchoringCertificates.treeId, tree.id));

      logger.info(
        `[BitcoinAnchoringJobs] EVM tree ${tree.id} confirmed at block ${blockNumber} (${tree.transactionHash.slice(0, 16)}...)`,
      );
    } catch (err: any) {
      logger.warn(`[BitcoinAnchoringJobs] EVM poller failed for tree ${tree.id}: ${err.message}`);
    }
  }
}

// ─── Registration ─────────────────────────────────────────────────────────────

export function registerBitcoinAnchoringJobs(): void {
  // Monthly anchoring: 1st of each month at 00:00 UTC
  registerScheduledJob("Bitcoin Monthly Anchor", "0 0 1 * *", runMonthlyAnchoringCycle, {
    id: "bitcoin-monthly-anchor",
    description: "Anchor the monthly meta Merkle root to Bitcoin via OP_RETURN",
    priority: "critical",
    category: "blockchain",
    timeoutMs: 300_000,
    retryOnFailure: true,
    maxRetries: 2,
  });

  // Confirmation poller: every 15 minutes
  registerScheduledJob("Bitcoin Confirmation Poller", "*/15 * * * *", runConfirmationPoller, {
    id: "bitcoin-confirm-poller",
    description: "Poll Blockstream for pending Bitcoin anchor confirmations and detect stalls",
    priority: "high",
    category: "blockchain",
    timeoutMs: 120_000,
    retryOnFailure: false,
  });

  // Wallet balance pre-flight: 25th of each month at 09:00 UTC
  registerScheduledJob("Anchoring Wallet Balance Check", "0 9 25 * *", runWalletBalanceCheck, {
    id: "anchoring-wallet-balance-check",
    description: "Check BTC and EVM wallet balances ahead of the monthly anchor on the 1st",
    priority: "high",
    category: "blockchain",
    timeoutMs: 60_000,
    retryOnFailure: false,
  });

  // EVM confirmation poller: every 15 minutes
  registerScheduledJob("EVM Confirmation Poller", "*/15 * * * *", runEvmConfirmationPoller, {
    id: "evm-confirm-poller",
    description: "Poll EVM provider for pending merkle tree transaction confirmations",
    priority: "high",
    category: "blockchain",
    timeoutMs: 120_000,
    retryOnFailure: false,
  });

  const mode = BitcoinTransactionBuilder.isConfigured() ? "LIVE" : "SIMULATION";
  logger.info("[BitcoinAnchoringJobs] Registered:");
  logger.info(`  - Bitcoin Monthly Anchor:          0 0 1 * *   (mode=${mode})`);
  logger.info(
    `  - Bitcoin Confirmation Poller:     */15 * * * * (stall threshold=${STALL_HOURS}h)`,
  );
  logger.info("  - Anchoring Wallet Balance Check:  0 9 25 * *");
  logger.info("  - EVM Confirmation Poller:         */15 * * * *");
}
