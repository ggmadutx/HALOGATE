const fs = require('fs');

const seedOrchestratorFile = '/Users/ggmadu/Downloads/HALOGATE/server/seedOrchestrator.ts';
let content = fs.readFileSync(seedOrchestratorFile, 'utf8');

// Remove imports
content = content.replace(/import \{ seedPartnerPortalData \} from "\.\/seeds\/partnerPortalSeed";\n/g, '');
content = content.replace(/import \{ seedTrainingCenter \} from "\.\/seeds\/trainingCenterSeed";\n/g, '');
content = content.replace(/import \{ seedResellerPortal \} from "\.\/seeds\/resellerPortalSeed";\n/g, '');

// Remove tasks from arrays
content = content.replace(/\s*\{ name: "PartnerPortal", fn: seedPartnerPortalData \},?\n/g, '\n');
content = content.replace(/\s*\{ name: "TrainingCenter", fn: seedTrainingCenter \},?\n/g, '\n');
content = content.replace(/\s*\{ name: "ResellerPortal", fn: seedResellerPortal \},?\n/g, '\n');

fs.writeFileSync(seedOrchestratorFile, content);
console.log('Fixed seedOrchestrator.ts');
