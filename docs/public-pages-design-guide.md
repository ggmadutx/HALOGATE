# Public Pages Design Guide

This document outlines the design patterns, component usage, and styling conventions for all public-facing pages in the Halogate platform.

## Overview

All public pages use a consistent layout wrapper (`PublicLayout`) that provides:

- Unified header with navigation
- Footer with company links
- Responsive design for mobile/desktop
- Authentication-aware navigation (shows "Dashboard" for logged-in users, "Sign In" for guests)
- Breadcrumb navigation support
- Dark mode support

## Design Philosophy

### Carbon Design Principles

- Dark mode-first design with muted professional palette
- High contrast for accessibility
- Consistent spacing using Tailwind's spacing scale
- Glassmorphism effects for cards (subtle frosted glass appearance)
- Animated grid backgrounds for visual interest

### Color Palette

The platform uses semantic color tokens defined in `index.css`:

- **Primary**: Teal gradient (`from-teal-600 to-teal-500`)
- **Background**: Dark slate (`bg-gray-50 dark:bg-gray-950`)
- **Card surfaces**: Glassmorphism with backdrop blur
- **Text hierarchy**: Primary (white/black), Secondary (gray-400/gray-600), Tertiary (gray-500)

## PublicLayout Usage

### Basic Usage

```tsx
import { PublicLayout } from "@/components/PublicLayout";

export default function MyPublicPage() {
  return <PublicLayout>{/* Page content */}</PublicLayout>;
}
```

### With Breadcrumbs

```tsx
<PublicLayout breadcrumbs={[{ label: "Resources", href: "/resources" }, { label: "Guides" }]}>
  {/* Page content */}
</PublicLayout>
```

### Hide Footer (for embedded/tool pages)

```tsx
<PublicLayout hideFooter>{/* Page content */}</PublicLayout>
```

## Header Navigation

The header includes:

1. **Logo** - Links to homepage
2. **Main Navigation** - Features, How It Works, Pricing, Insights, Security
3. **Auth Button** - "Sign In" for guests, "Dashboard" for authenticated users
4. **Request Demo CTA** - Gradient button linking to /request-demo
5. **Mobile Menu Toggle** - Hamburger menu for mobile screens

### Navigation Data-TestIDs

- `header-link-signin` / `button-header-signin`
- `header-link-dashboard` / `button-header-dashboard`
- `header-link-request-demo` / `button-header-request-demo`
- `mobile-link-*` / `mobile-button-*` for mobile menu items

## Page Categories & Routes

### Marketing Pages

| Route           | Component             | Purpose               |
| --------------- | --------------------- | --------------------- |
| `/`             | LandingDatabox        | Main landing page     |
| `/pricing`      | Pricing               | Pricing tiers         |
| `/about`        | About                 | Company information   |
| `/compare`      | CompetitiveComparison | Competitor comparison |
| `/request-demo` | RequestDemo           | Demo request form     |
| `/contact`      | ContactPage           | Contact form          |

### Demo Pages

| Route                | Component | Purpose               |
| -------------------- | --------- | --------------------- |
| `/demos`             | DemoHub   | Demo gallery          |
| `/demos/{demo-name}` | Various   | Individual demo pages |

Demo pages follow consistent patterns:

- "Back to Demos" button linking to `/demos`
- "Reset Demo" button for interactive demos
- "Schedule Demo" CTA linking to `/request-demo`

### Trust & Security Pages

| Route               | Component            | Purpose                  |
| ------------------- | -------------------- | ------------------------ |
| `/trust`            | HalogateTrust        | Trust center             |
| `/trust-center`     | HalogateTrust        | Trust center (alias)     |
| `/security`         | SecurityArchitecture | Security overview        |
| `/security-posture` | SecurityPosture      | Security posture details |
| `/compliance`       | CompliancePublic     | Compliance overview      |
| `/ai-transparency`  | AITransparency       | AI ethics & transparency |

### Guide Pages

| Route                    | Component          | Purpose                  |
| ------------------------ | ------------------ | ------------------------ |
| `/guides`                | GuidesHub          | Guide directory          |
| `/guides/gdpr`           | GDPRGuide          | GDPR compliance guide    |
| `/guides/ccpa`           | CCPAGuide          | CCPA compliance guide    |
| `/guides/hipaa`          | HIPAAGuide         | HIPAA compliance guide   |
| `/guides/compliance`     | ComplianceGuide    | General compliance guide |
| `/guides/enterprise-sso` | EnterpriseSSOGuide | SSO implementation guide |

### Content Pages

| Route              | Component      | Purpose            |
| ------------------ | -------------- | ------------------ |
| `/blog`            | Blog           | Blog articles      |
| `/insights`        | Insights       | Industry insights  |
| `/case-studies`    | CaseStudies    | Customer stories   |
| `/roadmap`         | PublicRoadmap  | Product roadmap    |
| `/regulatory-news` | RegulatoryNews | Regulatory updates |

### Tool Pages

| Route                 | Component         | Purpose                 |
| --------------------- | ----------------- | ----------------------- |
| `/roi-calculator`     | ROICalculator     | ROI calculation tool    |
| `/penalty-calculator` | PenaltyCalculator | GDPR penalty calculator |
| `/free-scanner`       | FreeScanner       | Free privacy scanner    |
| `/qualification-quiz` | QualificationQuiz | Lead qualification      |
| `/guided-tour`        | GuidedTour        | Product tour            |

