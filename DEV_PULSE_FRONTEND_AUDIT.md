# DevPulse AI — Complete Frontend Audit (`DEV_PULSE_FRONTEND_AUDIT.md`)

**Audit Date:** 2026-12-03  
**Repository:** `https://github.com/Gopalkrishna10845445/devpulse-ai`  
**Active Branch:** `devpilot-stitch-ui` (HEAD `0246d05`, aligned with `main` at `0246d05`)  
**Audited Framework & Tooling:** Next.js `14.2.35`, React `18.3.1`, TypeScript `5.6.3`, Tailwind CSS `3.4.14`, Recharts `2.13.0`, Lucide React `0.453.0`, Vitest `2.1.0`

---

## 1. Executive Summary & Baseline Verification

DevPulse AI (currently branded in the UI as **DevPilot**) has a mature, well-tested backend covering GitHub repository ingestion, multi-language AST intelligence, commit-scoped RAG Q&A, 6-layer security scanning, deterministic engineering health analysis, PR impact/diff review, HMAC-SHA256 webhook processing, and a bounded 7-mode autonomous agent with human-in-the-loop patch approval.

However, the frontend exhibits significant architectural, visual, and UX fragmentation caused by partial adoption of the Stitch UI theme (`#FAF9F7` warm paper light palette) on top of older dark-mode/legacy components, coupled with hardcoded demo data on the Overview screen, missing multi-route navigation, lack of a product landing experience, and inconsistent interaction patterns.

### Baseline Quality Gates (Pre-Redesign)
- **TypeScript (`npx tsc --noEmit`):** 0 errors.
- **ESLint (`npx eslint src --max-warnings=0`):** **FAILED** (0 errors, 1 warning in `src/components/CodebaseIntelligenceTab.tsx:88` — `react-hooks/exhaustive-deps` missing `runAnalysis`). Note `next.config.js` sets `eslint: { ignoreDuringBuilds: true }`, masking lint issues during `next build`.
- **Vitest (`npm test`):** 88/89 test files passed (629/630 tests passed); 1 live network test failed (`src/lib/rag/__tests__/liveDevpulseQA.test.ts:74`).

---

## 2. Existing Frontend Architecture

### 2.1 Application Shell & Routing Model
The entire frontend runs inside a single client-rendered page (`src/app/page.tsx`) backed by `useState<NavSection>('overview')` and `useState<string>('Gopalkrishna10845445/devpulse-ai')`.
- **No App Router sub-pages exist** for `/`, `/dashboard`, `/repositories`, `/analytics`, `/settings`, or `/login`.
- **No URL/query synchronization** exists for active section or active repository: refreshing the browser always resets the user back to `overview` and the default repo, and deep-linking to a specific workspace or repository is impossible.
- **No Landing Page exists**: unauthenticated visitors at `/` immediately land inside a dashboard displaying hardcoded greeting (`"Good afternoon, Gopal."`) and hardcoded placeholder metrics (`92/100`, `1 high priority`, `4 findings total`, etc.).
- **OAuth error query params ignored**: `/api/auth/callback` redirects to `/?auth_error=oauth_denied` or `/?auth_error=callback_failed` on failure, but `src/app/page.tsx` does not inspect `auth_error` or surface any feedback banner to the user.

### 2.2 Styling & Design Token Setup
- **CSS Variables (`src/app/globals.css`)**:
  - `--bg: #FAF9F7`, `--surface: #FFFFFF`, `--surface-alt: #F5F4F2`
  - `--text-primary: #1A1A1A`, `--text-secondary: #4A4A4A`, `--text-muted: #8A8A8A`
  - `--border: #E8E6E3`, `--border-strong: #D1CFCC`, `--accent: #1A1A1A`
  - `--semantic-green: #16A34A`, `--semantic-amber: #D97706`, `--semantic-red: #DC2626`
- **Tailwind (`tailwind.config.js`)**: Maps the above tokens plus custom font sizes (`heading-xl` through `mono-sm`), `sidebar-w: 240px`, `topbar-h: 48px`.
- **Missing Tokens**: `primary` is NOT defined in `tailwind.config.js`, yet `AgentTab.tsx` uses `bg-primary`, `text-primary`, `bg-primary/10`, `border-primary/40` — causing the primary CTA button (`Ask Agent`) to render without a background color (white text on transparent/light background).
- **shadcn/ui Status**: Listed in project stack docs, but no `components.json`, `src/components/ui/` primitives, or Radix UI packages exist in `package.json`.

