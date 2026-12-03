# DevPulse AI — Design System Specification (`DESIGN.md`)

## 1. Visual World & Product Direction

- **Product:** DevPulse AI — intelligent developer productivity and repository observability platform.
- **Character:** Calm, exact, architectural, grounded.
- **World:** Technical drafting and precision engineering instruments on warm archival paper.
- **Signature Detail:** Commit-scoped telemetry strip (`owner/repo :branch @sha · Live`) paired with verifiable evidence badges (`FACT` / `INFERENCE` / `RECOMMENDATION`) and clickable `file:line` coordinates.
- **Anti-Patterns (Explicitly Banned):**
  - Purple/indigo gradients, neon glows, radial color washes, or floating orbs.
  - Glassmorphism (`backdrop-blur`) on app headers, cards, or sidebars (allowed only on modal scrims).
  - Emoji icons in navigation, cards, or badges.
  - Repeated identical KPI card grids with decorative sparklines.
  - Hardcoded placeholder metrics or fake GitHub/activity data.
  - Generic AI marketing buzzwords ("supercharge", "unlock", "magic", "revolutionary").

---

## 2. Color System (3-Layer Token Architecture)

### Primitive & Semantic Surface Ramp (Light Mode Precision Paper)
| Token | CSS Variable | Hex | Role |
| :--- | :--- | :--- | :--- |
| Canvas Background | `--bg` | `#F9F8F6` | Page and application workspace backdrop |
| Primary Surface | `--surface` | `#FFFFFF` | Cards, panels, topbar, sidebar, modals |
| Inset Surface | `--surface-alt` | `#F3F1ED` | Code blocks, table headers, inset wells, secondary buttons |
| Hover Surface | `--surface-hover` | `#ECE9E3` | Row and interactive button hover state |
| Hairline Border | `--border` | `#E5E2DC` | Default 1px structural divider |
| Strong Border | `--border-strong` | `#CFCAC0` | Hover/active borders, inputs, focusable controls |

### Typography & Ink Ramp (WCAG 2.2 AA Verified ≥ 4.5:1)
| Token | CSS Variable | Hex | Contrast on `#FFFFFF` |
| :--- | :--- | :--- | :--- |
| Primary Ink | `--text-primary` | `#141413` | 17.5:1 — headings, key metrics, primary controls |
| Secondary Ink | `--text-secondary` | `#4B4945` | 8.5:1 — body copy, table cells, descriptions |
| Muted Ink | `--text-muted` | `#6E6B65` | 5.1:1 — metadata, timestamps, axis labels |

### Primary Brand Accent (Single Disciplined Cobalt)
| Token | CSS Variable | Hex | Role |
| :--- | :--- | :--- | :--- |
| Primary Action | `--primary` | `#1D4ED8` | Primary CTAs, active selections, focus rings, chart lead series |
| Primary Hover | `--primary-hover` | `#1E40AF` | Hover state for primary buttons and links |
| Primary Soft Fill | `--primary-soft` | `#EFF6FF` | Active nav indicator tint, selected filter pill fill |
| Primary Border | `--primary-border` | `#BFDBFE` | Active selection hairline border |

### Semantic Status Tokens
| State | Text / Ink | Surface Tint | Border |
| :--- | :--- | :--- | :--- |
| Healthy / Verified (`--semantic-green`) | `#15803D` | `#F0FDF4` | `#BBF7D0` |
| Warning / Attention (`--semantic-amber`) | `#B45309` | `#FFFBEB` | `#FDE68A` |
| Critical / Error (`--semantic-red`) | `#B91C1C` | `#FEF2F2` | `#FECACA` |
| Info / Processing (`--semantic-info`) | `#0369A1` | `#F0F9FF` | `#BAE6FD` |

### Data Visualization & Chart Palette (Recharts)
- **Series 1 (Primary):** `#1D4ED8` (Cobalt)
- **Series 2 (Secondary):** `#0F766E` (Deep Teal)
- **Series 3 (Warning/Medium):** `#B45309` (Amber)
- **Series 4 (Neutral/Baseline):** `#64748B` (Slate)
- **Series 5 (Critical/High):** `#B91C1C` (Crimson)
- **Gridlines:** `#E5E2DC` (`strokeDasharray="3 3"`)
- **Axis Labels:** `11px` `JetBrains Mono`, color `#6E6B65`

