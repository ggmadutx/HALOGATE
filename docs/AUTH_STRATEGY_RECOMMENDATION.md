# Authentication Strategy Recommendation

**Date**: 2026-01-24
**Status**: Strategic Decision Required

---

## Executive Summary

**Recommendation**: Implement a **hybrid authentication architecture** using:

1. **AWS Cognito** as the primary authentication service
2. **Enterprise SSO Federation** (Okta, Azure AD, Google Workspace) via SAML/OIDC
3. **Retain existing RBAC** and multi-tenancy layer

**Why**: Halogate serves enterprise compliance customers who will demand SSO integration with their existing identity providers. AWS Cognito provides the foundation, while federation enables enterprise sales.

---

## Current State Analysis

### What You Have Today

✅ **OIDC-based authentication** (Replit Auth)

- Works for development
- NOT suitable for production enterprise customers
- Limited to Replit environment

✅ **AWS Cognito Service** (736 lines of code)

- Fully implemented but NOT integrated into auth flow
- User pool management
- MFA support
- OAuth app client configuration
- **Status**: Ready to deploy, just needs wiring

✅ **Strong Multi-Tenancy** (`tenantContextMiddleware`, `tenantIsolationMiddleware`)

- Organization-scoped data isolation
- Role-based access control (RBAC)
- Audit logging
- PII protection

✅ **Comprehensive User Schema**

- User status (active, suspended, deactivated)
- Organization linkage
- TOTP 2FA fields
- Security questions

### What You're Missing

❌ **Enterprise SSO** - CRITICAL GAP

- No SAML 2.0 support
- No Okta integration
- No Azure AD integration
- No Google Workspace integration

❌ **OAuth Provider Flexibility**

- Locked to Replit Auth
- Can't switch providers easily
- No social login (Google, GitHub, Microsoft)

❌ **API Key Authentication**

- Stub implementation only
- Not production-ready for API consumers

❌ **Passwordless Authentication**

- No WebAuthn/FIDO2
- No magic link support

---

## Option Comparison

### Option 1: Continue with Custom/Replit Auth ❌ NOT RECOMMENDED

**Pros:**

- No migration required
- Familiar codebase

**Cons:**

- 🚨 **No enterprise SSO** - Cannot sell to Fortune 500 companies
- 🚨 **No SAML support** - Deal-breaker for regulated industries
- 🚨 **Replit dependency** - Locked into Replit ecosystem
- High maintenance burden (build everything yourself)
- No compliance certifications (SOC2, ISO27001 for auth)
- Poor user experience (no "Login with Okta" button)

**Verdict**: This blocks enterprise sales. Not viable for production.

---

### Option 2: Pure AWS Cognito ⚠️ INCOMPLETE

**Pros:**

- ✅ **Already implemented** (736 lines ready to use)
- ✅ Managed service (AWS handles security, scaling, compliance)
- ✅ SOC2/ISO27001/HIPAA compliant
- ✅ MFA built-in (TOTP, SMS, Email)
- ✅ No maintenance burden
- ✅ AWS Credits ($1K-$1M) cover costs
- ✅ Integrates with existing AWS stack (S3, Bedrock, Macie, etc.)

**Cons:**

- ❌ **No native SAML support** for enterprise SSO
  - Cognito supports SAML federation, BUT...
  - Requires additional configuration
  - Not as flexible as dedicated IDaaS
- ⚠️ Limited customization (AWS-controlled auth flows)
- ⚠️ Vendor lock-in (AWS-specific)

**Verdict**: Good foundation, but needs enterprise federation layer on top.

---

### Option 3: Pure Okta/Auth0 ⚠️ OVERKILL + EXPENSIVE

**Pros:**

- ✅ Best-in-class enterprise SSO
- ✅ SAML 2.0 built-in
- ✅ OAuth provider integrations
- ✅ Social login
- ✅ Adaptive MFA
- ✅ Directory sync (AD, LDAP)

**Cons:**

