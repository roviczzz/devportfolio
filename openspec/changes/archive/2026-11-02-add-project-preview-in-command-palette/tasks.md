# Tasks

## 1. Item content and label

- [x] 1.1 In `Home.tsx` show `p.desc` as the project item subtitle (keep `role` in search keywords only if desired) and verify by opening the palette in `npm run dev`
- [x] 1.2 Set `showType={false}` on project items and render a trailing "View Project" label styled in `App.css`; verify "Action" no longer appears and a test asserts "View Project" text

## 2. Preview card

- [x] 2.1 Control palette `selected` via `onChangeSelected`, add hover tracking, and derive the previewed project from the filtered list; verify with a test that arrow keys and hover change the previewed project
- [x] 2.2 Create a `ProjectPreviewCard` component (cover via `getOptimizedUrl()` and `cover_position`, title, `desc`, tags, no-image fallback) with styles in `App.css`; verify with a component test covering the no-image case
- [x] 2.3 Add react-spring slide/fade above the list with `prefers-reduced-motion` handling; verify reduced motion disables the slide in a test and visually in the browser
- [x] 2.4 Verify touch/narrow viewport behavior manually (preview follows active item, no list jump)

## 3. Integration

- [x] 3.1 Run `npm run lint`, `npm test` and `npm run build` and verify all pass

## 4. Sticky preview and hover-as-active

- [x] 4.1 Make the projects page a fixed preview slot plus a scrollable list so only the list scrolls; verify in the browser that the card stays pinned while scrolling
- [x] 4.2 Make hover call `onChangeSelected(index)` and remove the separate hover state; verify with a test that hover overrides the keyboard selection and arrow keys continue from it
- [x] 4.3 Run `npm run lint`, `npm test` and `npm run build` and verify all pass
- [x] 4.4 Reproduce the blank preview in the browser and in a component test (initial render, switching projects, switching to and from an empty list); replace the transition with an always-mounted card driven by a spring and verify the test passes
- [x] 4.5 Re-run `npm run lint`, `npm test` and `npm run build` and verify all pass
- [x] 4.6 Keep the "Projects" heading pinned at the top alongside the preview card so only the project items scroll; verify in a test that the "Projects" heading is outside the scrollable items container
- [x] 4.7 Re-run `npm run lint`, `npm test` and `npm run build` and verify all pass
