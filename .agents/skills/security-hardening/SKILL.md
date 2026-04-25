# Security Hardening Skill

## When to Use

Activate when the user asks to review, audit, or improve security posture of the application. Also use when adding new endpoints, authentication flows, or handling sensitive data. A compliance platform handling regulatory data must practice what it preaches.

## Project Context

- **Framework**: Express.js with TypeScript
- **Auth**: Replit Auth (session-based)
- **Database**: PostgreSQL with Drizzle ORM
- **Cloud**: AWS (S3, SES, KMS, WAF, GuardDuty, etc.)
- **Middleware**: `server/routes/shared/middleware.ts` — `isAuthenticated`, `requireRole`, `requirePlatformRole`
- **Multi-tenant**: Organization-scoped data with `orgId` filtering

## Security Checklist

### Authentication & Authorization

- [ ] All API routes use appropriate auth middleware
- [ ] Role-based access control enforced at route level AND data level
- [ ] Session tokens have appropriate expiry and rotation
- [ ] Failed login attempts are rate-limited and logged
- [ ] Password reset flows (if applicable) use time-limited tokens
- [ ] API keys (if used) are hashed before storage, never logged
- [ ] Admin routes use `requirePlatformRole` with strictest role

### Input Validation & Sanitization

- [ ] All request bodies validated with Zod schemas before processing
- [ ] SQL queries use parameterized queries (Drizzle handles this)
- [ ] File uploads validated: type, size, content sniffing
- [ ] User-supplied HTML/Markdown sanitized before rendering
- [ ] URL parameters validated and typed
- [ ] No `eval()`, `Function()`, or dynamic code execution with user input
- [ ] JSON parsing wrapped in try/catch

### Data Protection

- [ ] Sensitive fields encrypted at rest (AWS KMS for keys)
- [ ] PII fields identified and access-logged
- [ ] Database queries scoped to `orgId` — no cross-tenant data leaks
- [ ] Soft delete preferred over hard delete for audit trail
- [ ] Backup encryption enabled
- [ ] Connection strings and secrets in environment variables, never in code

### HTTP Security Headers

```typescript
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "0"); // Modern browsers use CSP instead
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self';",
  );
  next();
});
```

### Rate Limiting

```typescript
import rateLimit from "express-rate-limit";

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later" },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // stricter for auth endpoints
});

app.use("/api/", apiLimiter);
app.use("/api/auth/", authLimiter);
```

### CSRF Protection

- For cookie-based sessions: implement CSRF tokens on state-changing requests
- Verify `Origin` or `Referer` headers on mutation endpoints
- Use `SameSite=Strict` or `SameSite=Lax` on session cookies

### Logging & Monitoring

- [ ] All authentication events logged (login, logout, failed attempts)
- [ ] All authorization failures logged with request details
- [ ] Sensitive data access logged (PII views, exports, bulk operations)
- [ ] Log entries include: timestamp, userId, orgId, action, resource, IP, result
- [ ] No sensitive data in logs (passwords, tokens, PII values)
- [ ] Log rotation and retention policy configured
- [ ] Alert thresholds set for suspicious patterns (brute force, bulk exports)

### File Upload Security

```typescript
const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

function validateUpload(file: Express.Multer.File): boolean {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) return false;
  if (file.size > MAX_FILE_SIZE) return false;
  // ClamAV scan for malware (already integrated in project)
  return true;
}
```

### Multi-Tenant Data Isolation

```typescript
// EVERY database query must scope to orgId
// Bad:
const controls = await db.select().from(privacyControls);
// Good:
const controls = await db
  .select()
  .from(privacyControls)
  .where(eq(privacyControls.orgId, req.user.orgId));
```

### Dependency Security

- Run `npm audit` regularly to identify vulnerable packages
- Keep dependencies updated, especially security-critical ones
- Review new dependencies before adding — check download counts, maintenance status, known vulnerabilities
- Pin dependency versions in production

## Incident Response Integration

As a compliance platform, Halogate should eat its own dog food:

- Security events feed into the platform's own incident management
- Breach detection triggers the built-in breach notification workflow
- Access logs available for the platform's own audit trail

## Review Process

1. Check all new/modified routes against this checklist
2. Verify multi-tenant scoping on all database queries
3. Confirm input validation on all mutation endpoints
4. Review error responses — never leak stack traces or internal details to clients
5. Test with different role levels to ensure authorization works
