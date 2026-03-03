#!/bin/bash
# Deploy Document Version Control System
# Date: 2026-01-07
# Description: Runs database migration and verifies installation

set -e  # Exit on error

echo "================================================="
echo "Document Version Control System Deployment"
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
    echo "Example: export DATABASE_URL='postgresql://user:pass@host:5432/dbname'"
    exit 1
fi

echo -e "${YELLOW}Step 1: Backing up database...${NC}"
# Create backup timestamp
BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
echo "Backup timestamp: $BACKUP_DATE"
echo "Run: pg_dump $DATABASE_URL > backup_${BACKUP_DATE}.sql (if needed)"
echo ""

echo -e "${YELLOW}Step 2: Running migration...${NC}"
psql "$DATABASE_URL" -f server/migrations/0006_add_document_version_control.sql

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Migration completed successfully${NC}"
else
    echo -e "${RED}✗ Migration failed${NC}"
    exit 1
fi
echo ""

echo -e "${YELLOW}Step 3: Verifying tables created...${NC}"
TABLES=$(psql "$DATABASE_URL" -t -c "SELECT tablename FROM pg_tables WHERE tablename LIKE 'document_%' ORDER BY tablename;")

if [ -z "$TABLES" ]; then
    echo -e "${RED}✗ No document tables found${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Tables created:${NC}"
echo "$TABLES"
echo ""

echo -e "${YELLOW}Step 4: Verifying enums created...${NC}"
ENUMS=$(psql "$DATABASE_URL" -t -c "SELECT typname FROM pg_type WHERE typname LIKE 'document_%' ORDER BY typname;")

if [ -z "$ENUMS" ]; then
    echo -e "${RED}✗ No document enums found${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Enums created:${NC}"
echo "$ENUMS"
echo ""

echo -e "${YELLOW}Step 5: Verifying indexes created...${NC}"
INDEXES=$(psql "$DATABASE_URL" -t -c "SELECT indexname FROM pg_indexes WHERE indexname LIKE 'idx_document_%' ORDER BY indexname;" | wc -l)

echo -e "${GREEN}✓ Indexes created: $INDEXES${NC}"
echo ""

echo -e "${YELLOW}Step 6: Verifying initial data...${NC}"
INITIAL_VERSION=$(psql "$DATABASE_URL" -t -c "SELECT COUNT(*) FROM document_versions WHERE document_id = 'audit-disclaimer';")

if [ "$INITIAL_VERSION" -eq "1" ]; then
    echo -e "${GREEN}✓ Initial audit disclaimer version created${NC}"
else
    echo -e "${RED}✗ Initial version not found${NC}"
    exit 1
fi
echo ""

echo "================================================="
echo -e "${GREEN}✓ DEPLOYMENT COMPLETE${NC}"
echo "================================================="
echo ""
echo "Next steps:"
echo "1. Test API endpoints:"
echo "   curl http://localhost:5000/api/document-versions/audit-disclaimer/latest"
echo ""
echo "2. Verify frontend integration:"
echo "   Navigate to /audit-center and verify disclaimer modal appears"
echo ""
echo "3. Test acceptance flow:"
echo "   Accept disclaimer and verify record in document_acceptances table"
echo ""
echo "4. Monitor logs for 24 hours"
echo ""

# Output summary
echo "Database Summary:"
psql "$DATABASE_URL" -c "
SELECT
  'Tables' as type,
  COUNT(*) as count
FROM pg_tables
WHERE tablename LIKE 'document_%'
UNION ALL
SELECT
  'Indexes' as type,
  COUNT(*) as count
FROM pg_indexes
WHERE indexname LIKE 'idx_document_%'
UNION ALL
SELECT
  'Enums' as type,
  COUNT(*) as count
FROM pg_type
WHERE typname LIKE 'document_%';
"

echo ""
echo -e "${GREEN}Deployment successful!${NC}"
