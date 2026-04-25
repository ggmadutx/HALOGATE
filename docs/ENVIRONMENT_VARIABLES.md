# Environment Variables Documentation

This document provides detailed information about all environment variables required for the Halogate platform, with special focus on authentication configuration.

## Quick Start

1. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

2. Update required variables (marked as **Required**)

3. For AWS Cognito setup, run the automated script:
   ```bash
   npx tsx server/scripts/setupCognito.ts
   ```

---

## Authentication Variables

### AWS Cognito (Production Authentication) ✅ RECOMMENDED

Modern JWT-based authentication with enterprise SSO support. This is the recommended authentication method for production deployments.

| Variable               | Required     | Description                                              | Example                |
| ---------------------- | ------------ | -------------------------------------------------------- | ---------------------- |
| `COGNITO_REGION`       | **Required** | AWS region where Cognito User Pool is hosted             | `us-east-2`            |
| `COGNITO_USER_POOL_ID` | **Required** | Cognito User Pool ID (from AWS Console or setup script)  | `us-east-2_ABC123DEF`  |
| `COGNITO_CLIENT_ID`    | **Required** | Cognito App Client ID (from AWS Console or setup script) | `1a2b3c4d5e6f7g8h9i0j` |

**How to get these values:**

1. **Automated Setup (Recommended):**

   ```bash
   npx tsx server/scripts/setupCognito.ts
   ```

   This script will:
   - Create a Cognito User Pool with security best practices
   - Configure password policies (12+ chars, complexity requirements)
   - Set up email verification
   - Enable optional MFA
   - Output the required environment variables

2. **Manual Setup:**
   - Go to AWS Console → Cognito
   - Create a new User Pool
   - Create an App Client
   - Copy the User Pool ID and Client ID

**Features Enabled:**

- ✅ Email/password authentication
- ✅ JWT token-based sessions (1 hour access, 30 day refresh)
- ✅ Email verification
- ✅ Optional MFA (TOTP)
- ✅ Password reset via email
- ✅ Custom attributes (orgProfileId, role)
- ✅ Enterprise SSO support (Phase 2 - SAML federation)

**Security Features:**

- Password complexity: 12+ chars, uppercase, lowercase, numbers, symbols
- Token expiration: 1 hour access tokens, 30 day refresh tokens
- Secure password recovery
- User existence protection (security best practice)
- Account lockout after failed attempts

**Cost:**

- Free tier: 50,000 Monthly Active Users (MAUs) - Forever
- Paid tier: $0.0055/MAU for 50,001-100,000 MAUs
- Expected cost: $0/month (under free tier for years)

---

### Replit Auth (Legacy) ⚠️ DEPRECATED

OpenID Connect (OIDC) authentication via Replit. This is being deprecated in favor of AWS Cognito.

| Variable     | Required | Description            | Example                   |
| ------------ | -------- | ---------------------- | ------------------------- |
| `ISSUER_URL` | Legacy   | Replit OIDC issuer URL | `https://replit.com/oidc` |
| `REPL_ID`    | Legacy   | Your Repl ID           | `your-repl-id-here`       |

**Status:** These variables will be removed after Cognito migration is complete (estimated: 30 days after migration).

**Migration Path:**

1. Run dry-run migration: `npx tsx server/scripts/migrateToCognito.ts --dry-run`
2. Execute migration: `npx tsx server/scripts/migrateToCognito.ts`
3. Parallel run both auth systems for 1 week
4. Cutover to Cognito-only
5. Remove these variables after 30 days

---

## AWS Services Configuration

### AWS Credentials

Required for all AWS services (S3, KMS, Secrets Manager, Cognito, Bedrock, etc.).

| Variable                | Required     | Description                 | Example                                    |
| ----------------------- | ------------ | --------------------------- | ------------------------------------------ |
| `AWS_REGION`            | **Required** | AWS region for all services | `us-east-1`                                |
| `AWS_ACCESS_KEY_ID`     | **Required** | AWS access key ID           | `AKIAIOSFODNN7EXAMPLE`                     |
| `AWS_SECRET_ACCESS_KEY` | **Required** | AWS secret access key       | `wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY` |

**Best Practices:**

- Use IAM roles instead of access keys when possible (e.g., in EC2, ECS, Lambda)
- If using access keys, create a dedicated IAM user with minimum required permissions
- Never commit credentials to version control
- Rotate credentials regularly (every 90 days recommended)

**Required IAM Permissions:**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "cognito-idp:*",
        "s3:*",
        "kms:*",
        "secretsmanager:*",
        "bedrock:*",
        "macie2:*",
        "ses:*"
      ],
      "Resource": "*"
    }
  ]
}
```

---

## Database Configuration

| Variable       | Required     | Description                  | Example                                        |
| -------------- | ------------ | ---------------------------- | ---------------------------------------------- |
| `DATABASE_URL` | **Required** | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/dbname` |

