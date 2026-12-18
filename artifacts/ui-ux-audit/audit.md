# MaySheCodes UI and UX audit

Reviewed December 14, 2026 with Uizze UI Taste. The primary visitor path was Home → Work → case study → return, followed by About and Contact. The approved cream canvas, oversized typography, alternating circles, and orange guide make the site recognizable. On desktop and standard mobile, the scene controls and guide give the portfolio a clear rhythm. The most important improvements are fitting real content into short screens, making navigation predictable, and keeping the project animation clear of the text.

## Priority findings

### P1 · Project rows and primary actions are obscured on small screens

- **320×568 Work.** The speech bubble and orbit cover part of the second project row. A hit test over the left side of that row returned the decorative orbit, while the right side reached the link. The down arrow did reveal the final project, but visitors first have to recognize that it scrolls the list. Give the artwork a separate vertical band at this size and make the orbit ignore pointer input. Keep every project row clear from its first line through its link. [Narrow Work](narrow-work.png) · [After using the arrow](narrow-work-more-projects.png) · [Scene CSS](../../src/styles/robot-portfolio.css#L40)
- **667×375 Home and Contact.** Both copy panels are only about 95 px tall. Headings are cut mid-word and both primary actions start outside the visible panel. A swipe on the Contact text advanced the inner scroll by 100 px and the CTA was still partly clipped. The chair also overlaps the footer instruction. Short-height layouts should give the copy room to flow and move or scale the illustration as a unit. Keep the primary action visible and tappable in the first view at this size. [Landscape Home](landscape-home.png) · [Landscape Contact after swiping](landscape-contact-text-swipe.png) · [Responsive CSS](../../src/styles/robot-portfolio.css#L56)

### P1 · Navigation and project metadata have low contrast

Chromium rendered inactive navigation at `#888888` and Work category labels at `#777777` on `#F5F3EA`. The measured combinations are **3.19:1** and **4.03:1** respectively, below the WCAG 2.2 AA minimum of 4.5:1 for text at these sizes. Darken secondary text within the existing warm palette. For example, `#666666` reaches 5.17:1 on this cream. Keep the orange for the guide and accents. [Desktop Work](desktop-work.png) · [Navigation color](../../src/styles/robot-portfolio.css#L26) · [Project label color](../../src/styles/robot-portfolio.css#L54) · [W3C contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

### P2 · Returning from a case study loses the visitor’s place

I opened Eviday from Work and used browser Back. The journey returned to Home at scroll position 0. On a separate narrow-screen run, **All projects** correctly returned to Work, but reset its inner list to the top after I opened the last project. Persist the active scene and, where relevant, the list position and originating link when entering a case study. Restore that context on both return paths. [Work links](../../src/components/RobotPortfolio.js#L47) · [Case study return link](../../src/app/work/%5Bslug%5D/page.js#L38) · [Recorded return states](targeted-observations.json)

### P2 · The delivery animation drifts away from the project story

At 1440×900, the guide begins around **906 px** down on Eviday and **911 px** on the Sugarcane Dashboard. The approved prototype puts the delivery and story together in the opening view. On 390×844 Eviday, the title begins at **467 px**, after the illustration and its replay control. The cargo cuts through the illustration captions, and scrolling during delivery places the fixed-position pills over the paragraph being read. The technology list itself remains available and shows all nine tools after delivery.

Top-align the delivery beside the case-study lead on wide screens. On mobile, bring the title and summary forward, then contain the courier and pills within the illustration while preserving the full tech list in reading order. Let scrolling or resizing finish or re-anchor an active delivery. Keep keyboard focus on Replay when restarting it. Activation moved focus to `BODY` in Chromium, and the button remains visible under reduced motion even though activating it launches no delivery. [Approved desktop delivery](../m0/desktop-delivery-carry.png) · [Current desktop opening](desktop-project-start.png) · [Mobile cargo](mobile-project-top.png) · [Pills over the story](mobile-project-during-scroll.png) · [Delivery component](../../src/components/ProjectDelivery.js#L12)

### P2 · Scene state and arrow labels need clearer feedback

Keyboard Enter opens Work and the active underline is visible. Focus stays on Work, and Tab goes to About next. The Chromium accessibility tree exposes Work as a plain button without a current or pressed state, and the scrubber exposes the numeric value `1` without the scene name. The same unlabeled down arrow on Work scrolls more projects at 320 px and opens About when all rows fit. Contact still says “Scroll to next circle” with its Next button disabled.

Expose the current scene programmatically, give the scrubber a scene-name value, and label the Work arrow by its current action. Give Contact a clear end-of-journey label. On explicitly choosing a scene, consider moving keyboard focus to its heading so the next Tab reaches its content. [Scene navigation](../../src/components/RobotPortfolio.js#L43) · [Footer controls](../../src/components/RobotPortfolio.js#L54) · [Contact ending](mobile-contact.png)

### P2 · The About teaser ends mid-sentence at narrow widths

At 320×568 the bio shows about **36 px** of a **252 px** scroll region. The scrollbar is hidden and the preview cuts off mid-thought. **More about me** stays visible, opens the full biography and experience, and correctly moves keyboard focus to the expanded section. Use one complete existing sentence as the scene teaser and keep the full biography behind that link. This removes the need to discover a second scroll area to finish a sentence. [Narrow About](narrow-about.png) · [Expanded disclosure](desktop-about-open.png)

## Design direction

Keep the cream-and-orange system, the big headings, the nearest-edge travel, and the coffee scene. The guide already signals movement and gives the experience a distinct voice. The next pass should prioritize readable content and reliable controls within that system. For a smaller editorial opportunity, make the Home CTA name its destination, such as **View selected work →**, and give the existing name visible placement near the role. The current first view identifies the role and location clearly, while the visitor’s name is available in metadata and the JavaScript-disabled view.

Sequence the work as **responsive reachability and contrast → navigation and focus → delivery placement and copy polish**. The JavaScript-disabled fallback is worth preserving because it exposes project links, email, and the résumé. It currently shows the same fallback at `/#about` without the biography or experience.

## Coverage and limits

- Inspected the local Next.js production build with fallback portfolio data. Chromium 158 rendered desktop at 1440×900, tablet at 768×768, portrait mobile at 390×844 and 320×568, and landscape at 667×375. Compared the current composition with the approved prototype and the saved matching-size reference captures.
- Exercised keyboard activation and focus, examined Chromium’s accessibility tree, used emulated touch on the scene navigation and short Contact panel, opened the About disclosure, followed project links, used browser Back and All projects, replayed delivery, and checked reduced-motion Contact and case-study states.
- One local 1.45 s desktop Home-to-Contact sample had a **16.7 ms median** and **33.3 ms 95th-percentile** frame interval, with zero observed long tasks. It is a local sample. Real-device performance, field metrics, other browser engines, browser zoom, screen-reader speech, and live Sanity content remain unverified.
- The UI Taste validator checked 45 source and capture files with matching hashes. Its completion check retains the failed states and open findings from this audit.
- [Visual evidence receipt](visual-evidence.json) · [Browser observations](observations.json) · [Targeted observations](targeted-observations.json)
