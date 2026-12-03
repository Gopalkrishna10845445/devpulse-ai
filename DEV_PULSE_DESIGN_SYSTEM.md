# DevPulse AI — Design System & Engineering Tokens (`DEV_PULSE_DESIGN_SYSTEM.md`)

**Status:** Active Specification  
**Primary Reference:** [DESIGN.md](./DESIGN.md)  
**Target Stack:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS 3.4, Recharts 2.13, Lucide React

---

## 1. Design Decisions & Rationale

DevPulse AI serves software engineers inspecting codebases, security vulnerabilities, PR blast radiuses, and autonomous agent traces. Because engineers spend extended sessions reading diffs, symbol signatures, and telemetry tables, the design system adopts **Editorial Technical Light Mode**:

1. **Warm Paper Canvas (`#F9F8F6`) + Crisp Instrument White (`#FFFFFF`):** Reduces harsh pure-white glare while keeping code diffs, AST tables, and charts sharp and legible.
2. **Typography (`IBM Plex Sans` + `JetBrains Mono`):** Replaces generic `Inter` defaults with `IBM Plex Sans` for disciplined technical UI prose and `JetBrains Mono` with `tabular-nums` for file coordinates, commit SHAs, latency metrics, and chart axes.
3. **Single Cobalt Accent (`#1D4ED8`):** Reserves color exclusively for primary actions, active selections, focus rings, and data series—eliminating decorative gradients, glowing borders, and competing colors.
4. **Honest Empty & Loading States:** Every data panel uses structured skeletons during fetch and actionable empty states when no analysis exists—never displaying fabricated fallback numbers.

---

## 2. Token Architecture (CSS Variables + Tailwind Mapping)

### 2.1 CSS Variables (`src/app/globals.css`)
```css
:root {
  /* Surfaces */
  --bg: #F9F8F6;
  --surface: #FFFFFF;
  --surface-alt: #F3F1ED;
  --surface-hover: #ECE9E3;

  /* Ink / Text */
  --text-primary: #141413;
  --text-secondary: #4B4945;
  --text-muted: #6E6B65;

  /* Borders */
  --border: #E5E2DC;
  --border-strong: #CFCAC0;

  /* Brand Accent */
  --primary: #1D4ED8;
  --primary-hover: #1E40AF;
  --primary-soft: #EFF6FF;
  --primary-border: #BFDBFE;
  --accent: #141413;

  /* Semantic Status */
  --semantic-green: #15803D;
  --semantic-green-bg: #F0FDF4;
  --semantic-green-border: #BBF7D0;
  --semantic-amber: #B45309;
  --semantic-amber-bg: #FFFBEB;
  --semantic-amber-border: #FDE68A;
  --semantic-red: #B91C1C;
  --semantic-red-bg: #FEF2F2;
  --semantic-red-border: #FECACA;
  --semantic-info: #0369A1;
  --semantic-info-bg: #F0F9FF;
  --semantic-info-border: #BAE6FD;

  /* Motion Curves */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
}
```

### 2.2 Component State Matrix

| Component | Default | Hover | Active / Focus | Disabled |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Button** | `bg-primary text-white` | `bg-primary-hover` | `scale-[0.985]` + `2px` primary ring | `opacity-45 cursor-not-allowed` |
| **Secondary Button** | `bg-surface border-border text-text-primary` | `bg-surface-alt border-border-strong` | `scale-[0.985]` + `2px` primary ring | `opacity-45 cursor-not-allowed` |
| **Ghost / Nav Item** | `text-text-secondary` | `bg-surface-alt text-text-primary` | `bg-primary-soft text-primary font-medium` | `opacity-45` |
| **Input / Select** | `bg-surface border-border text-text-primary` | `border-border-strong` | `border-primary ring-2 ring-primary/15` | `bg-surface-alt opacity-60` |
| **Surface Panel** | `bg-surface border border-border rounded-lg` | `border-border-strong` (if interactive) | `ring-2 ring-primary` | — |

---

## 3. Chart & Visualization Standards (`Recharts`)

- **Container:** Always wrap in `<ResponsiveContainer width="100%" height={...}>` with explicit parent height so zero CLS occurs.
- **Tooltip:** Custom light surface tooltip (`bg-surface border border-border-strong rounded-md px-3 py-2 shadow-dropdown text-caption font-mono`), never default unstyled Recharts boxes.
- **Accessibility:** Every chart pairs visual bars/areas with exact numeric labels and tabular legends—never encoding meaning by color alone.
- **Empty Chart State:** Displays a crisp bordered placeholder explaining which analysis triggers the dataset (e.g., `"Run codebase or engineering analysis to populate symbol and complexity charts."`).

---

## 4. Reusable UI Primitives (`src/components/ui/`)

To ensure zero style drift across all routes and tabs, the redesigned frontend introduces a clean primitive layer aligned with shadcn/Tailwind conventions without unneeded runtime bloat:
- `Button` (`primary`, `secondary`, `ghost`, `danger`, `sm`/`md`/`lg`, loading spinner)
- `Badge` (`neutral`, `primary`, `success`, `warning`, `danger`, `info` — 4px radius, crisp borders)
- `Card` (`Card`, `CardHeader`, `CardContent` — 8px radius, 1px hairline border)
- `Skeleton` (`SkeletonLine`, `SkeletonCard`, `SkeletonTable` — matches final layout height)
- `ToastBanner` / Inline Alert (`error`, `warning`, `success`, `info` — replaces all `window.alert()` calls)
- `Tabs` (ARIA `tablist` / `tab` keyboard-accessible segmented control)
- `Dialog` (Escape key, `role="dialog"`, `aria-modal="true"`, backdrop click, focus management)