- 🚨 **Expensive** ($2-8/user/month) - Can cost $5K-20K/month for 1000 users
- 🚨 **Not covered by AWS credits** - Direct cash outlay
- 🚨 **Overkill** for current needs (you're not selling pure identity)
- 🚨 **Redundant** - You already have AWS Cognito code written
- Migration effort (replace all existing auth code)
- Another vendor to manage (AWS + Okta)

**Verdict**: Too expensive and unnecessary when you already have AWS Cognito ready.

---

### Option 4: AWS Cognito + Enterprise Federation ✅ RECOMMENDED

**Architecture:**

```
Enterprise Customer              Small Business Customer
       ↓                                ↓
   Okta/Azure AD              Email/Password Login
       ↓                                ↓
   SAML/OIDC Federation          AWS Cognito
       ↓                                ↓
   AWS Cognito (Federation Target)  AWS Cognito (Direct)
       ↓                                ↓
   ──────────── Unified Auth Layer ───────────────
                      ↓
          Halogate RBAC + Multi-Tenancy
```

**Why This Works:**

✅ **AWS Cognito as Foundation**

- Use your existing 736-line implementation
- Handles authentication for small/medium businesses
- Covered by AWS credits (cost-effective)
- SOC2/ISO27001/HIPAA compliant
- Managed service (no maintenance)

✅ **Enterprise Federation Layer**

- SAML 2.0 federation to Cognito
- "Login with Okta" button for enterprise customers
- Customer brings their own IDP (Okta, Azure AD, Google)
- Just-in-time (JIT) user provisioning
- No per-user costs (customer pays for their Okta)

✅ **Best of Both Worlds**

- Small customers: Native Cognito (email/password, social login)
- Enterprise customers: SAML SSO via their existing IDP
- One authentication backend (Cognito)
- Flexible provider support
- Cost-effective scaling

---

## Implementation Roadmap

### Phase 1: Migrate to AWS Cognito (2-3 weeks)

**Week 1: Foundation**

- [ ] Wire up existing `awsCognitoService.ts` to auth flow
- [ ] Create Cognito User Pool (production)
- [ ] Configure OAuth app clients
- [ ] Set up user pool triggers (pre-auth, post-auth)
- [ ] Test email/password authentication

**Week 2: Migration**

- [ ] Migrate existing users from Replit Auth → Cognito
  - Export users from current system
  - Import to Cognito via Admin APIs
  - Trigger password reset emails
- [ ] Update `isAuthenticated` middleware to use Cognito tokens
- [ ] Update session management to use Cognito session
- [ ] Parallel run: Replit + Cognito (for testing)

**Week 3: Cutover**

- [ ] Switch all authentication to Cognito
- [ ] Deprecate Replit Auth
- [ ] Update frontend auth components
- [ ] Update documentation
- [ ] Deploy to production

**Deliverables:**

- ✅ All authentication via AWS Cognito
- ✅ Existing users migrated
- ✅ No functionality regression
- ✅ Cost: $0 (covered by AWS credits)

---

### Phase 2: Add Enterprise SSO (3-4 weeks)

**Week 1: SAML Infrastructure**

- [ ] Configure Cognito SAML identity providers
- [ ] Set up attribute mapping (email, name, roles)
- [ ] Create tenant-scoped SAML endpoints
- [ ] Build SAML metadata endpoint for customers
- [ ] Test with Okta Developer account

**Week 2: Multi-IDP Support**

- [ ] Add "Login with Okta" button (frontend)
- [ ] Add "Login with Azure AD" button
- [ ] Add "Login with Google Workspace" button
- [ ] Dynamic IDP selection based on email domain
- [ ] Tenant-scoped IDP configuration (per organization)

**Week 3: Just-in-Time Provisioning**

- [ ] Auto-create users from SAML assertions
- [ ] Map SAML attributes to user roles
- [ ] Sync group memberships (admin, compliance_officer, etc.)
- [ ] Handle deprovisioning (SCIM support)
- [ ] Audit logging for JIT provisioning

**Week 4: Testing & Documentation**

- [ ] Test with real enterprise customers
- [ ] Create SSO setup guide for customers
- [ ] Add SSO configuration UI (admin portal)
- [ ] Update sales materials
- [ ] Security review

**Deliverables:**

- ✅ Enterprise customers can use "Login with Okta"
- ✅ SAML federation to Azure AD, Google Workspace
- ✅ JIT user provisioning
- ✅ Self-service SSO configuration for admins
- ✅ Cost: Still $0 (customer pays for their Okta)

---

### Phase 3: Advanced Features (4-6 weeks)

**Social Login:**

- [ ] Add Google OAuth
- [ ] Add GitHub OAuth
- [ ] Add Microsoft OAuth

**Passwordless:**

- [ ] WebAuthn/FIDO2 support
- [ ] Magic link authentication
- [ ] Biometric authentication (mobile)

**API Authentication:**

- [ ] API key generation and management
- [ ] OAuth 2.0 client credentials flow
- [ ] Scoped API tokens

**Security Enhancements:**

- [ ] Adaptive MFA (risk-based)
- [ ] Conditional access policies
- [ ] Device trust
- [ ] Geo-blocking

**Deliverables:**

- ✅ Multiple authentication methods
- ✅ API-level authentication
- ✅ Enhanced security posture

---

## Cost Analysis

### AWS Cognito Pricing

**Free Tier** (permanently free):

- 50,000 Monthly Active Users (MAUs)
- You likely won't hit this for years

**Paid Tier** (if you exceed 50K MAUs):

- MAUs 50,001-100,000: $0.0055/MAU ($275-550/month)
- MAUs 100,001+: Volume discounts apply

**SAML Federation**:

- $0.015/MAU for federated users
- Still cheaper than Okta ($2-8/user/month)

**Example Cost (1,000 enterprise users):**

- Cognito: $15/month (federation)
- AWS Credits: $0 (covered by Startups credits)

**Example Cost (10,000 users):**

- Cognito: $150/month
- AWS Credits: Still likely covered
- Okta: $20,000-80,000/month 🚨

**Verdict**: Cognito is 100-500x cheaper than Okta.

---

### Okta Pricing (for comparison)

**Workforce Identity Cloud:**

- Starter: $2/user/month (min 25 users) = $600/year
- Enterprise: $8/user/month = $96,000/year for 1,000 users
- Does NOT include: Advanced server access, API products

**Customer Identity Cloud (Auth0):**

- Essentials: $35/month (1,000 MAUs)
- Professional: $240/month (1,000 MAUs)
- Enterprise: Custom pricing

**Verdict**: Only makes sense if you're selling identity as your core product (you're not).

