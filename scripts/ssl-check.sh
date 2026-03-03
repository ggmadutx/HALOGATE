#!/bin/bash
# SSL/TLS Configuration Check Script
# Checks certificate status, protocol versions, and cipher suites
# Schedule: Weekly

set -e

DOMAIN="${1:-app.halogate.io}"
REPORT_DIR="security-reports"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
REPORT_FILE="${REPORT_DIR}/ssl-check-${TIMESTAMP}.md"

mkdir -p "$REPORT_DIR"

echo "# SSL/TLS Configuration Check" > "$REPORT_FILE"
echo "**Domain:** ${DOMAIN}" >> "$REPORT_FILE"
echo "**Checked:** $(date)" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

echo "=========================================="
echo "  SSL/TLS Check - ${DOMAIN}"
echo "=========================================="
echo ""

# Check if domain is reachable
if ! timeout 10 bash -c "echo >/dev/tcp/${DOMAIN}/443" 2>/dev/null; then
    echo "## Status: SKIPPED" >> "$REPORT_FILE"
    echo "Domain ${DOMAIN} is not reachable on port 443" >> "$REPORT_FILE"
    echo "[!] Domain ${DOMAIN} not reachable - skipping SSL check"
    echo "    (This is normal for local development)"
    exit 0
fi

echo "[1/4] Checking certificate details..."

# Certificate expiration
CERT_INFO=$(echo | openssl s_client -servername "$DOMAIN" -connect "${DOMAIN}:443" 2>/dev/null | openssl x509 -noout -dates -subject 2>/dev/null || echo "")

if [ -n "$CERT_INFO" ]; then
    EXPIRY=$(echo "$CERT_INFO" | grep "notAfter" | cut -d= -f2)
    EXPIRY_EPOCH=$(date -d "$EXPIRY" +%s 2>/dev/null || echo "0")
    NOW_EPOCH=$(date +%s)
    DAYS_LEFT=$(( (EXPIRY_EPOCH - NOW_EPOCH) / 86400 ))
    
    echo "## Certificate Details" >> "$REPORT_FILE"
    echo "" >> "$REPORT_FILE"
    echo "| Property | Value |" >> "$REPORT_FILE"
    echo "|----------|-------|" >> "$REPORT_FILE"
    echo "| Expiration | ${EXPIRY} |" >> "$REPORT_FILE"
    echo "| Days Until Expiry | ${DAYS_LEFT} |" >> "$REPORT_FILE"
    echo "" >> "$REPORT_FILE"
    
    if [ "$DAYS_LEFT" -lt 7 ]; then
        echo "**Status:** CRITICAL - Certificate expires in ${DAYS_LEFT} days" >> "$REPORT_FILE"
        echo "  [!] CRITICAL: Certificate expires in ${DAYS_LEFT} days!"
    elif [ "$DAYS_LEFT" -lt 30 ]; then
        echo "**Status:** WARNING - Certificate expires in ${DAYS_LEFT} days" >> "$REPORT_FILE"
        echo "  [!] WARNING: Certificate expires in ${DAYS_LEFT} days"
    else
        echo "**Status:** OK - Certificate valid for ${DAYS_LEFT} days" >> "$REPORT_FILE"
        echo "  [✓] Certificate valid for ${DAYS_LEFT} days"
    fi
else
    echo "## Certificate Details" >> "$REPORT_FILE"
    echo "Unable to retrieve certificate information" >> "$REPORT_FILE"
    echo "  [!] Unable to retrieve certificate information"
fi

echo "" >> "$REPORT_FILE"

# Protocol check
echo ""
echo "[2/4] Checking TLS protocol versions..."

echo "## TLS Protocol Support" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "| Protocol | Status |" >> "$REPORT_FILE"
echo "|----------|--------|" >> "$REPORT_FILE"

