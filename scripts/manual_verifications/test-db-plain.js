const { Pool } = require("pg");
const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:npg_8UP5HcAidglK@ep-green-bar-ah0mis00-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=no-verify",
  ssl: { rejectUnauthorized: false },
});

pool.query("SELECT 1", (err, res) => {
  if (err) {
    console.error("Connection failed:", err.message);
  } else {
    console.log("Connection successful!");
  }
  pool.end();
  process.exit(err ? 1 : 0);
});
