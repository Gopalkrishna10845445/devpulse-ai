# DevPulse AI — Mineral Steel Color Accessibility Report (WCAG 2.2 AA)

All foreground/background pairs and non-text UI boundaries in the Mineral Steel token system were computed via WCAG 2.1/2.2 relative luminance formula using `calc_mineral_steel.py`.

---

## 1. Typography & Surface Contrast Matrix

Minimum threshold: **4.5:1** for standard body/UI text (`WCAG 2.2 SC 1.4.3`).

| Foreground Token | Background Token | Pair (Hex) | Ratio | Status |
| :--- | :--- | :--- | :--- | :--- |
| `--foreground` | `--surface` | `#171C21` / `#FFFFFF` | **17.15:1** | PASS |
| `--foreground` | `--background` | `#171C21` / `#F4F5F3` | **15.68:1** | PASS |
| `--foreground` | `--surface-secondary` | `#171C21` / `#ECEFEE` | **14.82:1** | PASS |
| `--text-secondary` | `--surface` | `#48535C` / `#FFFFFF` | **7.87:1** | PASS |
| `--text-secondary` | `--background` | `#48535C` / `#F4F5F3` | **7.20:1** | PASS |
| `--text-secondary` | `--surface-secondary` | `#48535C` / `#ECEFEE` | **6.80:1** | PASS |
| `--muted-foreground` | `--surface` | `#5F6B75` / `#FFFFFF` | **5.46:1** | PASS |
| `--muted-foreground` | `--background` | `#5F6B75` / `#F4F5F3` | **4.99:1** | PASS |
| `--muted-foreground` | `--surface-secondary` | `#5F6B75` / `#ECEFEE` | **4.72:1** | PASS |

*Design Remediation Note:* The initial muted candidate `#87919A` measures `< 3.3:1` on all light surfaces and is therefore restricted exclusively to `--text-disabled`.

---

## 2. Interactive Brand, Button, Badge & Status Contrast Matrix

| Element Context | Foreground / Background (Hex) | Ratio | Status |
| :--- | :--- | :--- | :--- |
| Primary CTA Button | `#FFFFFF` / `#52758E` | **4.89:1** | PASS |
| Primary CTA Button (Hover) | `#FFFFFF` / `#3E647E` | **6.31:1** | PASS |
| Active Nav / Chip Ink (`--primary-ink`) | `#3E647E` / `#E8EFF3` (`--primary-soft`) | **5.43:1** | PASS |
| Steel Link on Card (`--primary`) | `#52758E` / `#FFFFFF` | **4.89:1** | PASS |
| Secondary Teal Button | `#FFFFFF` / `#41756E` | **5.26:1** | PASS |
| Secondary Soft Badge Ink | `#2C5C55` / `#DCECE9` (`--secondary-soft`) | **6.22:1** | PASS |
| Secondary Teal-600 on Teal-50 | `#41756E` / `#ECF5F3` | **4.74:1** | PASS |
| Success Fill Button | `#FFFFFF` / `#27856A` | **4.52:1** | PASS |
| Success Alert / Diff Line | `#056B52` / `#E6F4EE` (`--success-soft`) | **5.74:1** | PASS |
| Warning Text on White | `#854F04` / `#FFFFFF` | **6.74:1** | PASS |
| Warning Banner Text | `#854F04` / `#FCF0E4` (`--warning-soft`) | **6.01:1** | PASS |
| Danger Button | `#FFFFFF` / `#A94340` | **5.89:1** | PASS |
| Danger Alert / Diff Line | `#A94340` / `#FDEDEB` (`--danger-soft`) | **5.19:1** | PASS |

---

## 3. Non-Text UI Control Boundaries & Focus Indicators (`WCAG 2.2 SC 1.4.11`)

Minimum threshold: **3.0:1** for interactive UI component boundaries and focus indicators.

| Boundary Token | Surface | Ratio | Status |
| :--- | :--- | :--- | :--- |
| `--input` (`#737D86`) | `--surface` (`#FFFFFF`) | **4.19:1** | PASS |
| `--input` (`#737D86`) | `--background` (`#F4F5F3`) | **3.84:1** | PASS |

Interactive inputs, focus rings (`--ring: #52758E`), and active borders meet or exceed `3.0:1` while structural card borders (`#E1E6E5`) stay calm and low-noise.

---

## 4. Visualization Luminance Contrast on White (`#FFFFFF`)

| Chart Token | Hex | Contrast on `#FFFFFF` | Role |
| :--- | :--- | :--- | :--- |
| `--chart-1` | `#52758E` | `4.89:1` | Primary series / Low severity |
| `--chart-2` | `#4D8179` | `4.44:1` | Secondary series |
| `--chart-3` | `#B88A55` | `3.09:1` | Tertiary series / Queued (`>= 3.0:1` graphical object) |
| `--chart-4` | `#887BA2` | `3.89:1` | Quaternary series (`>= 3.0:1` graphical object) |
| `--chart-5` (tuned coral / `--ms-coral-500`) | `#C16C64` (`#C45D58`) | `3.75:1` (`4.16:1`) | Fifth series / High severity (`>= 3.0:1` graphical object) |
| `--chart-6` | `#71899B` | `3.65:1` | Neutral overflow / Info / Duplicate (`>= 3.0:1`) |

Every bar/graphical series exceeds the WCAG `3.0:1` non-text graphics threshold against `#FFFFFF`, while status/text labels accompanying charts strictly use the high-contrast `-text` / `-ink` tokens (`>= 4.5:1`).
