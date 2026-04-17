#!/bin/bash

# Test Verification Services Integration
# Tests SMS, KYC, and PagerDuty integrations

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Function to print test header
print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

# Function to print test result
print_test() {
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    if [ $1 -eq 0 ]; then
        PASSED_TESTS=$((PASSED_TESTS + 1))
        echo -e "${GREEN}✓${NC} Test $TOTAL_TESTS: $2"
    else
        FAILED_TESTS=$((FAILED_TESTS + 1))
        echo -e "${RED}✗${NC} Test $TOTAL_TESTS: $2"
    fi
}

# Function to check if file exists
check_file_exists() {
    if [ -f "$1" ]; then
        print_test 0 "File exists: $1"
        return 0
    else
        print_test 1 "File exists: $1"
        return 1
    fi
}

# Function to check if pattern exists in file
check_pattern() {
    if grep -q "$2" "$1"; then
        print_test 0 "$3"
        return 0
    else
        print_test 1 "$3"
        return 1
    fi
}

# Function to check pattern with context
check_pattern_context() {
    if grep -A $2 "$3" "$1" | grep -q "$4"; then
        print_test 0 "$5"
        return 0
    else
        print_test 1 "$5"
        return 1
    fi
}

# Start testing
print_header "VERIFICATION SERVICES INTEGRATION TEST SUITE"

# ==================== SMS SERVICE TESTS ====================
print_header "1. SMS SERVICE (Twilio) TESTS"

# Test 1: Check SMS service file exists
check_file_exists "server/services/smsService.ts"

# Test 2: Check Twilio import
check_pattern "server/services/smsService.ts" "import twilio from 'twilio'" \
    "Verify Twilio package is imported"

# Test 3: Check SMS service class exists
check_pattern "server/services/smsService.ts" "class SMSService" \
    "Verify SMSService class is defined"

# Test 4: Check Twilio client initialization
check_pattern_context "server/services/smsService.ts" 10 "constructor()" "this.client = twilio" \
    "Verify Twilio client is initialized in constructor"

# Test 5: Check environment variable configuration
check_pattern "server/services/smsService.ts" "TWILIO_ACCOUNT_SID" \
    "Verify TWILIO_ACCOUNT_SID is used"

# Test 6: Check sendSMS method exists
check_pattern "server/services/smsService.ts" "async sendSMS" \
    "Verify sendSMS method is defined"

# Test 7: Check sendVerificationCode method exists
check_pattern "server/services/smsService.ts" "async sendVerificationCode" \
    "Verify sendVerificationCode method is defined"

# Test 8: Check verifyCode method exists
check_pattern "server/services/smsService.ts" "verifyCode" \
    "Verify verifyCode method is defined"

# Test 9: Check code generation
check_pattern "server/services/smsService.ts" "generateVerificationCode" \
    "Verify verification code generation is implemented"

# Test 10: Check 6-digit code format
check_pattern_context "server/services/smsService.ts" 5 "generateVerificationCode" "100000.*900000" \
    "Verify 6-digit code format (100000-999999)"

# Test 11: Check code expiration (10 minutes)
check_pattern "server/services/smsService.ts" "10 \* 60 \* 1000" \
    "Verify 10-minute code expiration"

# Test 12: Check SMS message formatting
check_pattern "server/services/smsService.ts" "Your verification code is:" \
    "Verify SMS message includes verification code"

# Test 13: Check phone number formatting
check_pattern_context "server/services/smsService.ts" 5 "formattedTo" "startsWith('+')" \
    "Verify phone number formatting (+ prefix)"

# Test 14: Check error handling in sendSMS
check_pattern_context "server/services/smsService.ts" 10 "async sendSMS" "catch.*error" \
    "Verify error handling in sendSMS"

# Test 15: Check singleton export
check_pattern "server/services/smsService.ts" "export const smsService = new SMSService()" \
    "Verify singleton instance is exported"

# Test 16: Check cleanup interval
check_pattern "server/services/smsService.ts" "setInterval.*cleanupExpiredCodes" \
    "Verify periodic cleanup of expired codes"

# ==================== KYC SERVICE TESTS ====================
print_header "2. KYC SERVICE (Onfido/Jumio) TESTS"

# Test 17: Check KYC service file exists
check_file_exists "server/services/kycService.ts"

