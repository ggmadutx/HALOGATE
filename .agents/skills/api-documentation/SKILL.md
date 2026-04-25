# API Documentation Generator Skill

## When to Use

Activate when the user asks to generate, update, or review API documentation. Also use when adding new API endpoints to ensure they're documented. Halogate has 160+ route files in `server/routes/` — documentation is critical for partner integrations and white-label deployments.

## Project Context

- **Framework**: Express.js with TypeScript
- **Route directory**: `server/routes/` (160+ files)
- **Main router registration**: `server/routes.ts`
- **Auth middleware**: `isAuthenticated`, `requireRole`, `requirePlatformRole` from `server/routes/shared/middleware.ts`
- **Validation**: Zod schemas from `drizzle-zod` and `shared/schema.ts`
- **Response format**: JSON with consistent error shapes

## Documentation Format

### Per-Endpoint Documentation

For each endpoint, document:

````
### METHOD /api/path

**Auth**: Required | Public | Role-based (specify roles)
**Description**: One-line purpose

**Request Body** (for POST/PATCH/PUT):
| Field | Type | Required | Description |
|-------|------|----------|-------------|

**Query Parameters** (for GET):
| Param | Type | Default | Description |
|-------|------|---------|-------------|

**Response** (200):
```json
{ "example": "response" }
````

**Errors**:

- 401: Unauthorized
- 403: Insufficient role
- 404: Resource not found
- 422: Validation error

````

### Grouping
Group endpoints by domain area matching the route file organization:
- **Authentication** — `/api/auth/*`
- **Compliance** — `/api/compliance/*`, `/api/controls/*`, `/api/gap-analysis/*`
- **Privacy** — `/api/privacy/*`, `/api/consent/*`, `/api/dsar/*`
- **Blockchain** — `/api/blockchain/*`, `/api/token-launch/*`, `/api/chain-evidence/*`
- **Audit** — `/api/audit/*`, `/api/evidence/*`, `/api/findings/*`
- **Healthcare** — `/api/healthcare-governance/*`
- **Partner** — `/api/partner/*`, `/api/reseller/*`
- **Admin/Platform** — `/api/admin/*`, `/api/platform/*`
- **Regulatory** — `/api/regulatory/*`, `/api/mica/*`, `/api/dora/*`
- **Security** — `/api/security/*`, `/api/kms/*`
- **Operations** — `/api/operations/*`, `/api/billing/*`

## Generation Process

### Step 1: Scan Routes
```bash
# Find all route registration patterns
grep -rn "router\.\(get\|post\|put\|patch\|delete\)" server/routes/ --include="*.ts"
````

### Step 2: Extract Metadata Per Route

For each route, identify:

1. HTTP method and path
2. Middleware chain (auth requirements)
3. Request body validation schema (Zod)
4. Response shape from handler return
5. Error cases from conditionals

### Step 3: Generate OpenAPI-Compatible Spec

Output as either:

- Markdown documentation (for human consumption)
- OpenAPI 3.0 YAML/JSON (for tooling like Swagger UI)

### Step 4: Validate

- Every registered route has documentation
- Request/response examples match actual schemas
- Auth requirements match middleware chain

## OpenAPI 3.0 Template

```yaml
openapi: 3.0.0
info:
  title: Halogate API
  version: 1.0.0
  description: Enterprise privacy compliance platform API
servers:
  - url: /api
paths:
  /endpoint:
    get:
      tags: [Domain]
      summary: Short description
      security:
        - bearerAuth: []
      parameters: []
      responses:
        "200":
          description: Success
          content:
            application/json:
              schema:
                type: object
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
```

## Best Practices

- Keep descriptions action-oriented ("Create a new audit finding" not "This endpoint is used to create...")
- Document rate limits if applicable
- Include example curl commands for critical endpoints
- Note which endpoints are internal-only vs partner-accessible
- Flag deprecated endpoints clearly
