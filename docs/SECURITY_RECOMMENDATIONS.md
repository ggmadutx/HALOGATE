# Security Hardening Recommendations

## Immediate Actions (Before Customer Onboarding)

### 1. Rotate Encryption Keys ⚠️ HIGH PRIORITY

**Action Required:**
Generate a new FILE_ENCRYPTION_KEY before production launch:

```bash
# Generate new encryption key
openssl rand -hex 32

# Update .env file (DO NOT commit to git)
FILE_ENCRYPTION_KEY=<newly-generated-key>
```

**Why:** The current key should be rotated as a security best practice before production use.

**Impact:** Medium - Requires re-encryption of existing encrypted data (if any).

---

### 2. Verify Environment Variables in Production

**Checklist:**
- [ ] `SESSION_SECRET` is a strong random value (min 32 chars)
- [ ] `DATABASE_URL` uses SSL connection (`?sslmode=require`)
- [ ] `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` are set
- [ ] `EVENT_BUS_SECRET` is a strong random value
- [ ] `OPENAI_API_KEY` is valid (if using AI features)
- [ ] `NODE_ENV=production` in production
- [ ] `FRONTEND_URL` is set correctly for CORS

**Generate strong secrets:**
```bash
# Session secret (64 chars)
openssl rand -base64 48

# Event bus secret (64 chars)
openssl rand -base64 48
```

---

### 3. Enable HTTPS and HSTS in Production

**Current Status:** HSTS headers are already configured but only enabled in production mode.

**Action Required:**
- Ensure application runs behind HTTPS load balancer/proxy
- Verify `NODE_ENV=production` is set
- Test HSTS headers are present

**Verification:**
```bash
curl -I https://yourdomain.com | grep -i strict-transport-security
# Should return: Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

---

## Recommended Improvements (Within 30 Days)

### 4. Implement Global Error Sanitization

**Current State:** Error handling is generally secure but could be standardized.

**Recommendation:** Add global error sanitization middleware:

```typescript
// server/middleware/errorHandler.ts
export function sanitizeErrors(err: any, req: Request, res: Response, next: NextFunction) {
  // Log full error internally
  logger.error('Request failed', {
    error: err,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: (req as any).user?.id,
    requestId: req.headers['x-request-id'],
  });

  // Return sanitized error to client
  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (process.env.NODE_ENV === 'production') {
    // Never expose stack traces in production
    res.status(statusCode).json({
      error: statusCode >= 500 ? 'Internal Server Error' : message,
      requestId: req.headers['x-request-id'],
      timestamp: new Date().toISOString(),
    });
  } else {
    // Development mode - include more details
    res.status(statusCode).json({
      error: message,
      stack: err.stack,
      requestId: req.headers['x-request-id'],
    });
  }
}

// Apply after all routes
app.use(sanitizeErrors);
```

**Priority:** MEDIUM

---

### 5. Set Up AWS KMS for Production Key Management

**Current State:** Crypto-shredding service has KMS integration ready but may be using demo/mock mode.

**Recommendation:**
1. Create KMS Customer Master Key (CMK) in AWS
2. Set up IAM role with KMS permissions
3. Configure application to use real KMS

```bash
# Create KMS key
aws kms create-key \
  --description "Customer data encryption key" \
  --key-usage ENCRYPT_DECRYPT \
  --origin AWS_KMS

# Create alias
aws kms create-alias \
  --alias-name alias/customer-data-encryption \
  --target-key-id <key-id>
```

**Priority:** HIGH (if handling sensitive PII)

---

### 6. Enable AWS Secrets Manager for Secret Rotation

**Current State:** Secrets are in environment variables (secure but manual rotation).

**Recommendation:** Migrate critical secrets to AWS Secrets Manager:

```typescript
// server/lib/secrets.ts
import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";

const client = new SecretsManagerClient({ region: process.env.AWS_REGION });

export async function getSecret(secretName: string): Promise<string> {
  try {
    const response = await client.send(
      new GetSecretValueCommand({ SecretId: secretName })
    );
    return response.SecretString!;
  } catch (error) {
    console.error(`Failed to retrieve secret ${secretName}:`, error);
    throw error;
  }
}

