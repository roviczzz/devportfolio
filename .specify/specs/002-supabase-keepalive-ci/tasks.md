---
description: "Task list for Supabase Free Tier Keepalive & CI Hygiene"
---

# Tasks: Supabase Free Tier Keepalive & CI Hygiene

**Input**: Design documents from `.specify/specs/002-supabase-keepalive-ci/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included — the spec explicitly requires Vitest unit tests for routes and validations (FR-011, FR-012, US5) and the constitution mandates test-first development (Principle V).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US5)
- Include exact file paths in descriptions

## Path Conventions

- Single project: `src/`, `public/`, `.github/workflows/`, repo root
- `src/` contains React SPA source; tests co-located as `.test.ts(x)` per Constitution Principle II/V

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Branch hygiene and toolchain verification before any work begins

- [X] T001 Verify or create the dedicated feature branch `feature/002-supabase-keepalive-ci` from latest `main` per Constitution Principle VI
- [X] T002 [P] Verify local toolchain versions: Node.js ≥ 20 and Python ≥ 3.10 (`node --version`, `python --version`) per quickstart prerequisites
- [X] T003 [P] Create `.github/workflows/` directory to host the new keepalive and CI workflow files

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared test tooling required by US4 (CI runs `npm test`) and US5 (test suite). No user story that runs the test pipeline can complete without this.

**CRITICAL**: Complete before US4 and US5 work begins

- [X] T004 Add `vitest` (and required DOM environment, e.g. `jsdom`) to `devDependencies` and add the `"test": "vitest run"` script in `package.json` (FR-011)
- [X] T005 [P] Create `vitest.config.ts` configuring the DOM test environment and including `src/**/*.test.ts` and `src/**/*.test.tsx` per `contracts/testing-contract.md`
- [X] T006 Run `npm install` to resolve Vitest and update `package-lock.json` so CI's `npm ci` is reproducible

**Checkpoint**: Vitest is installed and `npm test` is wired — test and CI stories may proceed

---

## Phase 3: User Story 1 - Supabase Project Stays Active Automatically (Priority: P1) MVP

**Goal**: A scheduled GitHub Actions workflow pings the Supabase project daily so the free-tier inactivity timer never reaches the 7-day pause threshold.

**Independent Test**: Trigger the workflow and confirm it sends authenticated requests to both `/rest/v1/<table>?select=*&limit=1` (table read) and `/auth/v1/health`, each receiving a 2xx response, and exits with code 0. See quickstart Scenario 1. *(Amended 2026-10-14 — see T031.)*

### Implementation for User Story 1

- [X] T007 [US1] Create `.github/workflows/wake-up-supabase.yml` with workflow name `Wake Up Supabase`, `ubuntu-latest` runner, `schedule` trigger `cron: "0 6 * * *"`, and a Python 3 execution step
- [X] T008 [US1] Implement credential ingestion inside `.github/workflows/wake-up-supabase.yml` supporting dual modes (`SUPABASE_PROJECTS_JSON` first, then `SUPABASE_URL` + `SUPABASE_ANON_KEY` fallback) with fail-fast descriptive errors when absent or malformed (FR-003, FR-004, `contracts/keepalive-workflow-contract.md`)
- [X] T009 [US1] Implement the dual-endpoint probe (`/rest/v1/` PostgREST root and `/auth/v1/health`) with `apikey` + `Authorization: Bearer` headers, trailing-slash normalization, 20 s timeout, 2xx success check, and `has_error` aggregation (FR-005)
- [X] T010 [US1] Add sanitized per-project logging (project name, endpoint, status code only — never the anon key) and exit `1` when `has_error` is true else `0` (FR-003, FR-004)

**Checkpoint**: User Story 1 is fully functional and independently testable; the Supabase project can no longer pause due to inactivity

---

## Phase 4: User Story 5 - Automated Test Suite Verifies Routes and Validations (Priority: P2)

**Goal**: Vitest unit tests cover route-map integrity and critical form/data validation logic, satisfying the constitution's testing standards.

**Independent Test**: Run `npm test` locally and confirm all route and validation tests pass with zero failures (quickstart Scenario 3).

### Tests for User Story 5 (write FIRST, ensure they FAIL before implementation)

- [X] T011 [P] [US5] Write route integrity tests in `src/routes.test.ts` verifying `/`, `/admin/login`, the `ProtectedRoute`-wrapped `/admin` parent, its 8 children (index `overview` + `experiences`, `tech-stack`, `certificates`, `about`, `widgets`, `projects`, `resume`), asserting the total route-object count is exactly 11 (top-level array length 3; `/admin` children length 8) per `contracts/routes-contract.md`
- [X] T012 [P] [US5] Write validation unit tests in `src/utils/validations.test.ts` covering `validateResumeFile` (PDF + ≤10 MB), `validateCategoryName` (non-empty + case-insensitive duplicate), and `validateProjectUrl` per `contracts/testing-contract.md`

### Implementation for User Story 5

- [X] T013 [US5] Implement `src/utils/validations.ts` exporting exactly `validateResumeFile`, `validateCategoryName`, and `validateProjectUrl` with the signatures/return types `{ valid: boolean, error?: string }` (and `boolean` for `validateProjectUrl`) and error strings exactly as specified in `contracts/testing-contract.md`, making T012 pass
- [X] T014 [US5] Wire any admin form consumers to reuse `src/utils/validations.ts` helpers so validation logic is not duplicated (data-model `ValidationRuleSet`)

**Checkpoint**: `npm test` is green; routes and validations are regression-protected

---

## Phase 5: User Story 4 - Automated CI Quality Gates Run on Pull Requests and Pushes (Priority: P2)

**Goal**: A CI workflow enforces lint, tests, and build on every push and pull request so regressions cannot merge to `main`.

**Independent Test**: Open a PR / push a commit and observe the `CI Quality Gates` workflow run lint, test, and build, failing on violations and passing when clean (quickstart Scenario 4).

### Implementation for User Story 4

- [X] T015 [US4] Create `.github/workflows/ci.yml` with workflow name `CI Quality Gates`, `ubuntu-latest` runner, `push` (all branches incl. `main`) and `pull_request` (targeting `main`) triggers, and the concurrency group/cancel-in-progress config from `contracts/ci-workflow-contract.md`
- [X] T016 [US4] Add the `validate` job steps to `.github/workflows/ci.yml`: `actions/checkout@v4`, `actions/setup-node@v4` (Node 20, `cache: npm`), `npm ci`, `npm run lint`, `npm test`, `npm run build` (FR-010, FR-013)

**Checkpoint**: CI runs automatically and blocks merges on lint/test/build failures

---

## Phase 6: User Story 2 - Developer Can Trigger the Keepalive Manually (Priority: P2)

**Goal**: A developer can run the keepalive workflow on demand to validate secret configuration immediately after setup.

**Independent Test**: Press "Run workflow" in the GitHub Actions UI and confirm the job completes successfully with a 2xx response logged (quickstart Scenario 6).

### Implementation for User Story 2

- [X] T017 [US2] Add the `workflow_dispatch` trigger to `.github/workflows/wake-up-supabase.yml` so the same job can be run manually from the GitHub Actions UI/CLI (FR-002)
- [X] T018 [US2] Document the manual-trigger verification procedure (configure `SUPABASE_PROJECTS_JSON` or `SUPABASE_URL` + `SUPABASE_ANON_KEY`, then dispatch the workflow) in `.specify/specs/002-supabase-keepalive-ci/quickstart.md`

**Checkpoint**: Keepalive can be validated on demand without waiting for the next scheduled run

---

## Phase 7: User Story 3 - Codebase Is Free of Orphaned or Stale Files (Priority: P3)

**Goal**: Remove dead code, orphaned assets, obsolete CI configs, and legacy docs so the repository and production bundle contain only what is in use.

**Independent Test**: `npm run lint` exits with zero errors/warnings, all routes resolve, no imports dangle, and the purged files are absent (quickstart Scenario 5).

### Cleanup Implementation for User Story 3

- [X] T019 [P] [US3] Delete the 2.4 MB network archive `public/localhost_Archive 26-07-04 09-59-42.har`
- [X] T020 [P] [US3] Delete the obsolete root CI config `.gitlab-ci.yml`
- [X] T021 [P] [US3] Delete the legacy root planning doc `plan.md`
- [X] T022 [P] [US3] Delete unused default assets `public/vite.svg` and `src/assets/react.svg`
- [X] T023 [P] [US3] Delete abandoned Pinterest code (`src/config/pinterest.ts`, `src/hooks/usePinterestPins.ts`) and remove the empty `src/data/` directory
- [X] T024 [US3] Fix the `react-hooks/exhaustive-deps` warning in `src/components/PhotoCarousel.tsx`: the auto-advance effect ending at line 100 (deps currently `[updateSprings, timerInterval]`) must add `renderedImages.length` because the effect reads `renderedImages.length`. The first effect at ~line 35 already lists it correctly — do not modify that one.
- [X] T025 [US3] Fix the `react-hooks/set-state-in-effect` violation in `src/components/WidgetCarousel.tsx` by deriving the clamped index during render and removing the synchronous `setActive(0)` from the effect body
- [X] T026 [US3] Audit `src/routes.tsx` and all `src/` imports for references to deleted files/symbols and remove any dangling references so `tsc -b && vite build` succeeds

**Checkpoint**: Lint is clean, build has zero diagnostics, and 100% of identified clutter is purged

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Verify all quality gates end-to-end before merge

- [X] T027 [P] Run the full local quality gate and confirm zero errors: `npm run lint`, `npm test`, and `npm run build` (FR-006, FR-007, SC-003, SC-007)
- [X] T028 [P] Execute quickstart Scenarios 1–6 (local keepalive dual modes, error handling, test suite, CI gates, cleanliness check) and record results
- [X] T029 [P] Confirm the production build output (`dist/`) excludes the deleted `.har` asset and that no orphaned asset remains in the deployed bundle (SC-005)
- [X] T030 [P] Run the constitution's manual merge gates on the built site (`npm run preview`): Lighthouse Performance/Accessibility/Best Practices ≥ 90, and a cross-browser smoke test in latest Chrome, Firefox, and Safari (Constitution Development Workflow gates 4–5). Record evidence in the PR.

### Phase 8 verification remediations (2026-10-14)

- [X] T031 [US1] Remediate FR-005: replace the PostgREST-root probe (`/rest/v1/`, now `401 UNAUTHORIZED_INVALID_API_KEY_TYPE` for public keys per Supabase changelog #42949) with a real table read `/rest/v1/{table}?select=*&limit=1` (per-project `table` → `SUPABASE_TABLE` secret → default `about`, validated `[A-Za-z_][A-Za-z0-9_]*`) in `.github/workflows/wake-up-supabase.yml`; update spec/contract/schema/data-model/research/quickstart/plan accordingly
- [X] T032 [P] Constitution gate 4 accessibility remediation on the public page: darken secondary-text grays to pass 4.5:1 (`#86868b`→`#646468`, `rgba(60,60,67,0.6)`→`0.8`, `--kw-fuji-gray` `#727169`→`#a09e93` in `src/styles/App.css`), add `role="main"` to the landing wrapper (`src/pages/Home.tsx`), and `aria-label` on the typing-test input (`src/components/WidgetCarousel.tsx`)
- [X] T033 [P] Repoint all hardcoded Supabase Storage hosts from the dead project ref `wiwqbkijdzfyndyvmpky` (NXDOMAIN) to `import.meta.env.VITE_SUPABASE_URL` in `src/utils/images.ts`, `src/pages/Home.tsx`, `src/components/DeskCarousel.tsx`, `src/components/WidgetCarousel.tsx`, `src/components/PhotoCarousel.tsx`, restoring broken production images

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS US4 and US5 (both run `npm test`)
- **US1 (Phase 3, P1)**: Depends only on Setup — does NOT require the Vitest foundation; can start immediately after T003
- **US5 (Phase 4, P2)**: Depends on Foundational (Vitest installed/configured)
- **US4 (Phase 5, P2)**: Depends on Foundational AND US5 (CI runs `npm test`, which requires test files to exist)
- **US2 (Phase 6, P2)**: Depends on US1 (extends the workflow file created in T007)
- **US3 (Phase 7, P3)**: Independent of the test/CI stories; the lint fixes and deletions are self-contained
- **Polish (Phase 8)**: Depends on all desired stories being complete

