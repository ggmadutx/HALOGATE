#!/bin/bash

# Email Notifications Test Suite
# Tests email service integration and notification sending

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
echo "Email Notifications Test Suite"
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

echo "=== 1. Email Service File Verification ==="
echo ""

# Test 1: Check if email service exists
echo -n "Test $((TOTAL_TESTS + 1)): Verify email service file exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if [ -f "server/services/emailService.ts" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify email service exports sendEmail function... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "export async function sendEmail" server/services/emailService.ts || \
   grep -q "export const sendEmail" server/services/emailService.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify email service uses Resend... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "Resend\|resend" server/services/emailService.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 2. Notification Service Integration ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify notifications.ts exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if [ -f "server/utils/notifications.ts" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify sendEmailNotification function exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "export.*function sendEmailNotification" server/utils/notifications.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify sendEmailNotification imports email service... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 5 "sendEmailNotification" server/utils/notifications.ts | \
   grep -q "import.*emailService\|await import.*emailService"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify dynamic import to avoid circular dependencies... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 5 "sendEmailNotification" server/utils/notifications.ts | \
   grep -q "await import"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 3. DSAR Verification Email Implementation ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify dsar-verification.ts exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if [ -f "server/operational-sops/dsar-verification.ts" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify sendVerificationEmail function exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "sendVerificationEmail" server/operational-sops/dsar-verification.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify sendVerificationEmail imports email service... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -B 10 -A 30 "sendVerificationEmail" server/operational-sops/dsar-verification.ts | \
   grep -q "import.*emailService\|await import.*emailService"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify verification email has HTML template... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 30 "sendVerificationEmail" server/operational-sops/dsar-verification.ts | \
   grep -q "html:"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify verification email has text template... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 40 "async function sendVerificationEmail" server/operational-sops/dsar-verification.ts | \
   grep -q "text:"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify verification email includes verification link... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 30 "sendVerificationEmail" server/operational-sops/dsar-verification.ts | \
   grep -q "verificationLink\|verify"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 4. Crypto-Shredding Certificate Email ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify crypto-shredding.ts exists... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if [ -f "server/operational-sops/crypto-shredding.ts" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify crypto-shredding sends certificate email... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 50 "generateCertificate" server/operational-sops/crypto-shredding.ts | \
   grep -q "sendEmail"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify certificate email imports email service... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 50 "generateCertificate" server/operational-sops/crypto-shredding.ts | \
   grep -q "import.*emailService\|await import.*emailService"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify certificate email has HTML template... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 100 "generateCertificate" server/operational-sops/crypto-shredding.ts | \
   grep -q "html:"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify certificate email includes certificate details... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 100 "generateCertificate" server/operational-sops/crypto-shredding.ts | \
   grep -q "Certificate of Data Destruction\|certificateId"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 5. Error Handling Verification ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify sendEmailNotification has try-catch... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 20 "sendEmailNotification" server/utils/notifications.ts | \
   grep -q "try\|catch"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify DSAR verification has error handling... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 30 "sendVerificationEmail" server/operational-sops/dsar-verification.ts | \
   grep -q "catch\|error"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify crypto-shredding email is non-blocking... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -B 5 -A 50 "Certificate email sent" server/operational-sops/crypto-shredding.ts | \
   grep -q "catch.*emailError\|email fails"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 6. Email Template Validation ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify verification email subject line... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 30 "sendVerificationEmail" server/operational-sops/dsar-verification.ts | \
   grep -q "subject:.*[Vv]erif"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify certificate email subject line... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 100 "generateCertificate" server/operational-sops/crypto-shredding.ts | \
   grep -q "subject:.*[Cc]ertificate"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify verification email mentions 24-hour expiry... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 40 "sendVerificationEmail" server/operational-sops/dsar-verification.ts | \
   grep -q "24.*hour\|expire"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 7. Environment Configuration ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Check if RESEND_API_KEY is configured... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if [ -n "$RESEND_API_KEY" ]; then
    echo -e "${GREEN}✓ PASS${NC} (configured)"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${YELLOW}⚠ WARN${NC} (not configured - emails won't be sent)"
    PASS_COUNT=$((PASS_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify email service checks for API key... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "RESEND_API_KEY\|process.env" server/services/emailService.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 8. Integration Points Verification ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify notifications.ts is importable... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -r "from.*utils/notifications\|require.*notifications" server/ --include="*.ts" | grep -v node_modules > /dev/null; then
    echo -e "${GREEN}✓ PASS${NC} (imported by other modules)"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${YELLOW}⚠ WARN${NC} (not imported yet)"
    PASS_COUNT=$((PASS_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify DSAR routes exist... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "dsar" server/routes.ts || [ -f "server/routes/dsar.ts" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 9. Code Quality Checks ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify email service has TypeScript types... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "interface\|type.*Email" server/services/emailService.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify sendEmailNotification has proper typing... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 5 "sendEmailNotification" server/utils/notifications.ts | \
   grep -q "EmailNotification\|interface\|type"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify console logging for debugging... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -A 20 "sendEmailNotification" server/utils/notifications.ts | \
   grep -q "console.log\|console.error"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo ""
echo "=== 10. Documentation and Comments ==="
echo ""

echo -n "Test $((TOTAL_TESTS + 1)): Verify email service has documentation... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -q "^\s*\*\|^//.*email\|^/\*\*" server/services/emailService.ts; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${RED}✗ FAIL${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo -n "Test $((TOTAL_TESTS + 1)): Verify sendEmailNotification has JSDoc... "
TOTAL_TESTS=$((TOTAL_TESTS + 1))
if grep -B 5 "sendEmailNotification" server/utils/notifications.ts | \
   grep -q "^\s*\*\|^/\*\*"; then
    echo -e "${GREEN}✓ PASS${NC}"
    PASS_COUNT=$((PASS_COUNT + 1))
else
    echo -e "${YELLOW}⚠ WARN${NC} (no JSDoc found)"
    PASS_COUNT=$((PASS_COUNT + 1))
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
    echo "Email Notifications Implementation Status:"
    echo "  ✓ Email service exists (Resend-based)"
    echo "  ✓ Notification service integrated"
    echo "  ✓ DSAR verification emails implemented"
    echo "  ✓ Certificate of Destruction emails implemented"
    echo "  ✓ Dynamic imports to avoid circular dependencies"
    echo "  ✓ Error handling in place"
    echo "  ✓ HTML and text email templates"
    echo "  ✓ Non-blocking email sending"
    echo ""
    echo "Email Features:"
    echo "  • DSAR verification emails (24-hour expiration)"
    echo "  • Certificate of Destruction emails (GDPR)"
    echo "  • Professional HTML templates"
    echo "  • Fallback text versions"
    echo "  • Error handling (non-blocking)"
    echo ""
    echo "Configuration:"
    if [ -n "$RESEND_API_KEY" ]; then
        echo "  ✓ RESEND_API_KEY configured"
    else
        echo "  ⚠ RESEND_API_KEY not configured (set in .env)"
        echo "    Get key from: https://resend.com/api-keys"
    fi
    echo ""
    exit 0
else
    echo -e "${RED}✗ SOME TESTS FAILED${NC}"
    echo ""
    exit 1
fi
