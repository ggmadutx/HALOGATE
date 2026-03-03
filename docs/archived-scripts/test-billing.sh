#!/bin/bash

# Billing Integration Test Script
# Tests the BitPay billing system endpoints

set -e

BASE_URL="http://localhost:5000"
echo "🧪 Testing Billing Integration"
echo "================================"
echo ""

# Check if server is running
echo "1️⃣ Checking if server is running..."
if ! curl -s "${BASE_URL}/api/health" > /dev/null 2>&1; then
    echo "❌ Server is not running at ${BASE_URL}"
    echo "   Please start the server with: npm run dev"
    exit 1
fi
echo "✅ Server is running"
echo ""

# Test 1: Check billing routes are mounted
echo "2️⃣ Testing billing routes are mounted..."
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/api/billing/account")
if [ "$RESPONSE" == "401" ] || [ "$RESPONSE" == "403" ]; then
    echo "✅ Billing routes are mounted (authentication required as expected)"
elif [ "$RESPONSE" == "404" ]; then
    echo "❌ Billing routes NOT found (404)"
    exit 1
else
    echo "✅ Billing routes are mounted (status: $RESPONSE)"
fi
echo ""

# Test 2: Check if billing schema is exported
echo "3️⃣ Verifying billing schema exports..."
if grep -q "export \* from './schema-billing'" shared/schema.ts; then
    echo "✅ Billing schema is exported from shared/schema.ts"
else
    echo "❌ Billing schema export not found"
    exit 1
fi
echo ""

# Test 3: Check if billing routes are imported
echo "4️⃣ Verifying billing routes are imported..."
if grep -q "import billingRoutes from" server/routes.ts && grep -q "app.use(\"/api/billing\", billingRoutes)" server/routes.ts; then
    echo "✅ Billing routes are imported and mounted in server/routes.ts"
else
    echo "❌ Billing routes import/mount not found"
    exit 1
fi
echo ""

# Test 4: Check environment variables
echo "5️⃣ Checking environment variables..."
if [ -z "$BITPAY_API_KEY" ]; then
    echo "⚠️  BITPAY_API_KEY not set (expected for development)"
else
    echo "✅ BITPAY_API_KEY is set"
fi

if [ -z "$COMPANY_COUNTRY" ]; then
    echo "⚠️  COMPANY_COUNTRY not set (expected for development)"
else
    echo "✅ COMPANY_COUNTRY is set: $COMPANY_COUNTRY"
fi

if [ -z "$BITPAY_ENVIRONMENT" ]; then
    echo "⚠️  BITPAY_ENVIRONMENT not set (expected for development)"
else
    echo "✅ BITPAY_ENVIRONMENT is set: $BITPAY_ENVIRONMENT"
fi
echo ""

# Test 5: Check xml2js dependency
echo "6️⃣ Verifying xml2js dependency..."
if grep -q "\"xml2js\"" package.json; then
    echo "✅ xml2js dependency is installed"
else
    echo "❌ xml2js dependency not found in package.json"
    exit 1
fi
echo ""

# Test 6: Check if billing files exist
echo "7️⃣ Checking billing system files..."
FILES=(
    "shared/schema-billing.ts"
    "server/services/vatValidationService.ts"
    "server/services/bitpayService.ts"
    "server/routes/billing.ts"
    "db/migrations/005_add_billing_system.sql"
)

for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        exit 1
    fi
done
echo ""

# Summary
echo "================================"
echo "✅ Billing Integration Test: PASSED"
echo "================================"
echo ""
echo "📋 Next Steps:"
echo "   1. Run migration: psql \$DATABASE_URL -f db/migrations/005_add_billing_system.sql"
echo "   2. Get BitPay test API key: https://test.bitpay.com/dashboard/signup"
echo "   3. Update .env with your BitPay test API key"
echo "   4. Test endpoints with authentication token"
echo ""
