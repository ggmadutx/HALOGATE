# DUAL AUTHENTICATION SYSTEM STRATEGY

**Document Version:** 1.0
**Date:** 2026-01-24
**Status:** Active - Dual System Operational
**Review Date:** Q2 2026

---

## EXECUTIVE SUMMARY

Halogate currently operates with **two authentication systems running in parallel**:

| System               | Type            | Usage                        | Status        |
| -------------------- | --------------- | ---------------------------- | ------------- |
| **OLD: Replit OIDC** | Session-based   | Protects ALL existing routes | ✅ Production |
| **NEW: AWS Cognito** | JWT token-based | New `/api/auth/*` endpoints  | ✅ Production |

**Decision:** Maintain dual system indefinitely. Both systems coexist peacefully.

---

## SYSTEM ARCHITECTURE

### System 1: Replit OIDC (Legacy/Current)

**Location:** `server/replit_integrations/auth/`

**Technology Stack:**

- OpenID Connect (OIDC)
- Passport.js middleware
- Express sessions with PostgreSQL storage
- Session cookies

**Endpoints:**

- `/api/login` - Initiate login
- `/api/callback` - OIDC callback
- `/api/logout` - Logout

**Routes Protected:**

```typescript
// Examples from server/routes.ts
app.use("/api/onboarding", isAuthenticated, ...);            // Line 719
app.use("/api/audit-readiness", isAuthenticated, ...);       // Line 701
app.use("/api/user/preferences", isAuthenticated, ...);      // Line 916
// ...and 42 more routes
```

**Advantages:**

- ✅ Battle-tested in production
- ✅ Zero downtime risk
- ✅ Works with existing frontend
- ✅ Handles sessions automatically

**Limitations:**

- ❌ Session-based (not stateless)
- ❌ Single auth provider (Replit/Auth0)
- ❌ No enterprise SSO support
- ❌ Harder to scale horizontally

---

### System 2: AWS Cognito + SAML (New)

**Location:** `server/auth/`

**Technology Stack:**

- AWS Cognito User Pools
- JWT tokens (stateless)
- SAML 2.0 federation
- OAuth 2.0 flows

**Endpoints:**

```
/api/auth/login                    - Email/password login
/api/auth/signup                   - User registration
/api/auth/refresh                  - Token refresh
/api/auth/sso/login/:orgId         - SSO login
/api/auth/sso/callback             - SAML assertion handling
/api/admin/auth/*                  - Analytics dashboard
```

**Advantages:**

- ✅ Stateless (JWT tokens)
- ✅ Enterprise SSO support (Okta, Azure AD, Google)
- ✅ Scalable architecture
- ✅ Analytics & monitoring built-in
- ✅ Multi-tenant ready

**Limitations:**

- ⚠️ Not yet protecting existing routes
- ⚠️ Frontend needs token management
- ⚠️ Migration work required to adopt

---

## COEXISTENCE STRATEGY

### Why Dual System Works

1. **Different Namespaces**
   - OLD: `/api/login`, `/api/callback`, `/api/logout`
   - NEW: `/api/auth/*`, `/api/auth/sso/*`, `/api/admin/auth/*`
   - No conflicts!

2. **Different Middleware**
   - OLD: `isAuthenticated` from `replit_integrations/auth`
   - NEW: `isAuthenticated` from `auth/cognitoMiddleware`
   - Routes explicitly choose which to use

3. **Different User Flows**
   - OLD: Existing users continue using current login
   - NEW: Enterprise customers use SSO
   - Both work simultaneously

### Current Usage Pattern

```
┌─────────────────────────────────────────────────┐
│ Existing Halogate Features                      │
│                                                  │
│ ├─ Mission Control                              │
│ ├─ DSAR Management                              │
│ ├─ Compliance Dashboard                         │
│ ├─ Risk Register                                │
│ └─ 40+ other features                           │
│                                                  │
│ Authentication: OLD (Replit OIDC)               │
│ Middleware: replit_integrations/auth            │
│ Users: All current customers                    │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│ NEW Enterprise Features                         │
│                                                  │
│ ├─ Enterprise SSO Login                         │
│ ├─ SAML Federation                              │
│ ├─ Authentication Analytics                     │
│ └─ Admin Dashboard                              │
│                                                  │
│ Authentication: NEW (AWS Cognito + SAML)        │
│ Middleware: auth/cognitoMiddleware              │
│ Users: Enterprise customers with SSO            │
└─────────────────────────────────────────────────┘
```

---

## USAGE GUIDELINES

### For Developers

#### Using OLD Auth (Default)

```typescript
import { isAuthenticated } from "./replit_integrations/auth";

// Existing features continue using OLD auth
app.get("/api/some-feature", isAuthenticated, async (req, res) => {
  // req.user available from session
  const userId = req.user.id;
  // ...
});
```

#### Using NEW Auth

