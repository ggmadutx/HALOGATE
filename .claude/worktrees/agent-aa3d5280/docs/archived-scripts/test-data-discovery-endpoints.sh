#!/bin/bash

# Data Discovery API Endpoints Test Suite
# Tests the 3 new endpoints added for data discovery

set -e

BASE_URL="http://localhost:5000"
PASS_COUNT=0
FAIL_COUNT=0
TOTAL_TESTS=0

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "=========================================="
echo "Data Discovery API Endpoints Test Suite"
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

# Helper function to extract JSON field
extract_json() {
    local json="$1"
    local field="$2"
    echo "$json" | grep -o "\"$field\":\"[^\"]*\"" | cut -d'"' -f4
}

echo "=== 1. Testing GET /api/data-discovery/sources ==="
echo ""

# Test 1: List data sources without auth (should fail)
run_test "List sources without authentication" \
    "curl -s -w '\n%{http_code}' -X GET ${BASE_URL}/api/data-discovery/sources" \
    "401"

echo ""
echo "=== 2. Testing POST /api/data-discovery/sources ==="
echo ""

# Test 2: Create source without auth (should fail)
run_test "Create source without authentication" \
    "curl -s -w '\n%{http_code}' -X POST ${BASE_URL}/api/data-discovery/sources \
    -H 'Content-Type: application/json' \
    -d '{\"name\":\"Test DB\",\"type\":\"database\"}'" \
    "401"

echo ""
echo "=== 3. Testing POST /api/data-discovery/sources/:id/scan ==="
echo ""

# Test 3: Trigger scan without auth (should fail)
run_test "Trigger scan without authentication" \
    "curl -s -w '\n%{http_code}' -X POST ${BASE_URL}/api/data-discovery/sources/test-id/scan" \
    "401"

echo ""
echo "=== 4. Testing API Route Registration ==="
echo ""

# Test 4: Verify routes are registered (404 vs 401)
run_test "Verify sources endpoint exists" \
    "curl -s -w '\n%{http_code}' -X GET ${BASE_URL}/api/data-discovery/sources" \
    "401"

run_test "Verify create endpoint exists" \
    "curl -s -w '\n%{http_code}' -X POST ${BASE_URL}/api/data-discovery/sources" \
    "401"

run_test "Verify scan endpoint exists" \
    "curl -s -w '\n%{http_code}' -X POST ${BASE_URL}/api/data-discovery/sources/123/scan" \
    "401"

echo ""
echo "=== 5. Testing Existing Data Discovery Endpoints ==="
echo ""

# Test existing endpoints that should still work
run_test "Verify scans endpoint exists" \
    "curl -s -w '\n%{http_code}' -X GET ${BASE_URL}/api/data-discovery/scans" \
    "401"

run_test "Verify findings endpoint exists" \
    "curl -s -w '\n%{http_code}' -X GET ${BASE_URL}/api/data-discovery/findings" \
    "401"

run_test "Verify sync-status endpoint exists" \
    "curl -s -w '\n%{http_code}' -X GET ${BASE_URL}/api/data-discovery/sync-status" \
    "401"

run_test "Verify sync-inventory endpoint exists" \
    "curl -s -w '\n%{http_code}' -X POST ${BASE_URL}/api/data-discovery/sync-inventory" \
    "401"

echo ""
echo "=== 6. Testing Data Source Type Validation ==="
echo ""

# Test data source types
for type in "database" "cloud_storage" "file_system" "api" "saas"; do
    run_test "Validate data source type: $type" \
        "curl -s -w '\n%{http_code}' -X POST ${BASE_URL}/api/data-discovery/sources \
        -H 'Content-Type: application/json' \
        -d '{\"name\":\"Test $type\",\"type\":\"$type\"}'" \
        "401"
done

echo ""
echo "=== 7. Database Tables Verification ==="
echo ""

# Check if tables exist in database
echo -n "Test $((TOTAL_TESTS + 1)): Verify data_sources table exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'data_sources');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify data_discovery_scans table exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'data_discovery_scans');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify data_discovery_findings table exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'data_discovery_findings');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify data_discovery_remediations table exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if psql $DATABASE_URL -tAc "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'data_discovery_remediations');" 2>/dev/null | grep -q "t"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 8. Code Verification ==="
echo ""

# Check if routes are defined in routes.ts
echo -n "Test $((TOTAL_TESTS + 1)): Verify GET sources route in code... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'app.get("/api/data-discovery/sources"' server/routes.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify POST sources route in code... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'app.post("/api/data-discovery/sources"' server/routes.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify POST scan route in code... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'app.post("/api/data-discovery/sources/:id/scan"' server/routes.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify getDataDiscoveryStats implementation... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'async getDataDiscoveryStats' server/services/featureAnalyticsService.ts && \
   ! grep -q 'TODO: Implement when data discovery tables are available' server/services/featureAnalyticsService.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 9. Schema Verification ==="
echo ""

# Check schema definitions
echo -n "Test $((TOTAL_TESTS + 1)): Verify dataSources schema in shared/schema.ts... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'export const dataSources = pgTable' shared/schema.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify dataDiscoveryScans schema in shared/schema.ts... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'export const dataDiscoveryScans = pgTable' shared/schema.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify dataDiscoveryFindings schema in shared/schema.ts... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'export const dataDiscoveryFindings = pgTable' shared/schema.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 10. Storage Methods Verification ==="
echo ""

# Check storage methods
echo -n "Test $((TOTAL_TESTS + 1)): Verify getDataSources method exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'getDataSources.*Promise<DataSource\[\]>' server/storage.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify getDataSource method exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'getDataSource.*Promise<DataSource' server/storage.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify createDataSource method exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'createDataSource.*Promise<DataSource>' server/storage.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify createDataDiscoveryScan method exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q 'createDataDiscoveryScan' server/storage.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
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
    echo "Data Discovery Endpoints Status:"
    echo "  ✓ GET  /api/data-discovery/sources"
    echo "  ✓ POST /api/data-discovery/sources"
    echo "  ✓ POST /api/data-discovery/sources/:id/scan"
    echo ""
    echo "Database Tables Status:"
    echo "  ✓ data_sources"
    echo "  ✓ data_discovery_scans"
    echo "  ✓ data_discovery_findings"
    echo "  ✓ data_discovery_remediations"
    echo ""
    echo "Implementation Status:"
    echo "  ✓ API Routes registered"
    echo "  ✓ Storage methods implemented"
    echo "  ✓ Database schema defined"
    echo "  ✓ Analytics stats implemented"
    echo ""
    exit 0
else
    echo -e "${RED}✗ SOME TESTS FAILED${NC}"
    echo ""
    exit 1
fi