---

## 3. Route Inventory

### Frontend App Routes (`src/app/`)
| Route | File | Type | Current Behavior |
| :--- | :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Client SPA Shell | Renders `DashboardLayout` + 10 client-switched tabs; no landing page, no URL state, no `auth_error` handling |
| `(error)` | `src/app/error.tsx` | Error Boundary | Light-themed root error recovery screen |
| `(global-error)` | `src/app/global-error.tsx` | Global Error | Inline hex fallback recovery screen |

### Backend API Routes Preserved (`src/app/api/`)
- **Auth:** `GET /api/auth/github`, `GET /api/auth/callback`, `GET /api/auth/session`, `POST /api/auth/logout`
- **Health & Metrics:** `GET /api/health`, `GET /api/health/live`, `GET /api/health/ready`, `GET /api/metrics`
- **Repositories & Analysis:** `GET /api/repository/list`, `POST /api/repository/ingest`, `POST /api/repository/index`, `POST /api/codebase/analyze`, `POST /api/repository/ask`, `GET/POST /api/repository/engineering`, `GET/POST /api/engineering/analyze`, `GET/POST /api/repository/security`, `GET/POST /api/security/analyze`
- **PRs & Fixes:** `POST /api/github/pull-request/review`, `GET/POST /api/repository/pr/[owner]/[repo]/[number]`, `POST /api/repository/pr/[owner]/[repo]/[number]/review`, `POST /api/repository/fix`, `POST /api/repository/fix/apply`, `POST /api/fixes/propose`, `GET /api/fixes/[id]`, `POST /api/fixes/[id]/approve`, `POST /api/fixes/[id]/reject`, `POST /api/fixes/[id]/apply`
- **Agent & Webhooks:** `POST /api/agent/run`, `GET /api/agent/run/[id]`, `POST /api/agent/run/[id]/cancel`, `POST /api/agent/approve`, `POST /api/github/webhook`, `POST /api/webhooks/github`, `GET /api/github/webhook/events`, `POST /api/github/webhook/retry`, `GET /api/events/job/[jobId]`
- **Legacy Resume / GitHub:** `POST /api/analyze`, `POST /api/github`, `POST /api/rewrite`

---

## 4. Component Inventory (`src/components/` — 32 Components)

### Active Shell & Workspace Components (17)
| Component | Role | Audit Status & Findings |
| :--- | :--- | :--- |
| `DashboardLayout.tsx` | Fixed sidebar + topbar + `SessionProvider` + `CommandPalette` | Clean layout frame; `pt-topbar-h` (48px) mismatches Sidebar header height `52px` |
| `Sidebar.tsx` | Primary 9-item navigation + active repo pill + user identity | Hardcodes `DevPilot` / `v1.0`; `ingestion` maps to `codebase` highlight even when `RepositoryIngestionTab` is open |
| `TopBar.tsx` | Breadcrumb, repo switcher, `⌘K` trigger, refresh, notifications, profile menu | Hardcodes `INITIAL_NOTIFICATIONS`, `Environment: Staging`, `OAuth 2.0 Connected`; triggers `400` on `/api/repository/list` when unauthenticated without username |
| `CommandPalette.tsx` | `⌘K` modal command launcher | Works for section nav only; no repo switching or quick analysis actions; lacks `role="dialog"` / `aria-modal` |
| `OverviewTab.tsx` | Main workspace overview | **Critical:** Hardcodes `"Good afternoon, Gopal."`, fake initial metrics (`92/100`, `1 high`, `4 total`), fake `activities`, fake `topFindings`, and static `Codebase Structure` counts (`32 UI Components`, `53 Test Suites`) |
| `AgentTab.tsx` | 7-mode DevPilot autonomous agent + approval gate | **Critical:** Uses undefined `bg-primary` / `text-primary` classes and dark-mode neon classes (`text-emerald-400`, `text-amber-300`, `bg-black/60`) on light surface; diff block lacks `DiffViewer` |
| `CodebaseIntelligenceTab.tsx` | AST symbols, architecture, dependencies, file tree | 960-line monolith with 9 sub-tabs; ESLint `useEffect` dependency warning |
| `CodebaseQATab.tsx` | Grounded RAG chat with citations & retrieved chunks | Functional, but lacks persistent conversation context indicators, repo index status awareness, or clear copy/citation actions |
| `EngineeringIntelligenceTab.tsx` | Maintainability, hotspots, coupling, findings, fix modal | Uses `window.alert()` on fix error; does not auto-load cached report on mount; 8-up dense KPI grid |
| `SecurityIntelligenceTab.tsx` | 6-layer security findings, advisories, files, fix modal | Uses `window.alert()` on fix error; inconsistent badge colors (`yellow-500/10`, `blue-500/10`); does not auto-load cached report on mount |
| `PullRequestReviewTab.tsx` | PR review scorecard, findings, `DiffViewer` | Manual PR # entry only; no list of open PRs or quick selector; no loading skeleton |
| `RepositoryEventsTab.tsx` | Webhook setup guide + job stream + retry | Uses `window.alert()` on retry error; polls `/api/github/webhook/events` every 10s even when tab/window hidden |
| `RepositoryIngestionTab.tsx` | Manual repository tree ingestion & manifest inspection | Hidden from Sidebar (only accessible from TopBar profile dropdown) |
| `SettingsTab.tsx` | System status cards (`/api/health`) & safety guardrails | Read-only system status only; missing user profile/account details, workspace preferences, notification settings, and security/session info |
| `CodeFixProposalModal.tsx` | Diff review & human approval dialog | Missing Escape key / focus trap / `role="dialog"` accessibility; `dark:text-emerald-400` in light app |
| `DiffViewer.tsx` | Unified diff renderer with copy button | Good baseline; uses `dark:` utility classes unnecessarily |
| `StatusBadge.tsx` & `ErrorBoundary.tsx` | Status dot badge & React error boundary | Clean and reusable |

