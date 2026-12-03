# DevPulse AI — Unslop & Visual Quality Audit (`DEVPULSE_UNSLOP_AUDIT.md`)

**Audit Date:** 2026-12-03  
**Audit Frameworks Applied:** Unslop (`signs.md`), Impeccable (`craft-floor.md`), Emil Kowalski (`emil-design-eng`, `animate`), Accessibility (`accessibility-a11y`)  
**Evaluation Surface:** Live local production build at `http://localhost:3005` via Chromium browser inspection across `1440x900`, `1366x768`, `768x1024`, and `390x844`

---

## 1. Initial Visual & Craft Problems (Pre-Redesign Baseline)

1. **Generic Greeting & Fabricated Telemetry (`OverviewTab.tsx`):** Hardcoded `"Good afternoon, Gopal."` greeting, fake scores (`92/100`, `1 high priority`, `4 findings total`), fabricated finding (`src/lib/api.ts:42`), fake activity items, and static codebase counts (`32 UI Components`, `53 Test Suites`) displayed even when analyzing different repositories.
2. **Visual Language Drift (`AgentTab.tsx`):** Used undefined `bg-primary` / `text-primary` tokens and dark-mode neon classes (`text-emerald-400`, `text-amber-300`, `bg-black/60`) on a `#FAF9F7` light canvas, causing the `Ask Agent` button background to fail to render.
3. **Hardcoded Profile & Notification Mocks (`TopBar.tsx`):** Static `INITIAL_NOTIFICATIONS` and hardcoded `Environment: Staging` / `OAuth 2.0 Connected` chips regardless of actual server state.
4. **Inconsistent Shell Geometry & Mobile Gaps:** `TopBar` height (`48px`) mismatched `Sidebar` header (`52px`); active sidebar items used one-sided `border-l-2` bars; repo switcher was hidden on `< md` (`768px`), leaving mobile users unable to switch repositories.
5. **Generic Default Typography & Low Contrast Muted Text:** Relied on `Inter` everywhere with `--text-muted: #8A8A8A` (~3.4:1 contrast on `#FFFFFF`, below WCAG AA 4.5:1).
6. **Blocking Browser `alert()` Dialogs & Motion Anti-Patterns:** `window.alert()` used in `EngineeringIntelligenceTab`, `SecurityIntelligenceTab`, and `RepositoryEventsTab`; `transition-all` and `animate-pulse` on decorative status indicators.

---

## 2. Post-Redesign Browser Visual Audit Findings (Round 1)

After implementing the new Precision Paper design system (`IBM Plex Sans` + `JetBrains Mono`, `#F9F8F6` canvas, `#1D4ED8` single cobalt accent) and multi-route architecture, browser inspection at `1440x900`, `1366x768`, `768x1024`, and `390x844` identified these remaining craft and responsive issues:

1. **Eyebrow Pill Badges Above Headings:**
   - `/` hero rendered a rounded pill badge (`● Commit-scoped repository observability`) above `<h1>`.
   - `/login` rendered an `OAuth 2.0 Authentication` badge above `<h1>`.
2. **768px Tablet Header Wrapping & Sticky Bleed-Through:**
   - At `768x1024`, the landing page desktop nav remained visible (`md:flex`), wrapping `"DevPulse AI"`, `"Sign in"`, and `"Open workspace"` onto two lines, and `bg-surface/95` allowed scrolled text to bleed slightly behind the header.
   - TopBar at `768x1024` wrapped `"DevPulse AI"` and `"Sign in"` and truncated `"Repositories"` to `"Repositori..."`.
3. **390px Mobile TopBar & Preview Tab Clipping:**
   - At `390x844`, the TopBar Repo Switcher pill plus 4 icon controls squeezed the page title `<h1>` down to `"Ov..."`, `"W..."`, and `"S"`.
   - Landing page interactive preview tabs clipped `"Security & Diffs"` mid-word (`"Securi"`) inside a narrow horizontal strip.
   - Mobile icon-only Sign-in link lacked an accessible `aria-label`.
4. **Keyboard & Network Polish:**
   - Pressing `Escape` did not close the open TopBar Repo Switcher dropdown.
   - Switching to `Codebase AST` auto-fired `POST /api/codebase/analyze` unauthenticated (`401`) on mount.
   - Overview target repo input (`sm:w-52`) clipped `Gopalkrishna10845445/devpulse-ai`.

---

## 3. Changes Implemented in Response to Audit

| Issue | Fix Applied | Verification Result |
| :--- | :--- | :--- |
| Eyebrow pills above `<h1>` | Removed eyebrow badges from `src/app/page.tsx` and `src/app/login/page.tsx` | **PASS** — Verified at `1440x900` and `390x844` |
| 768px header wrapping & translucency | Switched landing nav breakpoint to `lg:`, added `whitespace-nowrap`, changed sticky header to solid `bg-surface` | **PASS** — Verified single-row `56.8px` header & zero bleed-through while scrolled |
| 390px preview tab clipping | Replaced single scrolling strip with `grid-cols-2 sm:flex` and added `role="tabpanel"` ARIA linkage | **PASS** — All 4 tabs fit cleanly at `156.8px` each |
| 390px TopBar title crushing | Compacted mobile Repo Switcher to icon trigger on `< sm` (`GitBranch` icon), kept full `owner/repo` on `sm+`, hid `DevPulse AI /` prefix below `lg:` | **PASS** — Breadcrumbs render cleanly (`Overview`, `Settings`, `Webhooks & J...`) |
| Missing mobile Sign-in label & drawer dialog ARIA | Added `aria-label="Sign in with GitHub"` on Sign-in link and `role="dialog" aria-modal="true"` on mobile drawer | **PASS** — Verified in DOM inspection |
| Repo Switcher `Escape` key | Switched TopBar keydown listener to capture phase (`document.addEventListener('keydown', ..., true)`) | **PASS** — Verified `aria-expanded` transitions `true -> false` on `Escape` |
| Unsolicited `401` on `Codebase AST` | Checked `useSession().authenticated` and `workspaceCache` before auto-analyzing on mount | **PASS** — `0` network errors on tab switch |
| Target repo input clipping & logo dot | Widened Overview input to `sm:w-64 lg:w-72`; widened ingestion branch input to `sm:w-44`; simplified `DevPulseLogo` to flat pulse glyph | **PASS** — Full repo slug and branch placeholder visible |

---

## 4. Remaining Issues & Observations

- **Unslop Score Note:** Local URL (`http://localhost:3005`) was evaluated using direct Chromium inspection, screenshot analysis, and the Unslop `signs.md` + Impeccable `craft-floor.md` checklists (no external staging URL was published for `unslopui.org` external crawling).
- **Webhooks & Jobs Title at 390px:** At `390px`, `"Webhooks & Jobs"` still truncates gracefully at the end (`"Webhooks & J..."` at `104px`) due to 5 mobile action buttons; all other page titles fit in full.
- **Unauthenticated Agent Presets:** Clicking a preset button on `DevPilot Agent` intentionally submits a request to `/api/agent/run`; in production mode without a GitHub OAuth session cookie, the backend correctly enforces `401` and the UI surfaces an `InlineAlert`.

---

## 5. Final Visual Assessment

The redesigned DevPulse AI interface achieves a cohesive, technical editorial identity distinct from generic AI dashboards: warm paper `#F9F8F6` surfaces, crisp `#E5E2DC` hairlines, `IBM Plex Sans` + `JetBrains Mono` typography with `tabular-nums`, a single `#1D4ED8` cobalt interactive accent, Recharts telemetry visualizations grounded in actual API payloads, and zero fabricated metrics or decorative gradients.
