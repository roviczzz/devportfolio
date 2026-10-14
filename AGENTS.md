# devportfolio — Agent Instructions

Personal developer portfolio with a public-facing landing page and a password-protected admin dashboard. Built with React 19, TypeScript, Vite, and Supabase.

## Build & Dev Commands

```bash
npm run dev       # start dev server at http://localhost:3000
npm run build     # tsc -b && vite build
npm run lint      # eslint .
npm test          # vitest run (unit tests for routes + validation logic)
npm run preview   # preview production build
```

Tests use **Vitest** (`jsdom` environment), co-located with source as `*.test.ts(x)` under `src/`. CI (`.github/workflows/ci.yml`) runs lint, test, and build on pushes and pull requests.

## Architecture

```
src/
  App.tsx           # Router root (BrowserRouter + useRoutes)
  routes.tsx        # All route definitions (public + /admin/*)
  pages/
    Home.tsx        # Single public page — fetches all data in one Promise.all
    admin/          # Protected dashboard pages (one per entity)
  components/
    *.tsx           # Public UI components (carousels, modals, SpringButton)
    admin/          # Admin-only components (CRUD forms, ImageUploader, Toast)
  utils/
    supabase.ts     # Singleton supabase client (env vars VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY)
    types.ts        # All shared TypeScript interfaces (Experience, Project, Certificate, etc.)
    images.ts       # getOptimizedUrl() — converts storage URLs to Supabase image render API (WebP)
    validations.ts  # Domain validation helpers (resume file, category name, project URL)
  styles/           # Global CSS only, no CSS Modules or Tailwind
```

Test files are co-located as `src/**/*.test.ts(x)` (e.g. `src/routes.test.ts`, `src/utils/validations.test.ts`).

## Key Conventions

- **Styling**: Plain CSS files in `src/styles/`. CSS custom properties defined in `index.css` (e.g. `--bg-color`, `--font-body`). No Tailwind, no CSS Modules.
- **Animations**: `@react-spring/web` for all spring animations; `animejs` used in some components. Keep animation logic in the component, not a separate hook.
- **Supabase client**: Always import from `src/utils/supabase.ts`. Never instantiate a second client.
- **Image URLs**: Always pass Supabase storage URLs through `getOptimizedUrl()` from `src/utils/images.ts` when rendering — it converts to WebP via the render API.
- **Types**: Add new types/interfaces to `src/utils/types.ts`. Do not define types inline inside page files.
- **Route guard**: `/admin/*` is protected by `ProtectedRoute` which checks `supabase.auth.getSession()`. Admin uses Supabase email/password auth.
- **Data fetching**: No dedicated data-fetching library. `Home.tsx` uses `Promise.all` over raw Supabase queries in `useEffect`. Admin pages follow the same pattern.
- **Env vars**: Prefixed with `VITE_`. Required: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Never use `process.env`.
- **Tests**: Co-locate tests with source as `*.test.ts(x)`; test observable behavior and mock only external boundaries (Supabase client, browser APIs). Keep the suite green before merging to `main`.

## Supabase Schema

Tables: `about`, `experiences`, `tech_stack`, `tech_categories`, `certificates`, `projects`, `widgets`, `resume`.  
All tables have RLS enabled: public `SELECT`, authenticated-only writes.  
Reference schema: [supabase/admin_schema.sql](supabase/admin_schema.sql)  
Assets live in the `portfolio-assets` storage bucket.

## UI Libraries in Use

| Library | Purpose |
|---|---|
| `react-spring` | Spring physics animations |
| `lucide-react` | Icons on the public page |
| `@fortawesome/react-fontawesome` | Icons in admin |
| `react-cmdk` | Command palette (`⌘K`) |
| `react-aria-components` | Accessible primitives |
| `react-avatar-editor` | Image crop modal |
| `@use-gesture/react` | Drag/gesture interactions |

## Common Pitfalls

- The Supabase storage base URL is hardcoded in `Home.tsx` (`STORAGE` constant) — if the bucket changes, update it there and in `src/utils/images.ts`.
- `react-cmdk` requires a CSS import (`react-cmdk/dist/cmdk.css`) and its default export needs the `(cmdk as any).default || cmdk` workaround.
- Admin pages wrap content with `<ToastProvider>` from `src/components/admin/ToastContext.tsx`; use `useToast()` hook for notifications, never `alert()`.
- Deployment uses Netlify; `public/_redirects` contains `/* /index.html 200` for SPA routing.
