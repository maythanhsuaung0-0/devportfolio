# MaySheCodes — implementation progress

**Status:** Frontend implementation in progress; verification and reference parity work remain. Existing Sanity integration must remain unchanged.  
**Current milestone:** M1–M7 implementation and verification (not yet complete).  
**Last updated:** 2026-12-17.  
**Source of truth:** `plan.md` + `AGENTS.md` + `reference/portfolio-prototype.html` for motion/design; existing site and Sanity for production content and integration.

Checklist items are checked only where completed; unchecked items include limitations and the pending owner review. An HTML reference alone does not establish implementation or test completion.

## M0 — Repository discovery and baseline

- [x] Read AGENTS.md, plan.md, progress.md and latest HTML reference.
- [x] Inspect repository status, existing code, package manager, scripts, routes and production constraints.
- [x] Inventory existing Sanity client, queries, types, Studio/schema paths, project/dataset/API version, preview/cache, environment variable names and deployment contracts (redacted, no secrets).
- [x] Record protected-path baseline diff/hashes and pre-existing changes; explicitly set no CMS writes or configuration changes.
- [x] Inventory existing public routes and CMS/static content coverage (source, fallback HTTP, and redacted live query; limitations below).
- [x] Establish read-only content/route baseline and deterministic sanitized/synthetic fixtures; document any unavailable authorized reads.
- [x] Run existing baseline checks and record failures separately from new failures.
- [x] Open reference locally; inspect all scenes, project delivery, and contact animation; capture baseline screenshots.
- [x] Record existing framework/router/language/styling and compatible animation dependencies; no scaffold/migration; preserve lockfile.
- [x] Decide single scroll architecture (native sticky driver or ScrollTrigger pinning); document rationale.
- [x] Assess lint, typecheck, Vitest and Playwright readiness; existing lint works, and new test tooling is deferred as described below.
- [x] Record setup commands, environment and known blockers.
- [x] **M0 review:** Owner requested continuation through completion on 2026-12-12; integration boundary remains in force.

## Implementation session — 2026-12-12

The owner requested continuation through website completion, superseding the interim stop-and-wait gates. This is authorization to continue work, not a claim that visual checkpoints have been approved.

- Implemented a reference-inspired four-scene React shell, reusable SVG guide, responsive layout, native scroll runway, direction-based settling, jump-turn, distance-based gait, navigation/slider controls and static no-JavaScript content. Existing CMS fetch and Studio/schema/configuration files were not changed in this session.
- Added full-page project presentation and key-based fallback routes through a frontend-only adapter, preserving published slugs and the old `experiment-N` fallback. Project details and technology pills use existing query results; empty stacks are not fabricated. Added a GSAP delivery sequence, reference chair/table artwork, coffee reach based on fixed-length geometry, reduced-motion handling and project-route regression tests. Added `gsap` and `@gsap/react` with lockfile changes; no major dependency migration was requested or performed.
- Verification: `npm run lint` passed; `node --test tests/project-routes.test.mjs` passed; fallback `npm run build` passed on the latest source. The configured read-only Sanity build passed and generated four key-based project pages before the last minor turn/hash refinements. A fallback production build was exercised with headless Chromium at 1440×900 and 390×844: Work, About and Contact navigation activated, a representative project title and all nine tools rendered, and no uncaught JavaScript exceptions were observed during delivery. A further local browser check verified no-JavaScript fallback links, the reduced-motion contact cup pose and keyboard navigation. These checks do not establish full motion parity or live content parity.
- Protected-path hashes match the owner-authorized post-schema-correction baseline recorded above. No CMS documents or remote configuration were changed; no deployment occurred. `npm install` reported 37 dependency vulnerabilities (24 moderate, 12 high, one critical); their origin and applicability have not been investigated.
- Remaining work before claiming done: compare every scene and intermediate motion against the latest reference in a real browser; verify continuous scroll, wheel/touch reversal and release behavior, resize, deep links and history, focus order, no-JS, reduced motion, delivery cancellation/landing and coffee geometry across devices. Add meaningful automated motion and route/content regression coverage, complete the production/live parity audit, and address any findings. The current delivery and coffee choreography should be considered an initial implementation, not certified reference parity. The seated coffee artwork currently contains a separate mascot drawing; consolidation into the reusable rig remains outstanding. No milestone or owner visual gate below is marked complete without that evidence.

## Robot positioning correction — 2026-12-13

- Raised the standing guide and seated contact artwork to align with the circle at desktop and mobile sizes; scaled the standing guide on narrow screens. The fallback-data production build passed, and desktop (1440×900) and mobile (390×844) home and contact screenshots were visually reviewed in Chromium. This focused correction does not complete the remaining motion or content-parity work above.

## Guide, About, and Contact adjustments — 2026-12-14

- Moved the speech bubble to about 6 px above the guide’s antenna in the tested layouts. Hid the About scrollbar tracks while retaining scroll and keyboard access. On short screens, the bio can scroll within its allotted space and “More about me” stays visible. The full section opens through that link or the existing `#journey` deep link.
- Made the chair, table, and tabletop mug visible during the Contact approach. The walking and seated poses exchange after the jump. The face and resting hand share the torso transform, the legs follow the hips with planted feet, and the reaching arm uses two fixed-length segments. The upright mug follows the solved hand after pickup and resets to the table on exit.
- `npm run lint`, `node tests/coffee-pose.test.mjs`, `node tests/project-routes.test.mjs`, and `NEXT_PUBLIC_SANITY_PROJECT_ID='' NEXT_PUBLIC_SANITY_DATASET='' npm run build` passed. The JavaScript project has no standalone typecheck script. The unit tests sample the full reach to verify hip placement, arm lengths, and the cup grip.
- Chromium production smoke checks passed at 1440×900, 390×844, and 375×667 using local fallback data. They covered About disclosure and browser Back, the `#journey` link, furniture visibility before arrival, pose alignment through the lean, the wink, exit reset, and Contact reentry with reduced motion enabled before navigation. A separate DevTools check that changed the motion preference and issued a fragment jump during an active scroll did not complete the jump. Captures in `artifacts/ui-adjustments/` cover the Home bubble, short-mobile About, Contact approach, lean, and wink. Protected Sanity files and references matched their pre-edit hashes.