# Test 18: Check axios import (for API calls)
check_pattern "server/services/kycService.ts" "import axios from 'axios'" \
    "Verify axios is imported for API calls"

# Test 19: Check KYC service class exists
check_pattern "server/services/kycService.ts" "class KYCService" \
    "Verify KYCService class is defined"

# Test 20: Check provider type definition
check_pattern "server/services/kycService.ts" "type KYCProvider" \
    "Verify KYCProvider type is defined"

# Test 21: Check Onfido support
check_pattern "server/services/kycService.ts" "'onfido'" \
    "Verify Onfido provider is supported"

# Test 22: Check Jumio support
check_pattern "server/services/kycService.ts" "'jumio'" \
    "Verify Jumio provider is supported"

# Test 23: Check createVerificationSession method
check_pattern "server/services/kycService.ts" "async createVerificationSession" \
    "Verify createVerificationSession method is defined"

# Test 24: Check checkLivenessSession method
check_pattern "server/services/kycService.ts" "async checkLivenessSession" \
    "Verify checkLivenessSession method is defined"

# Test 25: Check verifyDocument method
check_pattern "server/services/kycService.ts" "async verifyDocument" \
    "Verify verifyDocument method is defined"

# Test 26: Check getCheckStatus method
check_pattern "server/services/kycService.ts" "async getCheckStatus" \
    "Verify getCheckStatus method is defined"

# Test 27: Check Onfido API implementation
check_pattern "server/services/kycService.ts" "createOnfidoSession" \
    "Verify Onfido API implementation exists"

# Test 28: Check Jumio API implementation
check_pattern "server/services/kycService.ts" "createJumioSession" \
    "Verify Jumio API implementation exists"

# Test 29: Check match score threshold
check_pattern "server/services/kycService.ts" "matchScore" \
    "Verify match score is checked for liveness"

# Test 30: Check mock implementation fallback
check_pattern "server/services/kycService.ts" "mockCreateSession" \
    "Verify mock implementation exists for testing"

# Test 31: Check environment variable configuration
check_pattern "server/services/kycService.ts" "ONFIDO_API_KEY\|JUMIO_API_KEY" \
    "Verify API key environment variables are used"

# Test 32: Check singleton export
check_pattern "server/services/kycService.ts" "export const kycService = new KYCService()" \
    "Verify singleton instance is exported"

# ==================== PAGERDUTY SERVICE TESTS ====================
print_header "3. PAGERDUTY SERVICE TESTS"

# Test 33: Check PagerDuty service file exists
check_file_exists "server/services/pagerDutyService.ts"

# Test 34: Check axios import
check_pattern "server/services/pagerDutyService.ts" "import axios from 'axios'" \
    "Verify axios is imported"

# Test 35: Check PagerDuty service class exists
check_pattern "server/services/pagerDutyService.ts" "class PagerDutyService" \
    "Verify PagerDutyService class is defined"

# Test 36: Check API URL configuration
check_pattern "server/services/pagerDutyService.ts" "events.pagerduty.com" \
    "Verify PagerDuty Events API URL is configured"

# Test 37: Check triggerAlert method
check_pattern "server/services/pagerDutyService.ts" "async triggerAlert" \
    "Verify triggerAlert method is defined"

# Test 38: Check acknowledgeAlert method
check_pattern "server/services/pagerDutyService.ts" "async acknowledgeAlert" \
    "Verify acknowledgeAlert method is defined"

# Test 39: Check resolveAlert method
check_pattern "server/services/pagerDutyService.ts" "async resolveAlert" \
    "Verify resolveAlert method is defined"

# Test 40: Check severity levels
check_pattern "server/services/pagerDutyService.ts" "critical.*error.*warning.*info" \
    "Verify all severity levels are supported"

# Test 41: Check triggerCriticalAlert method
check_pattern "server/services/pagerDutyService.ts" "async triggerCriticalAlert" \
    "Verify triggerCriticalAlert convenience method exists"

# Test 42: Check triggerAIQualityAlert method
check_pattern "server/services/pagerDutyService.ts" "async triggerAIQualityAlert" \
    "Verify triggerAIQualityAlert method exists"

# Test 43: Check triggerSecurityAlert method
check_pattern "server/services/pagerDutyService.ts" "async triggerSecurityAlert" \
    "Verify triggerSecurityAlert method exists"