**Format:**

```
postgresql://[username]:[password]@[host]:[port]/[database]?[options]
```

**SSL Connection (Production):**

```
postgresql://user:pass@host:5432/db?sslmode=require
```

---

## Security Configuration

### Session Management

| Variable         | Required     | Description                       | Example                                |
| ---------------- | ------------ | --------------------------------- | -------------------------------------- |
| `SESSION_SECRET` | **Required** | Secret key for session encryption | Generate using: `openssl rand -hex 32` |

**CRITICAL:** Must be at least 32 characters. Use a cryptographically secure random value.

### File Encryption

| Variable              | Required     | Description                             | Example                                |
| --------------------- | ------------ | --------------------------------------- | -------------------------------------- |
| `FILE_ENCRYPTION_KEY` | **Required** | AES-256 encryption key for file storage | Generate using: `openssl rand -hex 32` |
| `UPLOAD_DIR`          | Optional     | Directory for encrypted file uploads    | `./secure-uploads`                     |
| `MAX_FILE_AGE_DAYS`   | Optional     | Days to retain uploaded files           | `365`                                  |

### Event Bus Security

| Variable           | Required     | Description                              | Example                                |
| ------------------ | ------------ | ---------------------------------------- | -------------------------------------- |
| `EVENT_BUS_SECRET` | **Required** | HMAC secret for event bus authentication | Generate using: `openssl rand -hex 32` |

---

## Optional Services

### Redis (Caching)

| Variable    | Required | Description                         | Example                  |
| ----------- | -------- | ----------------------------------- | ------------------------ |
| `REDIS_URL` | Optional | Redis connection string for caching | `redis://localhost:6379` |

**Benefits:**

- 80-95% faster response times for cached queries
- Reduces database load
- Session storage (alternative to in-memory)

**Fallback:** If not provided, uses in-memory caching (memorystore)

### Sentry (Error Tracking)

| Variable     | Required | Description                   | Example                     |
| ------------ | -------- | ----------------------------- | --------------------------- |
| `SENTRY_DSN` | Optional | Sentry DSN for error tracking | `https://xxx@sentry.io/123` |

**Benefits:**

- Real-time error monitoring
- Performance tracking
- Release tracking
- User impact analysis

### Email (AWS SES)

Email notifications are sent via AWS SES using the AWS credentials configured above.

**Required SES Setup:**

1. Verify sender email address in AWS SES
2. Verify recipient email addresses (sandbox) or request production access
3. No additional environment variables needed (uses AWS credentials)

**Email Features:**

- DSAR notifications
- Password reset emails
- Account verification
- Breach notifications
- Compliance reports

---

## AI Services Configuration

### OpenAI (Primary AI Provider)

| Variable                          | Required     | Description                      | Example                     |
| --------------------------------- | ------------ | -------------------------------- | --------------------------- |
| `OPENAI_API_KEY`                  | **Required** | OpenAI API key for GPT-4         | `sk-proj-...`               |
| `AI_INTEGRATIONS_OPENAI_API_KEY`  | Optional     | Separate key for AI integrations | `sk-proj-...`               |
| `AI_INTEGRATIONS_OPENAI_BASE_URL` | Optional     | Custom OpenAI endpoint           | `https://api.openai.com/v1` |

**Used for:**

- Control mapping (GPT-4o)
- Policy generation
- Gap analysis
- Risk assessment

### Anthropic Claude (AWS Bedrock)

| Variable            | Required | Description                            | Example      |
| ------------------- | -------- | -------------------------------------- | ------------ |
| `ANTHROPIC_API_KEY` | Optional | Direct Anthropic API key (not Bedrock) | `sk-ant-...` |

**Note:** Halogate primarily uses Claude via AWS Bedrock, which uses AWS credentials (no separate API key needed). This variable is only for direct Anthropic API access.

**AWS Bedrock Models Available:**

- Claude 3.5 Sonnet (primary - best quality)
- Claude 3 Opus (highest quality, slower)
- Claude 3 Haiku (fastest, lower cost)
- Llama models
- Mistral models

---

## Application Configuration

### General Settings

| Variable       | Required     | Description             | Example                       |
| -------------- | ------------ | ----------------------- | ----------------------------- |
| `NODE_ENV`     | **Required** | Application environment | `production` or `development` |
| `PORT`         | Optional     | HTTP server port        | `5000` (default)              |
| `FRONTEND_URL` | Optional     | Frontend URL for CORS   | `https://app.halogate.io`     |

### Feature Flags