## Contact arrival handoff — 2026-12-14

- Placed the guide in front of the furniture during approach, aligned its feet with the chair’s floor, and added a short standing pause before the hop. The standing and seated poses share their body position and scale at the switch. The coffee reach and wink retain their previous timing.
- `npm run lint`, `node --test tests/*.test.mjs`, and `NEXT_PUBLIC_SANITY_PROJECT_ID='' NEXT_PUBLIC_SANITY_DATASET='' npm run build` passed. Ran `tests/browser/contact-arrival.test.mjs` against the local production server at 1440×900 and 390×844. It confirmed one visible pose per frame through the handoff, the standing pause, body alignment at landing, and the final coffee pose. The separate browser smoke check covered exit reset and reduced-motion reentry.
- Reviewed screenshots of the standing, hopping, and seated poses in `artifacts/contact-arrival/`. Verification used local fallback data. Protected Sanity files and references matched their pre-edit hashes.

## Scroll pacing and settling — 2026-12-14

- The sticky journey uses one scroll controller for wheel input, button navigation, and settling. Wheel and trackpad bursts are paced and bounded to one adjacent circle, with an eased settle after 160 ms of inactivity. Reverse input clears the pending move. Touch swipes and slider scrubs track input directly, and the case studies, Work list, and About bio keep native scrolling.
- The guide moves horizontally with a transform and computes its gait from continuous path distance, including across the screen-edge wrap. React updates only when the active scene or settled state changes.
- `npm run lint`, `node --test --test-isolation=none tests/*.test.mjs`, and `NEXT_PUBLIC_SANITY_PROJECT_ID='' NEXT_PUBLIC_SANITY_DATASET='' npm run build` passed. Unit coverage includes wheel units and limits, direction-based destinations, and wrap continuity.
- `node --test --test-isolation=none tests/browser/contact-arrival.test.mjs tests/browser/journey-scroll.test.mjs` passed with `PORTFOLIO_TEST_URL` set to the local production build and fallback data. Chromium covered large wheel bursts, reversal during the settle, slider hold and resize, touch from over Home copy, keyboard destinations, reduced motion, independent scrolling in About and Work, native project-detail scrolling, and the Contact landing and coffee pose. Protected Sanity files and reference hashes matched their pre-edit values.

## Guide routing by circle side — 2026-12-14

- Each scene transition uses the outer half of the current circle's side for departure and the outer half of the next circle's side for arrival. The guide switches edges offscreen at the midpoint and faces the actual walking direction. Reversing the scroll retraces the same legs, with the existing jump-turn during movement.
- The scroll controller tracks the pixel offset accepted by the browser so rounding on an animated frame cannot change the intended settle direction.
- `npm run lint`, `node --test --test-isolation=none tests/*.test.mjs`, and `NEXT_PUBLIC_SANITY_PROJECT_ID='' NEXT_PUBLIC_SANITY_DATASET='' npm run build` passed. Unit tests check the six anchor-side legs and continuous walking distance across each offscreen switch. Protected Sanity files and references matched their pre-edit hashes.
- Both browser suites passed against the local fallback production build. Chromium verified all six Next and Previous transitions at 1440×900 and 390×844, including clearance at each wall and the guide's facing. The reversal test retraces the route on both sides of the offscreen switch. Contact's standing, hop, and coffee sequence also passed.

## Stable layout and Lenis-style scroll — 2026-12-14

