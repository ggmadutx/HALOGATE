import fs from 'fs';

// Misplaced createInsertSchema calls and their associated type exports
const misplacements = [
  // From privacy to compliance
  { from: 'privacy', to: 'compliance', tables: ['vendorRegistry', 'dataProcessingAgreements', 'ropaRecords', 'transferImpactAssessments', 'privacyRiskRegister'] },
  // From privacy to enterprise
  { from: 'privacy', to: 'enterprise', tables: ['cookieScans'] },
  // From partner to privacy
  { from: 'partner', to: 'privacy', tables: ['resellerManagedClients', 'resellerOnboardingProgress', 'resellerGovernanceConfigs'] },
];

for (const { from, to, tables } of misplacements) {
  const fromPath = `shared/schema/${from}.ts`;
  const toPath = `shared/schema/${to}.ts`;
  
  let fromContent = fs.readFileSync(fromPath, 'utf-8');
  let toContent = fs.readFileSync(toPath, 'utf-8');
  
  for (const tableName of tables) {
    console.log(`Moving insert schema for ${tableName}: ${from} -> ${to}`);
    
    // Find the insert schema block in the FROM file
    const fromLines = fromContent.split('\n');
    const blocks = [];
    
    for (let i = 0; i < fromLines.length; i++) {
      const line = fromLines[i];
      
      // Match createInsertSchema(tableName)
      if (line.includes(`createInsertSchema(${tableName})`)) {
        // Collect the full block (may span multiple lines with .omit({...}))
        let blockStart = i;
        let blockEnd = i;
        let depth = 0;
        for (let j = i; j < fromLines.length; j++) {
          for (const ch of fromLines[j]) {
            if (ch === '(') depth++;
            if (ch === ')') depth--;
          }
          blockEnd = j;
          if (depth <= 0 && fromLines[j].includes(';')) break;
        }
        blocks.push({ start: blockStart, end: blockEnd, type: 'insertSchema' });
      }
      
      // Match type aliases that reference tableName
      if (line.match(new RegExp(`typeof\\s+${tableName}\\b`)) || 
          line.match(new RegExp(`typeof\\s+insert\\w+Schema`)) && line.includes(tableName)) {
        // Check if this is a type export for this table
        if (line.includes('$inferSelect') || line.includes('$inferInsert') || line.includes('z.infer')) {
          blocks.push({ start: i, end: i, type: 'typeExport' });
        }
      }
    }
    
    // Also find type exports that reference the insert schema variable
    const insertSchemaVarMatch = fromContent.match(new RegExp(`export const (insert\\w+Schema) = createInsertSchema\\(${tableName}\\)`));
    if (insertSchemaVarMatch) {
      const insertSchemaVar = insertSchemaVarMatch[1];
      for (let i = 0; i < fromLines.length; i++) {
        if (fromLines[i].includes(insertSchemaVar) && fromLines[i].includes('z.infer')) {
          blocks.push({ start: i, end: i, type: 'inferType' });
        }
      }
    }
    
    // Sort blocks by line number (descending for removal)
    blocks.sort((a, b) => b.start - a.start);
    
    // Extract lines to move
    const linesToMove = [];
    const uniqueBlocks = [];
    const seen = new Set();
    for (const block of blocks) {
      const key = `${block.start}-${block.end}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueBlocks.push(block);
      }
    }
    
    // Collect lines to move (in forward order)
    const forwardBlocks = [...uniqueBlocks].sort((a, b) => a.start - b.start);
    for (const block of forwardBlocks) {
      for (let i = block.start; i <= block.end; i++) {
        linesToMove.push(fromLines[i]);
      }
    }
    
    if (linesToMove.length > 0) {
      // Remove from source file (reverse order to maintain indices)
      for (const block of uniqueBlocks) {
        fromLines.splice(block.start, block.end - block.start + 1);
      }
      
      // Add to target file (at the end, before any trailing empty lines)
      const toLines = toContent.split('\n');
      let insertPoint = toLines.length;
      while (insertPoint > 0 && toLines[insertPoint - 1].trim() === '') {
        insertPoint--;
      }
      toLines.splice(insertPoint, 0, '', ...linesToMove);
      
      fromContent = fromLines.join('\n');
      toContent = toLines.join('\n');
      
      console.log(`  Moved ${linesToMove.length} lines`);
    } else {
      console.log(`  No lines found to move`);
    }
  }
  
  fs.writeFileSync(fromPath, fromContent);
  fs.writeFileSync(toPath, toContent);
}

console.log('\nDone! Now re-running import fixes...');
