# MaySheCodes — implementation plan

**Status:** Proposed engineering plan; implementation not started or verified in the target repository.  
**Goal:** Upgrade the existing MaySheCodes frontend in place to match the approved standalone HTML prototype, while preserving the existing Sanity backend, content, routes and integrations.  
**Design:** Kinetic minimalism, one continuous cream-colored world, two original SVG robot characters.  
**Behavioral reference:** `reference/portfolio-prototype.html` (latest coffee-wink revision).

Owner direction, 2026-12-12: continue implementation through completion without pausing at intermediate review gates. Visual approval and release authorization remain separate and must not be recorded as granted without review.

## 1. Product vision and scope

Visitors explore four full-screen scenes using natural wheel, trackpad, swipe, keyboard or explicit navigation. The orange robot travels horizontally through screen edges to connect the scenes. Selected projects open full-page case studies with a second robot that assembles the technology list. The last scene rewards the visitor with a short coffee break animation. The portfolio should be useful to recruiters even if they never watch an animation.

### In scope

- Home, Work, About and Contact scenes; all existing projects and case studies, with the three reference projects serving only as animation examples. Preserve existing blog, resume, Studio and other functionality if present.
- Persistent guide rig, courier rig variant, scroll input, directional destination snapping, jump-turn and wave.
- Project delivery sequence, replay and navigation; chair/table/mug pickup and wink.
- Responsive design, keyboard access, reduced motion, deep links, metadata, tests and deployment readiness.

### Out of scope

- Redesign, alternate backgrounds per scene, 3D/WebGL, game physics, audio, replacement backend/database, authentication changes, analytics, Sanity schema/data/configuration changes, framework/router migration, new personal claims or new project content without owner approval.
- Automatic production deployment; destructive changes to the existing website.

## 2. Source of truth and baseline audit

Read the HTML and inspect it in a browser before porting. It is a native HTML/CSS/SVG/JavaScript implementation with `requestAnimationFrame`, Web Animations API, sticky scroll stage, range input, and hand-calculated geometry. It is a behavioral reference, **not** a requirement to retain its monolithic architecture.

Reference assets:

| File | Purpose |
| --- | --- |
| `reference/portfolio-prototype.html` | Latest full prototype; highest-priority reference for visuals and behavior; not production content |
| `reference/home.png` | Home layout and mascot style |
| `reference/work.png` | Alternating work layout |
| `reference/project-delivery.png` | Front-held parcel and waiting courier |
| `reference/contact-lean.png` | Lean and grab pose |
| `reference/contact-wink.png` | Final seated coffee pose |

Images from earlier prototype iterations are illustrative; when inconsistent, use the latest HTML and owner-approved constraints. Capture fresh reference screenshots at desktop and mobile sizes, record viewport and animation checkpoint. Inspect real repository dependencies, content and contact links. Do not copy placeholder URLs as verified personal links. No access to the existing codebase is assumed in this handoff. The current Sanity-backed site is the content and integration baseline; inspect it in M0. Never replace it with hardcoded prototype records.

## 2A. Existing-site integration contract (mandatory)

### Inventory and protected boundary

In M0, identify the actual repo layout (frontend and Studio may be separate), framework/router, package manager, Sanity packages, client initialization, GROQ queries/projections, schema/document types, generated types, image builder, Portable Text renderer, content routes, preview/draft, caching/revalidation, environment variable **names only**, and any existing test/CI/deployment configuration. Record which are present, where they live, and which are not verified. Do not print secrets, full `.env` files, draft/private documents or token values. Do not assume access to a Sanity workspace that is not in the repo.

Protect the existing Studio/schema/configuration, project/dataset/API version, document IDs/slugs/references, content, assets, query/client contracts, permissions, CORS, webhooks, auth and environment-variable contracts. Do not write to Sanity even for tests; no migrations, imports, mutations, publishing, asset uploads or Studio deployments. No new datasets or new credentials. Record baseline hashes or Git diff of protected files, accounting for pre-existing changes, and recheck after each milestone. If an essential change would cross this boundary, stop and obtain approval before editing it.

### Frontend data flow

```text
Existing Sanity dataset + existing Studio (unchanged)
  -> existing client / query / fetch & cache layer (unchanged)
  -> existing content types and read-only results
  -> optional typed frontend view-model adapter
  -> semantic project/profile/blog UI + SVG/GSAP animation layer
```

Reuse existing integration, including server/client boundaries and data refresh behavior. Do not replace Sanity data with arrays from the reference HTML. Do not introduce another client, parallel query system or new API routes when existing paths suffice. Keep canonical slugs, URL paths, ordering, image URLs/alt text, rich text, references and all current content fields/features usable. Use the existing renderer for Portable Text and image handling rather than flattening everything to strings. Where content already lives outside Sanity, preserve that source rather than forcing it into Sanity.

