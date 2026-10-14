<!--
SYNC IMPACT REPORT
==================
Version change: 1.1.0 → 1.1.1 (PATCH — corrected Spec Kit artifact path)
Modified sections:
  - Principle VI. Feature Branching: `.specify/features/<slug>/` → `.specify/specs/<slug>/`
  - Development Workflow & Quality Gates (gate 6): same path correction
Added sections: None
Removed sections: None
Follow-up TODOs: None
(Previous: 1.0.0 → 1.1.0 MINOR — added Principle V. Test-First Development and Principle VI. Feature Branching)
-->

# DevPortfolio Constitution

## Core Principles

### I. Code Quality (NON-NEGOTIABLE)

All source code MUST be written in TypeScript with strict mode enabled (`"strict": true`
in `tsconfig`). Type assertions (`as`, `!`) MUST only be used when a narrowing alternative
is demonstrably unavailable and MUST include an inline comment justifying the decision.

- No `any` types. Use `unknown` with explicit narrowing, or model the type correctly.
- Every component, hook, and utility MUST export only what is needed (no barrel re-exports
  of internal implementation details).
- ESLint MUST pass with zero warnings and zero errors before any merge. The lint script
  (`npm run lint`) is a required quality gate.
- Dead code, commented-out blocks, and `console.log` statements MUST NOT be committed to
  the main branch. Use structured error boundaries and proper logging patterns instead.
- File and directory names MUST follow `kebab-case` for assets/utilities and `PascalCase`
  for React component files.

**Rationale:** A professional IT portfolio is itself a demonstration of engineering craft.
Code quality directly reflects the author's professional standard to every visitor and
potential employer who inspects the repository.

### II. Testing Standards

All UI components that render conditional logic, accept user input, or manage non-trivial
state MUST have accompanying unit tests. Integration tests MUST cover every user-facing
route and any Supabase data-fetching path.

- Unit tests MUST cover the happy path and at least one failure/edge-case path per
  exported function or component.
- Tests MUST NOT rely on implementation details (no snapshot tests of internal DOM
  structure). Test observable behavior: rendered output, user events, network responses.
- Mocking MUST be scoped to external boundaries (Supabase client, browser APIs). Internal
  module imports MUST NOT be mocked unless unavoidable, with a justification comment.
- The test suite MUST remain green (`passing`) before any commit lands on `main`. A
  failing test is a blocker, not a warning.
- Test files MUST be co-located with the source file they cover using the `.test.ts(x)`
  suffix convention.

**Rationale:** A portfolio without tests cannot demonstrate production-grade discipline.
Prospective employers evaluating this repository MUST be able to see a reliable, green
test suite as evidence of professional testing habits.

### III. User Experience Consistency

The portfolio MUST present a visually and behaviorally consistent experience across all
pages and interactive elements. Consistency is enforced through shared design tokens,
reusable component primitives, and animation conventions.

- All spacing, color, and typography values MUST be sourced from the shared design token
  layer (CSS custom properties or a centralized constants file). Hard-coded pixel values
  and hex colors in component files are prohibited.
- Animations powered by `animejs` or `react-spring` MUST follow a single, documented
  easing and duration convention. Each distinct motion purpose (enter, exit, scroll-reveal)
  MUST have a named preset.
- Interactive controls (buttons, links, inputs) MUST have clearly visible focus styles
  that meet WCAG 2.1 AA contrast requirements. Keyboard navigation MUST be fully
  functional across all interactive surfaces.
- No layout shift (CLS) may occur after the initial paint on any page. Images and
  media MUST declare explicit `width` and `height` attributes or use CSS aspect-ratio
  containers.
- Mobile breakpoints MUST be defined and tested at 375 px, 768 px, and 1280 px widths
  at minimum.

**Rationale:** UX consistency signals professionalism to portfolio visitors. An inconsistent
or inaccessible portfolio undermines the credibility it is designed to establish.

### IV. Performance Requirements

Every public-facing page MUST achieve a Lighthouse Performance score of ≥ 90 on both
mobile and desktop profiles prior to deployment. The following hard limits apply:

| Metric | Limit |
|---|---|
| Largest Contentful Paint (LCP) | ≤ 2.5 s |
| First Input Delay / INP | ≤ 200 ms |
| Cumulative Layout Shift (CLS) | ≤ 0.1 |
| Total Blocking Time (TBT) | ≤ 300 ms |
| Initial JS bundle (gzip) | ≤ 200 KB |

- Route-based code splitting MUST be used via React Router + `React.lazy`. No single
  chunk may exceed 100 KB gzip after splitting.
- Third-party scripts (analytics, fonts, icons) MUST be loaded with `async`/`defer` or
  resource hints (`preload`, `prefetch`) and MUST NOT block the critical rendering path.
- FontAwesome icons MUST be imported as individual SVG icons (tree-shaken via
  `@fortawesome/fontawesome-svg-core`) — no full icon library bundles.
- `vite build` output MUST be verified against bundle size limits using `vite-bundle-visualizer`
  or equivalent before each production deployment.