// Usage
const dbPassword = await getSecret('prod/db/password');
const apiKey = await getSecret('prod/openai/api-key');
```

**Benefits:**
- Automatic secret rotation
- Audit trail for secret access
- Encrypted at rest with KMS
- Fine-grained IAM permissions

**Priority:** MEDIUM

---

### 7. Implement Request ID Tracking

**Current State:** Partially implemented, can be enhanced.

**Recommendation:** Add request ID middleware and propagate through all logs:

```typescript
// server/middleware/requestId.ts
import { nanoid } from 'nanoid';

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  const requestId = req.headers['x-request-id'] as string || nanoid();
  req.headers['x-request-id'] = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
}

// Apply early in middleware chain
app.use(requestIdMiddleware);

// Use in all logs
logger.info('Processing request', {
  requestId: req.headers['x-request-id'],
  path: req.path,
});
```

**Benefits:**
- Trace requests across services
- Easier debugging
- Better customer support (share request ID with users)

**Priority:** LOW

---

## Security Monitoring & Alerting

### 8. Set Up Security Event Monitoring

**Recommendation:** Configure alerts for security events:

```typescript
// server/monitoring/securityAlerts.ts
export const ALERT_THRESHOLDS = {
  FAILED_AUTH_ATTEMPTS: 10, // per hour
  RATE_LIMIT_VIOLATIONS: 100, // per hour
  SQL_INJECTION_ATTEMPTS: 1, // immediate alert
  CSRF_FAILURES: 10, // per hour
  FILE_UPLOAD_REJECTIONS: 50, // per hour
};

export function checkSecurityThresholds() {
  // Check failed auth attempts
  const failedAuthCount = getFailedAuthCount(1); // last 1 hour
  if (failedAuthCount > ALERT_THRESHOLDS.FAILED_AUTH_ATTEMPTS) {
    sendAlert('security', 'High failed authentication rate', {
      count: failedAuthCount,
      threshold: ALERT_THRESHOLDS.FAILED_AUTH_ATTEMPTS,
    });
  }
  
  // Similar checks for other metrics
}

// Run every 5 minutes
setInterval(checkSecurityThresholds, 5 * 60 * 1000);
```

**Priority:** MEDIUM

---

### 9. Enable Sentry in Production

**Current State:** Sentry is integrated but needs production DSN.

**Action Required:**
1. Create Sentry project at https://sentry.io
2. Add DSN to environment variables
3. Verify error reporting

```bash
# .env
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
NODE_ENV=production
```

**Priority:** HIGH - Critical for production monitoring

---

## Continuous Security

### 10. Weekly Security Tasks

Set up automated weekly tasks:

```bash
#!/bin/bash
# scripts/weekly-security-check.sh

echo "=== Weekly Security Check ==="
echo

echo "1. Checking for dependency vulnerabilities..."
npm audit --audit-level=moderate

echo
echo "2. Checking for outdated dependencies..."
npm outdated

echo
echo "3. Checking for security updates..."
npm audit fix --dry-run

echo
echo "4. Checking .env is in .gitignore..."
grep -q "^\.env$" .gitignore && echo "✅ .env excluded" || echo "❌ .env NOT excluded"

echo
echo "=== Security Check Complete ==="
```

**Priority:** MEDIUM

---

### 11. Monthly Penetration Testing

**Recommendation:** Conduct lightweight pen-testing monthly:

**Tools:**
- OWASP ZAP (automated scanning)
- Burp Suite (manual testing)
- SQLMap (SQL injection testing)

**Focus Areas:**
- Authentication bypass attempts
- Authorization flaws
- SQL injection
- XSS vulnerabilities
- CSRF token validation
- Rate limit bypasses

**Priority:** MEDIUM

---

## Database Security

### 12. Enable PostgreSQL SSL

**Current State:** Database connection may not enforce SSL.

**Recommendation:** Enforce SSL connections:

```typescript
// server/db.ts
export const pool = new Pool({ 
  connectionString,
  ssl: process.env.NODE_ENV === 'production' 
    ? { rejectUnauthorized: true } 
    : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});
