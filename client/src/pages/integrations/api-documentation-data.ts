import {
  FileText,
  AlertTriangle,
  Shield,
  Webhook,
  Key,
} from "lucide-react";

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export interface Endpoint {
  method: HttpMethod;
  path: string;
  description: string;
  auth: "Bearer token" | "API Key" | "Bearer token or API Key";
  requestSchema?: string;
  responseSchema: string;
  curlExample: string;
}

export interface ApiCategory {
  id: string;
  name: string;
  description: string;
  icon: typeof FileText;
  endpoints: Endpoint[];
}

export const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: "bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30",
  POST: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
  PATCH: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  DELETE: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
};

export const API_CATEGORIES: ApiCategory[] = [
  {
    id: "dsars",
    name: "DSARs API",
    description: "Manage Data Subject Access Requests",
    icon: FileText,
    endpoints: [
      {
        method: "GET",
        path: "/api/dsars",
        description: "List all DSARs with optional filtering and pagination",
        auth: "Bearer token or API Key",
        responseSchema: `{
  "data": [
    {
      "id": "dsar_abc123",
      "type": "access" | "erasure" | "portability",
      "status": "pending" | "in_progress" | "completed" | "rejected",
      "subjectEmail": "user@example.com",
      "createdAt": "2026-01-15T10:30:00Z",
      "dueDate": "2026-02-15T10:30:00Z"
    }
  ],
  "total": 42,
  "page": 1,
  "limit": 20
}`,
        curlExample: `curl -X GET "{baseUrl}/api/dsars?status=pending&page=1&limit=20" \\
  -H "Authorization: Bearer YOUR_TOKEN"`,
      },
      {
        method: "GET",
        path: "/api/dsars/:id",
        description: "Get a specific DSAR by ID",
        auth: "Bearer token or API Key",
        responseSchema: `{
  "id": "dsar_abc123",
  "type": "access",
  "status": "in_progress",
  "subjectEmail": "user@example.com",
  "subjectName": "John Doe",
  "requestDetails": "Request for all personal data",
  "createdAt": "2026-01-15T10:30:00Z",
  "dueDate": "2026-02-15T10:30:00Z",
  "assignedTo": "privacy@company.com",
  "notes": []
}`,
        curlExample: `curl -X GET "{baseUrl}/api/dsars/dsar_abc123" \\
  -H "X-API-Key: YOUR_API_KEY"`,
      },
      {
        method: "POST",
        path: "/api/dsars",
        description: "Create a new DSAR",
        auth: "Bearer token or API Key",
        requestSchema: `{
  "type": "access" | "erasure" | "portability",
  "subjectEmail": "user@example.com",
  "subjectName": "John Doe",
  "requestDetails": "Request for all personal data"
}`,
        responseSchema: `{
  "id": "dsar_new123",
  "type": "access",
  "status": "pending",
  "createdAt": "2026-01-20T14:00:00Z",
  "dueDate": "2026-02-20T14:00:00Z"
}`,
        curlExample: `curl -X POST "{baseUrl}/api/dsars" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"type":"access","subjectEmail":"user@example.com","subjectName":"John Doe"}'`,
      },
      {
        method: "PATCH",
        path: "/api/dsars/:id",
        description: "Update DSAR status or details",
        auth: "Bearer token",
        requestSchema: `{
  "status": "in_progress" | "completed" | "rejected",
  "assignedTo": "privacy@company.com",
  "notes": "Processing request"
}`,
        responseSchema: `{
  "id": "dsar_abc123",
  "status": "in_progress",
  "updatedAt": "2026-01-20T15:00:00Z"
}`,
        curlExample: `curl -X PATCH "{baseUrl}/api/dsars/dsar_abc123" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"status":"in_progress","assignedTo":"privacy@company.com"}'`,
      },
    ],
  },
  {
    id: "incidents",
    name: "Incidents API",
    description: "Track and manage privacy incidents",
    icon: AlertTriangle,
    endpoints: [
      {
        method: "GET",
        path: "/api/incidents",
        description: "List all privacy incidents",
        auth: "Bearer token or API Key",
        responseSchema: `{
  "data": [
    {
      "id": "inc_xyz789",
      "title": "Unauthorized Data Access",
      "severity": "high" | "medium" | "low" | "critical",
      "status": "open" | "investigating" | "resolved" | "closed",
      "reportedAt": "2026-01-18T09:00:00Z",
      "affectedRecords": 150
    }
  ],
  "total": 12
}`,
        curlExample: `curl -X GET "{baseUrl}/api/incidents?severity=high" \\
  -H "Authorization: Bearer YOUR_TOKEN"`,
      },
      {
        method: "GET",
        path: "/api/incidents/:id",
        description: "Get incident details",
        auth: "Bearer token or API Key",
        responseSchema: `{
  "id": "inc_xyz789",
  "title": "Unauthorized Data Access",
  "description": "Detailed incident description",
  "severity": "high",
  "status": "investigating",
  "reportedAt": "2026-01-18T09:00:00Z",
  "affectedRecords": 150,
  "rootCause": "Configuration error",
  "timeline": []
}`,
        curlExample: `curl -X GET "{baseUrl}/api/incidents/inc_xyz789" \\
  -H "X-API-Key: YOUR_API_KEY"`,
      },
      {
        method: "POST",
        path: "/api/incidents",
        description: "Report a new privacy incident",
        auth: "Bearer token",
        requestSchema: `{
  "title": "Incident Title",
  "description": "Detailed description",
  "severity": "high" | "medium" | "low" | "critical",
  "affectedRecords": 150,
  "dataCategories": ["personal", "financial"]
}`,
        responseSchema: `{
  "id": "inc_new456",
  "status": "open",
  "createdAt": "2026-01-20T10:00:00Z"
}`,
        curlExample: `curl -X POST "{baseUrl}/api/incidents" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Data Breach","severity":"critical","affectedRecords":500}'`,
      },
      {
        method: "PATCH",
        path: "/api/incidents/:id",
        description: "Update incident status or details",
        auth: "Bearer token",
        requestSchema: `{
  "status": "investigating" | "resolved" | "closed",
  "rootCause": "Description of root cause",
  "remediation": "Steps taken to resolve"
}`,
        responseSchema: `{
  "id": "inc_xyz789",
  "status": "resolved",
  "updatedAt": "2026-01-21T14:00:00Z"
}`,
        curlExample: `curl -X PATCH "{baseUrl}/api/incidents/inc_xyz789" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"status":"resolved","rootCause":"Configuration error"}'`,
      },
    ],
  },
  {
    id: "policies",
    name: "Policies API",
    description: "Manage privacy policies and documents",
    icon: Shield,
    endpoints: [
      {
        method: "GET",
        path: "/api/policies",
        description: "List all privacy policies",
        auth: "Bearer token or API Key",
        responseSchema: `{
  "data": [
    {
      "id": "pol_abc123",
      "title": "Data Protection Policy",
      "type": "internal" | "external",
      "version": "2.1",
      "status": "active" | "draft" | "archived",
      "lastUpdated": "2026-01-10T12:00:00Z"
    }
  ],
  "total": 17
}`,
        curlExample: `curl -X GET "{baseUrl}/api/policies?status=active" \\
  -H "Authorization: Bearer YOUR_TOKEN"`,
      },
      {
        method: "GET",
        path: "/api/policies/:id",
        description: "Get policy details and content",
        auth: "Bearer token or API Key",
        responseSchema: `{
  "id": "pol_abc123",
  "title": "Data Protection Policy",
  "type": "internal",
  "version": "2.1",
  "status": "active",
  "content": "Full policy content...",
  "owner": "privacy@company.com",
  "approvedBy": "ciso@company.com",
  "effectiveDate": "2026-01-01T00:00:00Z"
}`,
        curlExample: `curl -X GET "{baseUrl}/api/policies/pol_abc123" \\
  -H "X-API-Key: YOUR_API_KEY"`,
      },
      {
        method: "POST",
        path: "/api/policies",
        description: "Create a new policy",
        auth: "Bearer token",
        requestSchema: `{
  "title": "Policy Title",
  "type": "internal" | "external",
  "content": "Full policy content",
  "owner": "owner@company.com"
}`,
        responseSchema: `{
  "id": "pol_new789",
  "version": "1.0",
  "status": "draft",
  "createdAt": "2026-01-20T11:00:00Z"
}`,
        curlExample: `curl -X POST "{baseUrl}/api/policies" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"New Policy","type":"internal","content":"Policy content..."}'`,
      },
    ],
  },
  {
    id: "webhooks",
    name: "Webhooks API",
    description: "Configure webhook notifications",
    icon: Webhook,
    endpoints: [
      {
        method: "GET",
        path: "/api/webhooks",
        description: "List all configured webhooks",
        auth: "Bearer token",
        responseSchema: `{
  "data": [
    {
      "id": "wh_abc123",
      "url": "https://your-app.com/webhook",
      "events": ["dsar.created", "incident.created"],
      "status": "active" | "paused",
      "createdAt": "2026-01-05T08:00:00Z"
    }
  ]
}`,
        curlExample: `curl -X GET "{baseUrl}/api/webhooks" \\
  -H "Authorization: Bearer YOUR_TOKEN"`,
      },
      {
        method: "POST",
        path: "/api/webhooks",
        description: "Create a new webhook",
        auth: "Bearer token",
        requestSchema: `{
  "url": "https://your-app.com/webhook",
  "events": ["dsar.created", "dsar.completed", "incident.created"],
  "secret": "your_webhook_secret"
}`,
        responseSchema: `{
  "id": "wh_new456",
  "url": "https://your-app.com/webhook",
  "status": "active",
  "createdAt": "2026-01-20T12:00:00Z"
}`,
        curlExample: `curl -X POST "{baseUrl}/api/webhooks" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"url":"https://your-app.com/webhook","events":["dsar.created"]}'`,
      },
      {
        method: "PATCH",
        path: "/api/webhooks/:id",
        description: "Update webhook configuration",
        auth: "Bearer token",
        requestSchema: `{
  "url": "https://new-url.com/webhook",
  "events": ["dsar.created"],
  "status": "active" | "paused"
}`,
        responseSchema: `{
  "id": "wh_abc123",
  "status": "paused",
  "updatedAt": "2026-01-20T13:00:00Z"
}`,
        curlExample: `curl -X PATCH "{baseUrl}/api/webhooks/wh_abc123" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"status":"paused"}'`,
      },
      {
        method: "DELETE",
        path: "/api/webhooks/:id",
        description: "Delete a webhook",
        auth: "Bearer token",
        responseSchema: `{
  "success": true,
  "message": "Webhook deleted successfully"
}`,
        curlExample: `curl -X DELETE "{baseUrl}/api/webhooks/wh_abc123" \\
  -H "Authorization: Bearer YOUR_TOKEN"`,
      },
    ],
  },
  {
    id: "api-keys",
    name: "API Keys API",
    description: "Manage API keys for authentication",
    icon: Key,
    endpoints: [
      {
        method: "GET",
        path: "/api/keys",
        description: "List all API keys (masked)",
        auth: "Bearer token",
        responseSchema: `{
  "data": [
    {
      "id": "key_abc123",
      "name": "Production Key",
      "prefix": "hg_live_abc...",
      "permissions": ["read", "write"],
      "lastUsed": "2026-01-19T16:00:00Z",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ]
}`,
        curlExample: `curl -X GET "{baseUrl}/api/keys" \\
  -H "Authorization: Bearer YOUR_TOKEN"`,
      },
      {
        method: "POST",
        path: "/api/keys",
        description: "Create a new API key",
        auth: "Bearer token",
        requestSchema: `{
  "name": "My API Key",
  "permissions": ["read", "write"],
  "expiresAt": "2026-01-01T00:00:00Z"
}`,
        responseSchema: `{
  "id": "key_new789",
  "name": "My API Key",
  "key": "hg_live_xxxxxxxxxxxxxxxxxxxxxxxx",
  "createdAt": "2026-01-20T14:00:00Z"
}`,
        curlExample: `curl -X POST "{baseUrl}/api/keys" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Production Key","permissions":["read","write"]}'`,
      },
      {
        method: "DELETE",
        path: "/api/keys/:id",
        description: "Revoke an API key",
        auth: "Bearer token",
        responseSchema: `{
  "success": true,
  "message": "API key revoked successfully"
}`,
        curlExample: `curl -X DELETE "{baseUrl}/api/keys/key_abc123" \\
  -H "Authorization: Bearer YOUR_TOKEN"`,
      },
    ],
  },
];
