# Admin Dashboard Implementation Plan

## Approach

We will build a secure, CMS-like Admin Dashboard within the React app at a protected `/admin` route. The backbone of this system will be Supabase Postgres and Auth. We will design a solid database schema for the portfolio entities and secure it tightly using Row Level Security (RLS) policies so that only an authenticated administrator can perform mutations (Create, Update, Delete), while the public can only read. Assets will be uploaded to a Supabase Storage bucket with strict access policies.

The UI will be styled using **Puppertino** for a clean, macOS-like aesthetic.

## Scope

- **In:**
  - Setup Puppertino CSS framework for the dashboard UI.
  - Supabase Database schema for `about`, `experiences`, `tech_stack`, `certificates`, `widgets`.
  - Supabase Storage bucket (`portfolio-assets`) for images.
  - Strict RLS policies allowing public reads, but restricting inserts/updates/deletes to authenticated users only.
  - Dashboard routes (`/admin` and `/admin/login`) secured via React Router and Supabase Auth.
  - CRUD interfaces styled with Puppertino for managing content and uploading images.
- **Out:**
  - Multi-user RBAC (Single admin only).
  - Edge Functions (Using direct-to-database/storage via Supabase JS client for optimal performance and simplicity).

## Action Items

- [X] **Step 1: UI Framework Setup:** Add Puppertino to the project to style the admin dashboard components.
- [X] **Step 2: Database & Storage Provisioning:** Write and execute the SQL script to create the necessary tables and the `portfolio-assets` storage bucket.
- [X] **Step 3: Security & RLS:** Apply Row Level Security (RLS) policies to all tables and the storage bucket so that only authenticated sessions can modify data.
- [X] **Step 4: Auth Implementation:** Build the `/admin/login` page utilizing Supabase Email/Password authentication.
- [X] **Step 5: Protected Routing:** Create an `<AdminRoute>` component in React to protect the `/admin` path, redirecting unauthenticated visitors.
- [X] **Step 6: Dashboard Shell:** Build the main dashboard layout with a sidebar navigation menu to switch between managing Experiences, Certificates, etc.
- [X] **Step 7: CRUD & Upload Forms:** Implement the React components utilizing `supabase-js` to read, create, update, and delete entries, including an image uploader.
- [X] **Step 8: Validation:** Test the login flow, attempt unauthorized edits to verify RLS is working, and confirm data properly displays on the dashboard.