# Test 44: Check testConnection method
check_pattern "server/services/pagerDutyService.ts" "async testConnection" \
    "Verify testConnection method exists"

# Test 45: Check environment variable configuration
check_pattern "server/services/pagerDutyService.ts" "PAGERDUTY_INTEGRATION_KEY\|PAGERDUTY_ROUTING_KEY" \
    "Verify PagerDuty keys are configured"

# Test 46: Check singleton export
check_pattern "server/services/pagerDutyService.ts" "export const pagerDutyService = new PagerDutyService()" \
    "Verify singleton instance is exported"

# ==================== DSAR INTEGRATION TESTS ====================
print_header "4. DSAR VERIFICATION INTEGRATION TESTS"

# Test 47: Check SMS integration in DSAR verification
check_pattern "server/operational-sops/dsar-verification.ts" "smsService" \
    "Verify smsService is imported in DSAR verification"

# Test 48: Check sendSMSVerificationCode function exists
check_pattern "server/operational-sops/dsar-verification.ts" "async function sendSMSVerificationCode" \
    "Verify sendSMSVerificationCode function is defined"

# Test 49: Check SMS code verification in verifySMSCode
check_pattern_context "server/operational-sops/dsar-verification.ts" 30 "async function verifySMSCode" "smsService.verifyCode" \
    "Verify SMS code verification uses smsService"

# Test 50: Check KYC integration in DSAR verification
check_pattern "server/operational-sops/dsar-verification.ts" "kycService" \
    "Verify kycService is imported in DSAR verification"

# Test 51: Check KYC liveness check integration
check_pattern_context "server/operational-sops/dsar-verification.ts" 50 "async function verifyVideoLiveness" "kycService.checkLivenessSession" \
    "Verify video liveness uses kycService"

# Test 52: Check match score threshold (85)
check_pattern_context "server/operational-sops/dsar-verification.ts" 50 "verifyVideoLiveness" "matchScore.*85" \
    "Verify 85% minimum match score requirement"

# Test 53: Check graceful fallback when SMS not configured
check_pattern_context "server/operational-sops/dsar-verification.ts" 30 "verifySMSCode" "isEnabled().*fallback" \
    "Verify graceful fallback when SMS service not configured"

# Test 54: Check graceful fallback when KYC not configured
check_pattern_context "server/operational-sops/dsar-verification.ts" 30 "verifyVideoLiveness" "isEnabled().*fallback" \
    "Verify graceful fallback when KYC service not configured"

# ==================== PAGERDUTY INTEGRATION IN QUALITY CHECK ====================
print_header "5. PAGERDUTY INTEGRATION IN QUALITY CHECK TESTS"

# Test 55: Check PagerDuty integration in quality check script
check_pattern "server/scripts/run-daily-quality-check.ts" "pagerDutyService" \
    "Verify pagerDutyService is imported in quality check script"

# Test 56: Check triggerAIQualityAlert is called
check_pattern_context "server/scripts/run-daily-quality-check.ts" 20 "async function sendPagerDutyAlert" "triggerAIQualityAlert" \
    "Verify triggerAIQualityAlert is used for AI quality alerts"

# Test 57: Check alert includes metric details
check_pattern_context "server/scripts/run-daily-quality-check.ts" 20 "triggerAIQualityAlert" "alert.metric.*alert.value.*alert.threshold" \
    "Verify alert includes metric, value, and threshold"

# Test 58: Check configuration check
check_pattern_context "server/scripts/run-daily-quality-check.ts" 10 "sendPagerDutyAlert" "isEnabled()" \
    "Verify PagerDuty configuration is checked"

# ==================== API ROUTES TESTS ====================
print_header "6. API ROUTES TESTS"

# Test 59: Check verification routes file exists
check_file_exists "server/routes/verification.ts"

# Test 60: Check SMS send route
check_pattern "server/routes/verification.ts" "router.post('/sms/send'" \
    "Verify POST /sms/send route exists"

# Test 61: Check SMS verify route
check_pattern "server/routes/verification.ts" "router.post('/sms/verify'" \
    "Verify POST /sms/verify route exists"

# Test 62: Check SMS status route
check_pattern "server/routes/verification.ts" "router.get('/sms/status'" \
    "Verify GET /sms/status route exists"

