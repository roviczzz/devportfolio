# Tasks

## 1. Logo.dev Domain Resolution & Ingestion Utility

- [x] 1.1 Create `src/utils/logodev.ts` with a normalized tech-name-to-domain dictionary (`resolveTechDomain`), a Logo.dev image URL builder (`buildLogoDevUrl` using `format=webp&size=128&fallback=404`), and a fetch-and-upload helper (`fetchAndUploadTechLogo`) that downloads the WebP blob and uploads it to `portfolio-assets/tech-stack/`, and verify TypeScript compiles cleanly.
- [x] 1.2 Add unit tests in `src/utils/logodev.test.ts` covering domain resolution (case-insensitivity, known tech items, explicit domain overrides, unknown items returning `null`) and URL generation with `fallback=404`, and verify `npm test` passes.

## 2. Public Landing Page Logo-Only Tiles & Text-Pill Fallback

- [x] 2.1 Add `.tech-item.tech-item-logo` and `.tech-item-logo img` styles in `src/styles/App.css` to render a 36x36px square glassmorphic tile preserving the 15% frosted glass background, border, and `translateY(-1px)` hover dynamics without scaling, and verify CSS rules match `card-interactions` and `glassmorphic-styling` specs.
- [x] 2.2 Update `src/pages/Home.tsx` to render each tech item with a valid `icon_url` as a `.tech-item.tech-item-logo` tile containing `<img src={getOptimizedUrl(item.icon_url, 64, 64)} alt={item.name} />` with `title={item.name}` and `aria-label={item.name}`, and automatically fall back to `<span className="tech-item">{item.name}</span>` when `icon_url` is empty or triggers `onError`.
- [x] 2.3 Add component tests for tech stack badge rendering (logo tile when `icon_url` is present, text pill when `icon_url` is null/empty or fires `onError`) and verify `npm test` passes.

## 3. Admin Dashboard Logo.dev Sync & Per-Item Fetch

- [x] 3.1 Update `src/pages/admin/AdminTechStack.tsx` to add a "Sync Logos" button in the page header that iterates through items missing `icon_url`, fetches their logos via `fetchAndUploadTechLogo` using `import.meta.env.VITE_LOGODEV_KEY`, updates `public.tech_stack.icon_url`, and reports progress/results via `useToast()`.
- [x] 3.2 Add a "Fetch from Logo.dev" control (with optional domain override input) inside the add/edit form in `src/pages/admin/AdminTechStack.tsx` so admins can fetch and populate `form.icon_url` for individual items, and verify `npm run lint`, `npm test`, and `npm run build` succeed.
