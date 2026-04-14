import { forensicLedgerService } from "../server/services/forensicLedgerService";
import pkg from 'pg';
const { Client } = pkg;

async function testIntegrity() {
  const NEXUS_ORG_ID = "F4R5_VnJ6rP3JqF97g8_k";
  const result = await forensicLedgerService.verifyChainIntegrity();
  console.log("Integrity Result:", JSON.stringify(result));
  
  const client = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();
  const res = await client.query('SELECT count(*) FROM audit_logs WHERE previous_hash = \'GENESIS_BLOCK_2026_HALOGATE\'');
  console.log("Genesis Blocks count:", res.rows[0].count);
  await client.end();
}

testIntegrity();
