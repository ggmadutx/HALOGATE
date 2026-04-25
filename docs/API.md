# Halogate API Documentation

## Overview

The Halogate API provides comprehensive endpoints for privacy compliance, blockchain integration, and enterprise governance. This document provides an overview of the API structure and key endpoints.

**Base URL:** `https://api.halogate.io` (or your deployment URL)
**API Version:** v1
**Authentication:** Session-based authentication via OpenID Connect

---

## Table of Contents

1. [Authentication](#authentication)
2. [Health Checks](#health-checks)
3. [Core Modules](#core-modules)
4. [Rate Limiting](#rate-limiting)
5. [Error Handling](#error-handling)
6. [Pagination](#pagination)

---

## Authentication

### Login

```http
GET /api/login
```

Initiates the OpenID Connect login flow.

### Get Current User

```http
GET /api/auth/user
```

Returns the currently authenticated user's profile.

**Response:**

```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "John Doe",
  "role": "compliance_officer",
  "orgId": 123
}
```

### Logout

```http
GET /api/logout
```

Logs out the current user and clears the session.

---

## Health Checks

### Basic Health Check

```http
GET /health
```

Returns a simple 200 OK if the server is running.

**Response:**

```json
{
  "status": "ok"
}
```

### Readiness Probe

```http
GET /health/ready
```

Checks if the application is ready to serve traffic (database connectivity, etc.).

**Response:**

```json
{
  "status": "healthy",
  "timestamp": "2025-01-05T12:00:00Z",
  "uptime": 12345.67,
  "version": "1.0.0",
  "checks": {
    "database": {
      "status": "pass",
      "message": "Database connected",
      "responseTime": 45
    },
    "memory": {
      "status": "pass",
      "message": "Memory usage: 512MB / 1024MB (50%)"
    }
  }
}
```

### Detailed Status

```http
GET /health/status
```

Provides comprehensive health information for monitoring dashboards.

---

## Core Modules

### Data Subject Access Requests (DSARs)

#### List DSARs

```http
GET /api/dsars?page=1&limit=20
```

**Query Parameters:**

- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `status` (optional): Filter by status (pending, in_progress, completed, rejected)

**Response:**

```json
{
  "data": [
    {
      "id": 1,
      "requesterId": "user@example.com",
      "type": "access",
      "status": "in_progress",
      "createdAt": "2025-01-01T00:00:00Z",
      "dueDate": "2025-01-30T23:59:59Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

#### Create DSAR

```http
POST /api/dsars
Content-Type: application/json
```

**Request Body:**

```json
{
  "requesterId": "user@example.com",
  "type": "access",
  "description": "Request for all personal data",
  "priority": "normal"
}
```

### Policies

#### List Policies

```http
GET /api/policies?category=privacy
```

**Query Parameters:**

- `category` (optional): Filter by category
- `framework` (optional): Filter by compliance framework
- `status` (optional): Filter by status (draft, active, archived)

#### Get Policy by ID

```http
GET /api/policies/:id
```

### Compliance Controls

#### List Controls

```http
GET /api/controls?framework=GDPR
```

**Query Parameters:**

- `framework` (optional): Filter by framework (GDPR, HIPAA, SOC2, ISO27001, etc.)
- `status` (optional): Filter by implementation status

#### Update Control Status

```http
PATCH /api/controls/:id
Content-Type: application/json
```

**Request Body:**

```json
{
  "status": "implemented",
  "notes": "Control fully implemented and tested"
}
```

### Compliance Scoring

#### Get Compliance Score

```http
GET /api/compliance-scores/:framework
```

Returns real-time compliance score for a specific framework.

**Response:**

```json
{
  "framework": "GDPR",
  "score": 87.5,
  "totalControls": 100,
  "implementedControls": 88,
  "lastUpdated": "2025-01-05T12:00:00Z",
  "breakdown": {
    "lawfulness": 95,
    "security": 82,
    "transparency": 90
  }
}
```

### Blockchain Integration

#### List Travel Rule Transfers

```http
GET /api/blockchain/travel-rule/transfers
```

#### Create Travel Rule Message

```http
POST /api/blockchain/travel-rule/messages
Content-Type: application/json
```

**Request Body:**

```json
{
  "originatorVasp": "VASP001",
  "beneficiaryVasp": "VASP002",
  "amount": 10000,
  "currency": "USD",
  "originatorInfo": {
    "name": "John Doe",
    "address": "123 Main St"
  }
}
```

### Crypto-Shredding

#### Create Encryption Vault

```http
POST /api/crypto-shredding/vaults
Content-Type: application/json
```

#### Destroy Keys

```http
DELETE /api/crypto-shredding/vaults/:vaultId/keys
```

Makes data cryptographically unrecoverable.

---

## Rate Limiting

All API endpoints are rate-limited to prevent abuse:

- **Authenticated requests:** 1000 requests per hour per user
- **Public endpoints:** 100 requests per hour per IP
- **Critical operations:** 10 requests per minute per user

Rate limit headers are included in all responses:

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 950
X-RateLimit-Reset: 1704459600
```

---

## Error Handling

### Error Response Format

All errors follow a consistent format:

```json
{
  "error": "Resource not found",
  "code": "NOT_FOUND",
  "details": {
    "resource": "policy",
    "id": 123
  },
  "timestamp": "2025-01-05T12:00:00Z"
}
```

### HTTP Status Codes

- `200 OK` - Request succeeded
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request parameters
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `422 Unprocessable Entity` - Validation failed
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error
- `503 Service Unavailable` - Service temporarily unavailable

---

## Pagination

All list endpoints support pagination:

**Query Parameters:**

- `page` (default: 1): Page number
- `limit` (default: 20, max: 100): Items per page

**Response Format:**

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

## Webhooks

Subscribe to events via webhooks:

```http
POST /api/webhooks
Content-Type: application/json
```

**Request Body:**

```json
{
  "url": "https://your-domain.com/webhook",
  "events": ["dsar.completed", "policy.updated", "incident.created"],
  "secret": "your-webhook-secret"
}
```

**Supported Events:**

- `dsar.created`, `dsar.completed`
- `policy.created`, `policy.updated`
- `incident.created`, `incident.resolved`
- `compliance.score_updated`
- `blockchain.transfer.completed`

---

## SDKs and Tools

### Official SDKs

- **Node.js:** `npm install @halogate/sdk`
- **Python:** `pip install halogate-sdk`
- **Go:** `go get github.com/halogate/sdk-go`

### Example Usage (Node.js)

```javascript
const Halogate = require("@halogate/sdk");

const client = new Halogate({
  apiKey: process.env.HALOGATE_API_KEY,
  baseUrl: "https://api.halogate.io",
});

// Create a DSAR
const dsar = await client.dsars.create({
  requesterId: "user@example.com",
  type: "access",
});

// Get compliance score
const score = await client.compliance.getScore("GDPR");
console.log(`GDPR Compliance: ${score.score}%`);
```

---

## OpenAPI Specification

For a complete machine-readable API specification, download our OpenAPI 3.0 schema:

```http
GET /api/openapi.json
```

Import this into tools like Postman, Insomnia, or Swagger UI for interactive API exploration.

---

## Support

- **Documentation:** https://docs.halogate.io
- **API Status:** https://status.halogate.io
- **Support Email:** support@halogate.io
- **Developer Discord:** https://discord.gg/halogate

---

## Changelog

### Version 1.0.0 (2025-01-05)

- Initial API release
- 1,661 endpoints across all modules
- Support for GDPR, HIPAA, SOC2, ISO27001, MiCA, DORA
- 153 integration connectors
- Blockchain compliance features
- Crypto-shredding capabilities
