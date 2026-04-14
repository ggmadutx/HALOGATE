import fs from 'fs';
import path from 'path';
import { execSync, spawn } from 'child_process';
import http from 'http';

const rootDir = process.cwd();
const logger = {
  info: (msg: string) => console.log(`\x1b[32m[INFO]\x1b[0m ${msg}`),
  warn: (msg: string) => console.warn(`\x1b[33m[WARN]\x1b[0m ${msg}`),
  error: (msg: string) => console.error(`\x1b[31m[ERROR]\x1b[0m ${msg}`)
};

async function verifyCasing() {
  logger.info("Starting Import Casing Audit...");
  const errors: string[] = [];
  
  function walk(dir: string, callback: (file: string) => void) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      if (fs.statSync(fullPath).isDirectory()) {
        if (['node_modules', '.git', 'dist'].includes(file)) continue;
        walk(fullPath, callback);
      } else if (/\.(ts|tsx)$/.test(file)) {
        callback(fullPath);
      }
    }
  }

  walk(rootDir, (filePath) => {
    const content = fs.readFileSync(filePath, 'utf-8');
    const importRegex = /from\s+['"](\.\/|\.\.\/)(.*?)['"]/g;
    let match;
    
    while ((match = importRegex.exec(content)) !== null) {
      const importPath = match[2];
      const dir = path.dirname(filePath);
      
      const exts = ['', '.ts', '.tsx', '.js', '.jsx'];
      let found = false;
      
      for (const ext of exts) {
        const fullImportPath = path.resolve(dir, importPath + ext);
        if (fs.existsSync(fullImportPath)) {
          found = true;
          const parentDir = path.dirname(fullImportPath);
          const baseName = path.basename(fullImportPath);
          const actualFiles = fs.readdirSync(parentDir);
          const actualFile = actualFiles.find(f => f.toLowerCase() === baseName.toLowerCase());
          
          if (actualFile && actualFile !== baseName) {
            errors.push(`${path.relative(rootDir, filePath)}: Imported "${baseName}" but FS is "${actualFile}"`);
          }
          break;
        }
      }
    }
  });

  if (errors.length > 0) {
    logger.error(`Casing Mismatches Found (${errors.length}):`);
    errors.forEach(e => console.log(`  - ${e}`));
    return false;
  }
  logger.info("✅ Import casing verified.");
  return true;
}

async function verifySecrets() {
  logger.info("Starting Secret Literal Audit...");
  
  const sensitiveFiles = [/server\/routes\/.*\.ts$/, /server\/services\/.*\.ts$/, /server\/index\.ts$/];
  const secretPatterns = [
    /=== "[a-zA-Z0-9_-]{12,}"/, // Comparisons to literals > 12 chars
    /const .*Key.* = "[a-zA-Z0-9_-]{12,}"/,
    /const .*Secret.* = "[a-zA-Z0-9_-]{12,}"/,
    /"griot_internal_rip_2026"/ // Known legacy secret
  ];

  const errors: string[] = [];

  function walk(dir: string, callback: (file: string) => void) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const relPath = path.relative(rootDir, fullPath);
      if (fs.statSync(fullPath).isDirectory()) {
        if (['node_modules', '.git', 'dist'].includes(file)) continue;
        walk(fullPath, callback);
      } else if (sensitiveFiles.some(re => re.test(relPath))) {
        callback(fullPath);
      }
    }
  }

  walk(rootDir, (filePath) => {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    lines.forEach((line, i) => {
      if (line.includes('process.env')) return; // env vars are fine
      for (const pattern of secretPatterns) {
        if (pattern.test(line)) {
          errors.push(`${path.relative(rootDir, filePath)}:L${i+1} - Potential hardcoded secret found`);
        }
      }
    });
  });

  if (errors.length > 0) {
    logger.error(`Secret Literals Found (${errors.length}):`);
    errors.forEach(e => console.log(`  - ${e}`));
    return false;
  }
  logger.info("✅ Secret literals audit passed.");
  return true;
}

async function verifyIsolation() {
  logger.info("Starting Tenant Isolation Audit...");
  const forbidden = "demo-public-session";
  const serviceDir = path.join(rootDir, 'server', 'services');
  const errors: string[] = [];

  const files = fs.readdirSync(serviceDir).filter(f => f.endsWith('.ts'));
  for (const file of files) {
    // Exclude validators and demo services
    if (['mandatoryRulesChecker.ts', 'demoEnvironmentService.ts', 'demoAccessService.ts'].includes(file)) continue;
    
    const content = fs.readFileSync(path.join(serviceDir, file), 'utf-8');
    if (content.includes(forbidden)) {
      errors.push(`server/services/${file}: Contains forbidden fallback "${forbidden}"`);
    }
  }

  if (errors.length > 0) {
    logger.error(`Tenant Isolation Violations Found (${errors.length}):`);
    errors.forEach(e => console.log(`  - ${e}`));
    return false;
  }
  logger.info("✅ Tenant isolation audit passed.");
  return true;
}

async function verifyBoot() {
  logger.info("Starting Production-Standard Boot Check...");
  const PORT = 5050; // Use 5050 as allowed by .env, but ping /__healthz
  
  return new Promise<boolean>((resolve) => {
    try {
      execSync(`lsof -i :${PORT} -t | xargs kill -9 2>/dev/null || true`);
    } catch {}

    const server = spawn('npm', ['run', 'dev'], {
      env: { ...process.env, PORT: PORT.toString(), NODE_ENV: 'development' },
      detached: true,
      stdio: 'pipe'
    });

    let resolved = false;
    const timeout = setTimeout(() => {
      if (!resolved) {
        logger.error("Boot check timed out after 60 seconds.");
        try {
          if (server.pid) process.kill(-server.pid);
        } catch {}
        resolve(false);
      }
    }, 60000);

    const checkHealth = () => {
      http.get(`http://localhost:${PORT}/__healthz`, (res) => {
        if (res.statusCode === 200) {
          logger.info("✅ lightweight boot check passed (/__healthz is UP).");
          resolved = true;
          clearTimeout(timeout);
          try {
            if (server.pid) process.kill(-server.pid);
          } catch {}
          resolve(true);
        } else {
          if (!resolved) setTimeout(checkHealth, 2000);
        }
      }).on('error', () => {
        if (!resolved) setTimeout(checkHealth, 2000);
      });
    };

    checkHealth();
  });
}

async function runAll() {
  logger.info("--- HALOGATE HYGIENE GUARDIAN ---");
  let success = true;

  if (!(await verifyCasing())) success = false;
  if (!(await verifySecrets())) success = false;
  if (!(await verifyIsolation())) success = false;
  if (!(await verifyBoot())) success = false;

  if (success) {
    logger.info("\n🏆 ALL HYGIENE CHECKS PASSED. Platform is bootable and clean.");
    process.exit(0);
  } else {
    logger.error("\n❌ HYGIENE CHECK FAILED. Review errors and remediate before commit.");
    process.exit(1);
  }
}

runAll();
