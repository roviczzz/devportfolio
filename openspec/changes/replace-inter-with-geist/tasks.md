# Tasks

## 1. Font loading

- [x] 1.1 In `index.html`, replace the `family=Inter:wght@300;400;500;600;700;800` request in the Google Fonts `<link>` with `family=Geist:wght@300;400;500;600;700;800`. Verify the link URL contains `family=Geist` and no `family=Inter`.
- [x] 1.2 Delete the Google Fonts `@import` line at the top of `src/styles/admin.css`. Verify the file no longer contains an `@import url('https://fonts.googleapis.com...')` line and admin styles still load.

## 2. Apply Geist to typeface tokens

- [x] 2.1 In `src/styles/index.css`, change `--font-heading` from `'Inter', ...` to `'Geist', ...`, keeping the existing system fallback list. Verify the file contains no `'Inter'` reference.
- [x] 2.2 In `src/styles/admin.css`, change `--admin-font` from `'Inter', ...` to `'Geist', ...`, keeping the existing system fallback list. Verify the file contains no `'Inter'` reference.
- [x] 2.3 In `src/components/admin/ToastContext.tsx`, change the inline `fontFamily` string from `"'Inter', -apple-system, sans-serif"` to `"'Geist', -apple-system, sans-serif"`. Verify no `Inter` string remains in `src/`.
- [x] 2.4 In `src/styles/App.css`, replace the `'SF Pro Text'` body typeface (the `body` rule and `.wc-typing-start-text`) with `'Geist'`, keeping the fallback chain.
- [x] 2.5 In `src/styles/index.css`, change `--font-body` from `'Rubik', sans-serif` to `'Geist', sans-serif`.
- [x] 2.6 Remove the `family=Rubik:ital,wght@0,300..900;1,300..900&` request from the Google Fonts `<link>` in `index.html` so Rubik is no longer loaded. Verify the link contains no `family=Rubik`.

## 3. Regression guard and verification

- [x] 3.1 Add a co-located test (e.g. `src/styles/typography.test.ts`) that reads `index.html`, `src/styles/index.css`, `src/styles/admin.css`, `src/styles/App.css`, and `src/components/admin/ToastContext.tsx` and asserts each references `Geist` and none references `Inter`, `Rubik`, or `SF Pro Text`. Verify `npm test` passes.
- [x] 3.2 Run `npm run lint` and `npm run build`; verify both complete without errors.
- [x] 3.3 Search `src/` and `index.html` for `Inter` and `Rubik` and confirm no stray references remain outside coincidental substrings.
- [x] 3.4 In the dev server, verify landing-page headings and all admin pages render in Geist, body copy renders in Geist, and monospace text remains JetBrains Mono; confirm the network panel shows a single request per font family and no Rubik request.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
