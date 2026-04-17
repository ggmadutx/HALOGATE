# Halogate

**Enterprise Privacy Compliance Platform for Web3 & Blockchain Companies**

Halogate automates global regulatory compliance (GDPR, HIPAA, SOC 2, ISO 27001) and blockchain-specific requirements (MiCA, DORA, VASP, Travel Rule). Built for crypto exchanges, DeFi protocols, stablecoin issuers, NFT marketplaces, DAOs, and custodians.

## Features

### Core Privacy Compliance
- **Automated Privacy Program Generation** - Express Mode onboarding with smart defaults
- **Policy Management** - 270+ templates with 5-level document hierarchy
- **DSAR Automation** - Streamlined data subject access request handling
- **Consent Management** - Advanced cookie consent and preference tracking
- **Data Discovery** - PII pattern detection across data sources
- **Privacy Impact Assessments** - Automated PIA workflows

### Blockchain-Specific Compliance
- **MiCA Authorization Readiness** - EU crypto licensing workflows
- **Crypto-Shredding** - AES-256-GCM encryption with HSM destruction stubs
- **Travel Rule Compliance** - IVMS101 message generation with multi-protocol support
- **Stablecoin Reserve Attestation** - SHA-256 Merkle trees with on-chain publishing
- **DORA Resilience Assessment** - ICT risk register and incident response testing
- **VASP Licensing Readiness** - Multi-jurisdiction tracking with AML maturity scoring
- **Smart Contract Audit Prep** - Security vulnerability detection and privacy impact scanning
- **DAO Governance Compliance** - Token holder rights mapping and voting assessment

### Enterprise Features
- **Controls Library** - 1,390 controls across 18 frameworks
- **Real-Time Compliance Scoring** - Dynamic scoring for 8 frameworks
- **Integration Hub** - 153 connectors including 20 blockchain-specific integrations
- **AI-Powered Monitoring Agents** - Automated compliance detection and alerting (Breach Sentinel, Risk Assessment Engine, Control Drift Monitor)
- **Natural Language Command Interface** - Cmd+K powered navigation and actions
- **Third-Party Risk Management** - Vendor assessment and monitoring
- **AI Risk Assessment** - EU AI Act compliance

### Admin & Partner Portals
- **Customer Health Dashboard** - Multi-tenant monitoring
- **Halogate Admin Portal** - Platform operations management
- **Partner Portal** - Reseller management with MDF, QBR, and tier-gating

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query
- **Backend**: Node.js, Express, TypeScript (ESM)
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: OpenID Connect (Replit Auth)
- **AI**: OpenAI GPT-4o integration

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL database
- OpenAI API key (for AI features)

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Configure DATABASE_URL and other required variables

# Push database schema
npm run db:push

# Start development server
npm run dev
```

The application will be available at `http://localhost:5000`.

### Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Express session secret |
| `OPENAI_API_KEY` | OpenAI API key for AI features |

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Page components
│   │   └── lib/            # Utilities and helpers
├── server/                 # Express backend
│   ├── routes.ts           # API routes
│   ├── storage.ts          # Data access layer
│   └── vite.ts             # Vite integration
├── shared/                 # Shared types and schemas
│   └── schema.ts           # Drizzle schema definitions
└── docs/                   # Documentation
    ├── partner-portal-guide.md
    └── operations-manual-v1.0.md
```

## API Overview

### Authentication
- `GET /api/auth/user` - Get current user
- `GET /api/login` - Initiate login flow
- `GET /api/logout` - Logout current user

### User Preferences
- `GET /api/user/preferences` - Get user preferences
- `PATCH /api/user/preferences` - Update user preferences

### Compliance
- `GET /api/controls` - List compliance controls
- `GET /api/policies` - List policies
- `GET /api/dsars` - List DSARs
- `GET /api/incidents` - List incidents

## Security

- Role-Based Access Control (RBAC) with 10 compliance roles
- Tier-based seat limits and feature gating
- Four-level data classification system
- Crypto-shredding for secure data erasure
- Circuit breaker patterns for service resilience

## License

Proprietary - All rights reserved.

## Support

For support inquiries, please contact the Halogate team directly. Support is prioritized by impact and handled within business hours.