Map fields by inspecting real existing types/results, not guessing schema names. The adapter may compute presentation-only values (accent, labels, robot coordinates) without altering persisted data. For tech arrays, generate cargo and destination slots from the same ordered list derived from real data. Support variable counts, wrapped rows, long labels, missing optional fields, empty lists, loading/error states and more than three projects. For absent stack fields, display a graceful empty state and skip delivery rather than fabricate technology or request a schema change. Use real stable IDs/slugs as keys. Preserve existing blog and resume/social access without adding extra journey scenes unless approved; maintain existing paths or expose accessible direct navigation from the redesigned shell.

### Regression and release policy

Before visual work, establish a read-only baseline of representative public CMS-backed pages and query result shapes, route list, content counts/order/slugs (avoid storing full content unnecessarily), existing Studio access if present, metadata, preview/revalidation and error states where feasible. Record exact commands, test fixtures and unavailable checks. Prefer mocked/synthetic or sanitized fixtures for deterministic tests; no production mutations. If authorized public read access is available, compare live read-only results before/after using the same query and settings; account for legitimate independent content edits, and do not claim live parity if access is unavailable. Check existing blog/project detail direct URLs, back/forward, assets, rich text and contact links. A frontend-only upgrade must not cause content regressions or require Studio deployment. Preserve current deployment setup, prepare a rollback to the prior frontend revision using existing mechanisms, and do not deploy without owner approval.

## 3. Stack and technical decisions

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Existing framework/router/language; Next.js/React/TypeScript if already used | In-place upgrade, retain CMS integration and existing routes |
| CMS | Existing Sanity integration (unchanged) | Authoritative managed content; read-only for this task |
| Styling | Tailwind CSS + CSS variables + targeted CSS | Match precise tokens and responsive layouts |
| Illustrations | Inline SVG components | Editable geometry, reusable rig, crisp rendering |
| Motion | GSAP, `@gsap/react`, optional ScrollTrigger/Flip plugins | Timelines, lifecycle, scroll sync and destination placement |
| Geometry | Pure TypeScript vector math and two-bone IK | Fixed-length arms and testable deterministic poses |
| UI state | React state; optional Zustand | Navigation and shared UI only; refs for frame-level state |
| Tests | Vitest, Playwright | Math/state tests and actual browser behavior |
| Deployment | Existing frontend build/deployment setup | Preserve Vercel settings if present; deploy only on approval |

**Dependency policy:** Inspect the repo first. No new scaffold, framework/router migration, wholesale language conversion or major dependency upgrade without approval. Use the existing lockfile/package manager and compatible pinned/resolved versions. No need for Rive, Three.js, a physics library or a second animation framework. Use GSAP for complex choreography; port already-correct native math as pure functions. Do not mechanically rewrite working calculations just to use a library.

## 4. Visual specification

### Tokens

| Token | Value / guidance |
| --- | --- |
| `--paper` | `#F5F3EA` (all full-page backgrounds) |
| `--ink` | `#181818` |
| `--orange` | `#FF5C35` |
| `--green` | `#DCE8B6` |
| `--lavender` | `#CFC3F5` |
| `--peach` | `#FFBDA5` |
| `--courier` | `#A89CE2` |
| `--honey` | `#F4D99A` |
| `--chair` | Preserve blue reference SVG colors (`#426E89`, `#527F9A`, etc.) |
| Guide shading | `#FF9D7C` highlight, dark outline, cream face and shoes |
| Typography | Reference uses Arial/Helvetica/sans-serif, bold tight display headings and monospace labels; match before considering any font change |
| Dividers | Thin low-opacity ink; dashed ground line |

Keep the desktop header fixed relative to the stage. Main composition uses generous margins, oversized headings and one accent circle with thin intersecting orbit lines. The reference uses approximately 8% side margins for content; desktop guide anchors 77% and 23% of stage width. Preserve circle colors by scene: lavender, green, peach, lavender. The contact chair is a new prop within the last circle, not a different visual theme.

### Scene matrix

| Index | Scene | Text side | Robot side | Accent |
| --- | --- | --- | --- | --- |
| 0 | Home: May she codes. | Left | Right | Lavender |
| 1 | Work: Things I've built. | Right | Left | Green |
| 2 | About: Always curious. | Left | Right | Peach |
| 3 | Contact: final coffee scene | Right | Left | Lavender |