- Before the fix, Work and About removed the root scrollbar gutter, expanding the scene from 1425 px to 1440 px at a 1440 px viewport. The root gutter now stays reserved and the journey scrollbar uses a transparent track and thumb. Local Chromium measured the same 1425 px layout width and header position in all four scenes and the case study.
- Sampled a 300 px wheel input on the public [Lenis demo](https://lenis.dev/). Its measured exponential decay was about 7.46 per second in this run. The journey now uses a 7.5 per second, frame-rate-independent damping rate. Wheel distance accumulates directly up to the adjacent circle, and the circle target blends in after input stops so the same animator continues through the settle. The demo scrolls freely and the portfolio retains its directional circle destinations.
- `npm run lint`, `node --test --test-isolation=none tests/*.test.mjs`, and `NEXT_PUBLIC_SANITY_PROJECT_ID='' NEXT_PUBLIC_SANITY_DATASET='' npm run build` passed. The measurements are under `artifacts/scroll-and-layout/`. Protected Sanity files and the reference HTML matched their pre-edit hashes.
- `node --test --test-isolation=none tests/browser/contact-arrival.test.mjs tests/browser/journey-scroll.test.mjs` passed against the local fallback production build. The browser suite checked the stage width during scene changes, header alignment through a case-study round trip, wheel reversals, touch, slider resize, reduced motion, and desktop and mobile guide and coffee transitions.

## Project row expansion and guide entry — 2026-12-14

- Each Work row uses a green, lavender, or peach fill on hover and keyboard focus. The selected row and title expand into the existing full-screen case-study route using the previous portfolio's shared-surface approach. Direct links, regular navigation fallbacks, and the case-study URLs are retained.
- The delivery scene waits for the expansion to finish. The guide then enters from beyond the illustration's left edge in profile with a walking gait. The illustration starts alongside the desktop case-study lead, so the entrance is visible when the project opens. Replay preserves the button's focus by restarting only the scene artwork.
- `npm run lint`, `node --test --test-isolation=none tests/*.test.mjs`, and `NEXT_PUBLIC_SANITY_PROJECT_ID='' NEXT_PUBLIC_SANITY_DATASET='' npm run build` passed. Protected Sanity paths and the reference HTML matched their pre-edit hashes.
- All 15 Chromium checks passed against the local fallback production build across `tests/browser/contact-arrival.test.mjs`, `tests/browser/journey-scroll.test.mjs`, and `tests/browser/project-opening.test.mjs`. The project checks verified all three hover colors, the shared surface and title, animation sequencing and left-side entry, touch, keyboard, and reduced motion. Reviewed the hover, expansion, and entrance captures in `artifacts/project-opening/`.

## Matching project colors and return transition — 2026-12-14

- The Work row and its full-screen case study use the same palette entry. The shared animation now moves only the colored surface. It uses the current case-study content, delivery art, and layout.
- Both All projects links contract the case-study surface into that project's row, restore the list position, and return keyboard focus to the link. Opening from Work leaves its scene anchor in the prior history entry.
- Lint, unit tests, the fallback production build, and the focused Chromium project suite passed. The focused checks cover the matching green, lavender, and peach backgrounds, the surface-only animation, desktop and touch return, the guide entrance, and reduced motion.
- All 15 browser checks passed after the return workflow changed. The focused project suite passed again after switching the animated frame to a single solid fill. Captures in `artifacts/project-round-trip/` show the matching fullscreen color and the reverse transition into the row.

## Wordmark and bottom navigation — 2026-12-17

- Changed the scene and case-study wordmarks to “May Aung,” matching the shared document header. Removed the journey footer and its range slider and scene arrows. Removed Previous and Next project links from case-study footers and kept All projects. Scenes remain reachable through the header, wheel, touch, and keyboard.
- Removed the slider wiring from the scroll controller. Updated the browser regression to exercise edge travel through the header buttons and resize through native scroll while touch is held.
- `npm run lint`, `node --test tests/*.test.mjs`, and `NEXT_PUBLIC_SANITY_PROJECT_ID='' NEXT_PUBLIC_SANITY_DATASET='' npm run build` passed. Checked the generated homepage and all three fallback case studies for the wordmark and removed controls. The protected Sanity diff hash matched the pre-edit value. Verification uses local fallback data.
- All 15 Chromium checks passed with `PORTFOLIO_TEST_URL=http://127.0.0.1:3197 node --test --test-isolation=none tests/browser/*.test.mjs`. The journey checks verified the wordmark and missing bottom controls on desktop and mobile, plus header navigation, wheel, touch, keyboard, and the case-study return to Work.

## M1 — Static visual parity

- [ ] Define exact cream/ink/orange/pastel design tokens and reference typography.
- [ ] Implement the persistent header and direct scene navigation.
- [ ] Implement Home (text left, guide right, lavender circle).
- [ ] Implement Work (guide left, text right, green circle, all existing project entries).
- [ ] Implement About (text left, guide right, peach circle).
- [ ] Implement Contact (guide left, text right, lavender circle).
- [ ] Reuse existing CMS/static content sources; add only frontend view-model mapping as needed; preserve all content, rich text/images and verified links.
- [ ] Preserve existing routes, blog, Studio and other features if present; verify protected-path diff.
- [ ] Build static full-screen case study layout with real text/tech row.
- [ ] Check desktop/mobile layouts and capture side-by-side reference comparisons.
- [ ] Run relevant verification and record results.
- [ ] **G1: Owner approves static design and mascot proportions.**

## M2 — Reusable SVG character rig

- [ ] Port original SVG paths, front and side profiles; parameterize guide/courier palettes.
- [ ] Define named pivots and local/world coordinate conversion helpers.
- [ ] Implement front idle, blink, wave and true left/right walking profiles.
- [ ] Implement distance-driven gait, grounded feet, opposing arm/leg motion.
- [ ] Implement jump-turn pose and seated/leaning/carrying poses.
- [ ] Separate locomotion and gestures so holding/sitting/winking can coexist.
- [ ] Implement fixed-length IK helper; handle near-zero and unreachable targets.
- [ ] Unit-test math, wrap, gait, direction and IK geometry.
- [ ] Confirm no per-frame React rerenders or competing animation writers.

## M3 — Scroll journey

- [ ] Implement single scroll driver and normalized progress 0..3.
- [ ] Support wheel/trackpad, touch, keyboard and header navigation without duplicate input.
- [ ] Implement horizontal path, offscreen wrapping and alternating composition reveals.
- [ ] Link walking distance and phase to actual progress, including rapid input.
- [ ] Implement directional circle-only settle after release; suspend while held.
- [ ] Cancel settle immediately on new input; clamp and debounce reversal noise.
- [ ] Jump before facing reversal; turn at apex without losing horizontal continuity.
- [ ] Trigger one front-facing wave per destination; reserve Contact for coffee sequence.
- [ ] Preserve progress and align rig on resize; avoid ghost animations.
- [ ] Test slow/fast scroll, partial input, reversal, snapping, direct nav and mobile.
- [ ] **G2: Owner approves scroll motion and scene transitions.**

## M4 — Project special delivery

- [ ] Upgrade existing project routes to full-screen details, preserve canonical slugs/paths, direct links, back/history and Work restoration.
- [ ] Render all existing titles, descriptions, rich text/media and ordered tech lists from their current source; apply frontend-only accent mapping.
- [ ] Handle variable-length, wrapped, empty and missing tech stacks; no fabricated labels or schema changes.
- [ ] Render orange guide entering left, lavender courier waiting right.
- [ ] Courier carries tray/pills at chest level with thin stick arms, not on head.
- [ ] Courier rocks side-to-side until guide reaches meeting position.
- [ ] Release pills only on meeting; implement fall, bounce, stagger and target landing.
- [ ] Measure actual cargo/target positions; preserve final tech row layout and order.
- [ ] Both robots face front and wave after delivery; no duplicate pills.
- [ ] Implement replay, All projects navigation, escape/back and cancellation on route switch.
- [ ] Handle resize and reduced motion; keep real tech list accessible from start.
- [ ] E2E test representative existing projects, content parity across all projects, empty/long stacks, interrupted replay, mid-flight switching, navigation and mobile.
- [ ] **G3: Owner approves carrying pose and delivery choreography.**

## M5 — Contact coffee interaction

- [ ] Add original blue chair, round wooden table and coffee mug inside lavender accent circle; no blanket.
- [ ] Preserve original robot colors, stick limbs, page background and layout.
- [ ] Mug upright on table with left-facing handle; table in natural reach.
- [ ] Trigger jump onto chair only on final settled arrival.
- [ ] Align seated pose with chair; avoid visible teleport or duplicate actor.
- [ ] Lean torso forward around lower-body pivot; legs remain seated.
- [ ] Reach using two fixed-length arm segments and a bending elbow.
- [ ] Grab the handle; keep mug rigidly attached to solved hand throughout pickup.
- [ ] Return upright, hold cup, wink once after sitting straight; subtle steam.
- [ ] Cancel/reset on leaving at any beat; replay cleanly on reentry.
- [ ] Reduced motion shows final seated holding pose without movement.
- [ ] Test geometry and full sequence, reentry, interrupted pickup, mobile and screenshots.
- [ ] **G4: Owner approves chair, reach, cup orientation, sitting and wink.**

## M6 — Accessibility, responsive and performance

- [ ] Keyboard navigation, focus management, accessible names, skip/direct links.
- [ ] Inactive scenes cannot trap focus; contact and project data remain accessible without animation.
- [ ] Reduced-motion setting works for every sequence and updates correctly.
- [ ] No-JS/static fallback or equivalent direct content routes verified.
- [ ] Test 320/390/768/1024/1440 widths, short screens, landscape and zoom.
- [ ] Verify nested detail scrolling does not move guide.
- [ ] Add metadata, project titles, canonical/OG as supported by real domain.
- [ ] Verify contact, resume and social links with owner (no guessed links).
- [ ] Profile runtime, minimize layout reads, pause background animation, verify lifecycle cleanup.
- [ ] Verify existing CMS-backed blog/project pages, assets, rich text, metadata, loading/error, preview/cache behavior where present; read-only checks only.
- [ ] Run production smoke checks and record actual measurements/limitations.

## M7 — Release preparation

- [ ] Full lint, typecheck, unit and E2E test suite pass or blockers explicitly recorded.
- [ ] Production build passes; review browser console and repeated navigation.
- [ ] Final visual checkpoints captured and compared with reference.
- [ ] README covers local setup, scripts, folder structure, editing content and animation architecture.
- [ ] Document known issues, actual dependency versions and test results.
- [ ] Confirm existing website and user changes preserved; review Git diff.
- [ ] Compare protected Sanity paths/contracts with M0 baseline; no upgrade-attributable edits, remote writes, new credentials or config changes.
- [ ] Review content counts/order/slugs and route parity; run read-only live checks if authorized, otherwise record gaps.
- [ ] Document frontend-only release and rollback steps; no Studio deployment needed.
- [ ] **G5: Owner approves final experience, production content and deployment target.**
- [ ] Deployment instructions ready; deploy only as separately authorized (not required for implementation completion).

## M0 discovery and baseline — 2026-12-11

- Branch `sanity-backend`; Node 24.22.1, npm 11.19.1, npm lockfile. Next.js 16.5.1 App Router, React 19.2.2, JavaScript, Tailwind 3 and styled-components. `gsap`, `@gsap/react`, Playwright and Vitest are not direct installed dependencies. No dedicated test/typecheck scripts were found. Commands: `npm ci`, `npm run dev`, `npm run lint`, `npm run build`, `npm start` (after build). README's Node 22 statement is older than the manifest's Node 24 engine.
- Pre-existing tracked edits: `AGENTS.md`, `next.config.mjs`, `package-lock.json`, `package.json`, `public/data.json`, `sanity/schemaTypes/portfolio.js`, `src/app/page.js`, `src/app/resume/page.js`, `src/components/Navbar.js`, `src/components/ProjectGrid.js`, `src/styles/globals.css`, `utils/portfolio.js`. Pre-existing untracked work: `NEW_AGENTS.md`, `plan.md`, `progress.md`, `reference/`, `src/app/sitemap.js`, `src/app/work/`, `src/components/Journey.js`. Preserve all of it, including the pre-existing backend changes.
- Protected boundary: `sanity.config.js`, `sanity.cli.js`, `sanity/schemaTypes/`, embedded `src/app/studio/`, `src/components/SanityStudio.js`, `src/components/StudioLoader.js`, `utils/portfolio.js`, `public/data.json`, `next.config.mjs`, environment/deployment configuration, and Sanity assets, documents and remote settings. Also preserve client/query, schema, content and caching contracts wherever used. No CMS writes, schema/config changes, deployment or credentials requested. Baseline working-file SHA-256: `sanity.config.js` 297569752138590fc9959ebd2e786d533f215ba0a036dc00033b86ee87e6d82a; `sanity.cli.js` 0699c7ac7015ec39429676b47ce332f60f5710e0c987aa1a8d30b5bdb8d270d5; `sanity/schemaTypes/portfolio.js` 36861827ba6ab5b59ac6e99f2e27bd2e1b2c28ba8ffbbbc2016732fed1ea8acc; `utils/portfolio.js` 63e67c4e3035f5e8f0937a84e367f896217ebe25b82934cc78af1f9261fd31c0; `public/data.json` c82dd9e2ed56b289e57e208d94207989ec7efc82a9d5589c070cc121106cb8ea; `next.config.mjs` 8939e97d5179e035d2bf07ca8283e34b1ed4be270de9cdff7d09bd8a39738464. Combined tracked diff for those paths SHA-256 `80cddecd0e8348e1bd9c6669bca58781d3d313b969b2caa3625f64849d6db9b0`.
- Studio is embedded at `/studio/[[...tool]]`; singleton document type and ID `portfolio`; schema types portfolio, project, experience, education. `utils/portfolio.js` is server-only: `getPortfolioData` queries published portfolio via `@sanity/client`, API version `2026-10-16`, CDN off, 60-second revalidation/tag `portfolio`; optional server-side read token. Environment names: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_API_READ_TOKEN`; `.env` exists, values not inspected or recorded. Actual project ID/dataset, authorization, preview/draft and deployment/provider settings not verified. Studio defaults dataset to `production`; this is not proof of the configured dataset. No separate preview implementation found in the inspected read layer.
- Fallback is `public/data.json` and local PDF. Published missing biography/skill categories fall back individually; empty biography/category clears it; missing document falls back entirely; empty projects fall back to local projects; published experience/education use their returned arrays. Existing query includes project tools, links, photo dimensions/URLs/captions, diagram and case-study fields. No separate rich-text renderer was identified in the inspected portfolio path. Current schema places slug/featured/summary/category/status on `experience` while the query expects them on `project`: pre-existing mismatch, preserve and do not silently repair in M0. `ProjectGrid` uses synthetic `experiment-N` links for projects lacking a slug, while the detail route only matches an actual slug; potential existing broken link. Detail page also contains a generic outcome fallback; avoid inventing factual claims in future work.
- Routes from source: `/` with `#experiments`, `#about`, `#journey`, `#contact`; `/work/[slug]` with generated metadata and static params; `/about` redirects to `/#about`; `/blogs` and known `/blogs/[slug]` redirect home, unknown article 404; `/api/blogs` returns local Markdown metadata; `/resume` redirects to the fetched resume; `/studio/[[...tool]]`; `/sitemap.xml`. Global layout metadata and navigation, local PDF, GitHub, LinkedIn and mailto links are present. The header links directly to the local PDF rather than `/resume`, an existing behavior to account for. Actual external destinations and full live route/content parity not verified.
- Local fallback inventory: 3 projects in order, slugs `eviday-course-platform`, `pohmal-delivery-admin`, `sugarcane-sales-dashboard`, with 9, 5 and 6 tools; 2 experience and 2 education records, 5 skill categories. This is a local source baseline, not a live CMS snapshot. No synthetic fixture created; no live read claimed. Route inventory is source inspection, not HTTP verification.
- Reference HTML and all five supplied PNGs inspected. A fresh Chromium 1440×900 initial-home capture was reviewed at `/tmp/mayshecodes-reference.png`; supplied PNGs cover work, delivery, contact lean and wink. Prototype uses a 400% native scroll runway, sticky stage, continuous `scrollTop / viewportHeight`, measured wrapping, direction-based settle, reversal jump, front/side SVG poses, held cargo and measured destination slots, and staged chair/cup arm geometry. HTML sample copy and project stacks are not production content. Interactive browser journeys and fresh mobile/intermediate captures remain unverified: no browser automation dependency is installed.
- Verification: `npm run lint` passed (exit 0). `npm run build` compiled but failed during static generation of `/` (exit 1; no underlying error in output); cause not established and live Sanity access not verified. `npm run dev -- --port 3197` initially failed sandbox `EPERM`; an approved unsandboxed attempt was blocked by an existing Next dev lock/PID 1823616. That process was not stopped; HTTP smoke checks were not completed. Headless Chromium initially hit sandbox `EPERM`; approved unsandboxed local-file capture succeeded. No independent typecheck, unit or E2E scripts are configured; Next build's TypeScript phase is not a substitute for a dedicated check. Do not claim checks passed that were not run.

## M0 follow-up verification — 2026-12-11

- `NEXT_PUBLIC_SANITY_PROJECT_ID='' NEXT_PUBLIC_SANITY_DATASET='' npm run build` passed (exit 0); this tests the existing local fallback without changing any environment files. `npm run build` also passed outside the network sandbox with the existing configuration (exit 0). The initial sandboxed failure is consistent with network restrictions, but its underlying error was not printed and is not proven. No dependency, application, configuration or CMS files were changed.
- Production-mode fallback HTTP smoke: `/`, all three fallback `/work/[slug]` URLs, `/api/blogs`, `/studio` (configuration prompt), and `/sitemap.xml` returned 200; `/work/unknown` and `/blogs/unknown` returned 404; `/about` redirected to `/#about`; `/blogs` and `/blogs/sorting-algorithms` redirected to `/`; `/resume` redirected to `/MayAung_resume.pdf`. All three fallback project names were found in the homepage response; each case study contained its title and all its tools (9/9, 5/5, 6/6). Blog API returned a `posts` array with one entry. These are fallback-only checks, not live route parity or exhaustive content tests.
- A read-only live request used the existing exported query text, client settings and environment configuration, and returned a published portfolio document: 4 projects, 5 experience entries, 2 education entries and all five skills category keys. All four projected project slugs were absent and all four projected tool arrays were empty. No document or configuration writes were made. No private values or document content were recorded. These observations can change independently of this baseline.
- **M0 architecture decision needed:** The existing live projects have neither projected slugs nor technology labels. Current generated `experiment-N` links do not match `/work/[slug]` lookup, and delivery cannot honestly show tools. Preserve existing query/schema and data; do not invent labels. Proposed safe approach: frontend-only, deterministic project identity derived from existing stable `_key` (`id` in the existing query), while continuing to honor existing slugs when present; adapt project detail lookup and static params using the same presentation mapping, retain existing routes, and skip delivery when tools are empty. This changes frontend routing behavior and requires owner review before implementation; verify stability, collisions and transition behavior in M1/M4. No backend change is proposed. Existing `experiment-N` links may require compatibility redirects or lookup mapping; review with owner before selecting the exact route strategy.
- Fresh headless Chromium reference captures included initial home at desktop 1440×900 and mobile 390×844 (`/tmp/mayshecodes-reference.png`, `/tmp/mayshecodes-m0/mobile.png`). Attempts to automate other checkpoints with Chromium virtual time did not advance the animation reliably; resulting files are not valid reference checkpoints. The supplied work, delivery, lean and wink PNGs and full prototype source were inspected; detailed interactive and mobile scene checkpoints remain a verification gap, not a claimed pass.
- Synthetic fixture and automated test scripts were not added during M0: scope is discovery and a deterministic real local fallback already exists. No Vitest/Playwright/GSAP dependency or scripts were installed. Test harness and synthetic edge cases remain implementation work, subject to compatibility review. The M0 checklist items that require those additions or complete checkpoint captures remain unchecked rather than overstating completion.

## Owner-authorized Sanity schema correction — 2026-12-11

- Owner explicitly requested correcting the misplaced case-study fields after M0. Added slug, featured, summary, category and status to the project schema to match the existing query. The legacy experience fields remain defined but hidden, with their erroneous required slug validation removed, so any stored values remain intact. No content was migrated or published, and queries, credentials and configuration were unchanged. This is an authorized exception to the earlier backend freeze; the M0 schema hash above remains the pre-correction baseline.
- `npx eslint sanity/schemaTypes/portfolio.js` passed; `npx sanity schema extract --path /tmp/mayshecodes-schema.json` passed. The generated local schema extract was removed after verification. Actual project slugs and tools remain absent until edited and published by the owner; routing proposal and M1 approval remain pending.

## M0 completion review — 2026-12-12

- Captured and inspected the latest HTML with headless Chromium at 1440×900 and 390×844, using real elapsed time and navigation. `artifacts/m0/desktop-*.png` and `artifacts/m0/mobile-*.png` cover Home, Work, About, Contact, project courier carrying and completed delivery. Contact lean and wink are additionally documented in the supplied `reference/contact-lean.png` and `reference/contact-wink.png`; screenshot inspection does not establish frame-by-frame motion quality.
- Added `artifacts/m0/synthetic-portfolio.json`, explicitly synthetic and not a copy of live CMS content, with a missing slug/empty stack and a long multi-item stack. Its structure and expected counts were checked with Node. It is test input for later implementation, not a production content source or a completed regression suite.
- Tooling assessment: existing `npm run lint` passed; this JavaScript repository has no dedicated typecheck, unit or E2E scripts, and GSAP/Vitest/Playwright are not direct dependencies. The M0 plan calls for discovery first and deferring test dependencies when absent. No framework, package or lockfile changes were made to install speculative tooling. Add compatible unit/E2E tools with the functionality they test in later milestones; do not claim those tests ran.
- Re-ran `NEXT_PUBLIC_SANITY_PROJECT_ID='' NEXT_PUBLIC_SANITY_DATASET='' npm run build` after the owner-authorized schema correction: passed (exit 0). This is a fallback-data build. Earlier configured build and live read were successful outside the network sandbox; full live content/route parity and interactive Studio sign-in were not tested.
- Current protected baseline after the separately authorized schema correction: `sanity/schemaTypes/portfolio.js` SHA-256 `fe61863fda9eb5f4147bb9412a0a9c42d7861ef6243385000d2330e16c7ba673`; embedded Studio route `ef5ef703439d4a08bf407132e97bd33bcd910a44ab1fca0811ee98e1f702aaa9`; `src/components/SanityStudio.js` `7befbbf6362f5e67cb11b1a41d7d2086b85fc83acf17b0378db5fc5d96fdcc22`; `src/components/StudioLoader.js` `03c1a1034ded555fd61df12364b63b7ec8edf9dc39841e78a5e476eefaa8b091`. Other protected hashes listed above remain unchanged. No CMS documents, remote configuration, dependencies or UI code were changed in this session.
- M0 discovery and evidence gathering are complete with the stated limitations. Owner approval of the proposed frontend architecture and missing-slug handling remains the explicit M0 gate; M1 is not started.

## Proposed incremental frontend architecture

- Preserve the server-side `getPortfolioData` path and existing canonical `/work/[slug]` routes; use a frontend-only view-model adapter for display and ordered real `tools`, retaining all content, image alt/captions, links, metadata, anchors and fallbacks. Audit missing slugs before choosing a compatible presentation; do not modify schema or fetch projection.
- M1 builds server-rendered semantic scene and detail shells using existing content, with direct navigation and accessible static/reduced-motion content. Preserve existing anchors, direct URLs, browser history and Studio/blog/resume functionality; add no new visual interface during M0.
- Select the prototype's native sticky runway as the sole scroll source. One client controller maps normalized progress to scenes, direction, distance-driven gait and interruptible directional settlement. React owns semantic state; refs/controllers own frame values. GSAP is proposed for cancellable independent delivery, jump and coffee timelines after compatibility review; do not combine ScrollTrigger pinning with the sticky runway. One reusable SVG rig with parameterized palettes and named anchors, pure geometry/IK helpers and cleanup handles; project delivery derives cargo and target slots from the same actual tools array. No global per-frame React state.
- Next: after owner M0 approval, M1 static layout and mascot proportions, with desktop/mobile comparison and the G1 review gate. First resolve or document existing build failure and establish safe route/content checks without touching protected files. Add test tooling only when needed and compatible, with lockfile changes reviewed; M0 did not configure scripts or dependencies because the owner limited the task to discovery.

## Milestone log

Append one entry per implementation session. Keep historical results; do not replace them with generic summaries.

| Date | Milestone | Changes / files | Verification (commands/results) | Status / next step |
| --- | --- | --- | --- | --- |
| 2026-12-10 | Handoff | Prepared plan, instructions, checklist and prototype reference | No target-repo implementation tests run | M0 next |
| 2026-12-11 | M0 discovery | Updated progress only; no frontend/backend edits | lint passed; initial sandboxed build failed; reference home captured | Follow-up below |
| 2026-12-11 | M0 follow-up | Updated progress only; no frontend/backend edits | Fallback and configured builds pass; fallback HTTP and read-only live query checks; visual checkpoint limits recorded above | Further reference capture needed |
| 2026-12-12 | M0 completion review | Added synthetic fixture and desktop/mobile reference screenshots; updated progress | Fallback build and fixture shape passed; reference scenes inspected | Await owner M0 review; M1 not started |
| 2026-12-14 | Focused UI corrections | Guide dialogue, About disclosure, and Contact coffee pose | See the December 14 verification notes | Local adjustments ready for review |
| 2026-12-14 | Contact arrival | Front layering, standing pause, and seated handoff | Browser regression at desktop and mobile sizes | Local handoff ready for review |
| 2026-12-14 | Walking shoe palette | Matched both SVG profile shoes to the guide’s cream shoes | Lint, unit tests, and fallback production build passed. Chromium checked both shoe fills during walking at 1440×900 and 390×844. | Verified locally |
| 2026-12-14 | Scroll pacing | Paced wheel input, interruptible settling, and scroll render updates | See December 14 scroll verification | Local adjustment |
| 2026-12-14 | Guide routing | Short exit and entry paths on the circle sides | See December 14 routing verification | Local adjustment |
| 2026-12-14 | Layout stability and scroll feel | Stable root gutter and damped wheel and circle movement | See December 14 layout and scroll verification | Local adjustment |
| 2026-12-14 | Project round trip | Matching row and page colors with a reverse surface transition | See December 14 project round-trip verification | Local adjustment |
| 2026-12-14 | Project opening | Pastel row feedback, full-screen expansion, and guide walk-in | See December 14 project opening | Local adjustment |

## Decisions / deviations

| ID | Decision | Rationale | Approved by |
| --- | --- | --- | --- |
| D01 | Preserve latest approved HTML as behavioral reference | Prevent design drift | Existing user direction |
| D02 | Existing frontend stack + SVG + compatible GSAP; optional Zustand | In-place upgrade; no mandatory migration | Proposed, validate against repo |
| D03 | Native sticky scroll runway; GSAP timelines without competing ScrollTrigger pinning | Matches prototype and keeps one scroll source | Proposed at M0; owner review pending |
| D04 | Full-screen project detail using existing canonical routes | Recruiter access and back/history | Proposed, validate existing routes |
| D05 | Sanity backend unchanged; frontend-only upgrade | Preserve existing managed content and integration | Owner direction |

## Open issues / blockers

- [ ] Owner review required for frontend-only identity/routing proposal: live project slugs and tools are absent; no protected edits authorized.
- [ ] Live CMS counts and contract shape verified read-only; complete content parity, live project routes and Studio authentication remain unverified.
- [ ] Actual production contact destinations and any resume/blog links need verification before release.
- [ ] Later verify frame-by-frame choreography and capture any additional transitional frames needed for implementation; settled desktop/mobile reference checkpoints are now available.

## Session handoff template

```text
Date / milestone:
Completed checklist IDs or items:
Files changed:
What was verified (exact commands, result, browser/viewport):
What was not verified and why:
Design/architecture decisions or deviations:
Known bugs/blockers:
Human approval status (if applicable):
Next smallest actionable task:
```

## About notebook — 2026-12-17

- [x] Replaced the About panel and disclosure with the responsive three-chapter notebook. The generated fallback HTML includes ten static entries for visitors without JavaScript.
- [x] Connected the existing published projection through a frontend adapter. The read-only Sanity response contained the five requested roles with two achievement bullets per role and both education records. The notebook keeps achievement text and metrics, formats the existing dates, and normalizes the requested education spelling and punctuation. The owner's three Story entries replace the previous general biography in this view.
- [x] Implemented a two-sided 760 ms turn, bookmarks, keyboard and swipe navigation, and tab-session restoration. Briefly defer the active-page announcement until the turn settles. Place longer entries in a focusable reading area and keep portfolio wheel input on the existing runway.
- [x] Reused the guide rig for the notebook pose and the existing walking actor for the hop and return. The legacy `#journey` fragment opens Work in the notebook, and `#more-about` opens the notebook at its current page.
- [x] Verified the short-screen keyboard-scroll correction in Chromium during the desktop curl follow-up.

The local fallback uses the owner-supplied entry details when published fields are unavailable. It omits unavailable achievement bullets. The legacy offline JSON describes a different set of jobs, so the notebook leaves those rows out of the requested five-entry Work chapter.

Chromium verified forward and reverse 3D turns, rapid-click handling, bookmarks, the corner control, session restoration, mobile horizontal and vertical swipes, and reduced-motion page navigation at 1440×900, 820×850, 390×844, and 320×568. The full run passed the existing journey, contact, and project tests. A short-screen Page Down test failed before the focused reading area handled that key explicitly. Reviewed desktop, mid-turn, tablet, and mobile screenshots and tightened Study grouping on tablet. The published data was checked through the existing read-only query.

`npm run lint`, `node --test tests/*.test.mjs`, `git diff --check`, and `NEXT_PUBLIC_SANITY_PROJECT_ID='' NEXT_PUBLIC_SANITY_DATASET='' npm run build` passed after the keyboard correction. Next.js completed its build-time type phase. The JavaScript repository has no standalone typecheck command. The protected Sanity diff SHA-256 matched the pre-edit baseline `2de9f57e649d24c2b88b505e4bcbadd6555e21d1dc736d2055ef06edae6fb010`. Browser results came from `PORTFOLIO_TEST_URL=http://127.0.0.1:3197 node --test --test-isolation=none tests/browser/*.test.mjs`.

### Desktop corner curl

- Replaced the desktop hinge rotation with an 800 ms diagonal curl based on the supplied reference. The bound edge stays at the spine, print follows the bending front, the reverse face appears as paper, and the curled leaf casts a moving shadow. Previous reverses the same motion. The compact layout retains a simple turn.
- Reviewed a Chromium capture of the diagonal fold at 1440×900. The focused notebook browser suite passed all five checks, including forward/backward turns, the exposed paper back, repeated-click protection, the corner and chapter controls, and reduced motion.
- Lint, `node --test tests/*.test.mjs`, `git diff --check`, and the local fallback production build passed. Geometry tests cover the stationary spine, corner lift, the seams between strips, and the flat landing. The protected Sanity diff matched its prior baseline.

### Closed notebook cover and paired entries

- [x] Added a centered closed cover with the three chapter selections. The first visit starts at the cover, and return visits within the notebook session restore the last spread.
- [x] Paired entries within each chapter, yielding six spreads and ten content pages. Story and Work each have a spare illustrated page. Study has two written pages. The companion keeps the existing chapter-specific props.
- [x] Converted two star designs from the owner-provided `02.ai` artwork into transparent ink illustrations in `public/notebook/`, with Freepik credit. Added the locally served Kalam font and its SIL Open Font License.
- [x] Reduced the spread width and height by 10 px and set reading text to 15 px. Shortened page turns to 470 ms, reduced the curl and shadow intensity, and printed the next left page on the reverse of the moving leaf.
- [x] Reviewed desktop cover, Story pair, illustrated Story page, and Study pair screenshots at 1440×900. All 19 Chromium checks passed against the fallback production build, including the paired chapter navigation, returning to the cover, reduced motion, and existing journey/contact/project checks. Minor focus-indicator and illustration transparency refinements followed the capture.
- [x] The protected Sanity diff matched the prior baseline. The requested changes use the existing read-only content adapter.
- [x] Final `npm run lint`, unit tests, `git diff --check`, and the fallback production build passed after the visual refinements.

### Physical notebook opening and chapter fan

- [x] Replaced the cover-only transition with a persistent physical book. The cover, two introductory leaves, all intervening printed leaves, and rear support share a single binding. Individual sheet borders and stacked depth are visible while closed.
- [x] Added an elapsed-time schedule for the independently curved leaves. Opening Story turns three leaves in approximately 1.1 seconds. Chapter navigation turns every intervening leaf with staggered starts, and closing or backward navigation reverses the schedule. Each moving leaf has its own front and back print, curl and cast shadow.
- [x] Recentered the binding from the projected cover bounds while opening and set a longer overhead perspective. The right stack thins as leaves lift and the left stack grows as they land. The existing printed spread, controls, typography, and chapter-specific companion remain in place at rest.
- [x] Verified persistent sheet DOM identity, overlapping individual turns, sheets landing while others remain airborne, stack counts, reverse chronology, and backward chapter navigation. Reviewed 1440×900 closed, opening, landing, chapter fan, and Study screenshots.
- [x] Lint, all six unit test files, and the fallback production build passed. All 19 browser checks passed before the final overhead-perspective refinement. The final production build, desktop screenshots, and all four focused notebook browser checks passed after that refinement. Protected Sanity diff matched its baseline.
- Compact and reduced-motion layouts switch spreads directly. Mobile animation polish remains deferred per the owner's prior direction.

### Direct cover opening and final close control

- Removed the introductory leaves. The first Story entry is printed on the inside of the cover and the second on the first right-hand sheet, so opening Story reaches the written spread in one turn.
- Removed the center Cover control. The last spread replaces the right arrow with Close book, reversing the physical fan to the closed stack. Added a mirrored hover and click corner on the bottom left of the previous page.
- Lint, all six unit test files, the fallback production build, and all four focused Chromium checks passed. The browser checks cover the direct opening, previous-corner hover and click, final close action, reverse chapter navigation, and reduced motion. Protected Sanity diff matched its baseline.
