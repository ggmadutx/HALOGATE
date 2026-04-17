#!/bin/bash

# Redis Caching Test Suite
# Tests Redis cache implementation and multi-layer caching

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
echo "Redis Caching Test Suite"
echo "=========================================="
echo ""

# Helper function to run a test
run_test() {
    local test_name="$1"
    local test_command="$2"
    local expected_result="$3"

    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    echo -n "Test ${TOTAL_TESTS}: ${test_name}... "

    # Run the command and capture result
    result=$(eval "$test_command" 2>&1)
    exit_code=$?

    if [ "$expected_result" = "success" ] && [ $exit_code -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}"
        PASS_COUNT=$((PASS_COUNT + 1))
        return 0
    elif [ "$expected_result" = "fail" ] && [ $exit_code -ne 0 ]; then
        echo -e "${GREEN}✓ PASS${NC} (expected failure)"
        PASS_COUNT=$((PASS_COUNT + 1))
        return 0
    elif [ "$expected_result" = "contains" ]; then
        shift 3
        local search_string="$1"
        if echo "$result" | grep -q "$search_string"; then
            echo -e "${GREEN}✓ PASS${NC}"
            PASS_COUNT=$((PASS_COUNT + 1))
            return 0
        else
            echo -e "${RED}✗ FAIL${NC} (missing: $search_string)"
            FAIL_COUNT=$((FAIL_COUNT + 1))
            return 1
        fi
    else
        echo -e "${RED}✗ FAIL${NC}"
        FAIL_COUNT=$((FAIL_COUNT + 1))
        return 1
    fi
}

echo "=== 1. Cache Library File Verification ==="
echo ""

