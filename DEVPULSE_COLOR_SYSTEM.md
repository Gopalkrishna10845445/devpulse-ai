# DevPulse AI — Mineral Steel Color System Specification

This document defines the canonical 3-tier token architecture implemented in [globals.css](file:///c:/Users/gopal/Downloads/devpulse-ai/src/app/globals.css), [tailwind.config.js](file:///c:/Users/gopal/Downloads/devpulse-ai/tailwind.config.js), and [colorTokens.ts](file:///c:/Users/gopal/Downloads/devpulse-ai/src/lib/colorTokens.ts).

---

## 1. Layer 1 — Primitive Color Tokens (`--ms-*`)

Raw perceptual values are isolated inside `:root` and never referenced directly inside React JSX.

### Neutral Mineral Slate Ramp (`--ms-neutral-*`)

| Token | Hex | OKLCH | Primary Usage |
| :--- | :--- | :--- | :--- |
| `--ms-neutral-0` | `#FFFFFF` | `oklch(100.0% 0.0000 89.9)` | Card & modal primary surface |
| `--ms-neutral-50` | `#FAFBFA` | `oklch(98.7% 0.0017 145.6)` | Elevated surface / hover sheen |
| `--ms-neutral-100` | `#F4F5F3` | `oklch(96.9% 0.0028 128.5)` | App page canvas background |
| `--ms-neutral-200` | `#ECEFEE` | `oklch(95.0% 0.0035 174.5)` | Secondary surface, muted fills |
| `--ms-neutral-300` | `#E1E6E5` | `oklch(92.1% 0.0055 183.0)` | Structural borders & chart gridlines |
| `--ms-neutral-400` | `#ABB2B8` | `oklch(76.0% 0.0117 243.7)` | Subtle non-text dividers |
| `--ms-neutral-500` | `#87919A` | `oklch(65.1% 0.0178 245.2)` | Disabled control labels only |
| `--ms-neutral-600` | `#737D86` | `oklch(58.4% 0.0182 245.3)` | Strong interactive input boundaries |
| `--ms-neutral-700` | `#5F6B75` | `oklch(52.1% 0.0215 243.3)` | Muted metadata & captions |
| `--ms-neutral-800` | `#48535C` | `oklch(43.6% 0.0204 242.8)` | Secondary body copy |
| `--ms-neutral-900` | `#171C21` | `oklch(22.4% 0.0123 248.4)` | Primary typography & dark brand mark |

### Primary Steel-Blue Scale (`--ms-steel-*`, `H ≈ 240°`)

| Token | Hex | OKLCH |
| :--- | :--- | :--- |
| `--ms-steel-50` | `#F0F5F9` | `oklch(96.8% 0.0076 241.7)` |
| `--ms-steel-100` | `#E8EFF3` | `oklch(94.8% 0.0092 232.4)` |
| `--ms-steel-200` | `#C9D8E3` | `oklch(87.4% 0.0222 239.5)` |
| `--ms-steel-300` | `#A2B9CB` | `oklch(77.4% 0.0361 241.6)` |
| `--ms-steel-400` | `#7998AF` | `oklch(66.4% 0.0487 240.6)` |
| `--ms-steel-500` | `#52758E` | `oklch(54.6% 0.0559 240.1)` |
| `--ms-steel-600` | `#3E647E` | `oklch(48.6% 0.0603 239.6)` |
| `--ms-steel-700` | `#2C5068` | `oklch(41.5% 0.0579 239.4)` |
| `--ms-steel-800` | `#1F3B4E` | `oklch(33.9% 0.0478 239.9)` |
| `--ms-steel-900` | `#142835` | `oklch(26.6% 0.0356 238.6)` |

### Secondary Mineral Teal Scale (`--ms-teal-*`, `H ≈ 183°`)

| Token | Hex | OKLCH |
| :--- | :--- | :--- |
| `--ms-teal-50` | `#ECF5F3` | `oklch(96.3% 0.0099 181.4)` |
| `--ms-teal-100` | `#DCECE9` | `oklch(93.0% 0.0174 183.5)` |
| `--ms-teal-200` | `#B9D7D1` | `oklch(85.5% 0.0329 182.1)` |
| `--ms-teal-500` | `#4D8179` | `oklch(56.4% 0.0574 183.4)` |
| `--ms-teal-600` | `#41756E` | `oklch(52.4% 0.0572 184.6)` |
| `--ms-teal-700` | `#2C5C55` | `oklch(43.9% 0.0538 183.2)` |

### Semantic Status & Visualization Primitives

- **Success:** `--ms-emerald-50` (`#E6F4EE`), `--ms-emerald-200` (`#AFD5C6`), `--ms-emerald-600` (`#27856A`), `--ms-emerald-700` (`#056B52`)
- **Warning:** `--ms-amber-50` (`#FCF0E4`), `--ms-amber-200` (`#E7C7A8`), `--ms-amber-500` (`#B88A55`), `--ms-amber-600` (`#B77932`), `--ms-amber-700` (`#854F04`)
- **Danger:** `--ms-coral-50` (`#FDEDEB`), `--ms-coral-200` (`#EDBDB9`), `--ms-coral-500` (`#C45D58`), `--ms-coral-600` (`#A94340`)
- **Extended Chart Series:** `--ms-violet-500` (`#887BA2`), `--ms-bluegray-500` (`#71899B`)

---

## 2. Layer 2 — Semantic Color Tokens

| Semantic Token | Resolved Value | Tailwind Utility |
| :--- | :--- | :--- |
| `--background` | `var(--ms-neutral-100)` (`#F4F5F3`) | `bg-background` (`bg-bg` alias) |
| `--foreground` | `var(--ms-neutral-900)` (`#171C21`) | `text-foreground` (`text-text-primary` alias) |
| `--surface` | `var(--ms-neutral-0)` (`#FFFFFF`) | `bg-surface` |
| `--surface-secondary` | `var(--ms-neutral-200)` (`#ECEFEE`) | `bg-surface-secondary` (`bg-surface-alt` alias) |
| `--surface-elevated` | `var(--ms-neutral-50)` (`#FAFBFA`) | `bg-surface-elevated` |
| `--primary` | `var(--ms-steel-500)` (`#52758E`) | `bg-primary` / `text-primary` |
| `--primary-hover` | `var(--ms-steel-600)` (`#3E647E`) | `hover:bg-primary-hover` |
| `--primary-foreground` | `var(--ms-neutral-0)` (`#FFFFFF`) | `text-primary-foreground` |
| `--primary-soft` | `var(--ms-steel-100)` (`#E8EFF3`) | `bg-primary-soft` |
| `--primary-ink` | `var(--ms-steel-600)` (`#3E647E`) | `text-primary-ink` |
| `--primary-border` | `var(--ms-steel-200)` (`#C9D8E3`) | `border-primary-border` |
| `--secondary` | `var(--ms-teal-600)` (`#41756E`) | `bg-secondary` |
| `--secondary-soft` | `var(--ms-teal-100)` (`#DCECE9`) | `bg-secondary-soft` |
| `--secondary-ink` | `var(--ms-teal-700)` (`#2C5C55`) | `text-secondary-ink` |
| `--muted` | `var(--ms-neutral-200)` (`#ECEFEE`) | `bg-muted` |
| `--muted-foreground` | `var(--ms-neutral-700)` (`#5F6B75`) | `text-muted-foreground` (`text-text-muted` alias) |
| `--text-secondary` | `var(--ms-neutral-800)` (`#48535C`) | `text-text-secondary` |
| `--border` | `var(--ms-neutral-300)` (`#E1E6E5`) | `border-border` |
| `--input` | `var(--ms-neutral-600)` (`#737D86`) | `border-input` (`border-border-strong` alias) |
| `--ring` | `var(--ms-steel-500)` (`#52758E`) | `ring-ring` |
| `--success` / `--success-text` / `--success-soft` / `--success-border` | `--ms-emerald-*` | `bg-success*`, `text-success-text`, `border-success-border` |
| `--warning` / `--warning-text` / `--warning-soft` / `--warning-border` | `--ms-amber-*` | `bg-warning*`, `text-warning-text`, `border-warning-border` |
| `--danger` / `--danger-text` / `--danger-soft` / `--danger-border` | `--ms-coral-*` | `bg-danger*`, `text-danger-text`, `border-danger-border` |
| `--info` / `--info-text` / `--info-soft` / `--info-border` | `--ms-steel-*` | `bg-info*`, `text-info-text`, `border-info-border` |

---

## 3. Layer 3 — Component & Visualization Tokens

- **Sidebar Navigation:** `--sidebar-bg`, `--sidebar-border`, `--sidebar-active-bg` (`--primary-soft`), `--sidebar-active-fg` (`--primary-ink`), `--sidebar-active-border` (`--primary-border`)
- **Top Bar & Cards:** `--topbar-bg`, `--topbar-border`, `--card-bg`, `--card-border`
- **Recharts Series & Grid (`src/lib/colorTokens.ts`):** `--chart-1` through `--chart-6`, `--chart-grid`, `--chart-axis`, `--chart-cursor`
- **Shadows & Scrims:** `--scrim: rgba(23, 28, 33, 0.36)`, `--shadow-dropdown`, and `--shadow-modal` anchored to mineral ink `rgba(23, 28, 33, ...)`.
- **Native Control Tint:** `body { accent-color: var(--primary); }` ensures browser checkboxes and radios align with `#52758E`.
