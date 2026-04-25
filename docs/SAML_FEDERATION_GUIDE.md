# SAML Federation Setup Guide

Complete guide for configuring enterprise SSO with Halogate using SAML 2.0.

**Supported Identity Providers:**

- ✅ Okta
- ✅ Azure Active Directory (Microsoft Entra ID)
- ✅ Google Workspace
- ✅ Custom SAML 2.0 IdPs

**Timeline:** 1-2 hours per organization

---

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Okta Configuration](#okta-configuration)
4. [Azure AD Configuration](#azure-ad-configuration)
5. [Google Workspace Configuration](#google-workspace-configuration)
6. [Custom IdP Configuration](#custom-idp-configuration)
7. [Testing SSO](#testing-sso)
8. [Troubleshooting](#troubleshooting)
9. [Security Best Practices](#security-best-practices)

---

## Overview

### What is SAML SSO?

SAML (Security Assertion Markup Language) is an open standard for exchanging authentication and authorization data between an Identity Provider (IdP) and a Service Provider (SP).

**Benefits:**

- ✅ Single Sign-On - Users log in once at their IdP
- ✅ Centralized access control - Manage users in one place
- ✅ Enhanced security - MFA, conditional access policies
- ✅ Improved compliance - Audit logs, session management
- ✅ Better UX - No separate passwords to remember

### SAML Flow

```
1. User visits Halogate → Click "Login with Okta"
2. Halogate generates SAML AuthnRequest
3. Browser redirects to Okta (IdP)
4. User authenticates at Okta
5. Okta generates SAML assertion (signed)
6. Browser POSTs assertion to Halogate
7. Halogate validates signature
8. Halogate provisions user (JIT)
9. Halogate generates JWT tokens
10. User is logged into Halogate
```

### Key Concepts

**Identity Provider (IdP):** The system that authenticates users (Okta, Azure AD, Google)

**Service Provider (SP):** The application users want to access (Halogate)

**SAML Assertion:** Signed XML document containing user identity and attributes

**JIT Provisioning:** Just-In-Time user creation - users are auto-created on first login

**Attribute Mapping:** Maps IdP user attributes (email, name) to Halogate user fields

---

## Prerequisites

### Halogate Requirements

- ✅ Subscription tier: Enterprise or higher (SSO is enterprise-only feature)
- ✅ Admin access: You must be an administrator
- ✅ AWS Cognito: Authentication system must be configured
- ✅ Domain verified: Custom domain recommended (e.g., app.yourcompany.com)

### IdP Requirements

- ✅ Admin access to your identity provider
- ✅ Ability to create SAML applications
- ✅ User directory with email addresses

### Information You'll Need

From **Halogate** (provided during setup):

- SP Entity ID: `halogate:<your-org-id>`
- ACS URL: `https://app.halogate.io/api/auth/sso/callback`
- SP Metadata URL: `https://app.halogate.io/api/auth/sso/metadata/<your-org-id>`

From **your IdP** (you'll configure this):

- IdP Entity ID
- IdP SSO URL
- IdP Certificate (X.509)
- IdP Logout URL (optional)

---

## Okta Configuration

### Step 1: Create SAML Application in Okta

1. **Log into Okta Admin Console**
   - Go to https://your-domain.okta.com/admin
   - Navigate to **Applications** → **Applications**

2. **Create New App Integration**
   - Click **Create App Integration**
   - Select **SAML 2.0**
   - Click **Next**

3. **General Settings**
   - App name: `Halogate`
   - App logo: (optional - use Halogate logo)
   - Click **Next**

### Step 2: Configure SAML Settings

**General SAML Settings:**

- Single sign on URL: `https://app.halogate.io/api/auth/sso/callback`
- Audience URI (SP Entity ID): `halogate:<your-org-id>`
- Name ID format: `EmailAddress`
- Application username: `Email`

**Attribute Statements (optional but recommended):**
| Name | Name Format | Value |
|------|-------------|-------|
| email | Unspecified | user.email |
| firstName | Unspecified | user.firstName |
| lastName | Unspecified | user.lastName |

**Group Attribute Statements (optional):**
| Name | Name Format | Filter | Value |
|------|-------------|--------|-------|
| groups | Unspecified | Matches regex: .\* | appuser.groups |

**Advanced Settings:**

- Response: Signed
- Assertion Signature: Signed
- Signature Algorithm: RSA-SHA256
- Digest Algorithm: SHA256
- Assertion Encryption: Unencrypted (Halogate handles encryption)

Click **Next** → **Finish**

### Step 3: Assign Users to Application

1. Go to **Assignments** tab
2. Click **Assign** → **Assign to People** or **Assign to Groups**
3. Select users/groups and click **Assign**

### Step 4: Download IdP Metadata

1. Go to **Sign On** tab
2. Under **SAML 2.0** section, click **More details**
3. Click **Download Okta certificate**
   - Save as `okta-certificate.cer`
4. Note the following URLs:
   - **Sign on URL** (IdP SSO URL)
   - **Issuer** (IdP Entity ID)

### Step 5: Configure in Halogate

1. **Log into Halogate as Admin**
2. Navigate to **Settings** → **SSO Configuration**
3. Click **Configure SSO**
4. Select **Okta** as IdP type
5. **Enter configuration:**
   - IdP Entity ID: (from Okta Issuer)
   - IdP SSO URL: (from Okta Sign on URL)
   - IdP Certificate: (paste contents of okta-certificate.cer)
6. **Attribute Mapping (optional):**
   - Email: `email`
   - First Name: `firstName`
   - Last Name: `lastName`
   - Groups: `groups`
7. **Settings:**
   - ✅ Enable JIT Provisioning
   - Default Role: `user`
   - Allowed Domains: `yourcompany.com` (optional - restrict by email domain)
8. Click **Save**

### Step 6: Test SSO

1. In Halogate, click **Test SSO**
2. You'll be redirected to Okta
3. Log in with your Okta credentials
4. You should be redirected back to Halogate and logged in

---

## Azure AD Configuration

### Step 1: Create Enterprise Application

1. **Log into Azure Portal**
   - Go to https://portal.azure.com
   - Navigate to **Azure Active Directory** → **Enterprise Applications**

2. **Create New Application**
   - Click **New application**
   - Click **Create your own application**
   - Name: `Halogate`
   - Select: **Integrate any other application you don't find in the gallery (Non-gallery)**
   - Click **Create**

### Step 2: Set Up Single Sign-On

1. **In Halogate app, go to Single sign-on**
   - Select **SAML**

2. **Basic SAML Configuration**
   - Identifier (Entity ID): `halogate:<your-org-id>`
   - Reply URL (Assertion Consumer Service URL): `https://app.halogate.io/api/auth/sso/callback`
   - Sign on URL: `https://app.halogate.io`
   - Relay State: (leave blank)
   - Logout URL: (optional) `https://app.halogate.io/api/auth/sso/logout`
   - Click **Save**

3. **Attributes & Claims**
   - Required claims are pre-configured
   - **Recommended additional claims:**
     | Claim name | Source attribute |
     |-----------|------------------|
     | email | user.mail |
     | givenname | user.givenname |
     | surname | user.surname |

4. **SAML Certificates**
   - Download **Certificate (Base64)**
   - Save as `azure-ad-certificate.cer`
   - Note the **App Federation Metadata Url** (we'll use this)

5. **Set up Halogate**
   - Note **Login URL** (Azure AD SSO URL)
   - Note **Azure AD Identifier** (Entity ID)

### Step 3: Assign Users

1. Go to **Users and groups**
2. Click **Add user/group**
3. Select users or groups to grant access
4. Click **Assign**

### Step 4: Configure in Halogate

1. **Log into Halogate as Admin**
2. Navigate to **Settings** → **SSO Configuration**
3. Click **Configure SSO**
4. Select **Azure AD** as IdP type
5. **Option A: Import Metadata (Recommended)**
   - Paste **App Federation Metadata Url** from Azure
   - Click **Import Metadata**
   - Configuration will be auto-filled
6. **Option B: Manual Entry**
   - IdP Entity ID: (Azure AD Identifier)
   - IdP SSO URL: (Login URL from Azure)
   - IdP Certificate: (paste contents of azure-ad-certificate.cer)
7. **Attribute Mapping:**
   - Email: `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress`
   - First Name: `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname`
   - Last Name: `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname`
8. **Settings:**
   - ✅ Enable JIT Provisioning
   - Default Role: `user`
   - Allowed Domains: `yourcompany.com`
9. Click **Save**

### Step 5: Test SSO

1. In Halogate, click **Test SSO**
2. You'll be redirected to Microsoft login
3. Log in with your Microsoft credentials
4. Consent to permissions if prompted
5. You should be redirected back to Halogate

---

## Google Workspace Configuration

### Step 1: Create SAML App

1. **Log into Google Admin Console**
   - Go to https://admin.google.com
   - Navigate to **Apps** → **Web and mobile apps**

2. **Add Custom SAML App**
   - Click **Add app** → **Add custom SAML app**
   - App name: `Halogate`
   - Upload app icon (optional)
   - Click **Continue**

### Step 2: Download IdP Information

1. **Google Identity Provider details**
   - **SSO URL**: Copy this (IdP SSO URL)
   - **Entity ID**: Copy this (IdP Entity ID)
   - **Certificate**: Click **Download Certificate**
     - Save as `google-certificate.cer`
   - Click **Continue**

### Step 3: Service Provider Details

**ACS URL:**

```
https://app.halogate.io/api/auth/sso/callback
```

**Entity ID:**

```
halogate:<your-org-id>
```

**Start URL:** (optional)

```
https://app.halogate.io
```

**Name ID format:**

```
EMAIL
```

**Name ID:**

```
Basic Information > Primary email
```

Click **Continue**

### Step 4: Attribute Mapping

| Google Directory attributes | App attributes |
| --------------------------- | -------------- |
| Primary email               | email          |
| First name                  | firstName      |
| Last name                   | lastName       |

Click **Finish**

### Step 5: Turn On Service

1. **User access**
   - Click on the Halogate app
   - Click **User access**
   - Select **ON for everyone** or specific organizational units
   - Click **Save**

### Step 6: Configure in Halogate

1. **Log into Halogate as Admin**
2. Navigate to **Settings** → **SSO Configuration**
3. Click **Configure SSO**
4. Select **Google Workspace** as IdP type
5. **Enter configuration:**
   - IdP Entity ID: (from Google Entity ID)
   - IdP SSO URL: (from Google SSO URL)
   - IdP Certificate: (paste contents of google-certificate.cer)
6. **Attribute Mapping:**
   - Email: `email`
   - First Name: `firstName`
   - Last Name: `lastName`
7. **Settings:**
   - ✅ Enable JIT Provisioning
   - Default Role: `user`
   - Allowed Domains: `yourcompany.com`
8. Click **Save**

### Step 7: Test SSO

1. In Halogate, click **Test SSO**
2. You'll be redirected to Google login
3. Log in with your Google Workspace credentials
4. You should be redirected back to Halogate

---

## Custom IdP Configuration

For any SAML 2.0 compliant identity provider:

### Step 1: Export Halogate SP Metadata

1. Log into Halogate as Admin
2. Navigate to **Settings** → **SSO Configuration**
3. Click **Download SP Metadata**
4. Save the XML file

### Step 2: Import SP Metadata to Your IdP

1. Log into your IdP admin console
2. Create new SAML application
3. Import Halogate SP metadata XML
4. OR manually enter:
   - ACS URL: `https://app.halogate.io/api/auth/sso/callback`
   - Entity ID: `halogate:<your-org-id>`
   - NameID Format: `urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress`

### Step 3: Configure Attribute Mapping

Map your IdP attributes to Halogate attributes:

- email → user email (required)
- firstName → user first name (optional)
- lastName → user last name (optional)
- groups → user groups (optional)

### Step 4: Export IdP Metadata

1. Export IdP metadata XML from your IdP
2. OR manually note:
   - IdP Entity ID
   - IdP SSO URL
   - IdP Certificate (X.509)
   - IdP Logout URL (optional)

### Step 5: Configure in Halogate

1. Log into Halogate as Admin
2. Navigate to **Settings** → **SSO Configuration**
3. Click **Configure SSO**
4. Select **Custom** as IdP type
5. **Option A: Import Metadata**
   - Upload IdP metadata XML
   - Click **Parse Metadata**
6. **Option B: Manual Entry**
   - Enter IdP Entity ID, SSO URL, Certificate
7. Configure attribute mapping and settings
8. Click **Save**

---

## Testing SSO

### Test Checklist

- [ ] Admin can access SSO configuration page
- [ ] SP metadata XML downloads correctly
- [ ] IdP metadata imports without errors
- [ ] Test login button redirects to IdP
- [ ] User can authenticate at IdP
- [ ] SAML assertion returns to Halogate
- [ ] User is created in Halogate (JIT provisioning)
- [ ] User is logged into Halogate with JWT tokens
- [ ] User can access protected resources
- [ ] User profile shows correct email, name, role
- [ ] Logout works correctly
- [ ] Second login works (existing user)

### Common Test Scenarios

**Scenario 1: New User (JIT Provisioning)**

1. User has never logged into Halogate
2. User clicks "Login with Okta"
3. User authenticates at Okta
4. Halogate creates new user account
5. User is logged in

**Scenario 2: Existing User**

1. User already has Halogate account
2. User clicks "Login with Okta"
3. User authenticates at Okta
4. Halogate matches existing user by email
5. User is logged in (no duplicate account)

**Scenario 3: Domain Restriction**

1. SSO configured with allowed domain: company.com
2. User with @company.com email → Success
3. User with @gmail.com email → Error (domain not allowed)

---

## Troubleshooting

### Issue: "SAML assertion validation failed"

**Cause:** Invalid signature or certificate mismatch

**Solution:**

1. Verify IdP certificate is correct (copy/paste error is common)
2. Ensure certificate includes `-----BEGIN CERTIFICATE-----` and `-----END CERTIFICATE-----` headers
3. Check that signature algorithm matches (RSA-SHA256 recommended)
4. Verify entity IDs match exactly

### Issue: "User email is required"

**Cause:** Email attribute not mapped correctly

**Solution:**

1. Check attribute mapping in Halogate
2. Verify IdP is sending email attribute in SAML assertion
3. Update attribute mapping to match IdP attribute name
4. Test with `email`, `emailAddress`, or full namespace URIs

### Issue: "Domain not allowed"

**Cause:** User email domain not in allowed domains list

**Solution:**

1. Check allowed domains in Halogate SSO config
2. Add user's email domain to list
3. OR remove domain restriction for testing

### Issue: "No SAML response received"

**Cause:** ACS URL mismatch or network issue

**Solution:**

1. Verify ACS URL in IdP matches Halogate ACS URL exactly
2. Check for HTTPS (not HTTP)
3. Verify firewall allows traffic from IdP
4. Check browser console for errors

### Issue: "SAML assertion expired"

**Cause:** Clock skew between IdP and Halogate

**Solution:**

1. Verify server times are synchronized (NTP)
2. Allow for clock skew (±5 minutes typical)
3. Check IdP assertion validity period

### Issue: "SSO login works but user has wrong role"

**Cause:** Default role or attribute mapping issue

**Solution:**

1. Check "Default Role" setting in Halogate
2. Update to desired role (e.g., `user`, `admin`)
3. Or configure groups attribute mapping for dynamic roles

### Debug Tools

**Check SAML Assertion:**

1. Use browser DevTools Network tab
2. Find POST to `/api/auth/sso/callback`
3. Decode SAMLResponse (Base64 → XML)
4. Verify attributes are present

**SAML Decoder Tools:**

- https://www.samltool.com/decode.php
- https://www.base64decode.org/

**Check Halogate Logs:**

```bash
# View SSO logs
grep "SSO" logs/app.log

# View SAML errors
grep "SAML" logs/error.log
```

---

## Security Best Practices

### Certificate Management

- ✅ Use strong certificates (2048-bit RSA minimum)
- ✅ Rotate certificates annually
- ✅ Keep private keys secure (never share)
- ✅ Use different certificates for dev/staging/production

### Attribute Mapping

- ✅ Always map email attribute (required)
- ✅ Use consistent attribute names across IdPs
- ✅ Validate attribute values before using
- ✅ Don't trust group memberships for critical access control

### Domain Restrictions

- ✅ Use allowed domains to restrict SSO to corporate emails
- ✅ Block personal email domains (@gmail.com, @yahoo.com)
- ✅ Verify domain ownership before allowing

### Session Management

- ✅ Configure appropriate session timeouts (1-24 hours)
- ✅ Use secure cookies (httpOnly, secure, sameSite)
- ✅ Implement logout at both SP and IdP
- ✅ Monitor for unusual login patterns

### Monitoring & Auditing

- ✅ Enable audit logging for SSO events
- ✅ Monitor failed login attempts
- ✅ Alert on SSO configuration changes
- ✅ Review SSO access logs monthly

### Disaster Recovery

- ✅ Document SSO configuration
- ✅ Back up certificates and metadata
- ✅ Have alternate admin login method (password)
- ✅ Test SSO recovery procedures

---

## API Reference

For programmatic SSO management, see:

### SSO Configuration Endpoints

```typescript
// Get SSO configuration
GET /api/sso/config
Authorization: Bearer <access-token>

// Create/update SSO configuration
POST /api/sso/config
Authorization: Bearer <access-token>
Content-Type: application/json
{
  "idpType": "okta" | "azure_ad" | "google_workspace" | "custom",
  "idpEntityId": "https://idp.example.com",
  "idpSsoUrl": "https://idp.example.com/sso",
  "idpCertificate": "-----BEGIN CERTIFICATE-----\n...",
  "attributeMapping": {
    "email": "email",
    "firstName": "firstName",
    "lastName": "lastName"
  },
  "jitProvisioningEnabled": true,
  "defaultRole": "user",
  "allowedDomains": ["company.com"]
}

// Delete SSO configuration
DELETE /api/sso/config
Authorization: Bearer <access-token>

// Parse IdP metadata
POST /api/sso/config/metadata
Authorization: Bearer <access-token>
Content-Type: application/json
{
  "metadataXml": "<EntityDescriptor>...</EntityDescriptor>"
}

// Test SSO configuration
POST /api/sso/config/test
Authorization: Bearer <access-token>

// Download SP metadata
GET /api/sso/config/sp-metadata
Authorization: Bearer <access-token>

// Enable/disable SSO
PUT /api/sso/config/toggle
Authorization: Bearer <access-token>
Content-Type: application/json
{
  "enabled": true
}
```

### SSO Authentication Endpoints

```typescript
// Initiate SSO login
GET /api/auth/sso/login/:orgId?redirect=<url>

// SAML assertion callback (POST from IdP)
POST /api/auth/sso/callback
Content-Type: application/x-www-form-urlencoded
SAMLResponse=<base64-encoded-assertion>
RelayState=<optional-redirect-url>

// SP metadata for IdP configuration
GET /api/auth/sso/metadata/:orgId

// SSO logout
POST /api/auth/sso/logout
Authorization: Bearer <access-token>

// Check SSO status for organization
GET /api/auth/sso/status/:orgId
```

---

## Related Documentation

- **[AUTH_STRATEGY_RECOMMENDATION.md](./AUTH_STRATEGY_RECOMMENDATION.md)** - Authentication strategy
- **[COGNITO_IMPLEMENTATION_GUIDE.md](./COGNITO_IMPLEMENTATION_GUIDE.md)** - Phase 1 setup
- **[ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md)** - Configuration reference
- **[server/auth/samlService.ts](./server/auth/samlService.ts)** - SAML service code
- **[server/auth/ssoRoutes.ts](./server/auth/ssoRoutes.ts)** - SSO routes
- **[server/routes/ssoConfiguration.ts](./server/routes/ssoConfiguration.ts)** - Configuration endpoints

---

## Support

For SSO configuration assistance:

- **Email:** support@halogate.io
- **Documentation:** https://docs.halogate.io/sso
- **Status Page:** https://status.halogate.io

**Enterprise Support:**

- 24/7 phone support
- Dedicated SSO implementation engineer
- Priority ticket response (<1 hour)