### Legacy / Unused Components (15)
`AIReviewPanel.tsx`, `ActivityFeed.tsx`, `BulletPointEnhancerTab.tsx`, `EmptyState.tsx`, `EngineeringHealthTab.tsx`, `ExportReportModal.tsx`, `GitHubActivityChart.tsx`, `GitHubAuditTab.tsx`, `InputSection.tsx`, `InvestigationTab.tsx`, `MetricCard.tsx`, `OverviewDashboard.tsx`, `RepositoryHeader.tsx`, `ScoreCard.tsx`, `TechnologyIntelligenceTab.tsx`.
- None of these are imported in `src/app/page.tsx`. Some (`EmptyState.tsx`, `MetricCard.tsx`, `RepositoryHeader.tsx`) represent useful primitives that were bypassed when Stitch UI was bolted on.

---

## 5. Key Audit Findings

### 5.1 Design & Visual Weaknesses
1. **Split Personality Across Tabs:** `OverviewTab`, `Sidebar`, `TopBar`, `SettingsTab` use the warm `#FAF9F7` / `#1A1A1A` palette, whereas `AgentTab` uses dark-mode text (`text-amber-300`, `text-emerald-400`, `bg-black/60`) and undefined `bg-primary` tokens—making `Ask Agent` button text invisible or unstyled.
2. **Repeated Generic Card Grids & Flat Hierarchy:** `OverviewTab` stacks 8 homogeneous sections linearly with a massive full-width black CTA button (`Analyze repository`) followed by 4 identical progress-bar cards, 4 identical quick-action rows, and a fake 4-item activity list.
3. **Unused Charting Dependency:** `recharts` (`2.13.0`) is bundled in `package.json`, yet zero charts exist—only static horizontal percentage bars.
4. **Hardcoded Branding Drift:** Repo is `devpulse-ai`, prompt specifies **DevPulse AI**, while UI mixes `DevPilot` (`DP`) everywhere.

### 5.2 Functional & Data-Integrity Issues
1. **Fake Metrics on Overview (`OverviewTab.tsx`):** Initializes state with hardcoded `healthScore: 92`, `securityHigh: 1`, `securityTotal: 4`, `maintainabilityScore: 91`, `hotspotsCount: 2`, `openPRsCount: 1`, fake `activities`, fake `topFindings` (`src/lib/api.ts:42`), and hardcoded `Codebase Structure` counts (`32 UI Components`, `53 Test Suites`). If API calls fail or haven't run, fake data is displayed as live truth.
2. **Fake Notifications & Profile Telemetry (`TopBar.tsx`):** `INITIAL_NOTIFICATIONS` is static mock data; profile popover hardcodes `Environment: Staging` and `OAuth 2.0 Connected` regardless of actual environment or auth state.
3. **Unauthenticated Repo Switcher Error (`TopBar.tsx`):** Opening the repo switcher while unauthenticated calls `GET /api/repository/list` without `?username=...`, triggering an immediate `400` error.
4. **Blocking Browser `alert()` Calls:** `EngineeringIntelligenceTab`, `SecurityIntelligenceTab`, and `RepositoryEventsTab` use `alert()` for async error feedback instead of inline accessible banners/toasts.
5. **No URL Routing / Deep-Linking:** All views live at `/` inside React state; browser back/forward and bookmarking don't work.

