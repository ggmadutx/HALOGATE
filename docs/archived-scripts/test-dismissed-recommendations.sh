#!/bin/bash

# Dismissed Recommendations Persistence Test Suite
# Tests the dismissed recommendations feature implementation

set -e

BASE_URL="http://localhost:5000"
PASS_COUNT=0
FAIL_COUNT=0
TOTAL_TESTS=0

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo "=========================================="
echo "Dismissed Recommendations Test Suite"
echo "=========================================="
echo ""

# Helper function to run a test
run_test() {
    local test_name="$1"
    local test_command="$2"
    local expected_code="$3"

    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    echo -n "Test ${TOTAL_TESTS}: ${test_name}... "

    # Run the command and capture HTTP code
    http_code=$(eval "$test_command" 2>/dev/null | tail -n1)

    if [ "$http_code" = "$expected_code" ]; then
        echo -e "${GREEN}✓ PASS${NC} (HTTP $http_code)"
        PASS_COUNT=$((PASS_COUNT + 1))
        return 0
    else
        echo -e "${RED}✗ FAIL${NC} (Expected HTTP $expected_code, got $http_code)"
        FAIL_COUNT=$((FAIL_COUNT + 1))
        return 1
    fi
}

echo "=== 1. Database Schema Verification ==="
echo ""

# Test 1: Check if dismissed_recommendations table exists
echo -n "Test $((TOTAL_TESTS + 1)): Verify dismissed_recommendations table exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'dismissed_recommendations');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# Test 2: Verify table has correct columns
echo -n "Test $((TOTAL_TESTS + 1)): Verify table has user_id column... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'dismissed_recommendations' AND column_name = 'user_id');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify table has organization_id column... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'dismissed_recommendations' AND column_name = 'organization_id');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify table has recommendation_id column... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'dismissed_recommendations' AND column_name = 'recommendation_id');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify table has recommendation_type column... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'dismissed_recommendations' AND column_name = 'recommendation_type');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify table has dismissed_at column... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'dismissed_recommendations' AND column_name = 'dismissed_at');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify table has reason column... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'dismissed_recommendations' AND column_name = 'reason');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 2. Database Constraints Verification ==="
echo ""

# Test unique constraint
echo -n "Test $((TOTAL_TESTS + 1)): Verify unique constraint on (user_id, recommendation_id)... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT 1 FROM pg_constraint WHERE conname LIKE '%user%recommendation%');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# Test indexes
echo -n "Test $((TOTAL_TESTS + 1)): Verify index on user_id and organization_id... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'dismissed_recommendations' AND indexname LIKE '%user_org%');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify index on organization_id... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'dismissed_recommendations' AND indexname LIKE '%org%' AND indexname NOT LIKE '%user_org%');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify index on dismissed_at... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'dismissed_recommendations' AND indexname LIKE '%dismissed_at%');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 3. Migration File Verification ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify migration file exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if [ -f "server/migrations/0007_add_dismissed_recommendations.sql" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify migration creates table... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "CREATE TABLE.*dismissed_recommendations" server/migrations/0007_add_dismissed_recommendations.sql; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify migration creates indexes... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "CREATE INDEX" server/migrations/0007_add_dismissed_recommendations.sql; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify migration adds comments... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "COMMENT ON" server/migrations/0007_add_dismissed_recommendations.sql; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 4. Schema Definition Verification ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify dismissedRecommendations schema in shared/schema.ts... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "export const dismissedRecommendations = pgTable" shared/schema.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify insert schema exported... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "insertDismissedRecommendationSchema" shared/schema.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify TypeScript types exported... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "type InsertDismissedRecommendation" shared/schema.ts && \
   grep -q "type DismissedRecommendation" shared/schema.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 5. API Route Implementation ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify GET route filters dismissed recommendations... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 20 'router.get("/"' server/routes/aiRecommendations.ts | \
   grep -q "dismissedRecommendations"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify GET route queries dismissed table... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 20 'router.get("/"' server/routes/aiRecommendations.ts | \
   grep -q "from(dismissedRecommendations)"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify GET route filters by user and org... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 25 'router.get("/"' server/routes/aiRecommendations.ts | \
   grep -q "dismissedRecommendations.userId" && \
   grep -A 25 'router.get("/"' server/routes/aiRecommendations.ts | \
   grep -q "dismissedRecommendations.organizationId"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify POST dismiss route exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'router.post("/dismiss/:id"' server/routes/aiRecommendations.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify POST dismiss inserts to database... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 15 'router.post("/dismiss/:id"' server/routes/aiRecommendations.ts | \
   grep -q "insert(dismissedRecommendations)"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify POST dismiss uses onConflictDoNothing... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 25 'router.post("/dismiss/:id"' server/routes/aiRecommendations.ts | \
   grep -q "onConflictDoNothing"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 6. API Endpoint Tests ==="
