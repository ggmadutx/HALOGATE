import { db } from '../server/db';
import { evidenceChainEntries, merkleTrees, bitcoinAnchors, evidenceVerificationPackages } from '../shared/schema';
import { sql } from 'drizzle-orm';

async function check() {
  console.log('--- Database Stats Check ---');
  try {
    const evidenceCount = await db.select({ count: sql<number>`count(*)` }).from(evidenceChainEntries);
    const treeCount = await db.select({ count: sql<number>`count(*)` }).from(merkleTrees);
    const anchorCount = await db.select({ count: sql<number>`count(*)` }).from(bitcoinAnchors);
    const pkgCount = await db.select({ count: sql<number>`count(*)` }).from(evidenceVerificationPackages);

    console.log('Database Stats:');
    console.log({
      evidenceChainEntries: Number(evidenceCount[0]?.count || 0),
      merkleTrees: Number(treeCount[0]?.count || 0),
      bitcoinAnchors: Number(anchorCount[0]?.count || 0),
      evidenceVerificationPackages: Number(pkgCount[0]?.count || 0),
    });
  } catch (err: any) {
    console.error('Error querying DB:', err.message);
  } finally {
    process.exit(0);
  }
}

check();