Use existing site contact copy/links and the reference visual hierarchy; obtain owner confirmation for missing destinations. Do not invent an email address or social URLs. Use “May Aung” as the header wordmark across scenes and case studies. Keep Home / Work / About / Contact in the scene header and leave the bottom of the stage clear. Preserve all actual current project records and details; the HTML copy is illustrative only.

Owner adjustments, 2026-12-14. Place the guide's speech bubble just above its antenna. Keep the About scene scrollable with hidden scrollbar tracks and reveal the full About & experience section through “More about me.” Preserve the existing `#journey` deep link.

Mobile: stack content and illustration with no overlap, maintain alternating visual cues where practical, preserve accessible controls and text readability. On short screens, allow content to scroll normally rather than clipping it. Do not enforce desktop geometry on mobile.

## 5. Architecture and file boundaries

Use this as a proposed **frontend-only** component layout, adapt to the actual router and existing directory structure without unnecessary moves. The example `app/` layout is applicable only if already using App Router. Keep all existing Sanity/Studio paths intact:

```text
src/
  app/
    layout.tsx
    page.tsx
    globals.css
    projects/[slug]/page.tsx
  components/
    journey/
      Journey.tsx
      JourneyStage.tsx
      JourneyNavigation.tsx
      AccentCircle.tsx
    characters/
      Robot.tsx
      RobotRig.tsx
      RobotFace.tsx
      RobotLimbs.tsx
    scenes/
      HomeScene.tsx
      WorkScene.tsx
      AboutScene.tsx
      ContactScene.tsx
      ProjectDetailScene.tsx
    props/
      Chair.tsx
      CoffeeTable.tsx
      CoffeeCup.tsx
      ParcelTray.tsx
      TechPill.tsx
  animation/
    journeyController.ts
    robotController.ts
    pose.ts
    math.ts
    kinematics.ts
    sequences/
      delivery.ts
      coffee.ts
      wave.ts
      jumpTurn.ts
  hooks/
    useJourney.ts
    useReducedMotion.ts
  content/              # optional frontend view-model adapters; reuse existing Sanity reads
    projectViewModel.ts
    profileViewModel.ts
  types/
    journey.ts
    robot.ts
    project.ts
  stores/               # only if genuinely shared UI state requires it
    journeyStore.ts
 tests/
   unit/
   e2e/
```

### Ownership model

- **Content layer:** Existing Sanity fetch/query results and existing static content, optionally mapped into typed frontend view models. No hardcoded replacement CMS records. Semantic headings, paragraphs, links and tech list are normal HTML, not drawn into SVG.
- **View:** React renders scenes and refs; CSS handles layout. The interactive boundary owns browser-dependent behavior.
- **Scroll driver:** Sole source of truth for continuous progress. No second independent scroll controller.
- **Robot engine:** Maps continuous path distance, direction and pose parameters to SVG geometry. Does not own navigation or project data.
- **Sequence engine:** Cancellable GSAP timelines for delivery, wave, jump-turn and coffee. A single owner writes any specific animated property at a time.
- **Navigation:** Home/work/about/contact index, project slug, focus and browser history. Deep links render without requiring the guide to walk through previous scenes.
- **UI state:** Low-frequency selected scene, project, reduced-motion preference, current interaction phase. Frame data lives in refs or controllers.

Suggested contracts (names illustrative):

```ts
type SceneIndex = 0 | 1 | 2 | 3;
type Direction = -1 | 1;
type Facing = 'left' | 'right' | 'front';
type Locomotion = 'idle' | 'walking' | 'jumpTurning' | 'arriving' | 'seated';
type Gesture = 'none' | 'wave' | 'carry' | 'shake' | 'reach' | 'hold' | 'wink';
interface Vec2 { x: number; y: number }
interface JourneyFrame {
  progress: number; // scene units 0..3, not percent
  direction: Direction;
  velocity: number;
  pathDistance: number;
  settled: boolean;
}
// Illustrative frontend view model, NOT a Sanity schema or query contract.
interface Project {
  slug: string;
  title: string;
  category: string;
  description: string;
  details: string;
  stack: string[];
  accent: string;
}
```

Locomotion and gesture are separate so sitting and holding/winking can coexist. Route state and animation state must not become competing sources of truth.

## 6. Milestone M0 — Repository discovery and baseline

