import { db } from "../server/db";
import { sql } from "drizzle-orm";
import * as fs from "fs";
import * as path from "path";

async function run() {
  const schemaDir = path.join(process.cwd(), "shared/schema");
  const files = fs.readdirSync(schemaDir).filter(f => f.endsWith(".ts"));
  
  for (const file of files) {
    const content = fs.readFileSync(path.join(schemaDir, file), "utf8");
    const enumRegex = /pgEnum\("([^"]+)",\s*\[([\s\S]*?)\]\)/g;
    let match;
    
    while ((match = enumRegex.exec(content)) !== null) {
      const enumName = match[1];
      const enumValuesRaw = match[2];
      
      const values = enumValuesRaw
        .split(",")
        .map(v => v.trim().replace(/^"|"$/g, "").replace(/^'|'$/g, ""))
        .filter(v => v.length > 0 && !v.startsWith("//"));
      
      if (values.length > 0) {
        const valuesSql = values.map(v => `'${v}'`).join(", ");
        console.log(`Creating enum ${enumName} with values: ${valuesSql}`);
        try {
          await db.execute(sql.raw(`
            DO $$ BEGIN
              CREATE TYPE "${enumName}" AS ENUM (${valuesSql});
            EXCEPTION
              WHEN duplicate_object THEN null;
            END $$;
          `));
        } catch (e) {
          console.error(`Failed to create enum ${enumName}:`, e);
        }
      }
    }
  }
  
  console.log("Finished auto-creating enums.");
  process.exit(0);
}

run();