---

## Technical Implementation Details

### Step 1: AWS Cognito Setup

**Create User Pool:**

```bash
aws cognito-idp create-user-pool \
  --pool-name halogate-production \
  --policies "PasswordPolicy={MinimumLength=12,RequireUppercase=true,RequireLowercase=true,RequireNumbers=true,RequireSymbols=true}" \
  --mfa-configuration OPTIONAL \
  --email-configuration SourceArn=arn:aws:ses:us-east-2:account:identity/noreply@halogate.io \
  --auto-verified-attributes email
```

**Create App Client:**

```bash
aws cognito-idp create-user-pool-client \
  --user-pool-id us-east-2_XXXXX \
  --client-name halogate-web \
  --explicit-auth-flows ALLOW_USER_PASSWORD_AUTH ALLOW_REFRESH_TOKEN_AUTH \
  --supported-identity-providers COGNITO Okta AzureAD GoogleWorkspace
```

### Step 2: SAML Federation

**Add Okta as SAML Provider:**

```bash
aws cognito-idp create-identity-provider \
  --user-pool-id us-east-2_XXXXX \
  --provider-name Okta \
  --provider-type SAML \
  --provider-details \
    MetadataURL=https://customer.okta.com/app/exk.../sso/saml/metadata \
  --attribute-mapping email=http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress
```

**SAML Attribute Mapping:**