1. Inspect Git status, package manager, routes, scripts, existing components and source assets. Inventory all existing functionality and complete the Sanity protected-boundary and read-only baseline audit in §2A. Identify existing resume/blog/Studio routes if present.
2. Record actual environment and baseline commands in `progress.md`. Open reference locally and capture approved interaction checkpoints.
3. Establish reproducible setup and tests using current framework and tooling. Do not scaffold or migrate. Propose compatible `gsap @gsap/react` if React is present, optional Zustand only if needed, and test dependencies if missing; keep M0 discovery-first, defer feature dependencies to implementation unless approved. Reuse existing tests first.
4. Create script equivalents for `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e` using the existing tooling. For fresh setup, `tsc --noEmit` is a reasonable typecheck command; use ESLint CLI as appropriate for installed Next.js version.
5. Configure browser test installation and fixtures. Record any environmental blockers rather than bypassing protections.

**Acceptance:** Existing changes intact; baseline runnable or blockers documented; reference verified and screenshots saved; current CMS read paths, protected files, actual routes/features, content contract and architecture decisions documented. No remote writes, backend edits or feature redesign. Stop after M0 for owner review.

## 7. Milestone M1 — Static visual parity

Implement shell and all four static compositions before adding motion. Use CSS variables for colors, semantic HTML and responsive scene layouts. Render a placeholder-free guide at each anchor using the actual SVG paths. Build the header, accent circle, project buttons and static project detail layout. Render all actual current projects using the existing data flow and frontend-only presentation mapping. Preserve existing non-project content and routes. Do not change the contact page's overall typography or content hierarchy.

**Acceptance:** At 1440×900 and 390×844, all text readable, no unintended horizontal overflow, no collisions, same background and circle colors, robot/text sides alternate as specified, project detail is full-screen; existing CMS-backed content and direct routes remain usable. Side-by-side screenshots reviewed against reference.

**Human gate G1:** Owner approves static layout and mascot proportions before advancing into motion work. Present screenshots and any deviations; pause implementation after the milestone until approved.

## 8. Milestone M2 — Reusable SVG rig and geometry

Port the existing robot paths rather than generating replacement artwork. Use an SVG coordinate system equivalent to `viewBox="0 0 200 205"` for guide poses. Preserve front view, actual side profile, thin stick limbs and small features. Parameterize body palette for orange guide and lavender courier. Use explicit named pivot points for shoulders, hips, torso and antenna; use stable IDs or refs to avoid collisions when two robots coexist.

Implement pure pose/math functions for clamping, interpolation, path wrapping, direction hysteresis, walking phase and two-bone IK. Define local character vs stage vs DOM coordinate transforms; use SVG CTM or tested coordinate conversions where necessary.

- Right walk uses right-facing profile; left walk mirrors the profile, not the front face. Keep grounded feet and arm/leg opposition.
- Walk cycle phase is proportional to distance traveled in the unwrapped coordinate system. At zero travel, no accumulating walk phase. A jump uses a separate vertical offset, not a change in path progress.
- Idle front view blinks and can wave; no accidental restart of the wave every frame. Prefer one-shot gesture completion events.
- Support seated pose with bent legs and fixed-length arm IK for contact; courier holding pose uses both arms and tray.

**Acceptance:** Unit tests cover direction, phase, wrap, finite values, IK segment lengths and unreachable targets. Isolated rig can demonstrate all required poses at different sizes; palette changes do not alter geometry. No per-frame React render loop.

## 9. Milestone M3 — Scroll journey and scene transitions

### Input and progress model

Use one normalized source of scroll truth. The reference uses a scroll container with `400%` runway and a sticky viewport stage; `progress = clamp(scrollTop / viewportHeight, 0, 3)`. This is the safest baseline. Either retain this native sticky approach with a single GSAP-driven controller, or use ScrollTrigger pinning/scrubbing with equivalent behavior. **Do not combine sticky runway and competing ScrollTrigger pin/scroll/snap writers.** Record which model was selected.

Wheel/trackpad: use dominant axis; normalize deltaMode when handling custom wheel. Avoid intercepting ctrl+wheel/zoom and scroll in detail content or native controls. Touch: native vertical scroll with horizontal swipe support if needed; avoid duplicate movement. Keyboard: left/up previous, right/down next (or small scrub increments matching reference), Home/End destinations, PageUp/PageDown. Preserve native typing and scrolling in focused inputs. Header navigation buttons move directly to destinations and remain interruptible.

### Horizontal movement and wrapping

The guide leaves through the screen edge nearest its current circle and enters from the edge nearest its destination. For the first half of each transition, interpolate between the current anchor and its nearest offscreen point. At the midpoint, switch to the opposite offscreen point and interpolate to the destination anchor for the second half. The anchors remain `[0.77, 0.23, 0.77, 0.23]`. The offscreen points are `-m` and `1+m`, where `m` covers half the guide’s width plus padding as a fraction of the viewport.

