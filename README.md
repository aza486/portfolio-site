# Portfolio Website

> Personal portfolio website combining media design, UI/UX and frontend development.

## About

This is my personal portfolio website, created to showcase selected projects, my design background and my growing focus on frontend development.

The project was designed and developed from scratch, from the initial wireframes and visual concept to the final React implementation.

## Tech Stack

* **React** – UI development
* **TypeScript** – type-safe development
* **Vite** – development & build tooling
* **CSS** – styling & responsive layouts
* **Git / GitHub** – version control
* **Adobe XD** – design & prototyping

## My Process

The project follows an iterative workflow:

1. **Concept** – defining the structure, visual direction and user experience
2. **Wireframing** – planning layouts and interactions for desktop and mobile
3. **Development** – translating the designs into reusable React components
4. **Testing & Debugging** – identifying and solving technical and UI issues
5. **Iteration** – continuously improving the design, code and user experience

I deliberately separated the interface into reusable components and used TypeScript to keep the project structured and maintainable.

## What I Learned

This project helped me strengthen my understanding of:

* React components, props and state
* TypeScript and typed component interfaces
* Component architecture and data flow
* Responsive design
* Debugging React and TypeScript applications
* Git and GitHub workflows

Most importantly, I learned to approach frontend development not just from a visual perspective, but also from a structural and technical one.

## 🤖 AI Transparency

AI tools were used during development as an **assistant and learning tool**.

I used AI primarily for:

* Explaining concepts and error messages
* Debugging
* Exploring implementation approaches
* Reviewing and improving code

The **concept, visual design, architecture, implementation decisions, testing and final result remain my responsibility**.

AI-generated suggestions were reviewed, adapted and tested rather than being used blindly.

I believe AI is most valuable when it helps me understand a problem and learn from it, not when it replaces the development process.

## Status

🚧 **Work in progress**

The portfolio will continue to evolve as I expand my frontend skills and add new projects.

---

### Author

**Daniel Podjapolski**

Media Design · UI/UX · Frontend Development

## Desktop project carousel

The project sidebar now wraps the existing `ProjectCard` in a desktop-only vertical
3D carousel at the existing breakpoint (`min-width: 1001px`). Mobile components,
project contents, and other page sections are unchanged.

Changed files:

- `src/components/home/ProjectSidebar.tsx`: integration in the existing sidebar.
- `src/components/home/DesktopProjectCarousel.tsx`: occurrence-based infinite loop,
  wheel gesture accumulation, pointer dragging, click suppression, keyboard control,
  seven-second autoplay, pause control, visibility/focus/hover pauses, and cleanup.
- `src/components/home/DesktopProjectCarousel.css`: measured layout, X-axis perspective,
  border-only metallic gradients, fixed interaction hint, focus and motion preferences.
- `src/components/home/carouselMath.ts`: project wrapping, symmetric poses, drag snapping,
  and the 800ms cubic-bezier easing calculation.
- `tests/carousel.test.mjs` and `package.json`: focused tests and `test:carousel` command.

Existing card components also provide invisible, inert measurement slots, so sizing
and flexible spacing follow the original layout. Seven bounded DOM occurrences cover
three visible slots and the entering/exiting cards, independent of project count.
Only visible occurrences are interactive or exposed to assistive technology. With
fewer than three projects, each project appears once without automatic rotation.
Add future projects only to `src/data/projects.ts` in the desired order; no placeholder
projects have been added. Reduced motion disables autoplay and animated snapping.

Validation (2026-11-30):

- `npm run build`: passed (TypeScript and Vite production build).
- `npm run test:carousel`: five tests passed, covering loop seams in both directions
  for 3/4/7/19 projects, symmetric poses, fades, drag/flick/cancel snapping, and easing.
- Targeted ESLint for the changed TypeScript files: passed.
- Full `npm run lint`: four existing errors outside this change, in `App.tsx`
  (`react-hooks/immutability`), `ProfileImage.tsx` (two `set-state-in-effect` errors),
  and `PortfolioView.tsx` (`set-state-in-effect`).
- Browser verification was attempted but the browser access host was unavailable.
  Visual layout, hover reflections, real wheel/trackpad and drag behavior, responsive
  switching, timing, and browser-console checks still require interactive verification.

## Cursor-reactive desktop headings

`src/hooks/useHeadingShine.ts` controls only the HomeView name, the two hero text
spans, and the About, Techstack and Projects headings. It waits for their existing
reveal animations; both hero spans must finish before the headline can reflect.
`HomeView.tsx` provides the scoped root. No shared heading markup, layout, mobile
components or existing animation timings are changed.

Tune the desktop parameters in `src/styles/headingShine.css`:

| Variable | Default | Meaning |
| --- | --- | --- |
| `--heading-shine-radius` | `150` | Activation distance outside actual text, in pixels |
| `--heading-shine-strength` | `.45` | Maximum reflection opacity, from 0 to 1 |
| `--heading-shine-width` | `180px` | Horizontal radius of the elliptical light |
| `--heading-shine-height` | `70px` | Vertical radius of the elliptical light |
| `--heading-shine-lag` | `100` | Position interpolation time constant in milliseconds; larger means slower |
| `--heading-shine-fade` | `350` | Full intensity fade duration in milliseconds |

Copper, silver and mint highlights are derived from the established accent/text
colors in the same file. At rest the effect removes its active styling entirely,
restoring the original text color. It uses no text transforms, extra filters,
shadows, duplicate text or background layers outside the letters.

One central mouse-pointer listener drives a shared, on-demand RAF loop without
React state updates. Text fragment geometry is cached and invalidated on resize,
scroll, font loading, and completion of the relevant reveal animations. Unrelated
portrait animations do not invalidate the cache. Interpolation converges exactly,
so a stationary pointer does not keep the loop running. Window exit fades the
reflection; blur and tab hiding clear it immediately. Reduced motion, coarse
pointers and mobile disable the effect, with listener/frame cleanup on unmount.

Validation: production build and all 12 tests passed, including four focused
proximity/interpolation/fade tests in `tests/headingShine.test.mjs`. Targeted ESLint
for the hook, math helpers and HomeView passed. Browser access was attempted but
reported `The browser access host is unavailable`; visual browser compatibility
and rendering performance alongside the existing animations remain unverified.