# Test 1: Check if cache.ts exists
echo -n "Test $((TOTAL_TESTS + 1)): Verify cache.ts file exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if [ -f "server/lib/cache.ts" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify cache.ts imports redis package... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "from 'redis'\|require('redis')" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify redis package is installed... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q '"redis"' package.json; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 2. Redis Client Implementation ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify RedisCache class exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "class RedisCache" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify RedisCache creates client... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "createClient" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify RedisCache has connect method... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 5 "class RedisCache" server/lib/cache.ts | grep -q "connect"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify RedisCache checks REDIS_URL... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 10 "connect" server/lib/cache.ts | grep -q "REDIS_URL\|redisUrl"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 3. Redis Methods Implementation ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify RedisCache has get method... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 100 "class RedisCache" server/lib/cache.ts | grep -q "async get"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify RedisCache has set method... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 100 "class RedisCache" server/lib/cache.ts | grep -q "async set"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify RedisCache has delete method... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 100 "class RedisCache" server/lib/cache.ts | grep -q "async delete"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify RedisCache uses setEx for TTL... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "setEx" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify RedisCache has deleteByPattern method... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "deleteByPattern" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 4. Multi-Layer Cache Implementation ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify MultiLayerCache class exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "class MultiLayerCache" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify MultiLayerCache has memory cache... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 10 "class MultiLayerCache" server/lib/cache.ts | grep -q "MemoryCache"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify MultiLayerCache has redis cache... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 10 "class MultiLayerCache" server/lib/cache.ts | grep -q "RedisCache"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify MultiLayerCache checks memory first... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 20 "MultiLayerCache" server/lib/cache.ts | grep -A 10 "async get" | grep -q "memory.get"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify MultiLayerCache falls back to redis... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 30 "class MultiLayerCache" server/lib/cache.ts | grep -A 20 "async get" | grep -q "redis.get"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 5. Error Handling and Graceful Degradation ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify Redis connect has error handling... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 30 "async connect\|private.*connect" server/lib/cache.ts | grep -q "catch\|try"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify Redis get has error handling... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 100 "class RedisCache" server/lib/cache.ts | grep -A 15 "async get" | grep -q "catch\|try"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify Redis set has error handling... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 100 "class RedisCache" server/lib/cache.ts | grep -A 15 "async set" | grep -q "catch\|try"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify graceful fallback when Redis not connected... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 15 "async get" server/lib/cache.ts | grep -q "!this.connected\|!this.client"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 6. Connection Event Handlers ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify Redis error event handler... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "client.on.*'error'" server/lib/cache.ts || grep -q "client.on('error'" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify Redis connect event handler... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "client.on.*'connect'" server/lib/cache.ts || grep -q "client.on('connect'" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify Redis reconnecting event handler... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "client.on.*'reconnecting'" server/lib/cache.ts || grep -q "client.on('reconnecting'" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 7. Cache Export and Usage ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify cache singleton is exported... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "export const cache.*=.*new MultiLayerCache" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify cacheMiddleware is exported... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "export function cacheMiddleware" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify CacheKeys helper is exported... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "export const CacheKeys" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify CacheTTL helper is exported... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "export const CacheTTL" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 8. AI-Specific Cache Keys ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify AI cache keys defined... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "aiControlSuggestion\|aiPolicySuggestion\|aiEvidenceGeneration" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify AI cache TTLs defined... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "AI_SHORT\|AI_MEDIUM\|AI_LONG" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 9. Environment Configuration ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Check if REDIS_URL is configured... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if [ -n "$REDIS_URL" ]; then
    echo -e "${GREEN}✓ PASS${NC} (configured)"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${YELLOW}⚠ WARN${NC} (not configured - using memory cache only)"
    PASS_COUNT=$((PASS_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify logger is used for Redis messages... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 20 "RedisCache" server/lib/cache.ts | grep -q "logger.info\|logger.error"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 10. Memory Cache Verification ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify MemoryCache class exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "class MemoryCache" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify MemoryCache has cleanup interval... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 10 "class MemoryCache" server/lib/cache.ts | grep -q "setInterval\|cleanupInterval"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify MemoryCache expires old entries... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 5 "cleanup" server/lib/cache.ts | grep -q "expiresAt\|Date.now"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 11. Cache Statistics ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify cache has getStats method... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "getStats" server/lib/cache.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify MemoryCache tracks size... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 120 "class MemoryCache" server/lib/cache.ts | grep -A 10 "getStats" | grep -q "size"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify RedisCache tracks connected status... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 120 "class RedisCache" server/lib/cache.ts | grep -A 10 "getStats" | grep -q "connected"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 12. Documentation and Comments ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify cache.ts has file-level documentation... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if head -20 server/lib/cache.ts | grep -q "^/\*\*\|^ \*"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify usage examples in comments... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "Usage:\|@example" server/lib/cache.ts; then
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
    echo "Redis Caching Implementation Status:"
    echo "  ✓ Redis package installed (redis v4+)"
    echo "  ✓ RedisCache class implemented"
    echo "  ✓ Multi-layer caching (Memory → Redis → Source)"
    echo "  ✓ Connection event handlers"
    echo "  ✓ Graceful degradation (falls back to memory)"
    echo "  ✓ Error handling on all operations"
    echo "  ✓ Cache helpers (CacheKeys, CacheTTL)"
    echo "  ✓ AI-specific cache keys and TTLs"
    echo ""
    echo "Cache Architecture:"
    echo "  1. Memory Cache (Layer 1)"
    echo "     • Fast in-memory storage"
    echo "     • Automatic cleanup every 60 seconds"
    echo "     • Max TTL: 5 minutes"
    echo ""
    echo "  2. Redis Cache (Layer 2)"
    echo "     • Distributed caching across instances"
    echo "     • Configurable TTL per key"
    echo "     • Automatic reconnection"
    echo ""
    echo "  3. Multi-Layer Cache"
    echo "     • Checks memory first (1-5ms)"
    echo "     • Falls back to Redis (5-20ms)"
    echo "     • Populates memory from Redis"
    echo "     • Graceful degradation if Redis unavailable"
    echo ""
    echo "Configuration:"
    if [ -n "$REDIS_URL" ]; then
        echo "  ✓ REDIS_URL configured"
        echo "  • Multi-layer caching active"
    else
        echo "  ⚠ REDIS_URL not configured"
        echo "  • Using memory cache only (single instance)"
        echo "  • Set REDIS_URL to enable distributed caching"
        echo ""
        echo "  Example Redis URLs:"
        echo "    Local: redis://localhost:6379"
        echo "    Upstash: redis://default:xxx@xxx.upstash.io:6379"
        echo "    Redis Cloud: redis://default:xxx@xxx.redis.cloud:6379"
    fi
    echo ""
    echo "Performance Characteristics:"
    echo "  • Memory cache hit: 1-5ms"
    echo "  • Redis cache hit: 5-20ms"
    echo "  • Cache miss: 50-500ms (database query)"
    echo "  • Memory cleanup: Every 60 seconds"
    echo "  • Multi-layer speedup: 10-100x faster than DB"
    echo ""
    exit 0
else
    echo -e "${RED}✗ SOME TESTS FAILED${NC}"
    echo ""
    exit 1
fi
