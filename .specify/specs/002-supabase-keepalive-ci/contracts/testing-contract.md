# Interface Contract: Automated Testing & Validation Suite

**Feature**: `002-supabase-keepalive-ci` | **Date**: 2026-10-13

## 1. Testing Framework Contract

- **Framework**: Vitest (`vitest`)
- **Execution Command**: `npm test` (`vitest run` in CI/one-shot mode; `vitest` for watch mode)
- **Configuration**: Uses native Vite config (`vite.config.ts`) or dedicated `vitest.config.ts`
- **Import Style**: Explicit imports (`import { describe, it, expect } from 'vitest'`) compliant with TypeScript strict verbatim module syntax.
- **File Naming**: Co-located tests with `.test.ts` or `.test.tsx` extensions under `src/`.

---

## 2. Test Suites & Coverage Requirements

### Suite 1: Route Integrity (`src/routes.test.ts`)
Validates the structural integrity of the application routing declared in `src/routes.tsx`:

| Invariant | Test Verification |
|---|---|
| Root path `/` | Resolves to valid element containing `Home` component |
| `/admin/login` | Resolves to valid element containing `AdminLogin` component |
| `/admin` parent | Protected by `ProtectedRoute`, wraps `DashboardLayout` |
| Admin child routes | Complete set of 8 subpaths (`experiences`, `tech-stack`, `certificates`, `about`, `widgets`, `projects`, `resume`, and index `overview`) are defined and correctly mapped |
| Total route count | Asserts `routes` array length === 3 and `/admin` `children.length === 8` (11 route objects total incl. index) |

### Suite 2: Form & Input Validations (`src/utils/validations.test.ts`)
Validates critical domain validation helper functions:

| Function | Signature | Test Scenarios |
|---|---|---|
| `validateResumeFile` | `(file: { name: string, type: string, size: number }) => { valid: boolean, error?: string }` | - Valid PDF under 10MB passes<br>- Non-PDF mime/extension rejected with `'Only PDF files are allowed.'`<br>- File size > 10MB rejected with `'File must be under 10MB.'` |
| `validateCategoryName` | `(name: string, existing: string[]) => { valid: boolean, error?: string }` | - Valid non-empty name passes<br>- Empty or whitespace-only name rejected with `'Category name cannot be empty'`<br>- Case-insensitive duplicate name rejected with `'A category with this name already exists'` |
| `validateProjectUrl` | `(url: string) => boolean` | - Valid HTTPS URL passes<br>- Invalid or malformed URL string returns false |