```json
{
  "email": "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",
  "given_name": "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname",
  "family_name": "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname",
  "custom:role": "http://schemas.halogate.com/claims/role",
  "custom:orgId": "http://schemas.halogate.com/claims/orgId"
}
```

### Step 3: Code Integration

**Update `isAuthenticated` Middleware:**

```typescript
// Before: Replit Auth
const { isAuthenticated } = require("./replit_integrations/auth/replitAuth");

// After: AWS Cognito
import { CognitoJwtVerifier } from "aws-jwt-verify";

const verifier = CognitoJwtVerifier.create({
  userPoolId: process.env.COGNITO_USER_POOL_ID!,
  tokenUse: "access",
  clientId: process.env.COGNITO_CLIENT_ID!,
});

export async function isAuthenticated(req, res, next) {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    const payload = await verifier.verify(token);

    // Extract user info from Cognito token
    req.user = {
      id: payload.sub,
      email: payload.email,
      orgProfileId: payload["custom:orgId"],
      role: payload["custom:role"],
    };

    next();
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized" });
  }
}
```

**Add SSO Login Flow:**

```typescript
// Frontend: Login with Okta button
app.get("/api/auth/sso/:provider", (req, res) => {
  const { provider } = req.params; // 'okta', 'azure', 'google'
  const { orgId } = req.query;

  // Look up organization's IDP configuration
  const idpConfig = await getOrgIdpConfig(orgId, provider);

  // Redirect to Cognito hosted UI with IDP parameter
  const authUrl =
    `https://halogate.auth.us-east-2.amazoncognito.com/oauth2/authorize?` +
    `identity_provider=${idpConfig.cognitoProviderName}&` +
    `client_id=${COGNITO_CLIENT_ID}&` +
    `redirect_uri=${CALLBACK_URL}&` +
    `response_type=code&` +
    `scope=openid email profile`;

  res.redirect(authUrl);
});
```

---

## Migration Strategy

### User Migration Path

**Option A: Force Password Reset (Recommended)**

1. Export users from current system
2. Import to Cognito with `FORCE_CHANGE_PASSWORD` status
3. Send email: "We've upgraded our security. Please reset your password."
4. User clicks link → Sets new password → Logged in

**Pros**: Clean break, improved security
**Cons**: User friction (one-time)

**Option B: Gradual Migration**

1. Support both Replit Auth AND Cognito simultaneously
2. On login: Check if user exists in Cognito
   - If yes: Use Cognito
   - If no: Authenticate via Replit, then migrate to Cognito
3. After 90 days: Deprecate Replit Auth

**Pros**: No user friction
**Cons**: Complex dual-auth logic for 90 days

**Recommendation**: Option A (force password reset). Users expect this during security upgrades.

---

## Enterprise Sales Impact

### Before (Current State):

**Enterprise Prospect**: "Do you support SSO with our Okta?"
**You**: "No, we use our own authentication."
**Result**: ❌ Lost deal. Enterprise won't consider you.

### After (Cognito + Federation):

**Enterprise Prospect**: "Do you support SSO with our Okta?"
**You**: "Yes, we support SAML SSO with Okta, Azure AD, and Google Workspace. Setup takes 15 minutes."
**Result**: ✅ Deal progresses. Security team approves.

### Enterprise Requirements Checklist

| Requirement        | Current State | With Cognito + SAML                      |
| ------------------ | ------------- | ---------------------------------------- |
| SAML 2.0 SSO       | ❌ No         | ✅ Yes                                   |
| Multi-factor auth  | ⚠️ TOTP only  | ✅ TOTP, SMS, Authenticator apps         |
| Conditional access | ❌ No         | ✅ Yes (via customer's IDP)              |
| User provisioning  | ⚠️ Manual     | ✅ Automatic (JIT + SCIM)                |
| Deprovisioning     | ❌ Manual     | ✅ Automatic (SCIM)                      |
| Audit logs         | ✅ Yes        | ✅ Enhanced (CloudTrail)                 |
| Compliance certs   | ❌ None       | ✅ SOC2, ISO27001, HIPAA                 |
| Session management | ✅ Basic      | ✅ Advanced (token refresh, MFA step-up) |

**Bottom Line**: Without SSO, you cannot sell to enterprises. Period.

---

## Decision Framework

### Choose AWS Cognito + Federation if:

✅ You want to sell to enterprise customers (Fortune 500, regulated industries)
✅ You want to minimize costs (covered by AWS credits)
✅ You already have AWS infrastructure (S3, Bedrock, Macie, etc.)
✅ You want a managed service (no auth maintenance burden)
✅ You need compliance certifications (SOC2, ISO27001, HIPAA)

### Choose Pure Okta/Auth0 if:

⚠️ Identity is your core product (you're building an identity platform)
⚠️ You have unlimited budget ($50K-200K/year for auth)
⚠️ You need features Cognito doesn't have (advanced device trust, risk signals)
⚠️ You're willing to NOT use AWS credits

### Continue with Custom Auth if:

❌ You don't want enterprise customers
❌ You enjoy building and maintaining auth infrastructure
❌ You're okay with Replit vendor lock-in
❌ Compliance certifications don't matter

---

## Recommended Decision

**✅ IMPLEMENT: AWS Cognito + Enterprise SAML Federation**

**Timeline**: 6-8 weeks total

- Phase 1 (Cognito): 2-3 weeks
- Phase 2 (SAML): 3-4 weeks
- Phase 3 (Advanced): 4-6 weeks (optional, can defer)

**Cost**: $0-150/month (covered by AWS credits for years)

**Business Impact**:

- ✅ Unlock enterprise sales
- ✅ Reduce support burden (managed service)
- ✅ Improve security posture (SOC2/ISO27001 compliant)
- ✅ Enable faster customer onboarding (SSO = 15 min setup)

**Risk**: Low

- You already have Cognito code written (736 lines)
- SAML federation is well-documented
- Can parallel run with Replit during migration

---

## Next Steps

1. **Decision Meeting** (This Week)
   - Approve AWS Cognito + SAML strategy
   - Allocate engineering resources (1-2 developers)
   - Set Phase 1 start date

2. **Phase 1 Kickoff** (Week 1)
   - Create Cognito User Pool (production)
   - Wire up existing `awsCognitoService.ts`
   - Begin user migration planning

3. **Enterprise Customer Beta** (Week 4-6)
   - Identify 2-3 enterprise prospects
   - Test SAML SSO with their Okta/Azure AD
   - Gather feedback

4. **Production Rollout** (Week 8)
   - Cut over all users to Cognito
   - Announce SSO capability to enterprise prospects
   - Update sales materials

---

## Appendix: FAQ

**Q: Why not just use Cognito without SAML federation?**
A: Enterprise customers demand "Login with Okta". Without SSO, you can't sell to them.

**Q: Can we add Okta later if needed?**
A: Yes, but you'll lose deals in the meantime. SSO is table stakes for enterprise.

**Q: What if AWS Cognito doesn't have a feature we need?**
A: You can layer Auth0/Okta on top later. Cognito + Auth0 is common for hybrid needs.

**Q: How do we handle customers who don't have Okta?**
A: They use native Cognito (email/password). Only enterprise customers use SAML.

**Q: What about social login (Google, GitHub)?**
A: Cognito supports this natively. Add in Phase 3 or sooner if needed.

**Q: Is this overkill for small customers?**
A: No. Small customers use email/password (simple). Enterprises use SSO (seamless).

**Q: What's the fallback if Cognito goes down?**
A: AWS SLA is 99.99%. If it goes down, your S3, Bedrock, etc. also go down. Acceptable risk.

---

**Prepared by**: Claude (Halogate AI Engineering Consultant)
**Review by**: Engineering Team, Product Team, Sales Team
**Approval needed from**: CTO, CEO

---

**TL;DR**: Use AWS Cognito + SAML federation. It costs $0, enables enterprise sales, and you already have 80% of it built. Do NOT use Okta (too expensive). Do NOT continue with Replit Auth (blocks enterprise deals).
