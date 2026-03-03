import fs from 'fs';

const DOMAIN_FILES = [
  'core', 'privacy', 'training', 'compliance', 'regulatory',
  'partner', 'enterprise', 'blockchain', 'audit', 'platform'
];

const IMPORTS_HEADER = `import { sql, relations } from "drizzle-orm";
import {
  index,
  json,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
  serial,
  unique,
  uniqueIndex,
  numeric,
  date,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { nanoid } from "nanoid";
`;

// Step 1: Collect ALL pgEnum definitions from ALL non-core domain files
const enumDefs = [];
const enumNames = new Set();

// First, get existing enum names from core.ts
const coreContent = fs.readFileSync('shared/schema/core.ts', 'utf-8');
const coreLines = coreContent.split('\n');
for (const line of coreLines) {
  const m = line.match(/^export\s+const\s+(\w+)\s*=\s*pgEnum/);
  if (m) enumNames.add(m[1]);
}
console.log(`Core already has ${enumNames.size} enums`);

// Collect enums from other domain files
for (const domain of DOMAIN_FILES) {
  if (domain === 'core') continue;
  
  const filePath = `shared/schema/${domain}.ts`;
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^export\s+const\s+(\w+)\s*=\s*pgEnum/);
    if (m) {
      const enumName = m[1];
      if (!enumNames.has(enumName)) {
        // Find the complete enum definition (may span multiple lines)
        let enumBlock = lines[i];
        let j = i;
        while (!enumBlock.includes(']);') && j < lines.length - 1) {
          j++;
          enumBlock += '\n' + lines[j];
        }
        enumDefs.push({ name: enumName, block: enumBlock, domain, startLine: i, endLine: j });
        enumNames.add(enumName);
        console.log(`  Moving enum ${enumName} from ${domain} (line ${i + 1})`);
      }
    }
  }
}

console.log(`\nTotal enums to move to core: ${enumDefs.length}`);

// Step 2: Add enum definitions to core.ts (before the first pgTable definition)
if (enumDefs.length > 0) {
  const coreTableIdx = coreLines.findIndex(l => l.match(/^export\s+const\s+\w+\s*=\s*pgTable/));
  const insertPoint = coreTableIdx > 0 ? coreTableIdx : coreLines.length;
  
  const enumBlock = '\n// ============================================================================\n// Enums consolidated from domain files\n// ============================================================================\n' +
    enumDefs.map(e => e.block).join('\n\n') + '\n';
  
  coreLines.splice(insertPoint, 0, enumBlock);
  fs.writeFileSync('shared/schema/core.ts', coreLines.join('\n'));
  console.log(`Added ${enumDefs.length} enums to core.ts at line ${insertPoint}`);
}