check_protocol() {
    local proto=$1
    local name=$2
    local expected=$3
    
    if timeout 5 openssl s_client -"$proto" -connect "${DOMAIN}:443" </dev/null 2>/dev/null | grep -q "Cipher is"; then
        if [ "$expected" = "no" ]; then
            echo "| $name | Enabled (Should be disabled) |" >> "$REPORT_FILE"
            return 1
        else
            echo "| $name | Enabled |" >> "$REPORT_FILE"
            return 0
        fi
    else
        if [ "$expected" = "yes" ]; then
            echo "| $name | Disabled (Should be enabled) |" >> "$REPORT_FILE"
            return 1
        else
            echo "| $name | Disabled |" >> "$REPORT_FILE"
            return 0
        fi
    fi
}

PROTOCOL_ISSUES=0
check_protocol "ssl3" "SSLv3" "no" || PROTOCOL_ISSUES=$((PROTOCOL_ISSUES+1))
check_protocol "tls1" "TLS 1.0" "no" || PROTOCOL_ISSUES=$((PROTOCOL_ISSUES+1))
check_protocol "tls1_1" "TLS 1.1" "no" || PROTOCOL_ISSUES=$((PROTOCOL_ISSUES+1))
check_protocol "tls1_2" "TLS 1.2" "yes" || PROTOCOL_ISSUES=$((PROTOCOL_ISSUES+1))
check_protocol "tls1_3" "TLS 1.3" "yes" || true  # TLS 1.3 is preferred but not required

echo "" >> "$REPORT_FILE"
if [ $PROTOCOL_ISSUES -eq 0 ]; then
    echo "**Status:** PASS - Protocol configuration correct" >> "$REPORT_FILE"
    echo "  [✓] Protocol configuration correct"
else
    echo "**Status:** WARNING - ${PROTOCOL_ISSUES} protocol issues" >> "$REPORT_FILE"
    echo "  [!] ${PROTOCOL_ISSUES} protocol configuration issues"
fi

# Cipher suites (basic check)
echo ""
echo "[3/4] Checking cipher strength..."

echo "" >> "$REPORT_FILE"
echo "## Cipher Configuration" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

CIPHER=$(echo | openssl s_client -connect "${DOMAIN}:443" 2>/dev/null | grep "Cipher is" | awk '{print $NF}')
if [ -n "$CIPHER" ]; then
    echo "**Active Cipher:** ${CIPHER}" >> "$REPORT_FILE"
    
    # Check for weak ciphers
    WEAK_CIPHERS=$(echo | openssl s_client -connect "${DOMAIN}:443" -cipher 'NULL:EXPORT:LOW:DES:RC4:MD5:PSK:SRP:CAMELLIA:SEED' 2>&1 | grep -c "handshake failure" || true)
    
    if [ "$WEAK_CIPHERS" -eq 0 ]; then
        echo "**Weak Ciphers:** Potentially enabled (manual review needed)" >> "$REPORT_FILE"
        echo "  [!] Weak ciphers may be enabled"
    else
        echo "**Weak Ciphers:** Disabled" >> "$REPORT_FILE"
        echo "  [✓] Weak ciphers disabled"
    fi
else
    echo "Unable to determine active cipher" >> "$REPORT_FILE"
fi

# HSTS check
echo ""
echo "[4/4] Checking HSTS header..."

echo "" >> "$REPORT_FILE"
echo "## HSTS Configuration" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

HSTS=$(curl -sI "https://${DOMAIN}" 2>/dev/null | grep -i "strict-transport-security" || echo "")
if [ -n "$HSTS" ]; then
    echo "**HSTS Header:** Present" >> "$REPORT_FILE"
    echo "**Value:** ${HSTS}" >> "$REPORT_FILE"
    echo "  [✓] HSTS header present"
else
    echo "**HSTS Header:** Missing" >> "$REPORT_FILE"
    echo "  [!] HSTS header missing"
fi

echo "" >> "$REPORT_FILE"
echo "---" >> "$REPORT_FILE"
echo "Report saved to: ${REPORT_FILE}" >> "$REPORT_FILE"

echo ""
echo "=========================================="
echo "  SSL Check Complete!"
echo "  Report saved to: ${REPORT_FILE}"
echo "=========================================="
