const { Project, SyntaxKind } = require('ts-morph');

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

const project = new Project({
  tsConfigFilePath: "tsconfig.json",
  skipAddingFilesFromTsConfig: true
});

project.addSourceFilesAtPaths("server/**/*.ts");

const files = project.getSourceFiles();

files.forEach(sourceFile => {
  let modified = false;

  // 1. Remove named imports
  sourceFile.getImportDeclarations().forEach(importDecl => {
    importDecl.getNamedImports().forEach(namedImport => {
      if (tablesToRemove.includes(namedImport.getName())) {
        namedImport.remove();
        modified = true;
      }
    });
    // Remove empty import declarations
    if (importDecl.getNamedImports().length === 0 && !importDecl.getDefaultImport() && !importDecl.getNamespaceImport()) {
      importDecl.remove();
      modified = true;
    }
  });

  // 2. Remove statements referencing the tables
  sourceFile.forEachDescendant(node => {
    if (node.getKind() === SyntaxKind.Identifier) {
      if (tablesToRemove.includes(node.getText())) {
        try {
          const stmt = node.getFirstAncestorByKind(SyntaxKind.ExpressionStatement) ||
                       node.getFirstAncestorByKind(SyntaxKind.VariableStatement) ||
                       node.getFirstAncestorByKind(SyntaxKind.IfStatement) ||
                       node.getFirstAncestorByKind(SyntaxKind.ReturnStatement) ||
                       node.getFirstAncestorByKind(SyntaxKind.ForOfStatement) ||
                       node.getFirstAncestorByKind(SyntaxKind.PropertyAssignment) ||
                       node.getFirstAncestorByKind(SyntaxKind.ShorthandPropertyAssignment) ||
                       node.getFirstAncestorByKind(SyntaxKind.ArrayLiteralExpression) ||
                       node.getFirstAncestorByKind(SyntaxKind.CallExpression);
          
          if (stmt) {
             // For array elements or property assignments, we can just remove them instead of the whole statement if possible
             if (stmt.getKind() === SyntaxKind.ShorthandPropertyAssignment || stmt.getKind() === SyntaxKind.PropertyAssignment) {
                 stmt.remove();
             } else if (stmt.getKind() === SyntaxKind.Identifier && node.getParent().getKind() === SyntaxKind.ArrayLiteralExpression) {
                 node.remove();
             } else {
                 // But wait, if it's a CallExpression, removing it might break syntax if it's nested.
                 // It's safer to comment it out or just try to remove the statement.
                 const statement = node.getFirstAncestorByKind(SyntaxKind.ExpressionStatement) || node.getFirstAncestorByKind(SyntaxKind.VariableStatement);
                 if (statement && !statement.wasForgotten()) {
                    statement.remove();
                 }
             }
             modified = true;
          }
        } catch (e) {
          // ignore already removed
        }
      }
    }
  });

  if (modified) {
    sourceFile.saveSync();
  }
});
console.log("AST Pruning complete.");