```typescript
import { isAuthenticated } from "./auth/cognitoMiddleware";

// New enterprise features use NEW auth
app.get("/api/auth/sso/status/:orgId", isAuthenticated, async (req, res) => {
  // req.user available from JWT token
  const userId = req.user.id;
  const orgId = req.user.orgProfileId;
  // ...
});
```

### For Product Managers

**When to use OLD auth:**

- Adding features to existing Halogate platform
- Internal tools and admin features
- Features for current customer base

**When to use NEW auth:**

- Enterprise SSO features
- New multi-tenant features
- Features requiring JWT tokens
- Mobile app authentication (future)

---

## MIGRATION PATH (OPTIONAL - NOT REQUIRED)

If in the future we decide to migrate all routes to NEW auth:

### Phase 1: Create Compatibility Layer (Week 1)

```typescript
// server/auth/compatMiddleware.ts
export const isAuthenticated = async (req, res, next) => {
  // Try Cognito JWT first
  if (req.headers.authorization?.startsWith("Bearer ")) {
    return cognitoMiddleware(req, res, next);
  }

  // Fallback to old session auth
  return replitAuthMiddleware(req, res, next);
};
```

### Phase 2: Update Frontend (Week 2-3)

- Add JWT token storage
- Implement auto-refresh
- Update API client to send Bearer tokens
- Test with both auth methods

### Phase 3: Monitor (Week 4)

- Deploy compatibility layer
- Track usage of each system
- Fix issues as they arise

### Phase 4: Complete Migration (Week 5+)

- When old system traffic drops to 0%
- Remove compatibility layer
- Delete old auth code
- Update documentation

**Estimated Migration Time:** 5-8 weeks
**Risk Level:** MEDIUM
**Business Justification:** Not urgent - dual system works fine

---

## DECISION LOG

### Decision 1: Keep Dual System (2026-01-24)

**Context:**

- Discovered two auth systems during implementation audit
- Old system protecting 45+ routes in production
- New system fully implemented and tested

**Options Considered:**

1. ❌ **Migrate everything now** - High risk, 5-8 weeks work
2. ❌ **Remove new system** - Waste of work, lose enterprise features
3. ✅ **Keep both systems** - Low risk, both work independently

**Decision:** Keep both systems running in parallel

**Rationale:**

- Zero business risk - existing features continue working
- Enterprise customers get SSO without disruption
- Migration can happen gradually over months
- No urgency to unify - both systems stable

**Approval:** Technical lead decision
**Review Date:** Q2 2026 (3 months)

---

## MONITORING & METRICS

### Health Checks

**OLD System:**

- Session store connectivity: `SELECT COUNT(*) FROM sessions`
- Active sessions: `SELECT COUNT(*) FROM sessions WHERE expire > NOW()`
- OIDC issuer availability: Ping `process.env.ISSUER_URL`

**NEW System:**

- Cognito availability: AWS health dashboard
- SAML connections: `SELECT COUNT(*) FROM saml_connections WHERE enabled = true`
- JWT token validation rate: Monitor auth middleware logs

### Usage Metrics

Track in analytics:

- Logins via OLD system (session-based)
- Logins via NEW system (JWT-based)
- SSO logins via SAML
- Failed authentication attempts (both systems)
- Token refresh frequency

**Target:** Both systems >99.9% uptime

---

## TROUBLESHOOTING

### Issue: User can't log in

**Diagnosis:**

1. Which system are they using?
   - `/api/login` = OLD system
   - `/api/auth/login` = NEW system
   - SSO button = NEW system

2. Check appropriate system:
   - OLD: Check session store, OIDC provider
   - NEW: Check Cognito, SAML connection

### Issue: "Unauthorized" on API call

**Diagnosis:**

1. Check which middleware protects the route
2. Verify user has appropriate token/session
3. Check token expiration (NEW system)
4. Check session expiration (OLD system)

### Issue: Want to migrate a route

**Steps:**

1. Identify route in `server/routes.ts`
2. Change import statement:
   ```diff
   - import { isAuthenticated } from './replit_integrations/auth';
   + import { isAuthenticated } from './auth/cognitoMiddleware';
   ```
3. Update frontend to send JWT token
4. Test thoroughly
5. Deploy with monitoring

---

## SECURITY CONSIDERATIONS

### Authentication Flow Security

**OLD System:**

- Session hijacking protection: httpOnly cookies, CSRF tokens
- Session fixation: Regenerate session ID on login
- Session storage: Encrypted in PostgreSQL

**NEW System:**

- Token security: Short-lived access tokens (1h), long-lived refresh (30d)
- SAML security: Signature verification, certificate validation
- Token theft: Rotation on compromise

### Access Control

Both systems use the same RBAC:

- Roles: admin, user, compliance_officer, dpo, etc.
- Permissions: Stored in database user record
- Authorization: Checked after authentication