Reverse travel retraces the same path. Walking direction follows the horizontal route, which alternates with the circle placement. For gait, count the distance along the visible and offscreen walking segments without including the midpoint switch. Test endpoints, both directions, and reversals near the offscreen handoff.

Map scene content opacity/translation to distance from its scene index, using the reference's smoothstep window as baseline (about 0.64 scene units). Keep background constant, and reveal the new layout as the guide enters. At intermediate progress, only settled scene controls should be actionable, without hiding content from assistive tech permanently. Provide standard navigation alternative.

### Scrub and settle

- While input is active, the guide follows vertical progress. The wheel controller normalizes and softens incoming deltas and limits each continuous burst to the adjacent circle. Touch tracks the native scroll position directly. Never impose a fixed-duration page jump during ongoing input.
- After 160 ms of inactivity, ease to `ceil(p)` for forward direction or `floor(p)` for reverse direction. A wheel burst settles at the adjacent circle it was traveling toward. Touch holds suspend automatic settling. The Work list, About bio, and full project pages scroll natively.
- Wheel movement follows its accumulated target with frame-rate-independent damping, tuned against the Lenis demo. Blend in the circle target after release so settling continues the same movement. Reserve the root scrollbar gutter throughout the journey and use a transparent scrollbar on the journey itself.
- New input cancels settle immediately. Maintain last meaningful direction with deadband; ignore tiny noise, clamp progress, do not queue stale input. Handle large deltas crossing multiple scenes without mismatched content. If ScrollTrigger snapping is used, configure directional snap and test interruption, not just assume built-in options satisfy every requirement.
- On meaningful reversal, start a small vertical jump (~260 ms in reference), switch the facing at the apex, continue tracking the new scroll progress. Do not freeze horizontal progress or teleport visible robot. Repeated rapid reversals must resolve to the latest intended direction without queueing overlapping jumps.
- On arrival, front-facing idle pose and one wave. Contact arrival instead owns its sit/pickup sequence. Resize preserves normalized progress and recomputes offscreen margins; do not accidentally fire an arrival on resize.

**Acceptance:** Slow, fast, partial scroll, release, opposite direction mid-walk and during settle, header navigation, keyboard, touch, resize all work. When inactive, robot eventually stops only at a destination circle. No ghost robot, visible wrap, vertical page movement on desktop or duplicate event listeners. User can reach all text and controls without waiting on animation.

**Human gate G2:** Owner approves walking speed, gait, direction reversal, scene reveal and circle snapping. Provide a short recording if available or precise steps to reproduce. Do not implement further polish until approved.

## 10. Milestone M4 — Full-screen projects and special delivery

### Content and routing

Use all current projects from their existing Sanity/static sources. Preserve existing canonical project paths and slugs; if there are no detail routes, propose a compatible shareable route before adding it. Support browser back/forward and direct load; render the detail view full-screen, not as a small dialog. Preserve existing rich text, media and metadata. Preserve work scene position when returning from a project opened in Work. Direct project entry must provide an obvious link back to Work. If existing routing requires an overlay implementation, document the decision and ensure history/focus and URL parity. Do not make an inaccessible hidden duplicate of page content.

Work rows use green, lavender, and peach for hover and keyboard focus. The colored row surface expands into a case-study background of the same color. All projects reverses the effect into the corresponding row, restores its place in the list, and focuses it. Existing case-study content fades in place, and the guide begins walking from the left after the expansion. Regular link navigation covers unsupported browsers and reduced motion.

These three examples describe the prototype only; never use their slugs, stacks or descriptions as production data unless already verified in the existing source.

| Example slug (not a route mandate) | Project | Stack (reference only) | Accent |
| --- | --- | --- | --- |
| `tech-talent-pipeline-crm` | Tech Talent Pipeline CRM | React, TypeScript, Tailwind CSS, Node.js, Express, MongoDB | Green |
| `skinalyzer` | Skinalyzer | React Native, Expo, Python, FastAPI, MediaPipe, MobileNetV2 | Lavender |
| `techstars-data-pipelines` | Techstars data pipelines | Python, Pandas, Claude, Gemini, spaCy | Peach |

### Choreography

Left panel: both robots, accent circle, dashed ground and small dialogue. Right panel: category, title, description, detail and tech row. The header shows the wordmark, an All projects link, and the index. The footer provides an All projects link. Replay is available in the delivery scene. On mobile, illustration above readable copy; the tech row wraps without clipping.

