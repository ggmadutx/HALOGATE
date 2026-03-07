/**
 * Bitcoin Anchoring Scheduled Jobs
 *
 * Registers two jobs with the unified scheduler:
 *
 *   1. bitcoin-monthly-anchor  — 1st of each month, 00:00 UTC
 *      Builds the meta Merkle tree over all tenant roots and anchors it to
 *      Bitcoin via OP_RETURN. Real broadcast when BTC_WALLET_WIF is set,
 *      otherwise simulation mode.
 *
 *   2. bitcoin-confirm-poller  — every 15 minutes
 *      Polls Blockstream for pending (non-simulated) Bitcoin transactions
 *      and updates confirmation counts. Marks anchors 'confirmed' at 6+
 *      confirmations and propagates block data to tenant anchor records.
 *
 * To promote to real anchoring, set the following env vars:
 *   BTC_WALLET_WIF    Wallet Import Format private key for the funding wallet
 *   BTC_NETWORK       'mainnet' | 'testnet'  (default: mainnet)
 */

import { registerScheduledJob } from '../services/unifiedJobScheduler';
import { bitcoinAnchoringService } from '../services/bitcoinAnchoringService';
import { BitcoinTransactionBuilder } from '../services/bitcoinTransactionBuilder';
import { logger } from '../logger';

async function runMonthlyAnchoringCycle(): Promise<void> {
  const mode = BitcoinTransactionBuilder.isConfigured() ? 'LIVE' : 'SIMULATION';
  logger.info(`[BitcoinAnchoringJobs] Starting monthly anchoring cycle (mode=${mode})`);

  const result = await bitcoinAnchoringService.runAnchoringCycle();

  if (!result) {
    logger.info('[BitcoinAnchoringJobs] Monthly cycle: no Merkle trees found, skipping');
    return;
  }

  logger.info(
    `[BitcoinAnchoringJobs] Monthly cycle complete: ` +
    `anchorId=${result.anchorId}, tenants=${result.tenantCount}, ` +
    `metaRoot=${result.metaRoot.slice(0, 16)}... mode=${mode}`
  );
}

async function runConfirmationPoller(): Promise<void> {
  if (!BitcoinTransactionBuilder.isConfigured()) {
    // Nothing to poll in simulation mode — skip silently
    return;
  }
  logger.debug('[BitcoinAnchoringJobs] Polling pending Bitcoin anchors for confirmations...');
  await bitcoinAnchoringService.pollPendingAnchors();
}

export function registerBitcoinAnchoringJobs(): void {
  // Monthly anchoring: 1st of each month at 00:00 UTC
  registerScheduledJob(
    'Bitcoin Monthly Anchor',
    '0 0 1 * *',
    runMonthlyAnchoringCycle,
    {
      id: 'bitcoin-monthly-anchor',
      description: 'Anchor the monthly meta Merkle root to Bitcoin via OP_RETURN',
      priority: 'critical',
      category: 'blockchain',
      timeoutMs: 300_000, // 5 min — allows for Blockstream API latency
      retryOnFailure: true,
      maxRetries: 2,
    }
  );

  // Confirmation poller: every 15 minutes
  registerScheduledJob(
    'Bitcoin Confirmation Poller',
    '*/15 * * * *',
    runConfirmationPoller,
    {
      id: 'bitcoin-confirm-poller',
      description: 'Poll Blockstream for pending Bitcoin anchor confirmations',
      priority: 'high',
      category: 'blockchain',
      timeoutMs: 120_000,
      retryOnFailure: false,
    }
  );

  const mode = BitcoinTransactionBuilder.isConfigured() ? 'LIVE' : 'SIMULATION';
  logger.info('[BitcoinAnchoringJobs] Registered:');
  logger.info(`  - Bitcoin Monthly Anchor:      0 0 1 * *   (mode=${mode})`);
  logger.info('  - Bitcoin Confirmation Poller: */15 * * * *');
}