### 5.3 UX, Accessibility & Responsive Issues
1. **Accessibility Gaps:** Clickable `div` cards in `OverviewTab` and `InvestigationTab` lack `role="button"`, `tabIndex={0}`, or `onKeyDown` handlers (only work with mouse); modals (`CommandPalette`, `CodeFixProposalModal`) lack `role="dialog"`, `aria-modal="true"`, and focus restoration; several icon-only buttons lack `aria-label`.
2. **Mobile & Tablet Friction:** Repo switcher button in `TopBar` is `hidden md:flex`, leaving mobile/tablet users (<768px) with no way to switch repositories! Header height mismatch (`52px` sidebar header vs `48px` topbar).
3. **Missing Skeletons & Empty States:** Tabs jump directly between blank screens and large data tables without structured loading skeletons or clear action-oriented empty states.

### 5.4 Performance Concerns
1. **Eager Fetching on Overview Mount:** `OverviewTab` immediately fires 3 heavy `POST` requests (`/api/repository/engineering`, `/api/repository/security`, `/api/codebase/analyze`) on every repo switch or mount rather than querying lightweight cached `GET` endpoints first.
2. **No Dynamic Code Splitting:** `page.tsx` eagerly imports all 10 heavy workspace tabs (including 960-line `CodebaseIntelligenceTab` and 892-line `SecurityIntelligenceTab`) into the initial `/` bundle.

---

## 6. Recommended Redesign Strategy

1. **Install & Apply Design Skills (Phase 2):** Inspect and install relevant Antigravity-compatible design/engineering skills (`ui-ux-pro-max`, `impeccable`, `unslop`, `vercel-agent-skills`, `emilkowalski/skills`, etc.) without bloating runtime `package.json` dependencies.
2. **Establish Cohesive Design System (`DESIGN.md` & `DEV_PULSE_DESIGN_SYSTEM.md`):** Unify on a crisp **Precision Engineering** light system (warm alabaster `#FAF9F8` canvas, pure white `#FFFFFF` cards, hairline `#E6E4E0` borders, deep graphite `#141413` primary ink, cobalt/slate technical accent `#2563EB` / `#0F172A`, tabular-nums monospace telemetry, zero glassmorphism/purple neon).
3. **Proper Routing & Product Landing Page:**
   - Dedicated **Landing Page** at `/` (or accessible toggle + `/workspace` / `/dashboard` routes) showcasing DevPulse AI's real AST, RAG, Security, PR Review, Webhook, and Bounded Agent capabilities with an authentic interactive product preview, plus direct entry to the live Workspace and GitHub OAuth sign-in.
   - Ensure `/api/auth/callback` and existing workflows smoothly route authenticated users into the Workspace (`/dashboard` or `/?tab=...`) and surface `auth_error` banners cleanly.
4. **Full Workspace Redesign (No Fake Data):**
   - Replace all hardcoded Overview metrics, fake findings, fake activity, and static notifications with real API-backed states, honest `"Not yet analyzed"` / `"Run analysis"` states, and live `/api/health` + `/api/github/webhook/events` signals.
   - Fix `AgentTab` broken `bg-primary` / dark-mode classes, integrate `DiffViewer`, and replace all `alert()` dialogs with inline banners/toasts.
   - Add responsive Recharts visualizations (language breakdown, finding severity distribution, engineering health radar/bars, webhook job activity) backed strictly by real API responses.
   - Make Repo Switcher available on mobile, unify Sidebar + TopBar heights, support URL query state (`?section=...&repo=...`) and dedicated routes (`/dashboard`, `/repositories`, `/analytics`, `/settings`, `/login`), and lazy-load heavy workspace views.
5. **Visual Quality & Verification:** Run Unslop + Impeccable visual audits, test across `1440px`, `1366px`, `768px`, and `390px` in Chromium, and verify `tsc`, `eslint --max-warnings=0`, `vitest`, and `next build`.
