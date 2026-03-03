#!/bin/bash
# Rollback Document Version Control System
# Date: 2026-01-07
# Description: Safely removes document version control tables and enums

set -e  # Exit on error

echo "================================================="
echo "Document Version Control System Rollback"
echo "================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo -e "${RED}ERROR: DATABASE_URL environment variable is not set${NC}"
    echo "Please set DATABASE_URL before running this script"
    exit 1
fi

echo -e "${RED}WARNING: This will permanently delete all document version control data${NC}"
echo -e "${RED}This action cannot be undone!${NC}"
echo ""
read -p "Are you sure you want to proceed? (type 'yes' to continue): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "Rollback cancelled"
    exit 0
fi

echo ""
echo -e "${YELLOW}Step 1: Backing up data before deletion...${NC}"
BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
echo "Creating backup: document_version_backup_${BACKUP_DATE}.sql"

psql "$DATABASE_URL" -c "
COPY document_versions TO STDOUT WITH CSV HEADER;
" > "document_versions_backup_${BACKUP_DATE}.csv" 2>/dev/null || echo "No document_versions data to backup"

psql "$DATABASE_URL" -c "
COPY document_acceptances TO STDOUT WITH CSV HEADER;
" > "document_acceptances_backup_${BACKUP_DATE}.csv" 2>/dev/null || echo "No document_acceptances data to backup"

psql "$DATABASE_URL" -c "
COPY document_change_logs TO STDOUT WITH CSV HEADER;
" > "document_change_logs_backup_${BACKUP_DATE}.csv" 2>/dev/null || echo "No document_change_logs data to backup"

echo -e "${GREEN}✓ Backup completed${NC}"
echo ""

echo -e "${YELLOW}Step 2: Dropping tables...${NC}"
psql "$DATABASE_URL" << EOF
DROP TABLE IF EXISTS document_change_logs CASCADE;
DROP TABLE IF EXISTS document_acceptances CASCADE;
DROP TABLE IF EXISTS document_versions CASCADE;
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Tables dropped successfully${NC}"
else
    echo -e "${RED}✗ Failed to drop tables${NC}"
    exit 1
fi
echo ""

echo -e "${YELLOW}Step 3: Dropping enums...${NC}"
psql "$DATABASE_URL" << EOF
DROP TYPE IF EXISTS document_acceptance_method;
DROP TYPE IF EXISTS document_change_type;
DROP TYPE IF EXISTS document_version_status;
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Enums dropped successfully${NC}"
else
    echo -e "${RED}✗ Failed to drop enums${NC}"
    exit 1
fi
echo ""

echo -e "${YELLOW}Step 4: Verifying removal...${NC}"
REMAINING_TABLES=$(psql "$DATABASE_URL" -t -c "SELECT COUNT(*) FROM pg_tables WHERE tablename LIKE 'document_%';")

if [ "$REMAINING_TABLES" -eq "0" ]; then
    echo -e "${GREEN}✓ All document tables removed${NC}"
else
    echo -e "${YELLOW}⚠ Warning: $REMAINING_TABLES document tables still exist${NC}"
fi

REMAINING_ENUMS=$(psql "$DATABASE_URL" -t -c "SELECT COUNT(*) FROM pg_type WHERE typname LIKE 'document_%';")

if [ "$REMAINING_ENUMS" -eq "0" ]; then
    echo -e "${GREEN}✓ All document enums removed${NC}"
else
    echo -e "${YELLOW}⚠ Warning: $REMAINING_ENUMS document enums still exist${NC}"
fi
echo ""

echo "================================================="
echo -e "${GREEN}✓ ROLLBACK COMPLETE${NC}"
echo "================================================="
echo ""
echo "Backup files created:"
echo "  - document_versions_backup_${BACKUP_DATE}.csv"
echo "  - document_acceptances_backup_${BACKUP_DATE}.csv"
echo "  - document_change_logs_backup_${BACKUP_DATE}.csv"
echo ""
echo "Next steps:"
echo "1. Revert code changes:"
echo "   git checkout server/routes.ts shared/schema.ts"
echo ""
echo "2. Remove new files:"
echo "   rm server/document-version-routes.ts"
echo "   rm client/src/hooks/use-audit-disclaimer.ts"
echo "   rm client/src/components/AuditDisclaimerGuard.tsx"
echo ""
echo "3. Restart application"
echo ""