### User Story Dependencies

- **US1 (P1)**: Independent — pure infrastructure, no code dependencies
- **US5 (P2)**: Requires Foundational test setup only
- **US4 (P2)**: Requires US5's test files (CI invokes them)
- **US2 (P2)**: Requires US1's workflow file
- **US3 (P3)**: Fully independent

### Within Each User Story

- Tests (US5) written and failing before `src/utils/validations.ts` is implemented
- Workflow file created before trigger/logic refinements are layered on
- Deletions in US3 before the dangling-reference audit (T026)

### Parallel Opportunities

- T002 and T003 (Setup) can run together
- T005 can run alongside T004 once `package.json` is edited
- US1 (T007–T010) is independent of the Foundational test setup and US3 cleanup — a second developer can start it immediately
- T011 and T012 (test authoring) are independent files and can run in parallel
- T019–T023 (all deletions) are different files and can run in parallel
- T027–T030 (Polish + manual gates) can run in parallel once all stories are done

---

## Parallel Example: User Story 3 (Cleanup)

```bash
# Launch all independent deletions together:
Task: "Delete public/localhost_Archive 26-07-04 09-59-42.har"
Task: "Delete .gitlab-ci.yml"
Task: "Delete root plan.md"
Task: "Delete public/vite.svg and src/assets/react.svg"
Task: "Delete src/config/pinterest.ts, src/hooks/usePinterestPins.ts, src/data/"
```

