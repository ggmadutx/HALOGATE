# Data Visualization Skill

## When to Use

Activate when the user asks to create, improve, or review charts, graphs, gauges, or any data visualization in the application. Use for compliance dashboards, risk heat maps, trend analysis, audit scoring, and framework coverage displays.

## Project Context

- **Charting library**: Recharts (already installed)
- **Styling**: Tailwind CSS with CSS custom properties from `index.css`
- **Theme**: Supports dark/light mode — all charts must work in both
- **Framework**: React with TypeScript

## Chart Type Selection Guide

| Data Type                 | Best Chart                                 | When to Use                               |
| ------------------------- | ------------------------------------------ | ----------------------------------------- |
| Score/percentage          | Radial gauge or progress ring              | Compliance scores, readiness percentages  |
| Trend over time           | Line chart or area chart                   | Compliance score history, incident trends |
| Category comparison       | Bar chart (horizontal for many categories) | Framework coverage, control status counts |
| Part of whole             | Donut chart (not pie)                      | Risk distribution, status breakdown       |
| Two-variable relationship | Scatter plot                               | Risk vs. impact, effort vs. value         |
| Hierarchical data         | Treemap                                    | Control library coverage, asset inventory |
| Risk assessment           | Heat map (custom grid)                     | Risk matrices, gap analysis               |
| Progress tracking         | Stacked bar or bullet chart                | Remediation progress, audit completion    |
| Geographic                | Choropleth map (custom SVG)                | Regulatory jurisdiction coverage          |

## Recharts Patterns

### Consistent Color Palette

```tsx
const CHART_COLORS = {
  primary: "hsl(var(--primary))",
  success: "hsl(var(--chart-2))",
  warning: "hsl(var(--chart-4))",
  danger: "hsl(var(--chart-5))",
  info: "hsl(var(--chart-1))",
  muted: "hsl(var(--muted-foreground))",
};

const STATUS_COLORS = {
  compliant: "#22c55e",
  partial: "#f59e0b",
  nonCompliant: "#ef4444",
  notAssessed: "#94a3b8",
};
```

### Responsive Container

```tsx
<ResponsiveContainer width="100%" height={300}>
  <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
    <Tooltip
      contentStyle={{
        backgroundColor: "hsl(var(--card))",
        border: "1px solid hsl(var(--border))",
        borderRadius: "6px",
        color: "hsl(var(--card-foreground))",
      }}
    />
    <Line
      type="monotone"
      dataKey="value"
      stroke="hsl(var(--primary))"
      strokeWidth={2}
      dot={false}
    />
  </LineChart>
</ResponsiveContainer>
```

### Compliance Score Gauge (Custom)

```tsx
function ComplianceGauge({ score, label }: { score: number; label: string }) {
  const color =
    score >= 80
      ? STATUS_COLORS.compliant
      : score >= 60
        ? STATUS_COLORS.partial
        : STATUS_COLORS.nonCompliant;

  return (
    <div className="flex flex-col items-center gap-2">
      <ResponsiveContainer width={120} height={120}>
        <PieChart>
          <Pie
            data={[{ value: score }, { value: 100 - score }]}
            cx="50%"
            cy="50%"
            innerRadius={40}
            outerRadius={52}
            startAngle={90}
            endAngle={-270}
            dataKey="value"
          >
            <Cell fill={color} />
            <Cell fill="hsl(var(--muted))" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <span className="text-2xl font-bold">{score}%</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
```

### Risk Heat Map (Custom Grid)

```tsx
function RiskHeatMap({ data }: { data: { likelihood: number; impact: number; label: string }[] }) {
  const getColor = (likelihood: number, impact: number) => {
    const score = likelihood * impact;
    if (score >= 16) return "bg-red-500";
    if (score >= 9) return "bg-orange-500";
    if (score >= 4) return "bg-yellow-500";
    return "bg-green-500";
  };
  // Render 5x5 grid with data points
}
```

## Design Rules

### Do

- Use consistent colors across all charts (pull from CSS variables)
- Include data labels or tooltips — never leave users guessing values
- Add context: "78% — up from 65% last quarter"
- Use loading skeletons while data fetches
- Make charts keyboard-accessible where possible
- Round numbers appropriately (scores to integers, percentages to 1 decimal)
- Use horizontal bar charts when category labels are long

### Don't

- No 3D effects
- No pie charts (use donut charts instead — the center can display a key metric)
- No rainbow color schemes — use a deliberate, limited palette
- No chart junk: remove unnecessary gridlines, borders, and backgrounds
- Don't show decimals for whole-number metrics
- Don't use animation on initial load for dashboard cards (it feels slow)
- Don't exceed 7 data series per chart — simplify or split

### Accessibility

- Include `aria-label` on chart containers describing the data
- Provide a text-based data table alternative for screen readers
- Don't rely solely on color — use patterns or labels alongside colors
- Ensure tooltip text is readable (14px minimum)
