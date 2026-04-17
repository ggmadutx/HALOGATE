import { 
  roleCanAccess, 
  isShadowRole, 
  getFeaturesForRole,
  FEATURE_KEYS
} from '../shared/roleAccessMatrix';
import pg from 'pg';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const { Client } = pg;

async function runVerification() {
  console.log('🚀 Starting Phase 28 Sovereignty & RBAC Verification...');
  let failures = 0;

  // 1. RBAC Matrix Verification
  console.log('\n--- 1. RBAC Matrix Verification ---');
  
  const adminAccess = roleCanAccess('admin', 'executive_dashboard');
  console.log(`[Admin] Access to executive_dashboard: ${adminAccess}`);
  if (!adminAccess) failures++;

  const auditorAccess = roleCanAccess('auditor', 'user_management');
  console.log(`[Auditor] Access to user_management (Should be false): ${auditorAccess}`);
  if (auditorAccess) failures++;

  const shadowCheck = isShadowRole('halogate_admin');
  console.log(`[Shadow] halogate_admin is shadow role: ${shadowCheck}`);
  if (!shadowCheck) failures++;

  const supportAccess = roleCanAccess('halogate_support', 'system_settings');
  console.log(`[Shadow] halogate_support access to system_settings: ${supportAccess}`);
  if (!supportAccess) failures++;

  // 2. Database Schema Verification
  console.log('\n--- 2. Database Schema Verification ---');
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to Neon Database.');

    const res = await client.query(`
      SELECT column_name, data_type, column_default 
      FROM information_schema.columns 
      WHERE table_name = 'org_profiles' AND column_name = 'ai_sovereignty_settings';
    `);

    if (res.rows.length === 1) {
      console.log('✅ Column ai_sovereignty_settings exists in org_profiles.');
      console.log(`Data Type: ${res.rows[0].data_type}`);
      console.log(`Default: ${res.rows[0].column_default}`);
    } else {
      console.log('❌ Column ai_sovereignty_settings is MISSING.');
      failures++;
    }

  } catch (err) {
    console.error('❌ Database connection failed:', err);
    failures++;
  } finally {
    await client.end();
  }

  console.log('\n--- Verification Summary ---');
  if (failures === 0) {
    console.log('✅ ALL CHECKS PASSED. Sovereignty guardrails are operational.');
    process.exit(0);
  } else {
    console.log(`❌ VERIFICATION FAILED with ${failures} errors.`);
    process.exit(1);
  }
}

runVerification();
