import { sovereignAffirmationService } from '../server/services/sovereignAffirmationService';
import { forensicLedgerService } from '../server/services/forensicLedgerService';
import { writeFileSync } from 'fs';
import { join } from 'path';

async function executeAffirmation() {
  console.log('🏛️  INITIATING FINAL SOVEREIGN ROOT AFFIRMATION (MASTER SEAL)\n');

  try {
    // 1. Pre-execution Safety Check
    const score = await sovereignAffirmationService.getSovereigntyScore();
    console.log(`Current Sovereignty Score: ${score.toFixed(2)}%`);
    
    if (score < 95) {
      console.error('❌ ABORTING: Sovereignty Score below 95% threshold.');
      process.exit(1);
    }

    // 2. Execute Root Affirmation
    const result = await sovereignAffirmationService.executeRootAffirmation();
    
    if (result.success) {
      console.log('\n✅ SOVEREIGN ROOT AFFIRMED SUCCESSFULLY');
      console.log(`Final Score: ${result.score.toFixed(2)}%`);
      console.log(`Root Hash: ${result.hash}`);
      console.log(`Timestamp: ${result.timestamp}`);
      
      // 3. Generate PDF Certificate
      console.log('\nGenerating Sovereign Root Affirmation Certificate...');
      const certBuffer = await sovereignAffirmationService.generateSovereignCertificate();
      const certPath = join(process.cwd(), 'SovereignRootAffirmation.pdf');
      writeFileSync(certPath, certBuffer);
      console.log(`✅ Certificate generated: ${certPath}`);
      
      // 4. Ledger Verification
      const coherence = await forensicLedgerService.getCoherenceStats();
      console.log(`\nForensic Coherence: ${(coherence.coherenceScore * 100).toFixed(2)}%`);
      console.log('Platform Governance State: SEALED');
    } else {
      console.error('\n❌ Affirmation failed at the service level.');
    }

  } catch (error) {
    console.error('\n❌ Root Affirmation Execution Failed:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

executeAffirmation();
