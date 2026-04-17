import pg from 'pg';
const { Client } = pg;

async function verifyPersistence() {
  console.log('🧐 Verifying Phase 28 Data Persistence...');

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    
    // Check the primary organization's sovereignty and metadata
    const res = await client.query(`
      SELECT id, name, jurisdictions, regulations, ai_sovereignty_settings
      FROM org_profiles
      WHERE id = 'F4R5_VnJ6rP3JqF97g8_k' 
      OR id = (SELECT org_profile_id FROM users WHERE email = 'admin@halogate.io' LIMIT 1);
    `);

    if (res.rows.length === 0) {
      console.log('⚠️ No target organizations found for verification.');
      return;
    }

    res.rows.forEach(row => {
      console.log(`\nOrganization: ${row.name} [${row.id}]`);
      console.log(`Jurisdictions: ${JSON.stringify(row.jurisdictions)}`);
      console.log(`Regulations: ${JSON.stringify(row.regulations)}`);
      console.log(`AI Sovereignty Settings: ${JSON.stringify(row.ai_sovereignty_settings)}`);
      
      const isComplete = row.jurisdictions?.length > 0 && row.ai_sovereignty_settings;
      console.log(`Status: ${isComplete ? '✅ PERSISTED' : '❌ INCOMPLETE'}`);
    });

  } catch (err) {
    console.error('❌ Persistence verification failed:', err);
  } finally {
    await client.end();
    process.exit(0);
  }
}

verifyPersistence();
