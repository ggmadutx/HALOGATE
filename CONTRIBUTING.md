# Contributing to Halogate

Thank you for your interest in contributing to Halogate! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Workflow](#development-workflow)
4. [Coding Standards](#coding-standards)
5. [Testing](#testing)
6. [Pull Request Process](#pull-request-process)
7. [Commit Messages](#commit-messages)

---

## Code of Conduct

By participating in this project, you agree to maintain a respectful, inclusive, and professional environment. We do not tolerate harassment, discrimination, or disruptive behavior.

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- npm or compatible package manager
- Git

### Initial Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com/ggmadutx/HALOGATE.git
   cd HALOGATE
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Set up environment variables:**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Set up the database:**

   ```bash
   npm run db:push
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```

The Node app is available at `http://localhost:5000`. Local Wrangler is available at `http://localhost:8787`.

### Using Docker (Alternative)

```bash
docker-compose up
```

---

## Development Workflow

### Branch Strategy

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `fix/*` - Bug fixes
- `hotfix/*` - Critical production fixes

### Creating a Feature Branch

```bash
git checkout develop
git pull origin develop
git checkout -b feature/your-feature-name
```

### Making Changes

1. Make your changes in your feature branch
2. Write or update tests for your changes
3. Ensure guard tests pass: `npm test`
4. Ensure code passes type checking: `npx tsc --noEmit`
5. Run the V1 smoke test: `npx tsx scripts/smoke-test-v1.ts`
6. Format code: `npm run format`
7. Lint code: `npm run lint:fix`

### Pre-commit Hooks

Pre-commit hooks are automatically set up via Husky and will:

- Run ESLint to check for code issues
- Run Prettier to format code
- Ensure TypeScript compiles

If the pre-commit hook fails, fix the issues before committing.

---

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Enable strict mode (already configured)
- Avoid `any` types - use `unknown` or proper types
- Use interfaces for object shapes
- Use type aliases for unions and complex types

### Code Style

- **Formatting:** Prettier (configured in `.prettierrc.json`)
- **Linting:** ESLint (configured in `.eslintrc.json`)
- **Line Length:** 100 characters max
- **Indentation:** 2 spaces (no tabs)
- **Quotes:** Double quotes for strings
- **Semicolons:** Always use semicolons

### File Organization

```
packages/guard-sdk/  # Circuit breaker SDK and receipt verification
packages/mcp-sidecar/# MCP intercept proxy
server/routes/       # Console, receipts, sidecar, MCP, billing
worker/              # Cloudflare Worker entry
db/d1/               # D1 schema and migrations
client/src/App.tsx   # Developer console
```

### Naming Conventions

- **Files:** kebab-case (`user-service.ts`)
- **Components:** PascalCase (`UserProfile.tsx`)
- **Functions:** camelCase (`getUserById`)
- **Constants:** UPPER_SNAKE_CASE (`MAX_RETRY_COUNT`)
- **Interfaces:** PascalCase with `I` prefix optional (`User` or `IUser`)
- **Types:** PascalCase (`UserRole`)

### Comments

- Use JSDoc for public functions and classes
- Write comments that explain **why**, not **what**
- Update comments when code changes

```typescript
/**
 * Resolves payload-true USD for a guarded money tool call.
 */
function resolveGuardedUsd(toolName: string, params: unknown): number | null {
  return extractUsdFromPayload(toolName, params);
}
```

---

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Writing Tests

- Place tests next to the code they test (e.g., `user.service.ts` → `user.service.test.ts`)
- Or place in `tests/` directory for integration tests
- Use descriptive test names
- Follow AAA pattern: Arrange, Act, Assert

```typescript
import { describe, it, expect } from "vitest";
import { extractUsdFromPayload } from "../src/amount";

describe("amount extraction", () => {
  it("reads amountUsd from a money-tool payload", () => {
    expect(extractUsdFromPayload("stripe.refund", { amountUsd: 25 })).toBe(25);
  });
});
```

### Test Coverage

- Aim for 60%+ coverage overall
- Critical paths should have 80%+ coverage
- All public APIs should have tests

---

## Pull Request Process

### Before Submitting

1. ✅ All tests pass (`npm test`)
2. ✅ Code is formatted (`npm run format`)
3. ✅ No linting errors (`npm run lint`)
4. ✅ TypeScript compiles (`npm run check`)
5. ✅ Build succeeds (`npm run build`)
6. ✅ Commits follow conventional commit format
7. ✅ PR description is complete

### PR Template

```markdown
## Description

Brief description of what this PR does and why.

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing

- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests pass locally
- [ ] Dependent changes merged

## Screenshots (if applicable)

Add screenshots for UI changes.

## Related Issues

Closes #123
```

### Review Process

1. At least one approval required
2. All CI checks must pass
3. No unresolved comments
4. Branch up to date with target branch

---

## Commit Messages

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style changes (formatting, semicolons, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks (deps, config, etc.)
- `ci`: CI/CD changes
- `build`: Build system changes

### Examples

```bash
# Feature
git commit -m "feat(guard): deny money tools with undetermined USD"

# Bug fix
git commit -m "fix(auth): resolve session timeout issue"

# Documentation
git commit -m "docs(api): update API documentation for webhooks"

# Breaking change
git commit -m "feat(api)!: migrate to v2 endpoints

BREAKING CHANGE: API v1 endpoints have been removed. Migrate to v2."
```

---

## Questions?

- Email: support@halogate.io
- Product: https://halogate.io

Thank you for contributing to Halogate! 🚀
