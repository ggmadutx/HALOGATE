# GDPR Article 40 Code of Conduct - Archived Code

This folder contains the archived Code of Conduct (CoC) feature code that was removed from the main Halogate platform to be developed as a standalone page.

## Decision
The GDPR Article 40 Code of Conduct feature has been separated from the main Halogate platform for a more professional standalone presentation at a later time.

## Archived Files

### Client (Frontend)
- `client/pages/GDPRCodeOfConduct.tsx` - Main CoC page component

### Server (Backend)
- `server/routes/cocRoutes.ts` - API routes for CoC functionality
- `server/services/cocService.ts` - Core CoC business logic service
- `server/services/cocPdfExportService.ts` - PDF export functionality for CoC documents
- `server/seeds/cocDataSeed.ts` - Database seed data for CoC

### Tests
- `server/tests/integration/cocRoutes.test.ts` - Integration tests
- `server/tests/unit/cocService.test.ts` - Unit tests

## Re-integration Instructions

To re-integrate this feature:

1. Copy files back to their original locations
2. Add route to `client/src/App.tsx`:
   ```tsx
   import GDPRCodeOfConduct from "@/pages/GDPRCodeOfConduct";
   // Add to routes: <Route path="/gdpr-article-40-coc" component={GDPRCodeOfConduct} />
   ```
3. Add navigation link to `client/src/components/AppSidebar.tsx`
4. Register routes in `server/routes.ts`
5. Run database migrations/seeds as needed

## Archived Date
January 2026
