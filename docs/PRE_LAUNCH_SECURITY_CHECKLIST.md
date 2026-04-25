# Pre-Launch Security Checklist

**Platform:** Compliance Management System
**Launch Date:** ~2 weeks from now (first customer onboarding)
**Last Updated:** January 17, 2026

---

## 🚨 CRITICAL - Must Complete Before Launch

### Environment Configuration

- [ ] Generate new `FILE_ENCRYPTION_KEY` using: `openssl rand -hex 32`
- [ ] Set strong `SESSION_SECRET` (min 32 chars): `openssl rand -base64 48`
- [ ] Set strong `EVENT_BUS_SECRET` (min 32 chars): `openssl rand -base64 48`
- [ ] Verify `NODE_ENV=production` in production
- [ ] Verify `DATABASE_URL` includes `?sslmode=require` for SSL
- [ ] Set correct `FRONTEND_URL` for CORS
- [ ] Verify all AWS credentials set (`AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`)

### HTTPS & Security Headers

- [ ] Ensure application runs behind HTTPS load balancer/proxy
- [ ] Verify HSTS header: `curl -I https://yourdomain.com | grep -i strict-transport-security`
- [ ] Test CSP headers are present
- [ ] Verify secure cookies are enforced

### Monitoring & Alerting

- [ ] Create Sentry project and add `SENTRY_DSN` to environment
- [ ] Test error reporting to Sentry
- [ ] Set up alerts for critical errors
- [ ] Configure log aggregation (CloudWatch, DataDog, etc.)

### Secrets Management

- [ ] Verify NO secrets are committed to git: `git log --all -S 'API_KEY' -S 'SECRET'`
- [ ] Verify `.env` is in `.gitignore`
- [ ] Remove any test/development secrets from environment

---

## ⚠️ HIGH PRIORITY - Complete Within First Week

### AWS Configuration

- [ ] Create KMS Customer Master Key (CMK) for data encryption
- [ ] Set up IAM role with appropriate KMS permissions
- [ ] Configure KMS key alias: `alias/customer-data-encryption`
- [ ] Test KMS encryption/decryption

### Database Security

- [ ] Enable PostgreSQL SSL connections
- [ ] Set up automated daily backups
- [ ] Test database restore procedure
- [ ] Configure backup retention (30 days minimum)
- [ ] Set up point-in-time recovery

### Rate Limiting

- [ ] Review rate limit thresholds for your traffic patterns
- [ ] Set up alerts for rate limit violations
- [ ] Test rate limiting with load testing tool

### File Upload Security

- [ ] Verify ClamAV is running: `systemctl status clamav-daemon` or check socket
- [ ] Test malware scanning with EICAR test file
- [ ] Verify quarantine directory exists and has correct permissions
- [ ] Set up alerts for malware detection

---

## 📋 MEDIUM PRIORITY - Complete Within 30 Days

### Secrets Management Enhancement

- [ ] Set up AWS Secrets Manager
- [ ] Migrate database credentials to Secrets Manager
- [ ] Migrate API keys to Secrets Manager
- [ ] Set up automatic secret rotation

### Error Handling

- [ ] Implement global error sanitization middleware
- [ ] Verify no stack traces in production responses
- [ ] Test error responses don't leak sensitive info
- [ ] Set up error rate alerts

### Audit Logging

- [ ] Verify audit logs are being written
- [ ] Set up log retention (1 year minimum for compliance)
- [ ] Test audit log queries
- [ ] Configure alerts for security events

### Disaster Recovery

- [ ] Document disaster recovery procedures
- [ ] Test database restore from backup
- [ ] Measure Recovery Time Objective (RTO)
- [ ] Measure Recovery Point Objective (RPO)
- [ ] Create runbook for common incidents

---

## 🔍 TESTING - Before Launch

### Security Testing

