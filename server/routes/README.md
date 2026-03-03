# Routes Directory

This directory contains modularized API route handlers, organized by domain.

## Structure

```
routes/
├── index.ts              # Main routes registry
├── health.ts             # Health check endpoints
├── auth/                 # Authentication & authorization
│   ├── index.ts
│   ├── login.ts
│   ├── logout.ts
│   └── session.ts
├── dsar/                 # Data Subject Access Requests
│   ├── index.ts
│   ├── create.ts
│   ├── list.ts
│   ├── process.ts
│   └── respond.ts
├── policies/             # Policy management
│   ├── index.ts
│   ├── create.ts
│   ├── list.ts
│   ├── update.ts
│   └── templates.ts
├── compliance/           # Compliance controls & scoring
│   ├── index.ts
│   ├── controls.ts
│   ├── scoring.ts
│   └── frameworks.ts
├── blockchain/           # Blockchain integration
│   ├── index.ts
│   ├── travel-rule.ts
│   ├── crypto-shredding.ts
│   ├── mica.ts
│   └── dora.ts
└── admin/                # Admin & platform operations
    ├── index.ts
    ├── organizations.ts
    ├── users.ts
    └── billing.ts
```

## Migration Plan

The current `server/routes.ts` file contains 1,661 endpoints in a single 45K-line file.

### Phase 1: Extract Non-Authenticated Routes
- [x] Health checks → `routes/health.ts`
- [ ] Public endpoints → `routes/public.ts`

### Phase 2: Extract Core Modules (Week 1-2)
- [ ] Authentication routes → `routes/auth/`
- [ ] DSAR routes → `routes/dsar/`
- [ ] Policy routes → `routes/policies/`

### Phase 3: Extract Compliance Module (Week 3)
- [ ] Compliance controls → `routes/compliance/`
- [ ] Framework scoring → `routes/compliance/`
- [ ] Audit readiness → `routes/compliance/`

### Phase 4: Extract Blockchain Module (Week 4)
- [ ] Travel Rule → `routes/blockchain/`
- [ ] Crypto-shredding → `routes/blockchain/`
- [ ] MiCA compliance → `routes/blockchain/`
- [ ] DORA resilience → `routes/blockchain/`

### Phase 5: Extract Admin Module (Week 5)
- [ ] Organization management → `routes/admin/`
- [ ] User management → `routes/admin/`
- [ ] Billing & subscriptions → `routes/admin/`
- [ ] Platform operations → `routes/admin/`

### Phase 6: Extract Remaining Modules (Week 6+)
- [ ] Third-party risk management
- [ ] Training & certifications
- [ ] Incidents & breaches
- [ ] Reporting & analytics
- [ ] Integrations hub
- [ ] Webhooks

## Guidelines

### Creating a New Route Module

1. **Create the directory:**
   ```bash
   mkdir -p server/routes/module-name
   ```

2. **Create index.ts:**
   ```typescript
   import type { Express } from 'express';

   export function registerModuleRoutes(app: Express) {
     // Import and register sub-routes
   }
   ```

3. **Create route handlers:**
   ```typescript
   // server/routes/module-name/endpoint.ts
   import { Router } from 'express';
   import { isAuthenticated } from '../middleware/auth';

   const router = Router();

   router.get('/api/module/endpoint',
     isAuthenticated,
     async (req, res) => {
       // Handler logic
     }
   );

   export default router;
   ```

4. **Register in main index:**
   ```typescript
   // server/routes/index.ts
   import { registerModuleRoutes } from './module-name';
   registerModuleRoutes(app);
   ```

### Best Practices

1. **Keep route files focused:**
   - One file per endpoint or closely related endpoints
   - Max ~200 lines per file
   - Extract complex logic to services/

2. **Use consistent patterns:**
   - RESTful conventions (GET, POST, PUT, PATCH, DELETE)
   - Consistent error handling
   - Standard response format

3. **Apply middleware appropriately:**
   - Authentication: `isAuthenticated`
   - Authorization: `requireRole(...roles)`
   - Validation: `validateBody(schema)`
   - Rate limiting: `createRateLimit(config)`

4. **Document endpoints:**
   - Add JSDoc comments
   - Include example requests/responses
   - Note required permissions

5. **Write tests:**
   - Unit tests for route logic
   - Integration tests for full flow
   - Place in `tests/routes/module-name/`

### Example Route Module

```typescript
// server/routes/dsar/create.ts
import { Router } from 'express';
import { isAuthenticated, requireRole } from '../../middleware/auth';
import { validateBody } from '../../middleware/validation';
import { createDsarSchema } from '../../schemas/dsar';
import { dsarService } from '../../services/dsar';

const router = Router();

/**
 * Create a new DSAR request
 *
 * @route POST /api/dsars
 * @access Authenticated users
 * @body {object} - DSAR request details
 * @returns {object} Created DSAR with ID and status
 */
router.post('/api/dsars',
  isAuthenticated,
  validateBody(createDsarSchema),
  async (req, res) => {
    try {
      const dsar = await dsarService.create(req.body, req.user);
      res.status(201).json(dsar);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

export default router;
```

## Testing Routes

```typescript
// tests/routes/dsar/create.test.ts
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../../server';

describe('POST /api/dsars', () => {
  it('should create a DSAR request', async () => {
    const response = await request(app)
      .post('/api/dsars')
      .set('Authorization', 'Bearer valid-token')
      .send({
        requesterId: 'user@example.com',
        type: 'access',
        description: 'I need my data',
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.status).toBe('pending');
  });
});
```

## Benefits of Modularization

✅ **Maintainability** - Easier to find and update code
✅ **Testability** - Isolated, focused tests
✅ **Team Collaboration** - Reduced merge conflicts
✅ **Code Reuse** - Shared utilities and middleware
✅ **Performance** - Faster dev server restarts
✅ **Documentation** - Self-documenting structure
✅ **Ownership** - Clear responsibility per module
