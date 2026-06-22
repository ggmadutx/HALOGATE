const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const tablesToRemove = [
  "mdfRequests", "partnerCommissions", "partnerDeals", "partnerMdfBudgets",
  "partnerPerformanceSnapshots", "partnerSpecializations", "partnerTierHistory",
  "qbrSessions", "resellerClientSubmissions", "resellerEscalations", "resellerPartners",
  "demoAccessShares", "demoEnvironments", "partnerEmailLog", "partnerOnboardingStatus",
  "partnerOnboardingTasks", "contentDownloads", "leads", "newsletterSubscriptions",
  "scorecardAssessments", "resellerGovernanceConfigs", "resellerManagedClients",
  "resellerOnboardingProgress", "resellerClientHealthSnapshots", "resellerAuditorAccess",
  "resellerAuditorActivity", "connectorJobs", "workflowEscalations", "automationAuditLogs",
  "scheduledReminders", "journeyProgress", "journeyStepCompletions", "ecosystemSyncRuns",
  "syncFindings", "ixbrlWhitePapers", "ixbrlValidationResults", "ixbrlValidationRuns",
  "partnerCoachSessions", "partnerBrandingConfigs", "partnerQbrTemplates", "partnerQbrReports",
  "trainingModules", "trainingQuestions", "trainingProgress", "trainingAssignments",
  "trainingQuizAttempts", "phishingSimulations", "marketplaceSubscriptions", "registersOfInformation",
  "roiEntities", "roiContracts", "roiIctProviders", "roiServices", "roiPendingCorrections",
  "regulatoryAlerts", "notificationRules", "insertResellerClientSubmissionSchema",
  "insertJourneyProgressSchema", "insertJourneyStepCompletionSchema", "insertPartnerQbrTemplateSchema"
];

function processFiles(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (file !== 'node_modules' && file !== 'dist') processFiles(fullPath);
    } else if (fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;
      
      // Remove imports
      tablesToRemove.forEach(t => {
        const regex = new RegExp(`\\b${t}\\b,?`, 'g');
        if (regex.test(content)) {
          content = content.replace(regex, '');
          changed = true;
        }
      });
      
      if (changed) {
        fs.writeFileSync(fullPath, content);
      }
    }
  }
}

processFiles(path.join(__dirname, '../'));
console.log("Stripped imports. Running tsc...");
try {
  execSync('npx tsc --noEmit', { stdio: 'inherit' });
} catch (e) {
  console.log("TSC failed, you can now run fix-tsc script");
}
