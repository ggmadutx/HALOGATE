import { Project, SyntaxKind, FunctionDeclaration, Identifier, VariableStatement, Block } from 'ts-morph';
import * as fs from 'fs';

const project = new Project();
project.addSourceFilesAtPaths("server/storage/**/*.ts");

let updatedCount = 0;

for (const sourceFile of project.getSourceFiles()) {
  let fileUpdated = false;

  // Add imports if needed
  const hasWithTenantRLS = sourceFile.getImportDeclaration(decl => decl.getNamedImports().some(ni => ni.getName() === 'withTenantRLS'));
  const hasWithPlatformContext = sourceFile.getImportDeclaration(decl => decl.getNamedImports().some(ni => ni.getName() === 'withPlatformContext'));
  
  // Find the db import to know where to add the new imports
  const dbImport = sourceFile.getImportDeclaration(decl => decl.getModuleSpecifierValue().includes('../db'));

  let needsTenantRLS = false;
  let needsPlatformContext = false;

  // Find all exported async functions
  const functions = sourceFile.getFunctions().filter(f => f.isExported() && f.isAsync());

  for (const func of functions) {
    const body = func.getBody();
    if (!body || !body.isKind(SyntaxKind.Block)) continue;

    // Check if the body contains direct db.select, db.insert, db.update, db.delete
    const dbCalls = body.getDescendantsOfKind(SyntaxKind.PropertyAccessExpression)
      .filter(pae => pae.getExpression().getText() === 'db' && 
        ['select', 'insert', 'update', 'delete'].includes(pae.getName()));

    if (dbCalls.length === 0) continue;

    // We found a function with direct db calls
    fileUpdated = true;
    updatedCount++;

    const params = func.getParameters();
    const orgProfileParam = params.find(p => p.getName() === 'orgProfileId' || p.getName() === 'orgId');
    
    // Convert 'db' to 'tx'
    for (const call of dbCalls) {
      call.getExpression().replaceWithText('tx');
    }

    const bodyText = body.getText();
    const innerBody = bodyText.substring(1, bodyText.length - 1).trim(); // remove braces

    if (orgProfileParam) {
      const paramName = orgProfileParam.getName();
      const isOptional = orgProfileParam.isOptional();

      if (isOptional) {
        needsTenantRLS = true;
        needsPlatformContext = true;
        func.setBodyText(`if (${paramName}) {
  return await withTenantRLS(${paramName}, async (tx) => {
    ${innerBody.replace(/return /g, 'return await ')}
  });
}
return await withPlatformContext(async (tx) => {
  ${innerBody.replace(/return /g, 'return await ')}
});`);
      } else {
        needsTenantRLS = true;
        func.setBodyText(`return await withTenantRLS(${paramName}, async (tx) => {
  ${innerBody.replace(/return /g, 'return await ')}
});`);
      }
    } else {
      needsPlatformContext = true;
      func.setBodyText(`return await withPlatformContext(async (tx) => {
  ${innerBody.replace(/return /g, 'return await ')}
});`);
    }
  }

  if (fileUpdated && dbImport) {
    if (needsTenantRLS && !hasWithTenantRLS) {
      dbImport.addNamedImport('withTenantRLS');
    }
    if (needsPlatformContext && !hasWithPlatformContext) {
      dbImport.addNamedImport('withPlatformContext');
    }
    sourceFile.saveSync();
  }
}

console.log(`Successfully refactored ${updatedCount} functions across the storage module.`);