### Legal Pages

| Route            | Component     | Purpose                 |
| ---------------- | ------------- | ----------------------- |
| `/privacy`       | PrivacyPolicy | Privacy policy          |
| `/terms`         | Terms         | Terms of service        |
| `/cookie-policy` | CookiePolicy  | Cookie policy           |
| `/sla`           | SLA           | Service level agreement |
| `/licensing-faq` | LicensingFAQ  | Licensing FAQ           |
| `/subprocessors` | Subprocessors | Data subprocessors      |

### Partner/Blockchain Pages

| Route                 | Component         | Purpose                  |
| --------------------- | ----------------- | ------------------------ |
| `/chain-partnerships` | ChainPartnerships | Blockchain partnerships  |
| `/dusk-partnership`   | DuskPartnership   | Dusk Network partnership |
| `/partner-program`    | PartnerProgram    | Partner program info     |
| `/partners/apply`     | PartnerApply      | Partner application      |

## Component Patterns

### Hero Section

```tsx
<section className="py-24 px-4 relative overflow-hidden">
  <div className="absolute inset-0 bg-gradient-to-b from-teal-900/20 via-transparent to-transparent" />
  <div className="max-w-7xl mx-auto text-center relative z-10">
    <Badge variant="outline" className="mb-4">
      Category Label
    </Badge>
    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">Page Title</h1>
    <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-8">Subtitle description text</p>
    <div className="flex gap-4 justify-center">
      <Button>Primary CTA</Button>
      <Button variant="outline">Secondary CTA</Button>
    </div>
  </div>
</section>
```

### Feature Cards

```tsx
<Card className="bg-white/5 dark:bg-white/5 border-white/10 p-6">
  <div className="flex items-start gap-4">
    <div className="p-3 rounded-lg bg-teal-500/10">
      <Icon className="w-6 h-6 text-teal-400" />
    </div>
    <div>
      <h3 className="text-lg font-semibold text-white mb-2">Feature Title</h3>
      <p className="text-gray-400">Feature description text</p>
    </div>
  </div>
</Card>
```

**Note**: Do not add custom `hover:bg-*` or `hover:text-*` classes to `<Button>` or `<Badge>` components. These components have built-in hover/active states that work correctly with any background color. Use the `hover-elevate` and `active-elevate-2` utility classes only on non-Button/Badge elements that need hover interactions.

### CTA Sections

```tsx
<section className="py-16 px-4 bg-gradient-to-r from-teal-600/10 to-purple-600/10">
  <div className="max-w-4xl mx-auto text-center">
    <h2 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h2>
    <p className="text-xl text-gray-400 mb-8">CTA description</p>
    <Link href="/request-demo">
      <Button size="lg" className="bg-gradient-to-r from-teal-600 to-teal-500">
        Request Demo
        <ArrowRight className="w-5 h-5 ml-2" />
      </Button>
    </Link>
  </div>
</section>
```

## Data-TestID Conventions

All interactive elements must have data-testid attributes following these patterns:

### Buttons

- `button-{action}`: Primary action buttons (e.g., `button-submit`, `button-reset`)
- `button-{context}-{action}`: Contextual buttons (e.g., `button-header-signin`)

### Links

- `link-{destination}`: Navigation links
- `{context}-link-{destination}`: Contextual links (e.g., `footer-link-privacy`)

### Navigation

- `nav-{section}`: Main navigation sections
- `mobile-nav-{section}`: Mobile navigation items
- `breadcrumb-nav`: Breadcrumb navigation wrapper

### Content

- `text-{content}`: Dynamic text content
- `card-{type}-{id}`: Card elements with dynamic IDs

## Responsive Design

### Breakpoints

- `sm`: 640px - Small tablets
- `md`: 768px - Tablets
- `lg`: 1024px - Desktop
- `xl`: 1280px - Large desktop
- `2xl`: 1536px - Extra large

### Common Patterns

```tsx
// Hide on mobile, show on tablet+
className = "hidden sm:block";

// Grid responsive
className = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6";

// Typography responsive
className = "text-2xl md:text-4xl lg:text-5xl";

// Padding responsive
className = "px-4 sm:px-6 lg:px-8";
```

## Footer Navigation

The footer includes:

1. **Product** - Features, Pricing, Solutions, Integrations
2. **Resources** - Blog, Guides, Documentation, Case Studies
3. **Company** - About, Contact, Partners, Trust Center
4. **Legal** - Privacy Policy, Terms, Cookie Policy, SLA

All footer links use `footer-link-{destination}` data-testid pattern.

## Accessibility

- All interactive elements have focus states
- Color contrast meets WCAG AA standards
- Skip navigation link for screen readers
- Semantic HTML structure
- Alt text for all images
- ARIA labels for icon-only buttons

## Performance

- All pages use lazy loading via `React.lazy()`
- Images use optimized formats and loading="lazy"
- CSS animations use `transform` and `opacity` for GPU acceleration
- Network visualization uses canvas for efficient rendering
