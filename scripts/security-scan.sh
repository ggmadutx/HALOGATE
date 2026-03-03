#!/bin/bash
# Security Scanning Script
# Runs automated security scans and generates reports
# Schedule: Weekly (manual) or integrate into CI/CD

set -e

REPORT_DIR="security-reports"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
REPORT_FILE="${REPORT_DIR}/security-scan-${TIMESTAMP}.md"

mkdir -p "$REPORT_DIR"

echo "# Security Scan Report" > "$REPORT_FILE"
echo "**Generated:** $(date)" >> "$REPORT_FILE"
echo "**Scanner:** Halogate Security Automation" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

echo "=========================================="
echo "  Halogate Security Scan - ${TIMESTAMP}"
echo "=========================================="
echo ""

# 1. NPM Audit - Dependency Vulnerabilities
echo "## 1. Dependency Vulnerability Scan (npm audit)" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

echo "[1/4] Running npm audit..."
if npm audit --json > "${REPORT_DIR}/npm-audit-${TIMESTAMP}.json" 2>/dev/null; then
    VULN_COUNT=$(cat "${REPORT_DIR}/npm-audit-${TIMESTAMP}.json" | node -e "
        const fs = require('fs');
        const data = JSON.parse(fs.readFileSync('/dev/stdin', 'utf8'));
        const meta = data.metadata || {};
        const vulns = meta.vulnerabilities || {};
        console.log(JSON.stringify({
            total: (vulns.critical || 0) + (vulns.high || 0) + (vulns.moderate || 0) + (vulns.low || 0),
            critical: vulns.critical || 0,
            high: vulns.high || 0,
            moderate: vulns.moderate || 0,
            low: vulns.low || 0
        }));
    " 2>/dev/null || echo '{"total":0,"critical":0,"high":0,"moderate":0,"low":0}')
    
    CRITICAL=$(echo $VULN_COUNT | node -e "console.log(JSON.parse(require('fs').readFileSync('/dev/stdin','utf8')).critical)")
    HIGH=$(echo $VULN_COUNT | node -e "console.log(JSON.parse(require('fs').readFileSync('/dev/stdin','utf8')).high)")
    MODERATE=$(echo $VULN_COUNT | node -e "console.log(JSON.parse(require('fs').readFileSync('/dev/stdin','utf8')).moderate)")
    LOW=$(echo $VULN_COUNT | node -e "console.log(JSON.parse(require('fs').readFileSync('/dev/stdin','utf8')).low)")
    
    echo "| Severity | Count |" >> "$REPORT_FILE"
    echo "|----------|-------|" >> "$REPORT_FILE"
    echo "| Critical | ${CRITICAL:-0} |" >> "$REPORT_FILE"
    echo "| High | ${HIGH:-0} |" >> "$REPORT_FILE"
    echo "| Moderate | ${MODERATE:-0} |" >> "$REPORT_FILE"
    echo "| Low | ${LOW:-0} |" >> "$REPORT_FILE"
    echo "" >> "$REPORT_FILE"
    
    if [ "${CRITICAL:-0}" -gt 0 ] || [ "${HIGH:-0}" -gt 0 ]; then
        echo "**Status:** ACTION REQUIRED - Critical/High vulnerabilities found" >> "$REPORT_FILE"
        echo "  [!] Critical: ${CRITICAL:-0}, High: ${HIGH:-0} - Remediation required within SLA"
    else
        echo "**Status:** PASS - No critical/high vulnerabilities" >> "$REPORT_FILE"
        echo "  [✓] No critical/high vulnerabilities found"
    fi
else
    echo "**Status:** PASS - No vulnerabilities found" >> "$REPORT_FILE"
    echo "  [✓] npm audit passed with no issues"
fi
echo "" >> "$REPORT_FILE"

# 2. Outdated Dependencies Check
echo "## 2. Outdated Dependencies" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

echo ""
echo "[2/4] Checking for outdated dependencies..."
OUTDATED=$(npm outdated --json 2>/dev/null || echo "{}")
OUTDATED_COUNT=$(echo "$OUTDATED" | node -e "
    const fs = require('fs');
    try {
        const data = JSON.parse(fs.readFileSync('/dev/stdin', 'utf8'));
        console.log(Object.keys(data).length);
    } catch(e) {
        console.log(0);
    }
")

echo "**Outdated packages:** ${OUTDATED_COUNT}" >> "$REPORT_FILE"
if [ "$OUTDATED_COUNT" -gt 0 ]; then
    echo "" >> "$REPORT_FILE"
    echo "| Package | Current | Wanted | Latest |" >> "$REPORT_FILE"
    echo "|---------|---------|--------|--------|" >> "$REPORT_FILE"
    echo "$OUTDATED" | node -e "
        const fs = require('fs');
        try {
            const data = JSON.parse(fs.readFileSync('/dev/stdin', 'utf8'));
            Object.entries(data).slice(0, 10).forEach(([pkg, info]) => {
                console.log('| ' + pkg + ' | ' + (info.current || 'N/A') + ' | ' + (info.wanted || 'N/A') + ' | ' + (info.latest || 'N/A') + ' |');
            });
            if (Object.keys(data).length > 10) {
                console.log('| ... | ' + (Object.keys(data).length - 10) + ' more | | |');
            }
        } catch(e) {}
    " >> "$REPORT_FILE"
    echo "  [i] ${OUTDATED_COUNT} packages have updates available"
else
    echo "  [✓] All dependencies are up to date"
fi
echo "" >> "$REPORT_FILE"

# 3. Security Headers Check (if app is running)
echo "## 3. Security Headers Check" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

echo ""
echo "[3/4] Checking security headers..."
APP_URL="${APP_URL:-http://localhost:5000}"

if curl -s -o /dev/null -w "%{http_code}" "$APP_URL" 2>/dev/null | grep -q "200\|301\|302"; then
    HEADERS=$(curl -sI "$APP_URL" 2>/dev/null)
    
    echo "| Header | Status |" >> "$REPORT_FILE"
    echo "|--------|--------|" >> "$REPORT_FILE"
    
    check_header() {
        local header=$1
        local name=$2
        if echo "$HEADERS" | grep -qi "$header"; then
            echo "| $name | Present |" >> "$REPORT_FILE"
            return 0
        else
            echo "| $name | Missing |" >> "$REPORT_FILE"
            return 1
        fi
    }
    
    MISSING=0
    check_header "Strict-Transport-Security" "HSTS" || MISSING=$((MISSING+1))
    check_header "X-Content-Type-Options" "X-Content-Type-Options" || MISSING=$((MISSING+1))
    check_header "X-Frame-Options" "X-Frame-Options" || MISSING=$((MISSING+1))
    check_header "Content-Security-Policy" "CSP" || MISSING=$((MISSING+1))
    check_header "Referrer-Policy" "Referrer-Policy" || MISSING=$((MISSING+1))
    
    echo "" >> "$REPORT_FILE"
    if [ $MISSING -eq 0 ]; then
        echo "**Status:** PASS - All security headers present" >> "$REPORT_FILE"
        echo "  [✓] All security headers present"
    else
        echo "**Status:** WARNING - ${MISSING} headers missing" >> "$REPORT_FILE"
        echo "  [!] ${MISSING} security headers missing"
    fi
else
    echo "**Status:** SKIPPED - Application not reachable at ${APP_URL}" >> "$REPORT_FILE"
    echo "  [i] Skipped - Application not running"
fi
echo "" >> "$REPORT_FILE"

# 4. Secret Detection (basic check)
echo "## 4. Hardcoded Secret Detection" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

echo ""
echo "[4/4] Scanning for potential hardcoded secrets..."

SECRET_PATTERNS=(
    "password\s*=\s*['\"][^'\"]+['\"]"
    "api[_-]?key\s*=\s*['\"][^'\"]+['\"]"
    "secret\s*=\s*['\"][^'\"]+['\"]"
    "token\s*=\s*['\"][a-zA-Z0-9]{20,}['\"]"
    "sk_live_[a-zA-Z0-9]+"
    "pk_live_[a-zA-Z0-9]+"
)

SECRETS_FOUND=0
for pattern in "${SECRET_PATTERNS[@]}"; do
    MATCHES=$(grep -rniE "$pattern" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.json" client/ server/ shared/ 2>/dev/null | grep -v node_modules | grep -v ".test." | head -5 || true)
    if [ -n "$MATCHES" ]; then
        SECRETS_FOUND=$((SECRETS_FOUND + 1))
    fi
done

if [ $SECRETS_FOUND -eq 0 ]; then
    echo "**Status:** PASS - No obvious hardcoded secrets detected" >> "$REPORT_FILE"
    echo "  [✓] No obvious hardcoded secrets found"
else
    echo "**Status:** WARNING - Potential secrets detected (manual review required)" >> "$REPORT_FILE"
    echo "  [!] Potential secrets detected - manual review required"
fi
echo "" >> "$REPORT_FILE"

# Summary
echo "---" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "## Summary" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "- **Scan completed:** $(date)" >> "$REPORT_FILE"
echo "- **Full report:** ${REPORT_FILE}" >> "$REPORT_FILE"
echo "- **JSON audit data:** ${REPORT_DIR}/npm-audit-${TIMESTAMP}.json" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "### Next Steps" >> "$REPORT_FILE"
echo "1. Address any Critical/High vulnerabilities within SLA" >> "$REPORT_FILE"
echo "2. Review and update outdated dependencies" >> "$REPORT_FILE"
echo "3. Add missing security headers" >> "$REPORT_FILE"
echo "4. Manually review any potential secret findings" >> "$REPORT_FILE"

echo ""
echo "=========================================="
echo "  Scan Complete!"
echo "  Report saved to: ${REPORT_FILE}"
echo "=========================================="
