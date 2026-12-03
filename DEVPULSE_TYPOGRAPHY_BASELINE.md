# DevPulse AI — Baseline Typography Audit Report

**Audit Target:** `c:\Users\gopal\Downloads\devpulse-ai` (`IBM Plex Sans` + `JetBrains Mono`)

---

## 1. Current Font Configuration

| Location | Current Implementation | Observation |
| :--- | :--- | :--- |
| [layout.tsx](file:///c:/Users/gopal/Downloads/devpulse-ai/src/app/layout.tsx) | Imports `IBM_Plex_Sans` (`400, 500, 600, 700` → `--font-sans`) and `JetBrains_Mono` (`400, 500, 600` → `--font-mono`) via `next/font/google`. | Discrete static font weights (`450`, `550`, `650` unavailable cleanly); tied to Google Fonts naming rather than Vercel's self-hosted `geist` variable fonts. |
| [globals.css](file:///c:/Users/gopal/Downloads/devpulse-ai/src/app/globals.css) | Hardcodes `font-family: var(--font-sans), 'IBM Plex Sans', ...` on `body` & `h1..h6`, and `var(--font-mono), 'JetBrains Mono', ...` on `.font-mono`. No dedicated `--text-*` scale or tracking/leading CSS variables. | Typography tokens exist only partially inside `tailwind.config.js` `fontSize`; heading weights (`600`) and tracking aren't differentiated for variable weight hierarchy (`450`, `550`, `650`). |
| [tailwind.config.js](file:///c:/Users/gopal/Downloads/devpulse-ai/tailwind.config.js) | Defines `fontFamily.sans` (`IBM Plex Sans` fallback), `fontFamily.mono` (`JetBrains Mono` fallback), and `fontSize` utilities (`display-lg: 40px`, `heading-xl: 24px`, `heading-lg: 20px`, `heading-md: 16px`, `heading-sm: 14px`, `body-md: 14px`, `body-sm: 13px`, `body-xs: 12px`, `caption: 12px`, `label: 11px`, `mono-sm: 12px`). | Lacks distinct landing hero (`52–64px` desktop / `38–44px` mobile), landing section (`30–36px`), landing lead (`16–18px`), page heading (`24–30px`), and card title (`550` weight) tokens. |
| [package.json](file:///c:/Users/gopal/Downloads/devpulse-ai/package.json) | `geist` package not yet installed. | Requires installing official `geist` package (`geist/font/sans` + `geist/font/mono`). |

---

## 2. Scale, Weight & Tracking Inconsistencies Found

1. **Undersized Marketing & Landing Scale ([page.tsx](file:///c:/Users/gopal/Downloads/devpulse-ai/src/app/page.tsx)):**
   - Hero `<h1>` uses `text-3xl sm:text-display-lg` (`30px` mobile / `40px` desktop) — significantly below the `38–44px` mobile / `52–64px` desktop target.
   - Section headings (`<h2>`) use `text-heading-xl` (`24px` instead of `30–36px`).
   - Hero & section supporting paragraphs use `text-body-md` (`14px` instead of `16–18px`).
2. **Sub-11px Micro-Metadata (`text-[9px]`, `text-[10px]`):**
   - Widespread arbitrary `text-[9px]` (`AIReviewPanel.tsx`) and `text-[10px]` across 10+ components (`CodebaseIntelligenceTab.tsx`, `PullRequestReviewTab.tsx`, `RepositoryEventsTab.tsx`, `RepositoryIngestionTab.tsx`, `SecurityIntelligenceTab.tsx`, `ScoreCard.tsx`, `Sidebar.tsx`, `TopBar.tsx`, `CommandPalette.tsx`, `TechnologyIntelligenceTab.tsx`, `GitHubActivityChart.tsx`, `RepositoryHeader.tsx`, `EngineeringHealthTab.tsx`, `EngineeringIntelligenceTab.tsx`, `BulletPointEnhancerTab.tsx`).
3. **Indiscriminate `font-bold` (`700`) Usage:**
   - Dozens of small KPI numerals, badge labels, commit SHAs (`RepositoryEventsTab.tsx:293`, `PullRequestReviewTab.tsx:282`), table labels, and card titles use `font-bold` instead of restrained weights (`500`–`550` for badges/cards, `600` for section titles, `650–700` reserved for hero/page headings).
4. **Heavy Uppercase + Tracking-Wider Labels:**
   - Multiple tabs stack `uppercase tracking-wider` on top of tiny `10px` monospace text.
5. **Baseline Screenshots Captured (`http://localhost:3005`, `IBM Plex Sans` + `JetBrains Mono`):**
   - `/` (Desktop `1440x900` & Mobile `390x844`), `/dashboard`, `/repositories`, `/analytics`, `/settings`, `/login` captured via browser subagent prior to edits.