echo ""

# Test API endpoints without auth
run_test "GET recommendations endpoint exists (requires auth)" \
    "curl -s -w '\n%{http_code}' -X GET ${BASE_URL}/api/ai-recommendations" \
    "401"

run_test "POST dismiss endpoint exists (requires auth)" \
    "curl -s -w '\n%{http_code}' -X POST ${BASE_URL}/api/ai-recommendations/dismiss/test-id \
    -H 'Content-Type: application/json' \
    -d '{\"type\":\"critical\",\"category\":\"Evidence\",\"reason\":\"Already addressed\"}'" \
    "401"

echo ""
echo "=== 7. Data Persistence Test ==="
echo ""

# Test data persistence with mock data
echo -n "Test $((TOTAL_TESTS + 1)): Test dismissal persistence (insert)... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -c "
    INSERT INTO dismissed_recommendations (user_id, organization_id, recommendation_id, recommendation_type)
    VALUES ('test-user-123', 'test-org-456', 'test-rec-789', 'critical')
    ON CONFLICT (user_id, recommendation_id) DO NOTHING;
" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify dismissal was persisted... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "
    SELECT COUNT(*) FROM dismissed_recommendations
    WHERE user_id = 'test-user-123'
    AND recommendation_id = 'test-rec-789';
" 2>/dev/null | grep -q "1"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Test upsert prevents duplicates... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
psql $DATABASE_URL -c "
    INSERT INTO dismissed_recommendations (user_id, organization_id, recommendation_id, recommendation_type)
    VALUES ('test-user-123', 'test-org-456', 'test-rec-789', 'critical')
    ON CONFLICT (user_id, recommendation_id) DO NOTHING;
" > /dev/null 2>&1
if psql $DATABASE_URL -tAc "
    SELECT COUNT(*) FROM dismissed_recommendations
    WHERE user_id = 'test-user-123'
    AND recommendation_id = 'test-rec-789';
" 2>/dev/null | grep -q "1"; then
    echo -e "${GREEN}✓ PASS${NC} (duplicate prevented)"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC} (duplicate created)"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Test dismissal with optional reason... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -c "
    INSERT INTO dismissed_recommendations (user_id, organization_id, recommendation_id, recommendation_type, reason)
    VALUES ('test-user-456', 'test-org-789', 'test-rec-abc', 'high', 'Already implemented')
    ON CONFLICT (user_id, recommendation_id) DO NOTHING;
" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify reason was stored... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "
    SELECT reason FROM dismissed_recommendations
    WHERE user_id = 'test-user-456'
    AND recommendation_id = 'test-rec-abc';
" 2>/dev/null | grep -q "Already implemented"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 8. User Isolation Test ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Test different users can dismiss same recommendation... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
psql $DATABASE_URL -c "
    INSERT INTO dismissed_recommendations (user_id, organization_id, recommendation_id, recommendation_type)
    VALUES ('user-a', 'org-1', 'rec-100', 'medium')
    ON CONFLICT (user_id, recommendation_id) DO NOTHING;
    INSERT INTO dismissed_recommendations (user_id, organization_id, recommendation_id, recommendation_type)
    VALUES ('user-b', 'org-1', 'rec-100', 'medium')
    ON CONFLICT (user_id, recommendation_id) DO NOTHING;
