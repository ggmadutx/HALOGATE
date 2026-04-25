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
   git clone https://github.com/your-org/halogate.git
   cd halogate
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

The application will be available at `http://localhost:5000`.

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
3. Ensure all tests pass: `npm test`
4. Ensure code passes type checking: `npm run check`
5. Format code: `npm run format`
6. Lint code: `npm run lint:fix`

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
server/
├── routes/          # API route handlers (split by domain)
├── services/        # Business logic services
├── lib/             # Utility functions
├── middleware/      # Express middleware
└── storage.ts       # Database access layer

client/
├── src/
│   ├── components/  # Reusable UI components
│   ├── pages/       # Page components
│   ├── hooks/       # Custom React hooks
│   └── lib/         # Utility functions

shared/
└── schema.ts        # Database schema and types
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
 * Validates a DSAR request and checks if it meets regulatory requirements.
 *
 * @param request - The DSAR request to validate
 * @returns True if valid, false otherwise
 * @throws {ValidationError} If the request format is invalid
 */
function validateDsarRequest(request: DsarRequest): boolean {
  // Check if request is within 30-day SLA requirement
  // Required by GDPR Article 12(3)
  const dueDate = addDays(request.createdAt, 30);
  return isBefore(new Date(), dueDate);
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
import { validateDsarRequest } from "./dsar-validator";

describe("DSAR Validator", () => {
  it("should validate a valid DSAR request", () => {
    // Arrange
    const request = {
      requesterId: "user@example.com",
      type: "access",
      createdAt: new Date(),
    };

    // Act
    const result = validateDsarRequest(request);

    // Assert
    expect(result).toBe(true);
  });

  it("should reject DSAR request past 30-day SLA", () => {
    // Arrange
    const request = {
      requesterId: "user@example.com",
      type: "access",
      createdAt: new Date("2024-01-01"),
    };

    // Act
    const result = validateDsarRequest(request);

    // Assert
    expect(result).toBe(false);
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
git commit -m "feat(dsar): add auto-response for simple requests"

# Bug fix
git commit -m "fix(auth): resolve session timeout issue"

# Documentation
git commit -m "docs(api): update API documentation for webhooks"

# Breaking change
git commit -m "feat(api)!: migrate to v2 endpoints

BREAKING CHANGE: API v1 endpoints have been removed. Migrate to v2."
```

### Auto-generated Footer

All commits made through the application include:

```
🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
```

---

## Questions?

- 📧 Email: support@halogate.io
- 💬 Discord: https://discord.gg/halogate
- 📖 Docs: https://docs.halogate.io

Thank you for contributing to Halogate! 🚀