| Variable               | Required | Description                        | Example                     |
| ---------------------- | -------- | ---------------------------------- | --------------------------- |
| `SKIP_STARTUP_SEEDS`   | Optional | Disable automatic database seeding | `true` or `false` (default) |
| `MALWARE_SCAN_ENABLED` | Optional | Enable ClamAV malware scanning     | `true` (default)            |

---

## Development vs Production

### Development Environment

Minimal required variables for local development:

```bash
# Database
DATABASE_URL=postgresql://localhost:5432/halogate_dev

# Session & Security
SESSION_SECRET=dev-secret-minimum-32-characters-required
FILE_ENCRYPTION_KEY=dev-encryption-key-32-chars-min
EVENT_BUS_SECRET=dev-event-bus-secret-32-chars

# AWS (if testing AWS features)
AWS_REGION=us-east-2
AWS_ACCESS_KEY_ID=your-dev-key
AWS_SECRET_ACCESS_KEY=your-dev-secret

# Cognito (if testing authentication)
COGNITO_REGION=us-east-2
COGNITO_USER_POOL_ID=us-east-2_DEVPOOL
COGNITO_CLIENT_ID=dev-client-id

# AI (if testing AI features)
OPENAI_API_KEY=sk-your-dev-key

# Environment
NODE_ENV=development
PORT=5000
```

### Production Environment

All variables from `.env.example` should be configured with production values:

✅ **Must Use:**

- Strong random secrets (32+ characters)
- Production AWS credentials with appropriate permissions
- Production Cognito User Pool
- Production database with SSL
- Redis for caching (recommended)
- Sentry for error tracking (recommended)

❌ **Must Not Use:**

- Default/example values
- Development credentials
- Hardcoded secrets
- Plain HTTP (use HTTPS)

---

## Troubleshooting

### Cognito Issues

**"Cognito is not configured"**

- Verify `COGNITO_USER_POOL_ID` and `COGNITO_CLIENT_ID` are set
- Verify `COGNITO_REGION` matches your User Pool region
- Run: `node -e "console.log(process.env.COGNITO_USER_POOL_ID)"`

**"Invalid token"**

- Token may be expired (1 hour access token lifetime)
- Use refresh token to get new access token: `POST /api/auth/refresh`
- Verify User Pool ID matches the token's `iss` claim

**"User pool not found"**

- Verify AWS credentials have access to Cognito
- Verify region is correct
- Check User Pool exists in AWS Console

### AWS Credentials Issues

**"The security token included in the request is invalid"**

- AWS credentials are incorrect or expired
- Verify `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`
- Check IAM user has required permissions

**"Access Denied"**

- IAM user lacks required permissions
- Add necessary service permissions (see IAM Permissions section above)

### Database Issues

**"Connection refused"**

- Database is not running
- Wrong host/port in `DATABASE_URL`
- Firewall blocking connection

**"SSL required"**

- Add `?sslmode=require` to `DATABASE_URL`
- Example: `postgresql://user:pass@host:5432/db?sslmode=require`

---

## Security Checklist

Before deploying to production:

- [ ] All secrets are randomly generated (32+ characters)
- [ ] AWS credentials use IAM roles (preferred) or restricted IAM user
- [ ] Database connection uses SSL (`?sslmode=require`)
- [ ] `NODE_ENV=production` is set
- [ ] `SESSION_SECRET` is unique and not in version control
- [ ] `FILE_ENCRYPTION_KEY` is unique and backed up securely
- [ ] `EVENT_BUS_SECRET` is unique and not shared
- [ ] Cognito User Pool has production password policies
- [ ] AWS SES is out of sandbox mode (for email notifications)
- [ ] Sentry is configured for error tracking
- [ ] Redis is configured for production caching
- [ ] All `.env` files are in `.gitignore`
- [ ] Credentials are stored in secure vault (AWS Secrets Manager, etc.)

---

## Related Documentation

- **[COGNITO_IMPLEMENTATION_GUIDE.md](./COGNITO_IMPLEMENTATION_GUIDE.md)** - Step-by-step Cognito setup
- **[AUTH_STRATEGY_RECOMMENDATION.md](./AUTH_STRATEGY_RECOMMENDATION.md)** - Authentication strategy
- **[.env.example](./.env.example)** - Example environment file
- **[server/auth/cognitoAuthService.ts](./server/auth/cognitoAuthService.ts)** - Cognito service code
- **[server/auth/cognitoRoutes.ts](./server/auth/cognitoRoutes.ts)** - Authentication API endpoints
- **[server/scripts/setupCognito.ts](./server/scripts/setupCognito.ts)** - Automated setup script
- **[server/scripts/migrateToCognito.ts](./server/scripts/migrateToCognito.ts)** - User migration script