**Important:** Authorization logic is **system-agnostic**. Both auth systems populate `req.user` with same structure:

```typescript
req.user = {
  id: string;
  email: string;
  orgProfileId?: string;
  role?: string;
}
```

---

## API DOCUMENTATION

### OLD System Endpoints

| Endpoint        | Method | Description                |
| --------------- | ------ | -------------------------- |
| `/api/login`    | GET    | Initiate OIDC login flow   |
| `/api/callback` | GET    | Handle OIDC callback       |
| `/api/logout`   | GET    | Destroy session and logout |

### NEW System Endpoints

| Endpoint                        | Method | Description               |
| ------------------------------- | ------ | ------------------------- |
| `/api/auth/login`               | POST   | Email/password login      |
| `/api/auth/signup`              | POST   | User registration         |
| `/api/auth/refresh`             | POST   | Refresh JWT tokens        |
| `/api/auth/logout`              | POST   | Invalidate tokens         |
| `/api/auth/sso/login/:orgId`    | GET    | Initiate SSO login        |
| `/api/auth/sso/callback`        | POST   | Handle SAML assertion     |
| `/api/auth/sso/metadata/:orgId` | GET    | SP metadata XML           |
| `/api/admin/auth/stats`         | GET    | Authentication statistics |
| `/api/admin/auth/events`        | GET    | Recent auth events        |

Full API documentation: See `AUTHENTICATION_DEPLOYMENT_GUIDE.md`

---

## TESTING STRATEGY

### OLD System Testing

- Use existing test suite
- Session-based integration tests
- No changes needed

### NEW System Testing

- Unit tests: `server/tests/integration/authentication.test.ts`
- Manual tests: `server/tests/sso-manual-test.ts`
- E2E tests: Use test utilities from `sso-test-utils.ts`

### Dual System Testing

- Verify both systems work independently
- Test that routes use correct middleware
- Ensure no conflicts between systems

---

## COST ANALYSIS

### OLD System Costs

- **Infrastructure:** Included in current hosting
- **Session storage:** PostgreSQL (existing database)
- **Auth provider:** Replit/Auth0 (current contract)
- **Maintenance:** Low (stable, no changes)

**Total:** ~$0/month incremental

### NEW System Costs

- **AWS Cognito:** $0.0055/MAU (monthly active user)
- **Example:** 1,000 users = $5.50/month
- **SAML:** No additional cost
- **Analytics storage:** PostgreSQL (existing)

**Total:** ~$5-50/month depending on usage

### Dual System Total

- **Current:** OLD system costs only
- **After adding NEW:** OLD + $5-50/month
- **Cost to migrate away from OLD:** 5-8 weeks engineering time
- **Business decision:** Keep both - cost delta is negligible

---

## CONCLUSION

**The dual authentication system is a feature, not a bug.**

**Benefits:**

- ✅ Zero risk to existing production system
- ✅ Enterprise SSO available immediately
- ✅ Gradual migration possible (but not required)
- ✅ Both systems proven and tested

**Recommendation:**

- **Continue with dual system**
- **No migration required**
- **Review decision in Q2 2026**
- **Monitor usage metrics quarterly**

**Next Actions:**

1. ✅ Document strategy (this file)
2. ⬜ Add usage metrics to dashboards
3. ⬜ Train support team on both systems
4. ⬜ Update onboarding docs

---

## APPENDIX

### Code Locations

**OLD System Files:**

```
server/replit_integrations/auth/
├── index.ts                # Exports
├── replitAuth.ts          # Main auth logic
├── routes.ts              # Auth routes
└── storage.ts             # User storage
```

**NEW System Files:**

```
server/auth/
├── cognitoAuthService.ts    # Cognito integration
├── cognitoMiddleware.ts     # JWT validation
├── cognitoRoutes.ts         # Auth endpoints
├── samlService.ts           # SAML federation
├── ssoRoutes.ts             # SSO endpoints
└── authAnalytics.ts         # Analytics service

server/routes/
├── ssoConfiguration.ts      # SSO admin
└── authDashboard.ts         # Analytics dashboard

db/migrations/
└── 006_add_saml_federation.sql  # Database schema
```

### Migration Scripts (Future)

When migration is needed, these scripts will help:

```bash
# Find all routes using OLD auth
grep -r "from './replit_integrations/auth'" server/

# Count OLD auth usages
grep -c "isAuthenticated" server/routes.ts

# Test NEW auth on specific route
# (Manually change import and test)
```

### Contact & Support

- **Technical Questions:** See `AUTHENTICATION_DEPLOYMENT_GUIDE.md`
- **SSO Setup:** See `SAML_FEDERATION_GUIDE.md`
- **Architecture:** See `AUTHENTICATION_STATUS.md`
- **Support:** support@halogate.io

---

**Document Maintained By:** Engineering Team
**Last Updated:** 2026-01-24
**Next Review:** 2026-04-24
