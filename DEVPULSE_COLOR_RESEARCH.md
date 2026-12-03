# DevPulse AI — Mineral Steel Color Research & Palette Evaluation

**Visual Direction:** Mineral Steel  
**Target Domain:** Developer Engineering Intelligence & Observability SaaS  
**Design Principles:** Calm technical precision inspired by Linear, Vercel, and PostHog without replicating any third-party brand layout.

---

## 1. Installed Color & Design Skills Applied

1. **`color-expert`** (`meodai/skill.color-expert`): Guided OKLCH perceptual ramp construction, chroma discipline across light surfaces, gamut consistency, and strict 3-tier token separation.
2. **`better-colors`** (`boraoztunc/skills@better-colors`): Enforced single-meaning-per-hue semantics, constant-hue lightness modulation for accessibility fixes, and contrast measurement per actual surface pair (`#FFFFFF`, `#F4F5F3`, `#ECEFEE`, `#E8EFF3`).
3. **`design-system`**: Enforced Primitive (`--ms-*`) → Semantic (`--background`, `--primary`, `--danger`, etc.) → Component/Visualization (`--chart-*`, `--sidebar-*`, `--topbar-*`) architecture in `src/app/globals.css`, `tailwind.config.js`, and `src/lib/colorTokens.ts`.
4. **`unslop` & `impeccable`**: Eliminated generic AI/template visual tells (scattered Tailwind `red-500`/`blue-600`/`emerald-500`/`purple-500` utility soup, purple gradients, uncalibrated warning yellows, hardcoded hexes inside TSX components).

---

## 2. Evaluation of Initial Mineral Steel Proposal (OKLCH + WCAG 2.2)

Before applying tokens to production components, every proposed value was evaluated in OKLCH space and tested against WCAG 2.2 AA contrast thresholds (`>= 4.5:1` for normal body/UI text, `>= 3.0:1` for non-text UI boundaries and large headings).

