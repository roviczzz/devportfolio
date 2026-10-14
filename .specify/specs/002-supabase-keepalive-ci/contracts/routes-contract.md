# Interface Contract: Application Routes & Component Integrity

**Feature**: `002-supabase-keepalive-ci` | **Date**: 2026-10-13

## 1. Route Map Specification

The application uses React Router v7 (`BrowserRouter` + `useRoutes` in `App.tsx`) with routes declared in `src/routes.tsx`.

| Route Path | Access Level | Component Target | Source File | Expected Export |
|---|---|---|---|---|
| `/` | Public | `Home` | `src/pages/Home.tsx` | `default` |
| `/admin/login` | Public | `AdminLogin` | `src/pages/admin/Login.tsx` | `default` |
| `/admin` | Protected (`ProtectedRoute`) | `DashboardLayout` | `src/pages/admin/DashboardLayout.tsx` | `default` |
| `/admin` (index) | Protected | `AdminOverview` | `src/pages/admin/AdminOverview.tsx` | `default` |
| `/admin/experiences` | Protected | `AdminExperiences` | `src/pages/admin/AdminExperiences.tsx` | `default` |
| `/admin/tech-stack` | Protected | `AdminTechStack` | `src/pages/admin/AdminTechStack.tsx` | `default` |
| `/admin/certificates` | Protected | `AdminCertificates` | `src/pages/admin/AdminCertificates.tsx` | `default` |
| `/admin/about` | Protected | `AdminAbout` | `src/pages/admin/AdminAbout.tsx` | `default` |
| `/admin/widgets` | Protected | `AdminWidgets` | `src/pages/admin/AdminWidgets.tsx` | `default` |
| `/admin/projects` | Protected | `AdminProjects` | `src/pages/admin/AdminProjects.tsx` | `default` |
| `/admin/resume` | Protected | `AdminResume` | `src/pages/admin/AdminResume.tsx` | `default` |

---

## 2. Integrity Invariants

1. **Target Existence**: Every path listed above must resolve to an existing `.tsx` module.
2. **Export Type**: Every target module must provide a valid React component as its default export.
3. **Route Guard**: All `/admin/*` child routes are nested under `ProtectedRoute`, which requires an active Supabase session.
4. **SPA Redirection**: Netlify routing rule in `public/_redirects` (`/* /index.html 200`) ensures client-side routing works for all routes upon page refresh or direct URL entry.
