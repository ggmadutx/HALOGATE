# Accessibility (a11y) Audit Skill

## When to Use

Activate when the user asks to audit, review, or fix accessibility issues. Also use when building new UI components to ensure WCAG 2.1 AA compliance from the start. Enterprise compliance platforms are held to high accessibility standards by regulated clients.

## Audit Checklist

### Color & Contrast

- All text meets WCAG 2.1 AA contrast ratios: 4.5:1 for normal text, 3:1 for large text (18px+ or 14px+ bold)
- UI controls and graphical objects meet 3:1 contrast against adjacent colors
- Information is never conveyed by color alone (use icons, patterns, or text labels alongside color)
- Focus indicators are visible with at least 3:1 contrast against the background
- Dark mode and light mode both independently meet contrast requirements

### Keyboard Navigation

- All interactive elements are reachable via Tab key in logical order
- Custom components implement proper `tabIndex`, `onKeyDown` handlers
- Modal/dialog traps focus within the dialog and returns focus on close
- Skip-to-content link present on pages with repeated navigation
- No keyboard traps — users can always Tab away from any element
- Dropdown menus, accordions, and tabs support Arrow key navigation
- Escape key closes modals, popovers, and dropdowns

### Semantic HTML & ARIA

- Headings follow hierarchical order (h1 → h2 → h3, no skipping levels)
- Form inputs have associated `<label>` elements or `aria-label`/`aria-labelledby`
- Required fields use `aria-required="true"` and visual indicator
- Error messages linked to inputs via `aria-describedby`
- Tables use `<th>` with `scope` attributes for data tables
- Landmark roles present: `<main>`, `<nav>`, `<header>`, `<footer>`, `<aside>`
- Dynamic content updates use `aria-live` regions ("polite" for non-urgent, "assertive" for alerts)
- Toggle buttons use `aria-pressed`, expandable sections use `aria-expanded`
- Icons that convey meaning have `aria-label`; decorative icons have `aria-hidden="true"`

### Interactive Elements

- Buttons have descriptive text (not just icons) — use `aria-label` if icon-only
- Links have descriptive text (avoid "click here" or "read more" without context)
- Touch targets are at least 44x44px
- Disabled elements use `aria-disabled` and visual styling to indicate state
- Loading states announced to screen readers via `aria-live` or `role="status"`
- Toast notifications use `role="alert"` or `aria-live="assertive"`

### Forms & Validation

- Form validation errors are announced immediately and linked to the field
- Success/error states use both color and text/icon indicators
- Autocomplete attributes present on common fields (name, email, address)
- Multi-step forms indicate progress to assistive technology

### Media & Images

- All `<img>` tags have meaningful `alt` text or `alt=""` for decorative images
- Charts and data visualizations have text alternatives or data tables
- Video/audio content has captions or transcripts where applicable
- SVG icons include `<title>` or `aria-label` for accessibility

### Motion & Animation

- Animations respect `prefers-reduced-motion` media query
- No content flashes more than 3 times per second
- Auto-playing content can be paused or stopped

## Implementation Patterns for React/Tailwind

### Focus Ring

```tsx
className =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
```

### Screen Reader Only Text

```tsx
className = "sr-only"; // Tailwind utility for visually hidden, screen-reader accessible text
```

### Accessible Icon Button

```tsx
<Button variant="ghost" size="icon" aria-label="Delete item">
  <Trash2 className="h-4 w-4" aria-hidden="true" />
</Button>
```

### Live Region for Dynamic Updates

```tsx
<div aria-live="polite" aria-atomic="true" className="sr-only">
  {statusMessage}
</div>
```

## Audit Process

1. Run through the checklist above on the target page/component
2. Test keyboard navigation manually (Tab through entire page)
3. Check color contrast using computed styles
4. Verify ARIA attributes are correctly applied
5. Report findings grouped by severity: Critical (blocks access), Major (significant barrier), Minor (enhancement)