# Test 63: Check KYC session creation route
check_pattern "server/routes/verification.ts" "router.post('/kyc/session'" \
    "Verify POST /kyc/session route exists"

# Test 64: Check KYC liveness check route
check_pattern "server/routes/verification.ts" "router.get('/kyc/liveness/:sessionId'" \
    "Verify GET /kyc/liveness/:sessionId route exists"

# Test 65: Check KYC document verification route
check_pattern "server/routes/verification.ts" "router.get('/kyc/document/:sessionId'" \
    "Verify GET /kyc/document/:sessionId route exists"

# Test 66: Check KYC status route
check_pattern "server/routes/verification.ts" "router.get('/kyc/status/:checkId'" \
    "Verify GET /kyc/status/:checkId route exists"

# Test 67: Check KYC info route
check_pattern "server/routes/verification.ts" "router.get('/kyc/info'" \
    "Verify GET /kyc/info route exists"

# Test 68: Check PagerDuty alert route
check_pattern "server/routes/verification.ts" "router.post('/pagerduty/alert'" \
    "Verify POST /pagerduty/alert route exists"

# Test 69: Check PagerDuty test route
check_pattern "server/routes/verification.ts" "router.post('/pagerduty/test'" \
    "Verify POST /pagerduty/test route exists"

# Test 70: Check PagerDuty status route
check_pattern "server/routes/verification.ts" "router.get('/pagerduty/status'" \
    "Verify GET /pagerduty/status route exists"

# Test 71: Check health check route
check_pattern "server/routes/verification.ts" "router.get('/health'" \
    "Verify GET /health route exists"

# Test 72: Check Zod validation for SMS send
check_pattern_context "server/routes/verification.ts" 10 "router.post('/sms/send'" "z.object.*phoneNumber" \
    "Verify SMS send route has Zod validation"

# Test 73: Check Zod validation for KYC session
check_pattern_context "server/routes/verification.ts" 10 "router.post('/kyc/session'" "z.object.*applicantId" \
    "Verify KYC session route has Zod validation"

# Test 74: Check error handling in routes
check_pattern "server/routes/verification.ts" "catch.*error" \
    "Verify routes have error handling"

# ==================== ROUTES REGISTRATION TESTS ====================
print_header "7. ROUTES REGISTRATION TESTS"

# Test 75: Check verification router import in routes.ts
check_pattern "server/routes.ts" "import verificationRouter from \"./routes/verification\"" \
    "Verify verificationRouter is imported"

# Test 76: Check verification routes are registered
check_pattern "server/routes.ts" "app.use(\"/api/verification\"" \
    "Verify /api/verification routes are registered"

# Test 77: Check authentication middleware is applied
check_pattern_context "server/routes.ts" 2 "/api/verification" "isAuthenticated" \
    "Verify isAuthenticated middleware is applied"

# ==================== PACKAGE DEPENDENCIES TESTS ====================
print_header "8. PACKAGE DEPENDENCIES TESTS"

# Test 78: Check Twilio package installed
if npm list twilio > /dev/null 2>&1; then
    print_test 0 "Verify Twilio package is installed"
else
    print_test 1 "Verify Twilio package is installed"
fi

# Test 79: Check PagerDuty package installed
if npm list @pagerduty/pdjs > /dev/null 2>&1 || npm list axios > /dev/null 2>&1; then
    print_test 0 "Verify PagerDuty dependencies are installed"
else
    print_test 1 "Verify PagerDuty dependencies are installed"
fi

# Test 80: Check axios package installed (for KYC)
if npm list axios > /dev/null 2>&1; then
    print_test 0 "Verify axios package is installed"
else
    print_test 1 "Verify axios package is installed"
fi

# ==================== TEST SUMMARY ====================
print_header "TEST SUMMARY"

echo -e "Total Tests: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed: ${RED}$FAILED_TESTS${NC}"

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "\n${GREEN}✓ All tests passed!${NC}"
    PASS_RATE=100
else
    PASS_RATE=$((PASSED_TESTS * 100 / TOTAL_TESTS))
    echo -e "\n${YELLOW}⚠ Some tests failed${NC}"
fi

echo -e "Pass Rate: ${BLUE}${PASS_RATE}%${NC}\n"

# Exit with appropriate code
if [ $FAILED_TESTS -eq 0 ]; then
    exit 0
else
    exit 1
fi