// Step 3: Remove enum definitions from other domain files and fix imports
for (const domain of DOMAIN_FILES) {
  if (domain === 'core') continue;
  
  const filePath = `shared/schema/${domain}.ts`;
  let content = fs.readFileSync(filePath, 'utf-8');
  let lines = content.split('\n');
  
  // Remove enum definitions that were moved to core
  const movedEnums = enumDefs.filter(e => e.domain === domain);
  for (const enumDef of movedEnums.reverse()) { // Reverse to maintain line indices
    lines.splice(enumDef.startLine, enumDef.endLine - enumDef.startLine + 1);
  }
  
  // Now rebuild imports: remove all cross-domain imports and re-add only needed ones
  // Remove existing cross-domain imports
  const newLines = [];
  const removedImports = {};
  
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^import\s+\{([^}]+)\}\s+from\s+'\.\/(\w+)'/);
    if (m) {
      removedImports[m[2]] = m[1].split(',').map(n => n.trim());
      continue; // Skip this import line
    }
    newLines.push(lines[i]);
  }
  
  lines = newLines;
  content = lines.join('\n');
  
  // Now find what this file actually references from other domains
  // Build a set of all export names per domain
  const allExports = {};
  for (const d of DOMAIN_FILES) {
    if (d === domain) continue;
    const dContent = fs.readFileSync(`shared/schema/${d}.ts`, 'utf-8');
    const names = new Set();
    for (const line of dContent.split('\n')) {
      const m2 = line.match(/^export\s+(?:const|function|type|interface|let|var|class|enum)\s+(\w+)/);
      if (m2) names.add(m2[1]);
    }
    allExports[d] = names;
  }
  // Also add the moved enums to core's exports
  for (const e of enumDefs) {
    if (!allExports['core']) allExports['core'] = new Set();
    allExports['core'].add(e.name);
  }
  
  // Find actual references (not in strings, comments, or import lines)
  const neededImports = {};
  
  for (const [otherDomain, names] of Object.entries(allExports)) {
    for (const name of names) {
      // Skip if this domain exports the same name
      if (content.match(new RegExp(`^export\\s+(?:const|function|type|interface|let|var|class|enum)\\s+${name}\\b`, 'm'))) {
        continue;
      }
      
      // Check if name is used in actual code (not strings)
      const codeLines = content.split('\n');
      let isUsed = false;
      
      for (const codeLine of codeLines) {
        if (codeLine.startsWith('import ')) continue;
        if (!codeLine.includes(name)) continue;
        
        // Remove strings and comments
        const clean = codeLine
          .replace(/\/\/.*$/, '')
          .replace(/"(?:[^"\\]|\\.)*"/g, '""')
          .replace(/'(?:[^'\\]|\\.)*'/g, "''")
          .replace(/`(?:[^`\\]|\\.)*`/g, '``');
        
        // Check for word boundary match
        const regex = new RegExp(`\\b${name}\\b`);
        if (regex.test(clean)) {
          isUsed = true;
          break;
        }
      }
      
      if (isUsed) {
        if (!neededImports[otherDomain]) neededImports[otherDomain] = new Set();
        neededImports[otherDomain].add(name);
      }
    }
  }
  
  // Insert new import lines after the header imports
  const importLines = [];
  for (const [otherDomain, names] of Object.entries(neededImports)) {
    const sortedNames = [...names].sort();
    importLines.push(`import { ${sortedNames.join(', ')} } from './${otherDomain}';`);
  }
  
  if (importLines.length > 0) {
    // Find insertion point (after last standard import)
    let insertIdx = 0;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].startsWith('import ') || (lines[i].trim() === '' && i < 30) || lines[i].startsWith('} from')) {
        insertIdx = i + 1;
      }
      if (i > 30 && !lines[i].startsWith('import ') && lines[i].trim() !== '') break;
    }
    lines.splice(insertIdx, 0, ...importLines);
  }
  
  fs.writeFileSync(filePath, lines.join('\n'));
  console.log(`${domain}: ${movedEnums.length} enums removed, imports: ${Object.entries(neededImports).map(([d, n]) => `${d}(${n.size})`).join(', ') || 'none'}`);
}

// Step 4: Check for circular dependencies
console.log('\n=== Checking for circular dependencies ===');
for (const domain of DOMAIN_FILES) {
  const content = fs.readFileSync(`shared/schema/${domain}.ts`, 'utf-8');
  const imports = [];
  for (const line of content.split('\n')) {
    const m = line.match(/^import\s+\{[^}]+\}\s+from\s+'\.\/(\w+)'/);
    if (m) imports.push(m[1]);
  }
  if (imports.length > 0) {
    console.log(`${domain} imports from: ${imports.join(', ')}`);
  }
}

// Detect actual cycles
function findCycles() {
  const graph = {};
  for (const domain of DOMAIN_FILES) {
    const content = fs.readFileSync(`shared/schema/${domain}.ts`, 'utf-8');
    graph[domain] = [];
    for (const line of content.split('\n')) {
      const m = line.match(/^import\s+\{[^}]+\}\s+from\s+'\.\/(\w+)'/);
      if (m) graph[domain].push(m[1]);
    }
  }
  
  const cycles = [];
  for (const a of DOMAIN_FILES) {
    for (const b of graph[a] || []) {
      if ((graph[b] || []).includes(a)) {
        cycles.push(`${a} <-> ${b}`);
      }
    }
  }
  return [...new Set(cycles)];
}

const cycles = findCycles();
if (cycles.length > 0) {
  console.log('\nCircular dependencies found:');
  cycles.forEach(c => console.log(`  ${c}`));
  console.log('\nWill attempt to break cycles by moving shared items...');
} else {
  console.log('\nNo circular dependencies!');
}