| Beat | Reference duration / behavior |
| --- | --- |
| Setup | Courier waits at ~68% of illustration; tray is held at chest/waist in both hands; pastel pills visible on tray; rock side-to-side (~±5°, 550 ms cycle). Guide starts offscreen left. |
| Approach | Guide faces right, walks to ~34% over ~1.45 s, gait linked to approach distance. Courier keeps rocking. |
| Meeting | Stop waiting loop; courier shakes briefly (~220 ms), guide stops, pills detach from actual carried coordinates. |
| Fall + bounce | Each pill follows staggered trajectory to floor, short bounce then travel toward its target; reference flight ~1.05 s per pill with 105 ms stagger. |
| Assemble | Land in matching real HTML slot under project copy, preserving stack order and palette. One visible pill per technology at completion. |
| Finish | Tray empty/removed as in reference; both turn front, wave, status “Delivered ✓”. |

Use measured source/target DOM bounds in the same coordinate space. Reserve final slot geometry before flight. Use GSAP timeline/keyframes and optionally Flip for final placement; explicit fall/bounce motion still required. Animate transforms on temporary visual duplicates, not layout recalculation per frame. Decorative carried/flying pills are aria-hidden; expose semantic stack text from the start (including reduced motion), avoid repeated announcements.

### Lifecycle and navigation

Replay cancels the previous delivery before starting cleanly. Escape/back and route changes cancel pending animations, remove temporary pills, reset transforms and restore logical focus. Resize while flying: either recompute geometry safely or finish to correct targets, never leave floating duplicates. No race where a previous project's pill lands in a new project. Reduced motion: display delivered state immediately.

**Acceptance:** All existing project stacks match their actual source (including variable/empty stacks); guide left/courier right; tray is supported in front, not on head; courier shakes until meeting; pills release only after guide arrives; correct measured targets; no duplicate/missing pills after replay or switching projects. Direct links, back navigation, and keyboard controls work. Browser tests cover interruption and reduced motion.

**Human gate G3:** Owner approves character meeting, hand-held tray pose and delivery trajectory before moving to the final contact interaction.

## 11. Milestone M5 — Contact: coffee break

Keep the same lavender circle and cream page, right-aligned content area and orange guide. Original blue chair with wooden legs and a small round wood table; **no cloth/blanket**. Reuse reference SVG furniture paths (`viewBox="0 0 340 241"`) and adjust only if needed for alignment. Table remains close enough for a natural reach.

### Choreography (arrival-relative)

| Time | Beat |
| --- | --- |
| Before arrival | Chair and table appear with the Contact scene while the guide is still walking. The cup rests upright on the table with its handle on the left. |
| 0–255 ms | On settled arrival, the guide faces forward and stands on the floor in front of the chair. |
| 255–850 ms | Guide hops onto the chair. Match the body position and scale across the handoff to the seated pose. |
| 850–1000 ms | Bent stick legs settle onto seat, with body upright and arm at rest. |
| 1000–1700 ms | Lean upper body toward the table by about 24°. The face and resting arm follow the torso, the legs follow the moving hips with shoes planted, and the reaching shoulder follows the torso while the elbow bends. |
| 1700–1850 ms | Hand grasps left-facing cup handle. Mug stays upright. |
| 1850–2650 ms | Cup rises with hand, body returns upright, elbow bends; grip maintained exactly. |
| 2800–3270 ms | One eye winks, then returns to normal; hold cup and subtle steam. No obligatory sip loop; latest reference ends holding cup. |

Reference values are a starting point for parity, not hardcoded screen pixel values. The prototype places cup center at `(228,141)` with grip offset 23 SVG units; held cup near `(201,116)`; 24-unit upper and lower arm segments. Preserve orientation (handle toward robot) and use same coordinate system to calculate shoulder and hand.

### IK implementation

Calculate shoulder after torso pivot rotation; transform into scene coordinates. For target `H`, shoulder `S`, upper/lower segment lengths `L1`,`L2`, let `d = |H-S|`. Clamp effective reach into `[|L1-L2|+eps, L1+L2-eps]`, handle coincident points with stable fallback, and compute elbow:

```text
u = normalize(H-S)
a = (L1² - L2² + d²) / (2d)
h = sqrt(max(0, L1² - a²))
E = S + a*u + h*perpendicular(u)  // choose downward elbow branch
```

The solved wrist is `S+d*u`. Ensure planned mug grip is reachable across the entire lean/return trajectory; clamping should not cause a detached cup. Once grabbed, mug transform derives from solved wrist + handle offset, not an independent timeline. Preserve upright cup rotation. Test lengths and handle coincidence numerically. Avoid arms penetrating chair or face. Use named pivots, no magic DOM offsets.

### Lifecycle