## Parallel Example: User Story 5 (Tests)

```bash
# Write both failing test files in parallel before implementation:
Task: "Write route integrity tests in src/routes.test.ts"
Task: "Write validation unit tests in src/utils/validations.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T003)
2. Complete Phase 3: User Story 1 (T007–T010) — the actual keepalive value (independent of the Foundational test setup)
3. **STOP and VALIDATE**: Configure secrets, dispatch the workflow, confirm a 2xx ping
4. Deploy the workflow — Supabase can no longer auto-pause
5. Complete Phase 2: Foundational (T004–T006) before starting US4/US5

> Note: US1's workflow does not depend on Vitest, so T007–T010 may ship before the Foundational phase; Vitest is only a prerequisite for US4/US5.

### Incremental Delivery

1. Setup + Foundational → tooling ready
2. US1 → keepalive deployed (MVP!)
3. US5 → test suite green
4. US4 → CI gates enforced
5. US2 → manual dispatch added
6. US3 → codebase cleaned, bundle leaner
7. Polish → all gates verified

---

## Notes

- [P] tasks touch different files with no incomplete dependencies
- [Story] labels map tasks to spec user stories for traceability
- T001–T003 and T018 are process/setup/doc tasks with no direct FR mapping (T001 satisfies Constitution Principle VI; T002/T018 track quickstart prerequisites)
- Never log `SUPABASE_ANON_KEY` / `anon_key` values (FR-003)
- Use anon/publishable keys only — never `service_role`
- Commit after each logical task group; keep the suite green before merge (Constitution V)

---

## Phase 8 Verification Record (2026-10-14)

Executed on branch `feature/002-supabase-keepalive-ci` with Node v26.7.0, Python 3.13.15 (installed via winget for local keepalive verification), against Supabase project `ebkftlxgfbloqxaqrpad` using the `.env` publishable key.

### T027 — Local quality gate

| Command | Result |
|---|---|
| `npm run lint` | ✓ 0 errors, 0 warnings |
| `npm test` | ✓ 19/19 tests, 2 files (routes + validations) |
| `npm run build` | ✓ `tsc -b && vite build` clean (chunk-size warning pre-existing, tracked as performance blocker) |

### T028 — Quickstart scenarios

| Scenario | Result |
|---|---|
| 1 — Keepalive dual modes (local Python runner extracted from the workflow) | ✓ Mode A (`SUPABASE_PROJECTS_JSON`) and Mode B (`SUPABASE_URL`+`SUPABASE_ANON_KEY`): both probes `200`, exit `0` — **after T031 remediation**; the original `/rest/v1/` root probe returned `401 UNAUTHORIZED_INVALID_API_KEY_TYPE` |
| 2 — Error handling | ✓ Missing credentials, malformed JSON, empty array, invalid `table` name: descriptive errors, exit `1` |
| 3 — Vitest suite | ✓ 19/19 pass, exit `0` |
| 4 — CI quality gates locally | ✓ lint + test + build all green |
| 5 — Cleanliness | ✓ All FR-009 files absent (`.gitlab-ci.yml` had been marked done in T020 but still existed — deleted in this phase); `dist/` contains no `.har`/`vite.svg`/`react.svg` |
| 6 — GitHub Actions E2E | ⏳ **Pending**: requires push + repository secrets (`gh` not authenticated locally). Dispatch `Wake Up Supabase` after configuring `SUPABASE_URL`+`SUPABASE_ANON_KEY` (or `SUPABASE_PROJECTS_JSON`) to verify |

### T029 — Deployed bundle hygiene

✓ `dist/` excludes the 2.4 MB `.har` and all FR-009 orphaned assets. Observation (out of FR-009 scope): `public/` still contains local copies of `desk/`, `gallery/`, `photo-self/`, `experiences/` images (fetched at runtime from Supabase Storage) plus unreferenced root images (`blessings-cafe.webp`, `github-contrib.png`, `n8n-color.webp`, `s-core.webp`, `Souji.webp`, `hiwaga-hackathon.webp`) — candidate for a future cleanup pass.

### T030 — Constitution gates 4–5

Lighthouse via CLI against `npm run preview` (Edge 155, Chromium engine), after all Phase 8 fixes:

| Category | Desktop | Mobile | Gate (≥ 90) |
|---|---|---|---|
| Performance | 49 | 49 | ✗ **FAIL — recorded blocker** |
| Accessibility | **100** | **100** | ✓ PASS (was 81) |
| Best Practices | **100** | **100** | ✓ PASS |
| SEO | 83 | 83 | (not gated) |

Performance blocker details: LCP 5.2–5.4 s (limit 2.5 s), TBT 720–760 ms (limit 300 ms), ~3.9 MB transferred (gallery/photo assets), main JS chunk 1.62 MB / 367 KB gzip (limit 200 KB gzip). Remediation requires route-based code splitting (`React.lazy` for admin), image optimization, and bundle diet — a separate work item (Constitution Principle IV).

Cross-browser smoke (gate 5):

| Browser | Result |
|---|---|
| Chromium (Brave 1xx) | ✓ PASS — CDP smoke: 0 console errors, DOM `landing`/`main`/`footer` present, page `readyState: complete` |
| Firefox engine (Zen) | ✓ PASS — page loaded and rendered (window title `Rovic Rodriguez - Full-Stack Developer`); console-level capture not available for non-Chromium |
| Safari | ⏳ **Manual** — not installable on Windows; required before merge per gate 5 |

### Additional defects found and fixed during gate execution

1. **T031** — FR-005 probe invalidated by Supabase platform change (OpenAPI root now secret-key only); table read replaces it and is the only probe that executes SQL.
2. **T033** — Hardcoded Storage host `wiwqbkijdzfyndyvmpky.supabase.co` is NXDOMAIN (old project deleted); all carousel/fallback images and `getOptimizedUrl()` were broken in production. Repointed to `VITE_SUPABASE_URL`; Brave smoke confirms 0 resource errors post-fix.
3. **T020 discrepancy** — `.gitlab-ci.yml` still existed despite being marked complete; deleted.
