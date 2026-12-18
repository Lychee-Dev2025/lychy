# Lychy design system

## Brand and layout

The original blue mark and favicon share the same PNG. Preserve the pixels, transparency and aspect ratio. The live wordmark is LYCHY. The cinematic opening spells LYCHEE per the supplied opening copy. The sharing image is a 1200 by 630 render of the site with the actual wordmark and hero.

| Token | Value | Role |
| --- | --- | --- |
| Background | #080E17 | Main canvas |
| Panel | #10223D | Raised navy surfaces |
| Electric blue | #246BFF | Action and glass lighting |
| Mint | #43E6A0 | Availability, highlights, selected controls |
| Primary | #F5F8FF | Headings and actions |
| Muted | #9AADC3 | Supporting copy |

Manrope and DM Sans are local variable fonts. Fluid type, spacing and the 1440px content limit are set in src/index.css. The header compacts as the page scrolls. Tablets and phones use an anchored disclosure menu. The 760px layout stacks copy, actions and art. Large screens use a 53/47 composition. The six line drawings and exploded process diagram are original inline SVGs.

## Motion and interaction map

| Interaction | Location and implementation |
| --- | --- |
| Toggle squash | A spring switch remembers motion preferences locally. The OS reduction setting takes priority. |
| Hold to confirm | After a conversation, hold the clear control for one second then release inside. Early release, blur and pointer exit cancel. Space and Enter also work. |
| Magnetic button | Mouse-only damped displacement on navigation links and primary actions |
| Tap pill glide | One measured, spring-driven highlight follows the active anchor and resizes with the text. |
| Skeleton handoff | Project previews reserve space and show a delayed shimmer until loaded. |
| Button to progress | Web3Forms submission switches to pending, then success or retry. A busy guard prevents duplicates. |
| Origin aware menu | Search and mobile navigation expand from measured trigger centers. Escape restores focus. |
| Search expand | Search the existing catalog or sections by keyboard or pointer. Ctrl/Cmd K also opens the panel. |
| Velocity tilt | Cards combine pointer position and speed with springs and a five-degree limit. |
| Liquid heart | A clipped fill, particles and a rebound mark local favorites. The Saved filter shows them, with no public counts. |

The first opening takes about 2.87s on desktop. Phones and lower powered devices use a shorter version with fewer shards. Returning visitors see the reveal. Scrolling, the visible skip control and keyboard dismissal remove the intro. Direct links, reduced motion and non-scripted browsing bypass the effect. There is no audio.

The sphere is an analytic WebGL 2 surface with refraction, curved light sheets, specular highlights and atmospheric particles. The static WebP is rendered from the same shader. Mouse movement starts the worker on supporting browsers. The buffer is capped at 896px and 1.45 DPR. Rendering stops at rest, offscreen and while hidden. Touch phones, reduced motion and unavailable graphics contexts use the poster.

## Design research and choices

- [React with TypeScript](https://react.dev/learn/typescript), [React effect cleanup](https://react.dev/reference/react/useEffect) and [TypeScript JSX](https://www.typescriptlang.org/docs/handbook/jsx.html) informed the component boundaries, hydration, worker and observer cleanup.
- [Motion scroll tracking](https://motion.dev/docs/react-use-scroll), [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) and [Lenis](https://github.com/darkroomengineering/lenis) were compared. Native scrolling with Motion covers the timeline, progress line, sticky positioning and browser history.
- [Web Animations](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API), [CSS transforms](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform), [responsive sizing](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/clamp) and [Tailwind breakpoints](https://tailwindcss.com/docs/responsive-design) informed the CSS approach. Keeping the existing local CSS build avoids a runtime styling dependency.
- [R3F scaling](https://r3f.docs.pmnd.rs/advanced/scaling-performance), [Drei adaptive DPR](https://drei.docs.pmnd.rs/performances/adaptive-dpr), [Three.js buffer sizing](https://threejs.org/manual/pages/responsive.html) and [WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) informed the demand-driven single draw call and resolution cap.
- [WAI dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [Motion accessibility](https://motion.dev/docs/react-accessibility) and [animation preferences](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) guided keyboard and motion handling.
- [Codrops](https://tympanus.net/codrops/2025/03/05/case-study-stefan-vitasovic-portfolio-2025/), [Awwwards performance guidance](https://www.awwwards.com/brainfood-mobile-performance-vol3.pdf), [Linear](https://linear.app/) and [Vercel](https://vercel.com/) served as motion, navigation and hierarchy references. The artwork and implementation are specific to Lychy.