Only start once after the guide reaches final anchor and no jump-turn or scroll settle is ongoing. If visitor reverses/leaves at any beat, cancel and reset cup to tabletop, restore walking guide without duplicates and allow replay on reentry. For reduced motion, immediately show seated upright holding cup, without jump/wink motion. Ensure decorative scene is hidden from screen readers, contact information stays accessible.

**Acceptance:** Chair/table fit the circle on desktop/mobile, no blanket; jump lands on chair; cup handle faces robot; hand is attached to handle before and after lift; both arm segments maintain constant lengths (numerical tolerance), torso leans then returns; wink occurs only after upright; no duplicate robot or cup; repeat and reverse navigation reset correctly.

**Human gate G4:** Owner reviews coffee pose, arm length, cup direction, furniture and wink. Do not change aesthetic while fixing motion bugs.

## 12. Milestone M6 — Accessibility, responsive polish and SEO

- Keyboard-accessible navigation, focus-visible states, logical tab order, skip/direct access to projects and contact. Focus destination heading when navigation is explicit; preserve focus on return. Do not steal focus on passive scroll. Ensure inactive scenes cannot receive focus; implement accessible static content or equivalent standard layout.
- Respect `prefers-reduced-motion`, including changes during a session; bypass continuous movement and delivery/coffee animations where appropriate. Keep all content and controls available with animation disabled or failed. Avoid mandatory motion to read content; support browser zoom and short viewports.
- Test widths 320, 390, 768, 1024, 1440 and short desktop/landscape heights. No overlap, clipping, inaccessible controls or unexpected horizontal scrollbar. Project details must scroll independently without moving the guide.
- Semantic page headings, project metadata, Open Graph and canonical URLs once actual domain known. Preserve existing project/blog/Studio routes and SEO; no invented contact information, resume URLs or analytics. Provide a useful no-JS/static fallback (or equivalent direct content routes) and verify it.
- Performance: use SVG, transforms, opacity and targeted client boundaries. Avoid per-frame layout reads and unnecessary render churn. Pause nonessential animations when document hidden; clean up on unmount. Check browser console, profile movement on typical laptop/mobile, and run Lighthouse against production build when available. Suggested targets (not guarantees): LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms in appropriate test/field context; record conditions and actual results.

**Acceptance:** All user tasks accessible with keyboard and reduced motion; mobile screenshots pass visual review; no console errors, layout regressions or animation leaks; production metadata/content accessible. Document any deviations with owner approval.

## 13. Milestone M7 — Verification, release preparation and handoff

### Test matrix

| Area | Minimum coverage |
| --- | --- |
| Unit: journey | Clamp; all integer anchors; offscreen wrap continuity; signed travel/phase; directional settle; reversal deadband; resize invariance |
| Unit: rig | Finite geometry; mirror direction; elbow segment lengths; reachable/unreachable/coincident IK; grip invariant |
| Unit: sequence | Cancellation token/ownership; arrival only once; replay/reset; reduced-motion final state |
| E2E: navigation | Slow and fast wheel input, forward and backward travel, jump-turn, header buttons, keyboard, mobile touch, resize, all destinations |
| E2E: projects | All existing routes (representative automated coverage and content parity audit); delivery completes and pills match stack; replay mid-flight; switch project mid-flight; return restores work; direct URL; browser history |
| E2E: contact | Arrival; jump; lean; pickup; upright; wink; leave mid-pickup; return; reduced-motion state; desktop/mobile |
| CMS regression | Existing queries/types/client unchanged; fixture parity, real read-only smoke when authorized, all content retained, rich text/images, missing/empty fields, blog/Studio routes if present, no CMS writes |
| Visual | Reference checkpoints, home/work/about/contact, project wait/flight/end, coffee lean/wink; screenshot differences reviewed, not blindly accepted |
| Reliability | No JS errors, cleanup under repeated navigation/Strict Mode, no hidden focused elements, no duplicate pills/robots, valid build |

Use stable `data-testid`/data-state hooks for behavioral assertions (e.g., `data-facing`, `data-progress`, `data-phase`, `data-settled`). Prefer waiting on observable state rather than arbitrary sleeps. For deterministic screenshots, expose a test-only timeline seek mechanism or use animation checkpoints; do not ship a production debug UI without approval. Verify motion quality manually because screenshots cannot prove choreography.

### Commands

Use actual repo scripts/package manager. Proposed npm equivalents:

```sh
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

Run a production-mode smoke test. Record exact commands, exit codes, browser/viewport and any failures. Never claim tests or deployment succeeded without actual evidence.

### Final deliverables

Working source + lockfile; tests; README with setup, architecture, animation controls, adding projects, troubleshooting and deployment steps; updated `progress.md`; reviewed screenshots/recordings and known limitations. Use existing environment setup without exposing secrets; record missing access as a blocker. Include protected-path diff audit, content/route parity report and frontend rollback steps. Do not deploy the frontend or Studio until owner explicitly approves the relevant action; Studio deployment is outside this task.

**Human gate G5:** Owner approves final visual/behavioral parity, content/links and deployment target. Production deployment is a separate explicitly authorized task.

## 14. Risks and mitigation

| Risk | Mitigation |
| --- | --- |
| Scroll and animations fight | One scroll driver, explicit ownership, cancel on input |
| Wrap visibly teleports | Derive margin from actual rig width; use unwrapped path distance |
| Character limbs stretch | Fixed-length IK; reachable trajectory; numeric tests |
| Pills land in wrong spots | Common coordinate space, measured slots, cancellation and resize handling |
| Two guides visible during seat handoff | Single logical actor; matched transform and atomic pose transfer |
| Agent changes design | Immutable reference, milestone screenshot review, no redesign rule |
| Content blocked by motion | Direct navigation/routes and reduced-motion/static fallback |
| Existing live site overwritten | Inspect repo, preserve changes, no deploy/push without permission |
| Sanity contract or content regression | Protected-path baseline/diff, existing read layer, fixture and read-only smoke checks, no schema/data/config writes |
| Prototype samples replace real projects | Actual content is authoritative; dynamic stack animation and full collection coverage |

## 15. Reference documentation

- [Next.js](https://nextjs.org/docs)
- [GSAP](https://gsap.com/docs/v3/), [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [Flip](https://gsap.com/docs/v3/Plugins/Flip/)
- [MDN SVG](https://developer.mozilla.org/en-US/docs/Web/SVG)
- [Vitest](https://vitest.dev/guide/), [Playwright](https://playwright.dev/docs/intro)
- [Codex repository workflow guidance](https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex)

Treat these as implementation references; check version compatibility against the actual repository.

## 16. About notebook — owner-directed redesign

- Replace the About scene and its below-stage disclosure with a cream, two-page notebook that becomes a single page on narrow screens. Keep Story, Work, and Study bookmarks and the existing portfolio navigation available. Route the legacy About fragments into the notebook.
- Adapt the existing published experience and education projection on the server. Use the owner's Story copy and named entries, retain published achievement text and metrics, and keep owner-supplied fallback fields separate. Derive numbering from the resulting entries.
- Rotate a two-sided paper leaf at the spine with a brief corner bend and moving shadow. Keep the layout stationary, serialize turns, announce the committed entry, and restore it in the tab session. Handle reduced motion and deliberate swipes within the notebook.
- Keep the portfolio scroll runway and walking path. Hand off the existing rig to a seated reading pose on arrival and back to the same walking actor on exit. Scope the page and motion styles to About.
- Verify page turns, bookmarks, keyboard, swipe, overflowing copy, return state, and scroll exit at desktop, tablet, and mobile sizes. Run lint, unit and browser suites, and a production build, and compare the protected Sanity diff to its baseline.

### Desktop paper curl refinement

- Use the supplied turning-page image as the motion reference. Roll the lower-right corner into a diagonal curl while the bound edge stays at the spine. Bend the page and its print together, reveal the reverse face and the next entry, and move the shadow with the page.
- Use a short-lived set of 3D paper strips with geometry tested separately from React. Play the same motion in reverse for Previous. Retain the existing compact turn on mobile.

### Closed cover and paired pages

- Open from a centered, closed cover with Story, Work, and Study selections. Pair entries within each chapter, adding an illustrated spare page only for odd counts. Keep the companion pose for each chapter.
- Use the owner's Illustrator doodles on spare pages, compact handwritten reading typography, a slightly smaller physical spread, and a quicker, lower-lift page turn with the destination left page printed on its reverse.

### Physical paper stack and fan

- Keep the cover with the first written page on its inside, every printed leaf, and the rear support mounted in a shared binding coordinate system. Opening the first chapter reaches its first spread directly. The settled spread preserves the existing dimensions and printed layout.
- Use one elapsed-time controller for the cover and independently staggered, curved sheets. Recompute the left and right stack thickness as sheets land, center the binding as the cover opens, and reverse the exact schedule for closing or backward navigation.
- During a multi-chapter jump, turn every intervening leaf in sequence with overlapping timings and individual shadows. The next printed face is already part of the physical stack. Preserve direct access and reduced motion.
- Keep previous and next arrows with matching interactive bottom corners. On the final spread, replace the next arrow with Close book and run the reverse physical fan to the closed cover.
