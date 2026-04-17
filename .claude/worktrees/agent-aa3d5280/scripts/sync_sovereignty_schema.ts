import pg from 'pg';

const { Client } = pg;

async function syncSchema() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL environment variable is missing.');
    process.exit(1);
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    console.log('Connecting to database...');
    await client.connect();
    console.log('Connected.');

    console.log('Adding ai_sovereignty_settings to org_profiles if it does not exist...');
    
    // Check if column exists
    const checkRes = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'org_profiles' AND column_name = 'ai_sovereignty_settings';
    `);

    if (checkRes.rows.length === 0) {
      await client.query(`
        ALTER TABLE org_profiles 
        ADD COLUMN ai_sovereignty_settings jsonb 
        DEFAULT '{"enforcementMode": "hard_block", "restrictedVendors": [], "allowedRegions": [], "requireLocalInference": false}'::jsonb;
      `);
      console.log('Column added successfully.');
    } else {
      console.log('Column ai_sovereignty_settings already exists.');
    }

    console.log('Schema synchronization complete.');
  } catch (err) {
    console.error('Error synchronizing schema:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

syncSchema();