---

## 3. Typography System

- **Interface Font (`--font-sans`):** `IBM Plex Sans` (`400`, `500`, `600`, `700`), fallback `system-ui, sans-serif`.
- **Technical / Data Font (`--font-mono`):** `JetBrains Mono` (`400`, `500`, `600`), fallback `monospace` — used exclusively for code, file paths, commit SHAs, numeric metrics (`tabular-nums`), and keyboard shortcuts.
- **Scale:**
  - `display-lg`: `40px` (`2.5rem`) / `1.12` / `-0.025em` / `600` (Landing Hero)
  - `heading-xl`: `24px` (`1.5rem`) / `1.25` / `-0.02em` / `600` (Page Titles)
  - `heading-lg`: `20px` (`1.25rem`) / `1.3` / `-0.015em` / `600` (Section Titles)
  - `heading-md`: `16px` (`1rem`) / `1.4` / `-0.01em` / `600` (Panel Titles)
  - `heading-sm`: `14px` (`0.875rem`) / `1.4` / `-0.005em` / `600` (Sub-headers)
  - `body-md`: `14px` (`0.875rem`) / `1.6` / `0` / `400`
  - `body-sm`: `13px` (`0.8125rem`) / `1.5` / `0` / `400`
  - `caption`: `12px` (`0.75rem`) / `1.4` / `0` / `400`
  - `mono-sm`: `12px` (`0.75rem`) / `1.5` / `0` / `400` (`tabular-nums`)

---

## 4. Layout, Spacing, Borders & Radii

- **Base Grid:** `4px` (`0.25rem`) increments throughout.
- **Layout Dimensions:**
  - Desktop Sidebar: `240px` (`--sidebar-w`)
  - TopBar Height: `52px` (`--topbar-h`, synchronized with Sidebar header height)
  - Workspace Max Width: `1280px` (`max-w-7xl`)
  - Landing Container Max Width: `1152px` (`max-w-6xl`)
- **Nested Border Radii:**
  - Badges / Keycaps: `4px` (`rounded`)
  - Buttons / Inputs / Nav items: `6px` (`rounded-md`)
  - Cards / Panels: `8px` (`rounded-lg`)
  - Modals / Drawers / Preview Frames: `12px` (`rounded-xl`)
- **Shadows:**
  - Cards: `none` (defined by `1px solid var(--border)`).
  - Dropdowns & Popovers: `0 8px 24px -4px rgba(20, 20, 19, 0.08), 0 2px 6px -1px rgba(20, 20, 19, 0.04)`.
  - Modals: `0 20px 44px -8px rgba(20, 20, 19, 0.14), 0 4px 12px -2px rgba(20, 20, 19, 0.06)`.

---

## 5. Interaction & Motion Principles (Emil Kowalski Craft)

- **Easing Tokens:**
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (entering/exiting elements, dropdowns, modals)
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` (state transitions, tab switches)
- **Durations:**
  - Button press (`:active` `scale(0.985)`): `120ms`
  - Hover color/border shifts: `150ms`
  - Dropdowns / Popovers: `180ms`
  - Modals / Drawers: `220ms`
  - **Command Palette (`⌘K`):** `0ms` (instant open/close for high-frequency keyboard workflow)
- **Rules:**
  - Transition explicit properties only (`transition-colors`, `transition-[transform,opacity]`); never `transition-all`.
  - Respect `@media (prefers-reduced-motion: reduce)` globally.
  - All interactive elements have visible `:focus-visible` rings (`2px solid var(--primary)` with `2px` offset) and minimum `36px–44px` hit targets on touch devices.

---

## 6. Responsive Breakpoints

- `sm`: `640px` — compact mobile-to-phablet adjustments
- `md`: `768px` — tablet two-column layouts, visible repo selector
- `lg`: `1024px` — persistent left sidebar (`240px`) + desktop grid
- `xl`: `1280px` — full multi-column telemetry + analytics workspace
- `2xl`: `1440px+` — capped content width (`1280px`) with balanced margins