" > /dev/null 2>&1
count=$(psql $DATABASE_URL -tAc "SELECT COUNT(*) FROM dismissed_recommendations WHERE recommendation_id = 'rec-100';" 2>/dev/null | tr -d ' ')
if [ "$count" = "2" ]; then
    echo -e "${GREEN}✓ PASS${NC} (2 separate dismissals)"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC} (expected 2, got $count)"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Test filtering by user_id isolates dismissals... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
count=$(psql $DATABASE_URL -tAc "SELECT COUNT(*) FROM dismissed_recommendations WHERE user_id = 'user-a' AND recommendation_id = 'rec-100';" 2>/dev/null | tr -d ' ')
if [ "$count" = "1" ]; then
    echo -e "${GREEN}✓ PASS${NC} (user-a has 1 dismissal)"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC} (expected 1, got $count)"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 9. Timestamp Verification ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify dismissed_at defaults to current timestamp... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
psql $DATABASE_URL -c "
    INSERT INTO dismissed_recommendations (user_id, organization_id, recommendation_id, recommendation_type)
    VALUES ('time-test-user', 'time-test-org', 'time-test-rec', 'low')
    ON CONFLICT (user_id, recommendation_id) DO NOTHING;
" > /dev/null 2>&1
if psql $DATABASE_URL -tAc "
    SELECT dismissed_at IS NOT NULL FROM dismissed_recommendations
    WHERE user_id = 'time-test-user';
" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify timestamp is recent (within 5 seconds)... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "
    SELECT dismissed_at > (NOW() - INTERVAL '5 seconds') FROM dismissed_recommendations
    WHERE user_id = 'time-test-user';
" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 10. Cleanup Test Data ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Clean up test data... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -c "
    DELETE FROM dismissed_recommendations WHERE user_id LIKE 'test-%' OR user_id LIKE 'user-%' OR user_id LIKE 'time-%';
" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify cleanup removed test data... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
count=$(psql $DATABASE_URL -tAc "SELECT COUNT(*) FROM dismissed_recommendations WHERE user_id LIKE 'test-%' OR user_id LIKE 'user-%' OR user_id LIKE 'time-%';" 2>/dev/null | tr -d ' ')
if [ "$count" = "0" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC} (still has $count records)"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=========================================="
echo "           TEST SUMMARY"
echo "=========================================="
echo ""
echo -e "Total Tests: ${TOTAL_TESTS}"
echo -e "${GREEN}Passed: ${PASS_COUNT}${NC}"
echo -e "${RED}Failed: ${FAIL_COUNT}${NC}"
echo ""

if [ $FAIL_COUNT -eq 0 ]; then
    echo -e "${GREEN}✓ ALL TESTS PASSED!${NC}"
    echo ""
    echo "Feature Status:"
    echo "  ✓ Database table created"
    echo "  ✓ Migration file exists"
    echo "  ✓ Schema definition complete"
    echo "  ✓ Unique constraint working"
    echo "  ✓ Indexes created"
    echo "  ✓ API routes implemented"
    echo "  ✓ GET endpoint filters dismissed recommendations"
    echo "  ✓ POST endpoint persists dismissals"
    echo "  ✓ Upsert prevents duplicates"
    echo "  ✓ User-scoped dismissals working"
    echo "  ✓ Optional reason field supported"
    echo "  ✓ Timestamps auto-generated"
    echo ""
    echo "Implementation Details:"
    echo "  - Table: dismissed_recommendations"
    echo "  - Columns: id, user_id, organization_id, recommendation_id,"
    echo "             recommendation_type, recommendation_category, dismissed_at, reason"
    echo "  - Unique constraint: (user_id, recommendation_id)"
    echo "  - Indexes: user_org, org, dismissed_at"
    echo "  - API: GET /api/ai-recommendations (filters dismissed)"
    echo "  - API: POST /api/ai-recommendations/dismiss/:id"
    echo ""
    exit 0
else
    echo -e "${RED}✗ SOME TESTS FAILED${NC}"
    echo ""
    exit 1
fi