| Proposed Role | Proposed Hex | OKLCH Coordinates | Measured Issue | Documented Adjustment |
| :--- | :--- | :--- | :--- | :--- |
| **Background** | `#F4F5F3` | `oklch(96.9% 0.0028 128.5)` | Subtle warm-mineral paper canvas; primary text `#171C21` achieves `15.68:1`. | **Retained as `--background`** (`--ms-neutral-100`). |
| **Primary Surface** | `#FFFFFF` | `oklch(100.0% 0.0000 89.9)` | Crisp card contrast against `#F4F5F3` canvas without harsh borders. | **Retained as `--surface`** (`--ms-neutral-0`). |
| **Secondary Surface** | `#ECEFEE` | `oklch(95.0% 0.0035 174.5)` | Cool mineral tint distinct from `#F4F5F3`. | **Retained as `--surface-secondary`** (`--ms-neutral-200`). |
| **Elevated Surface** | `#FAFBFA` | `oklch(98.7% 0.0017 145.6)` | Clean intermediate elevation step between `#FFFFFF` and `#F4F5F3`. | **Retained as `--surface-elevated`** (`--ms-neutral-50`). |
| **Primary Ink** | `#171C21` | `oklch(22.4% 0.0123 248.4)` | Cool charcoal ink (`17.15:1` on `#FFFFFF`, `15.68:1` on `#F4F5F3`). | **Retained as `--foreground`** (`--ms-neutral-900`). |
| **Secondary Text** | `#5F6B75` | `oklch(52.1% 0.0215 243.3)` | Passes `4.5:1` everywhere (`5.46:1` on `#FFFFFF`, `4.72:1` on `#ECEFEE`), leaving insufficient step above muted text if muted is also darkened. | **Promoted `#5F6B75` to `--muted-foreground`**; introduced **`#48535C` (`oklch(43.6% 0.0204 242.8)`) as `--text-secondary`** (`6.80:1–7.87:1`). |
| **Muted Text** | `#87919A` | `oklch(65.1% 0.0178 245.2)` | Fails `4.5:1` text contrast on `#FFFFFF` (`3.21:1`), `#F4F5F3` (`2.93:1`), and `#ECEFEE` (`2.77:1`). | **Retained `#87919A` strictly as `--text-disabled`** (`--ms-neutral-500`) for disabled states/decorative hints; legible captions use `#5F6B75`. |
| **Hairline Border** | `#E1E6E5` | `oklch(92.1% 0.0055 183.0)` | Subtle structural divider (`< 3.0:1`), unsafe alone for interactive form control boundaries (WCAG SC 1.4.11). | **Kept `#E1E6E5` as structural `--border`**; introduced **`--input` (`--ms-neutral-600`, `#737D86`)** achieving `4.19:1` on `#FFFFFF` and `3.84:1` on `#F4F5F3`. |
| **Primary Accent** | `#52758E` | `oklch(54.6% 0.0559 240.1)` | `#FFFFFF` on `#52758E` passes (`4.89:1`), and `#52758E` on `#FFFFFF` passes (`4.89:1`), **but `#52758E` on `#E8EFF3` fails (`4.21:1`) and on `#F4F5F3` is `4.47:1`**. | **Retained `#52758E` as `--primary`** (buttons/icons/white-bg links); set **`--primary-ink: #3E647E`** (`5.43:1` on `#E8EFF3` / `#ECEFEE`, `5.75:1` on `#F4F5F3`). |
| **Primary Hover** | `#3E647E` | `oklch(48.6% 0.0603 239.6)` | `#FFFFFF` on `#3E647E` reaches `6.31:1`. | **Retained as `--primary-hover`** and reused as `--primary-ink` (`--ms-steel-600`). |
| **Accent Background** | `#E8EFF3` | `oklch(94.8% 0.0092 232.4)` | Calm washed steel selection tint. | **Retained as `--primary-soft`** (`--ms-steel-100`). |
| **Secondary Accent** | `#4D8179` | `oklch(56.4% 0.0574 183.4)` | Misses `4.5:1` against `#FFFFFF` (`4.44:1`). | **Retained `#4D8179` as `--chart-2`** (non-text data viz); tuned **`--secondary` to `#41756E`** (`5.26:1` with white text) and **`--secondary-ink` to `#2C5C55`** (`6.22:1` on `#DCECE9`). |
| **Success** | `#27856A` | `oklch(55.5% 0.0965 169.7)` | `#FFFFFF` on `#27856A` passes (`4.52:1`), slightly low inside soft emerald badge fills. | **Retained `#27856A` as `--success`**; added **`--success-text: #056B52`** (`5.74:1` on `#E6F4EE`) and **`--success-soft: #E6F4EE`**. |
| **Warning** | `#B77932` | `oklch(62.8% 0.1153 66.2)` | Fails `4.5:1` as body text on white (`3.62:1`). | **Retained `#B77932` as non-text `--warning` indicator/border**; added **`--warning-text: #854F04`** (`6.74:1` on `#FFFFFF`, `6.01:1` on `#FCF0E4`). |
| **Error / Danger** | `#C45D58` | `oklch(60.3% 0.1330 24.7)` | `#FFFFFF` / `#C45D58` misses `4.5:1` (`4.16:1`). | **Retained `#C45D58` for `--chart-5`**; tuned **`--danger` and `--danger-text` to `#A94340`** (`5.89:1` with white text, `5.19:1` on `#FDEDEB`). |

---

## 3. Harmonized Analytics Data Visualization Palette

For Recharts bar/comparison visualizations (`src/lib/colorTokens.ts` and `src/components/ObservabilityCharts.tsx`), a 6-step categorical Mineral Steel palette holds lightness near `oklch(55%–67%)` with restrained saturation (`C = 0.039–0.133`) so multi-series dashboards never clip into neon saturation:

1. **Series 1 — Steel Blue (`--chart-1`):** `#52758E` (`oklch(54.6% 0.0559 240.1)`)
2. **Series 2 — Muted Teal (`--chart-2`):** `#4D8179` (`oklch(56.4% 0.0574 183.4)`)
3. **Series 3 — Warm Amber (`--chart-3`):** `#B88A55` (`oklch(66.6% 0.0896 69.2)`)
4. **Series 4 — Muted Violet (`--chart-4`):** `#887BA2` (`oklch(60.9% 0.0600 299.9)`)
5. **Series 5 — Soft Coral (`--chart-5`):** `#C45D58` (`oklch(60.3% 0.1330 24.7)`) *(note `#C16C64` also verified at `3.75:1`)*
6. **Series 6 — Blue Gray (`--chart-6`):** `#71899B` (`oklch(61.8% 0.0388 240.7)`)