```

**Priority:** HIGH (for production)

---

### 13. Implement Database Query Monitoring

**Recommendation:** Log slow queries and potential security issues:

```typescript
// server/db.ts
pool.on('connect', (client) => {
  client.on('query', (query) => {
    const startTime = Date.now();
    
    client.on('queryEnd', () => {
      const duration = Date.now() - startTime;
      
      // Log slow queries (> 1 second)
      if (duration > 1000) {
        logger.warn('Slow query detected', {
          query: query.text,
          duration,
        });
      }
    });
  });
});
```

**Priority:** LOW

---

## Backup & Disaster Recovery

### 14. Implement Automated Database Backups

**Recommendation:** Set up automated backups:

```bash
# scripts/backup-database.sh
#!/bin/bash

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/postgres"
BACKUP_FILE="$BACKUP_DIR/backup_$TIMESTAMP.sql.gz"

# Create backup
pg_dump $DATABASE_URL | gzip > $BACKUP_FILE

# Upload to S3
aws s3 cp $BACKUP_FILE s3://your-backup-bucket/database/

# Encrypt backup (optional but recommended)
gpg --encrypt --recipient security@yourdomain.com $BACKUP_FILE

# Keep only last 30 days
find $BACKUP_DIR -type f -mtime +30 -delete

echo "Backup complete: $BACKUP_FILE"
```

**Schedule:** Daily at 2 AM UTC

**Priority:** HIGH

---

### 15. Test Disaster Recovery

**Recommendation:** Conduct quarterly DR tests:

1. Restore database from backup
2. Verify data integrity
3. Test application startup
4. Verify all features work
5. Document recovery time (RTO)
6. Document recovery point (RPO)

**Priority:** MEDIUM

---

## Network Security

### 16. Implement IP Allowlisting for Admin Routes

**Recommendation:** Restrict admin routes to known IPs:

```typescript
// server/middleware/ipAllowlist.ts
const ADMIN_IPS = [
  '1.2.3.4',  // Office IP
  '5.6.7.8',  // VPN IP
];

export function requireAdminIP(req: Request, res: Response, next: NextFunction) {
  const clientIP = req.ip || req.socket.remoteAddress;
  
  if (!ADMIN_IPS.includes(clientIP)) {
    logger.warn('Admin access denied - IP not allowlisted', {
      ip: clientIP,
      path: req.path,
    });
    return res.status(403).json({
      error: 'Access denied',
      message: 'Admin access restricted',
    });
  }
  
  next();
}

// Apply to admin routes
app.use('/api/admin', requireAdminIP);
```

**Priority:** LOW (if no admin routes exposed)

---

## Compliance & Documentation

### 17. Maintain Security Documentation

**Recommendation:** Keep security documentation up to date:

- [ ] Security policies
- [ ] Incident response plan
- [ ] Data breach response plan
- [ ] Encryption key management procedures
- [ ] Access control policies
- [ ] Third-party security assessments

**Priority:** HIGH (for SOC 2 / ISO 27001)

---

### 18. Conduct Security Training

**Recommendation:** Train development team on:

- Secure coding practices
- OWASP Top 10
- Common vulnerabilities
- Security incident response
- Data handling procedures

**Frequency:** Quarterly

**Priority:** MEDIUM

---

## Summary of Priorities

### Critical (Complete Before Launch)
1. ✅ Rotate FILE_ENCRYPTION_KEY
2. ✅ Verify all environment variables set correctly
3. ✅ Enable HTTPS/HSTS in production
4. Set up Sentry for error monitoring

### High Priority (Within 30 Days)
5. Configure AWS KMS for production
6. Enable PostgreSQL SSL connections
7. Implement automated database backups
8. Set up security event monitoring

### Medium Priority (Within 90 Days)
9. Migrate secrets to AWS Secrets Manager
10. Implement global error sanitization
11. Set up monthly penetration testing
12. Conduct disaster recovery test

### Low Priority (Nice to Have)
13. Add request ID tracking
14. Implement database query monitoring
15. Add IP allowlisting for admin routes

---

## Questions or Concerns?

Contact the security team for any questions about these recommendations.

**Last Updated:** 2026-01-17