- [ ] Test authentication flows (login, logout, session expiry)
- [ ] Test CSRF protection (attempt requests without token)
- [ ] Test rate limiting (exceed limits, verify 429 response)
- [ ] Test file upload restrictions (wrong MIME types, oversized files)
- [ ] Test SQL injection detection (send malicious payloads)
- [ ] Test XSS protection (send script tags in inputs)
- [ ] Test authorization (attempt to access other org's data)
- [ ] Test session security (try to hijack sessions)

### Load Testing

- [ ] Simulate expected customer load
- [ ] Test rate limiting under load
- [ ] Test database connection pool under load
- [ ] Monitor memory usage under load
- [ ] Monitor CPU usage under load

### Penetration Testing

- [ ] Run OWASP ZAP automated scan
- [ ] Manual testing of authentication
- [ ] Manual testing of authorization
- [ ] Test for information disclosure in errors
- [ ] Test CORS configuration

---

## 📊 MONITORING - After Launch

### Daily Monitoring

- [ ] Check error rates in Sentry
- [ ] Review failed authentication attempts
- [ ] Check rate limit violations
- [ ] Review security logs for anomalies
- [ ] Monitor database performance

### Weekly Monitoring

- [ ] Run `npm audit` for new vulnerabilities
- [ ] Review backup success/failure
- [ ] Check disk space for uploads/logs
- [ ] Review API usage patterns
- [ ] Check SSL certificate expiry dates

### Monthly Monitoring

- [ ] Review access control policies
- [ ] Rotate session secrets
- [ ] Update dependencies (`npm update`)
- [ ] Review and update security documentation
- [ ] Conduct security training refresher

### Quarterly Monitoring

- [ ] Full penetration testing
- [ ] Disaster recovery test
- [ ] Compliance audit (SOC 2, ISO 27001)
- [ ] Security policy review
- [ ] Update incident response plan

---

## 🛡️ SECURITY VERIFICATION COMMANDS

### Check Git Security

```bash
# Verify .env is not in git
git ls-files | grep "^\.env$"
# (Should return nothing)

# Check git history for secrets
git log --all -S 'API_KEY' -S 'SECRET'
# (Review any matches)

# Verify .gitignore
grep "^\.env$" .gitignore
# (Should return: .env)
```

### Check Dependencies

```bash
# Check for vulnerabilities
npm audit --audit-level=moderate

# Check for outdated dependencies
npm outdated

# Update dependencies (carefully)
npm update
npm audit fix
```

### Check Environment Variables

```bash
# Verify required variables are set (DO NOT print values)
env | grep -E '^(DATABASE_URL|SESSION_SECRET|FILE_ENCRYPTION_KEY|AWS_|NODE_ENV)=' | wc -l
# (Should return number of required variables)
```

### Check HTTPS/SSL

```bash
# Check HSTS header
curl -I https://yourdomain.com | grep -i strict-transport-security

# Check SSL certificate
openssl s_client -connect yourdomain.com:443 -servername yourdomain.com < /dev/null

# Check SSL expiry
echo | openssl s_client -servername yourdomain.com -connect yourdomain.com:443 2>/dev/null | openssl x509 -noout -dates
```

### Check Rate Limiting

```bash
# Test rate limiting (replace with your endpoint)
for i in {1..110}; do
  curl -w "\n%{http_code}\n" https://yourdomain.com/api/test
done
# (Should see 429 responses after hitting limit)
```

### Check Malware Scanning

```bash
# Test ClamAV is running
systemctl status clamav-daemon

# Test with EICAR test file
echo 'X5O!P%@AP[4\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*' > /tmp/eicar.txt
clamdscan /tmp/eicar.txt
# (Should detect as malware)
```

---

## 🔐 SECURITY CONTACTS

### Incident Response

- **Email:** incident@yourdomain.com
- **Phone:** +1-XXX-XXX-XXXX (24/7)
- **Slack:** #security-incidents

### Security Team

- **Security Lead:** [Name]
- **CTO:** [Name]
- **DevOps Lead:** [Name]

### External Resources

- **Sentry:** https://sentry.io/organizations/your-org
- **AWS Console:** https://console.aws.amazon.com
- **Status Page:** https://status.yourdomain.com

---

## 📚 SECURITY DOCUMENTATION

1. **SECURITY_AUDIT_SUMMARY.md** - Executive summary of security posture
2. **SECURITY_AUDIT_REPORT.md** - Detailed audit findings (613 lines)
3. **SECURITY_RECOMMENDATIONS.md** - Action items and best practices (533 lines)
4. **.env.example** - Environment variable template
5. **PRE_LAUNCH_SECURITY_CHECKLIST.md** - This checklist

---

## ✅ LAUNCH APPROVAL

### Security Sign-off

- [ ] CTO approval
- [ ] Security Lead approval
- [ ] DevOps Lead approval
- [ ] All critical items completed
- [ ] All high priority items completed or scheduled
- [ ] Monitoring and alerting configured
- [ ] Incident response plan in place

### Final Verification

- [ ] Production environment tested
- [ ] Backups verified
- [ ] Disaster recovery tested
- [ ] All team members trained
- [ ] Customer support briefed on security

**Approved By:** ********\_\_\_******** **Date:** ****\_\_****

**Approved By:** ********\_\_\_******** **Date:** ****\_\_****

**Approved By:** ********\_\_\_******** **Date:** ****\_\_****

---

## 🚀 POST-LAUNCH

### Week 1

- [ ] Monitor error rates hourly
- [ ] Review security logs daily
- [ ] Check backup success daily
- [ ] Monitor customer onboarding

### Week 2

- [ ] Conduct first week retrospective
- [ ] Review and adjust rate limits if needed
- [ ] Check resource utilization
- [ ] Gather customer feedback on security

### Month 1

- [ ] Complete all high priority items
- [ ] Schedule first penetration test
- [ ] Review security metrics
- [ ] Plan for medium priority items

---

**Remember:** Security is an ongoing process, not a one-time event. Keep this checklist updated and review regularly.

**Last Updated:** January 17, 2026
**Next Review:** February 17, 2026
