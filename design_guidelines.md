# Halogate Enterprise Blockchain Compliance Platform - Design Guidelines

## Design Approach

**Reference:** Bloomberg Terminal + Linear + Stripe (dark mode)

**Core Philosophy:** Technical sophistication meets enterprise trust. Dark-first interface signals serious security tooling to auditors. Data-dense layouts prioritize information efficiency over white space. Teal/cyan accents evoke blockchain technology without crypto flash.

**Design Principles:**

1. Dark backgrounds establish professional terminal aesthetic
2. Monospace typography for technical data (hashes, addresses)
3. Real-time indicators and status badges prominent
4. Information density over minimalism—auditors need data at a glance
5. Subtle glows and technical grid patterns, never neon or cyberpunk

---

## Color System

### Base Dark Palette

- **Background:** Deep Navy (#0A192F) - HSL 215 60% 11%
- **Surface:** Navy (#1A2332) - HSL 215 40% 15%
- **Surface Elevated:** Charcoal Navy (#243447) - HSL 215 35% 20%
- **Border:** Steel Blue (#2D3F54) - HSL 215 30% 25%
- **Text Primary:** Off-White (#E8EEF2) - HSL 210 25% 93%
- **Text Secondary:** Steel Gray (#A0B1C0) - HSL 210 20% 69%
- **Text Muted:** Slate Gray (#6B7B8C) - HSL 210 15% 48%

### Accent Colors

- **Primary Teal:** #17B8A6 (buttons, links, active states)
- **Primary Hover:** #159488
- **Accent Glow:** Bright Cyan (#64FFDA) - HSL 166 100% 70% (status indicators, highlights)
- **Accent Background:** rgba(100, 255, 218, 0.08) (subtle teal wash)
- **Warning:** #F59E0B (compliance alerts)
- **Error:** #EF4444 (violations)
- **Success:** #10B981 (verified/passed)
- **Info:** #3B82F6 (neutral status)

### Semantic Colors

- **Blockchain Blue:** #4F9EFF (transaction indicators)
- **Hash Gold:** #FFB020 (blockchain data highlights)

---

## Typography

**Fonts:**

- **Primary:** Inter (body, headings, UI)
- **Monospace:** JetBrains Mono (blockchain hashes, addresses, code, technical data)

**Scale:**

- Hero: 56px · font-bold · tracking-tight · text-primary
- H1: 48px · font-bold · tracking-tight
- H2: 36px · font-bold
- H3: 24px · font-semibold
- Body Large: 18px
- Body: 16px
- Small: 14px
- Technical/Mono: 14px · JetBrains Mono · text-cyan/80 (for hashes, addresses)
- Badge: 12px · font-medium · uppercase · tracking-wide

**Usage Rules:**

- Headlines: Bold, off-white text
- Blockchain data: Always monospace with subtle cyan tint
- Labels: Uppercase small, steel gray
- Status text: Medium weight, semantic colors

---

## Spacing System

**Units:** 4px base (Tailwind)

- Common gaps: `gap-3` (12px), `gap-4` (16px), `gap-6` (24px), `gap-8` (32px)
- Section padding: `py-20` desktop, `py-16` tablet, `py-12` mobile
- Card padding: `p-6` standard, `p-8` large
- Container: `max-w-7xl` with `px-6` mobile, `px-8` desktop
- Dense layouts: Use `gap-3` and `p-4` for data-heavy sections

---

## Component Library

### Buttons

**Primary:** Teal background (#17B8A6), off-white text, `h-11 px-6 rounded-md`
**Secondary:** Navy surface, teal border and text, same sizing
**Ghost:** Transparent, teal text, subtle teal glow on hover
**On Images:** `backdrop-blur-md bg-navy/80 border border-teal/30` for hero CTAs

### Cards

- Background: Navy surface (#1A2332)
- Border: 1px steel blue (#2D3F54)
- Shadow: `0 2px 8px rgba(0,0,0,0.3)`
- Radius: `rounded-lg` (8px)
- Hover: Subtle teal border glow, lift to `0 4px 12px rgba(0,0,0,0.4)`

### Status Badges

- Real-time pulse animation for "Live" states
- Small dot indicator (8px) + text label
- Colors: Teal (active), amber (warning), red (critical), green (verified)
- Background: rgba(color, 0.12), border: rgba(color, 0.3)

### Data Tables

- Header: Elevated surface, uppercase small text, `py-3 px-4`
- Rows: Navy surface, 1px bottom border, `py-3 px-4`
- Hover: Charcoal navy background
- Monospace columns: Hash values, addresses, timestamps
- Dense spacing: Prioritize information over padding

### Navigation Sidebar

- Width: `w-64` expanded, `w-16` collapsed
- Background: Deep navy with subtle vertical grid pattern
- Active: 2px left teal border, teal/10 background, teal text
- Icons: 20px, steel gray inactive, teal active
- Grouped sections with dividers

### Forms

- Input: `h-11`, navy surface, steel border, teal focus ring
- Labels: Above input, small uppercase, steel gray
- Error: Red border + helper text below
- Spacing: `space-y-4`

### Modals

- Background: Elevated navy surface
- Shadow: `0 25px 50px rgba(0,0,0,0.5)`
- Backdrop: `bg-black/70 backdrop-blur-sm`
- Border: 1px steel blue with subtle teal glow
- Max width: `max-w-3xl` for data-heavy dialogs

---

## Landing Page Structure

### Hero Section

**Layout:** Full-width, `py-32`, left-aligned content (40%) + right product screenshot (60%)

**Content:**

1. Eyebrow badge: "Enterprise Blockchain Compliance" (teal background, navy text, `text-xs uppercase`)
2. Headline: "Security Audits for Web3 Infrastructure" (56px bold, off-white)
3. Subheadline: Technical value prop, 2 lines max (18px, steel gray)
4. CTA buttons: Primary "Request Demo" + Secondary "View Documentation" with backdrop blur
5. Trust bar: Client logos (CertiK, Chainalysis style) with "Trusted by" label, subtle opacity

**Background:** Large hero image showing dark dashboard with live blockchain data, transaction monitoring, compliance metrics. Subtle teal grid overlay, radial gradient from deep navy to black.

### Feature Grid

**3-column layout** with technical icons (terminal, shield, blockchain nodes)

- Icon: 40px teal on navy circle background
- Title: 20px semibold
- Description: 14px, 3 lines, steel gray
- Metric callout: Large teal number showing capability (e.g., "2.4M tx/day monitored")

### Live Data Showcase

**2-column split:**

- Left: Real-time transaction monitoring screenshot
- Right: Bullet features with status indicators
- Background: Elevated surface with subtle border

### Integration Partners

**Logo grid:** 4-column, CertiK/Trail of Bits/Chainalysis logos, grayscale with teal on hover
**Background:** Deep navy with subtle grid pattern

### Stats Banner

**4-column metrics:** Large numbers (48px teal) + labels (uppercase small, muted)
**Background:** Charcoal navy surface, full-width

### Pricing (if needed)

**3-column cards:** Elevated navy surfaces, teal borders for recommended

- Header: Plan name + monthly cost
- Feature list with checkmark icons
- Bottom CTA button
- "Enterprise" tier with badge

### CTA Section

**Full-width:** Teal accent gradient background (teal to deep navy), centered content

- Large headline (36px)
- Subtext + primary CTA
- Trust signals below

### Footer

**Multi-column:** Dark navy background, steel gray text

- Logo + tagline
- Links: Product, Solutions, Company, Resources
- Bottom bar: Copyright, legal, social icons (teal on hover)

---

## Dashboard Layout

**Structure:**

- Header: `h-14`, navy surface, bottom steel border, logo + global search + profile
- Sidebar: `w-64`, deep navy with grid pattern, navigation tree
- Main: `flex-1`, deep navy background, `p-6` padding
- Page header: Title + real-time status badge + action buttons
- Content: Data cards on navy background, dense spacing

**Metric Cards:**

- Icon left, large teal number (32px), label + trend arrow
- Small sparkline chart for time-series data

**Data Tables:**

- Dense rows, monospace for technical columns
- Inline status badges
- Sortable headers with indicators
- Pagination with record counts

**Charts:**

- Dark theme with teal primary line/bars
- Subtle gridlines (steel/20)
- Tooltips on navy surface with teal accent

---

## Images

### Hero Image (Required)

**Description:** Dark-themed dashboard interface showing:

- Live blockchain transaction monitoring with flowing data
- Compliance metrics and status indicators
- Network visualization or transaction graph
- Clean, professional Bloomberg Terminal aesthetic
- Subtle teal accents throughout UI

**Placement:** Right side of hero (60% width), subtle shadow and teal glow
**Treatment:** Slight perspective tilt, ambient teal glow around edges

### Supporting Images

- Product screenshots in browser mockups with teal chrome
- Team photos with dark background treatment
- Partnership logos (audit firms, exchanges)
- Architecture diagrams with technical detail

---

## Visual Accents

**Grid Patterns:** 32px subtle dot grid at 3% opacity on hero/section backgrounds
**Border Glows:** 1px borders with `box-shadow: 0 0 8px rgba(100,255,218,0.15)` on interactive cards
**Status Pulse:** Keyframe animation for live indicators (teal glow pulse 2s infinite)
**Code Blocks:** Navy elevated surface, monospace, syntax highlighting with teal/cyan/amber
**Dividers:** 1px steel blue horizontal lines with 16px dot spacing
**Border Radius:** Small `rounded-md` (6px), Medium `rounded-lg` (8px)

---

## Accessibility

- WCAG AA contrast on dark backgrounds (check off-white on navy = 12:1)
- Teal focus rings 2px on all interactive elements
- Keyboard navigation with visible focus states
- Loading skeletons with shimmer effect
- Empty states with helpful technical guidance
- Form errors clearly marked with semantic colors
