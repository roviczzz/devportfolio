# Quickstart: Edit Category Name

Manual verification guide for feature `001-edit-category-name`. Data-layer details: [data-model.md](data-model.md), [contracts/tech-category-rename.md](contracts/tech-category-rename.md).

> Automated tests are deferred for this feature (user decision). This guide is the primary verification path; it covers every acceptance scenario in the spec.

## Prerequisites

- Node.js and npm installed.
- A running local dev environment with Supabase env vars set (see `src/utils/supabase.ts` for the exact variable names) so `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are available. The app reads them via Vite.
- A valid admin login for the dashboard (existing auth — `/admin` is protected).
- At least one category with items in `tech_categories` / `tech_stack`.

## Setup

```bash
npm install        # ensure dependencies are present
npm run dev        # start the dev server
```

Open the admin dashboard → **Tech Stack** page.

## Scenario 1: Rename a category (P1)

1. In a category header, click the pencil (edit) icon.
2. Change the name (e.g. `Frontend` → `Front-end`) and click **Save**.
3. **Expect**: success toast; the header now shows the new name; all items remain grouped under it.
4. Open the public portfolio tech stack section.
   **Expect**: the category appears under the new name with the same items, in the same relative position.

## Scenario 2: Reject invalid names (P2)

1. Start renaming a category; clear the input to empty (or type only spaces); attempt to save.
   **Expect**: rejected with a clear error message; nothing changes.
2. Rename a category to the exact name of a different existing category (also test a case-only variant, e.g. `frontend` for `Frontend`).
   **Expect**: rejected with a clear error message; both categories and all items remain unchanged.

## Scenario 3: Cancel a rename (P3)

1. Start renaming a category, type a different name, then click **Cancel**.
   **Expect**: header keeps the original name; no data modified.

## Edge checks

- Rename a category that has no items — should succeed and show under the new name.
- Rename a category containing many items — all must follow to the new name (verify on both admin page and public site).
- Simulate a failure (e.g. offline) mid-save — the page should show an error toast and reload so the UI reflects persisted data.

## Verification gates

Run before considering the feature complete:

```bash
npm run lint    # zero warnings, zero errors
npm run build   # tsc -b && vite build: zero TypeScript errors
```

Then confirm the scenarios above pass in Chrome, Firefox, and Safari, and at 375/768/1280 px widths.
