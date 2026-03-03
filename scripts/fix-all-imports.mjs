import fs from 'fs';

const DOMAIN_FILES = [
  'core', 'privacy', 'training', 'compliance', 'regulatory',
  'partner', 'enterprise', 'blockchain', 'audit', 'platform'
];

// Build export map for each domain
const domainExports = {};
for (const domain of DOMAIN_FILES) {
  const content = fs.readFileSync(`shared/schema/${domain}.ts`, 'utf-8');
  const names = new Set();
  for (const line of content.split('\n')) {
    const m = line.match(/^export\s+(?:const|function|type|interface|let|var|class|enum)\s+(\w+)/);
    if (m) names.add(m[1]);
  }
  domainExports[domain] = names;
}

function isRealCodeReference(line, name) {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('import ')) return false;
  if (trimmed.startsWith('//')) return false;
  if (trimmed.startsWith('*')) return false;
  if (trimmed.startsWith('/*')) return false;
  
  // Remove strings, comments, template literals
  let clean = line;
  clean = clean.replace(/\/\/.*$/, ''); // line comments
  clean = clean.replace(/"(?:[^"\\]|\\.)*"/g, '""'); // double-quoted strings
  clean = clean.replace(/'(?:[^'\\]|\\.)*'/g, "''"); // single-quoted strings
  
  // Check for word boundary match
  const regex = new RegExp(`\\b${name}\\b`);
  if (!regex.test(clean)) return false;
  
  // Additional false positive checks:
  // 1. Column definition: `name: jsonb("name")` or `name: varchar("name")`
  //    Here "name" is a JS property name, not a reference to the variable
  const colDefRegex = new RegExp(`^\\s*${name}:\\s*(jsonb|varchar|text|integer|boolean|timestamp|numeric|date|real|serial)\\(`);
  if (colDefRegex.test(clean)) return false;
  
  // 2. Object property in an object literal that happens to match
  //    like `policies: jsonb("policies")` - the key is not a reference
  const propKeyRegex = new RegExp(`[{,]\\s*${name}\\s*:`);
  const assignRegex = new RegExp(`^\\s*${name}\\s*:`);
  // If it's ONLY used as an object key, it's likely not a reference
  if ((propKeyRegex.test(clean) || assignRegex.test(clean)) && 
      !clean.includes(`(${name}`) && !clean.includes(` ${name}.`) && 
      !clean.includes(`=> ${name}`) && !clean.includes(`...${name}`)) {
    // Check if name also appears as a value/argument
    const withoutKey = clean.replace(new RegExp(`${name}\\s*:`), '');
    if (!new RegExp(`\\b${name}\\b`).test(withoutKey)) return false;
  }
  
  return true;
}

for (const domain of DOMAIN_FILES) {
  if (domain === 'core') continue;
  
  const filePath = `shared/schema/${domain}.ts`;
  let content = fs.readFileSync(filePath, 'utf-8');
  let lines = content.split('\n');
  
  // Remove existing cross-domain imports
  const cleanedLines = [];
  for (const line of lines) {
    if (line.match(/^import\s+\{[^}]+\}\s+from\s+'\.\/\w+'/)) continue;
    cleanedLines.push(line);
  }
  lines = cleanedLines;
  content = lines.join('\n');
  
  // Find actually needed imports
  const neededImports = {};
  
  for (const otherDomain of DOMAIN_FILES) {
    if (otherDomain === domain) continue;
    
    for (const name of domainExports[otherDomain]) {
      if (domainExports[domain].has(name)) continue;
      
      let found = false;
      for (const line of lines) {
        if (isRealCodeReference(line, name)) {
          found = true;
          break;
        }
      }
      
      if (found) {
        if (!neededImports[otherDomain]) neededImports[otherDomain] = new Set();
        neededImports[otherDomain].add(name);
      }
    }
  }
  
  // Generate import lines
  const importLines = [];
  for (const [otherDomain, names] of Object.entries(neededImports).sort(([a], [b]) => a.localeCompare(b))) {
    const sortedNames = [...names].sort();
    importLines.push(`import { ${sortedNames.join(', ')} } from './${otherDomain}';`);
  }
  
  // Insert after standard imports
  if (importLines.length > 0) {
    let insertIdx = 0;
    for (let i = 0; i < Math.min(lines.length, 30); i++) {
      if (lines[i].startsWith('import ') || lines[i].startsWith('} from') || 
          (lines[i].trim() === '' && i < 25 && lines[i-1]?.startsWith('import '))) {
        insertIdx = i + 1;
      }
    }
    lines.splice(insertIdx, 0, '', ...importLines);
  }
  
  fs.writeFileSync(filePath, lines.join('\n'));
  
  const impStr = Object.entries(neededImports)
    .map(([d, n]) => `${d}(${[...n].sort().join(', ')})`)
    .join(', ');
  console.log(`${domain}: ${impStr || 'no cross-domain imports'}`);
}

// Print dependency graph and cycles
console.log('\n=== Dependency Graph ===');
const graph = {};
for (const domain of DOMAIN_FILES) {
  const content = fs.readFileSync(`shared/schema/${domain}.ts`, 'utf-8');
  graph[domain] = [];
  for (const line of content.split('\n')) {
    const m = line.match(/^import\s+\{[^}]+\}\s+from\s+'\.\/(\w+)'/);
    if (m && !graph[domain].includes(m[1])) graph[domain].push(m[1]);
  }
  console.log(`${domain} <- ${graph[domain].join(', ') || '(leaf)'}`);
}

const cycles = new Set();
for (const a of DOMAIN_FILES) {
  for (const b of graph[a] || []) {
    if ((graph[b] || []).includes(a)) {
      cycles.add([a, b].sort().join(' <-> '));
    }
  }
}
console.log(cycles.size > 0 ? `\nCycles: ${[...cycles].join(', ')}` : '\nNo cycles!');