**Rationale:** A slow portfolio is a self-disqualifying portfolio. Visitors abandon pages
that do not load within 3 seconds. Performance is measurable, and measurable standards
are enforceable.

### V. Test-First Development (NON-NEGOTIABLE)

Tests MUST be written and reviewed before implementation code is authored for any
non-trivial feature, bug fix, or refactor. The Red-Green-Refactor cycle is mandatory:

1. Write a failing test that captures the intended behavior.
2. Implement the minimum code required to make the test pass.
3. Refactor without breaking the green suite.

- No feature PR may be merged when its implementation was authored before its tests.
  The commit history MUST show test commits preceding or accompanying implementation
  commits for every non-trivial changeset.
- Tests MUST be co-located with the source file they cover (`.test.ts(x)` suffix).
- Mocks MUST be scoped to external boundaries only (Supabase client, browser APIs).
- The full test suite MUST remain green before any merge into `main`.

**Rationale:** Test-first discipline enforces clarity of intent, catches regressions
early, and produces a test suite that validates behavior rather than implementation
details. Writing tests after the fact creates coverage gaps and incentivises tests
shaped to pass existing code rather than to verify requirements.

### VI. Feature Branching (NON-NEGOTIABLE)

Every new feature, spec, or non-trivial enhancement MUST be developed on a dedicated
branch created from the latest `main` before any code or spec artifact is authored.

- Branch names MUST follow the convention: `feature/<slug>`, `fix/<slug>`, or
  `docs/<slug>`. The `<slug>` MUST match the Spec Kit feature directory name where
  a `.specify/specs/<slug>/` artifact set exists.
- A new Spec Kit spec (`/speckit-specify`) MUST be initiated for the feature before
  implementation begins. Spec artifacts live in `.specify/specs/<slug>/`.
- Direct commits to `main` are prohibited except for trivial documentation patches
  explicitly marked `[skip-ci]` when no CI pipeline is wired.
- Spec artifacts (spec.md, plan.md, tasks.md) MUST be committed to the feature branch
  alongside or before the first implementation commit.

**Rationale:** Branching isolates in-progress work, prevents `main` regressions, and
ensures each feature has a traceable specification trail. Pairing branch creation with
spec authoring enforces intent-first development at the workflow level.

## Performance Requirements

Performance targets defined in Principle IV apply at all times. The following additional
constraints govern the development and build pipeline:

- `tsc -b && vite build` MUST complete with zero errors and zero TypeScript diagnostics.
- The `vite preview` command MUST be used to verify the production bundle locally before
  any deployment to a hosting environment.
- Supabase queries MUST use column selection (`.select('col1, col2')`) rather than
  wildcard selects to avoid over-fetching. Query results that do not change between
  sessions MUST be cached using `React.useMemo` or a lightweight cache strategy.
- Images MUST be served in modern formats (WebP or AVIF). JPEG/PNG originals are
  acceptable as fallbacks only via `<picture>` elements.

## Development Workflow & Quality Gates

The following gates MUST all pass before a branch is merged into `main`:

1. `npm run lint` — zero warnings, zero errors.
2. `npm run build` (`tsc -b && vite build`) — zero TypeScript errors, build succeeds.
3. Test suite — all tests pass (see Principle V).
4. Manual Lighthouse audit — Performance ≥ 90, Accessibility ≥ 90, Best Practices ≥ 90.
5. Cross-browser smoke test — Chrome, Firefox, and Safari (latest stable releases).
6. Spec artifacts (`spec.md`, `plan.md`, `tasks.md`) present in `.specify/specs/<slug>/`
   for the feature being merged (see Principle VI).

Branch naming and feature branching rules are governed by Principle VI. Direct commits
to `main` are prohibited except for trivial documentation patches explicitly marked
`[skip-ci]` when no CI pipeline is wired.

Code reviews MUST address:
- TypeScript correctness and absence of suppressed errors.
- Adherence to the UX consistency rules (Principle III).
- Bundle impact of any new dependency (justify in PR description).

## Governance

This constitution supersedes all informal conventions, prior README guidance, and verbal
agreements regarding code practices in this repository. When a conflict exists between
this document and any other project document, this constitution takes precedence.

**Amendment procedure:**
1. Open a PR with proposed changes to this file.
2. The PR description MUST state: the principle affected, the reason for change, and the
   migration plan for any existing code that would become non-compliant.
3. The amendment MUST increment `CONSTITUTION_VERSION` per semantic versioning rules
   (MAJOR: removal or redefinition; MINOR: new principle or section; PATCH: clarification).
4. All open PRs at time of amendment MUST be reviewed for compliance with the new rule
   before merge.

**Compliance review:** Principles are reviewed for relevance and accuracy at the start of
each major feature cycle or every 90 days, whichever comes first.

**Guidance file:** For runtime agent and AI-assisted development guidance, refer to
`.specify/memory/AGENTS.md` (create if absent).

**Version**: 1.1.1 | **Ratified**: 2026-08-13 | **Last Amended**: 2026-10-13
