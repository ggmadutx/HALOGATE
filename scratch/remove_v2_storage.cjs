const fs = require('fs');

const storageFile = '/Users/ggmadu/Downloads/HALOGATE/server/storage.ts';
let content = fs.readFileSync(storageFile, 'utf8');

// Remove import from trainingStorage
content = content.replace(/import\s*\{[^}]*\}\s*from\s*"\.\/storage\/trainingStorage";/g, '');
// Remove import from partnerStorage
content = content.replace(/import\s*\{[^}]*\}\s*from\s*"\.\/storage\/partnerStorage";/g, '');

// The error showed priorityActionService.ts had issues with training and partner actions.
const priorityFile = '/Users/ggmadu/Downloads/HALOGATE/server/services/priorityActionService.ts';
let priorityContent = fs.readFileSync(priorityFile, 'utf8');

// Remove the training and partner methods from priorityActionService
priorityContent = priorityContent.replace(/private async getTrainingActions[^}]*\}\s*\n/g, '');
priorityContent = priorityContent.replace(/private async getPartnerActions[^}]*\}\s*\n/g, '');
priorityContent = priorityContent.replace(/const trainingActions = await this\.getTrainingActions\([^)]*\);/g, '');
priorityContent = priorityContent.replace(/const partnerActions = await this\.getPartnerActions\([^)]*\);/g, '');
priorityContent = priorityContent.replace(/\.\.\.trainingActions,/g, '');
priorityContent = priorityContent.replace(/\.\.\.partnerActions,/g, '');

fs.writeFileSync(priorityFile, priorityContent);

// Also remove from storage.ts the implementations and interfaces.
// It's safer to use simple regex matching for known blocks, but the methods are many.
// Actually, since vitest ONLY complained about priorityActionService.ts and the storage.ts import
// it means if I just fix the missing imports it might compile?
// Wait, if I delete the import, `DatabaseStorage` will throw "cannot find name getTrainingModules".
// I'll run a quick script to strip all lines containing the words "Training", "training", "partner", "Partner" from storage.ts?
// No, that might strip out unrelated things. Let's just strip out the interface and class methods.
const toRemove = [
  'Training', 'training', 'Partner', 'partner', 'Mdf', 'Qbr', 'Marketing', 'marketing'
];

let lines = content.split('\n');
let newLines = [];
let skipDepth = 0;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.includes('// Training') || line.includes('// Partner') || line.includes('// Marketing')) {
    // We can just skip these comments.
    continue;
  }
  
  if (line.match(/getTraining|createTraining|updateTraining|deleteTraining|getAssignments|getQuizAttempts|getPhishing|createPhishing|updatePhishing|deletePhishing|getPartner|createPartner|updatePartner|deletePartner|getMdf|createMdf|updateMdf|getQbr|createQbr|getMarketing|createMarketing/)) {
    // If it's a single line interface method:
    if (line.includes('Promise<')) {
      continue;
    }
    // If it's a class method:
    if (line.match(/async\s+\w+\(/)) {
       // skip block
       skipDepth = 1;
       continue;
    }
  }
  
  if (skipDepth > 0) {
    if (line.includes('{')) skipDepth++;
    if (line.includes('}')) skipDepth--;
    continue;
  }
  
  newLines.push(line);
}

fs.writeFileSync(storageFile, newLines.join('\n'));
console.log('Fixed storage and priorityAction files.');
