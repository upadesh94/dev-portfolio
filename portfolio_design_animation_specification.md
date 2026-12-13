# Portfolio Website: Master Design & Animation Specification

This document serves as the complete architectural and motion-design blueprint for a high-end, professional portfolio. Every animation is purposefully designed to enhance usability, guide user attention, and showcase technical craftsmanship without sacrificing performance.

---

## 1. Global Motion Foundation & Performance Rules

* **Primary Stack:** React / Next.js + Tailwind CSS
* **Core Motion Engines:** 
  * `GSAP (ScrollTrigger, Flip, SplitText)` for complex scroll timelines and layout morphing.
  * `Framer Motion` for declarative UI states, shared layout transitions, and spring physics.
  * `Lenis` for normalized, momentum-based smooth scrolling across devices.
  * `Three.js / React Three Fiber (R3F)` for WebGL shaders and 3D scenes.
* **Standard Easing Curves:**
  * *Primary Deceleration (Entrances):* `cubic-bezier(0.22, 1, 0.36, 1)` (`power3.out`)
  * *Snappy Micro-interactions:* `cubic-bezier(0.25, 1, 0.5, 1)` (`power2.out`)
  * *Spring Physics (Modals/Toggles):* `{ type: "spring", stiffness: 380, damping: 30, mass: 1 }`
* **Performance & Accessibility Mandate:**
  * Animate **only** GPU-composited properties (`transform`, `opacity`, `clip-path`).
  * Wrap non-essential motion in `@media (prefers-reduced-motion: no-preference)`.

---

## 2. Detailed Animation & Interaction Catalog

### 1. Hero Animations (First Impression)
* **Concept:** Choreographed, non-blocking entrance sequence that establishes visual hierarchy within `1.2s`.
* **Mechanics:**
  * **Headline:** Masked line-by-line upward slide (`y: 100%` $\rightarrow$ `0%`) with a `0.08s` stagger between lines.
  * **Subtext & CTAs:** Fade-in (`opacity: 0` $\rightarrow$ `1`) + subtle lift (`y: 20px` $\rightarrow$ `0px`) delayed by `0.4s`.
  * **Visual/Media Frame:** Expands outward using `clip-path: inset(12% 12% 12% 12% round 16px)` $\rightarrow$ `inset(0% 0% 0% 0% round 16px)`.
* **Usefulness:** Immediately directs the eye from the value proposition to the primary Call-to-Action without making the user wait for a heavy preloader.

### 2. Text Animations (Typography & Storytelling)
* **Concept:** Kinetic typography that reinforces editorial quality and readability.
* **Mechanics:**
  * **Scroll-Scrubbed Highlight:** Long-form "About" paragraphs start at `opacity: 0.25` and transition word-by-word to `opacity: 1.0` tied directly to scroll progress (`scrub: 0.5`).
  * **Kinetic Marquee:** Infinite horizontal seamless loop (`xPercent: -50`) displaying core capabilities/tech stack; reverses direction subtly based on scroll velocity.
  * **Scramble/Decrypt Effect (Mono Tags):** On hover over technical tags or section indices (`01 // WORK`), characters cycle briefly (`150ms`) through random glyphs before locking into the final word.

### 3. Scroll Animations (Pacing & Depth)
* **Concept:** Spatial storytelling driven by viewport position.
* **Mechanics:**
  * **Smooth Scroll Engine:** `Lenis` configured with `lerp: 0.08` for silky momentum without hijacking native scrollbar accessibility.
  * **Parallax Depth Layers:** Project thumbnails inside containers translate at `y: -40px` to `+40px` relative to scroll (`scrub: true`), creating a window-like depth effect.
  * **Sticky Section Pinning:** In the "Experience" or "Case Study Process" section, the left column (Section Title & Progress Indicator) pins (`position: sticky`) while the right column scrolls through detailed milestones.

### 4. Navigation Menus (Wayfinding)
* **Concept:** Adaptive, unobtrusive navigation that stays accessible without cluttering the viewport.
* **Mechanics:**
  * **Smart Hide/Reveal Header:** Translates upward (`y: -100%`) when scrolling down past `100px`; snaps smoothly back (`y: 0%`) the instant the user scrolls upward.
  * **Active Pill Indicator:** Uses Framer Motion `layoutId="nav-pill"` so the background highlight glides smoothly between active navigation links.
  * **Full-Screen Overlay Menu (Mobile/Drawer):** Opens via a smooth `clip-path: circle(0% at 95% 5%)` $\rightarrow$ `circle(150% at 95% 5%)` expansion, followed by staggered link entrances.

### 5. Grid Animations (Portfolio & Bento Layouts)
* **Concept:** Dynamic, responsive project filtering and layout reorganization.
* **Mechanics:**
  * **FLOP/FLIP Category Filtering:** When switching filters (e.g., *All*, *Web Apps*, *Design Systems*), `GSAP Flip` or Framer Motion `layout` smoothly animates surviving cards to their new grid coordinates while fading/scaling filtered-out cards (`scale: 0.9, opacity: 0`).
  * **Bento Card Stagger:** Grid items enter the viewport in a diagonal wave (`stagger: { amount: 0.4, from: "start" }`).

### 6. Hover Effects (Tactile Feedback)
* **Concept:** Clear, responsive affordances that communicate interactivity.
* **Mechanics:**
  * **Project Card Hover:** Image scales smoothly (`scale: 1.04`, `duration: 0.6s`) inside an `overflow-hidden` frame, while a subtle gradient overlay rises to improve badge contrast.
  * **Directional Button Fill:** Primary buttons feature an internal background pill that expands from the exact cursor entry point (`scale: 0` $\rightarrow$ `scale: 2.5`) on hover.
  * **Sibling Dimming:** Hovering over one row in an "Archive / Selected Clients" table smoothly dims sibling rows (`opacity: 0.4`) to spotlight the focused item.

### 7. Mouse Effects (Cursor & Spotlight)
* **Concept:** Context-aware pointer interactions tailored for desktop precision.
* **Mechanics:**
  * **Contextual Custom Cursor:** A lightweight `16px` dot following the mouse via `requestAnimationFrame` (`lerp: 0.15`). When hovering over a Project Card, it morphs into an `80px` glass pill displaying `"VIEW CASE"` or an angled arrow icon.
  * **Bento Border Spotlight:** Radial gradient (`radial-gradient(400px circle at var(--mouse-x) var(--mouse-y), rgba(255,255,255,0.12), transparent 40%)`) tracks the cursor across dark grid cards to illuminate subtle `1px` borders.

### 8. Sliders & Carousels (Showcases & Testimonials)
* **Concept:** Frictionless horizontal exploration with clear progress feedback.
* **Mechanics:**
  * **Draggable Momentum Slider:** Built with `Embla Carousel` or Framer Motion `drag="x"`, supporting mouse drag, trackpad horizontal swipe, and arrow keys.
  * **Velocity Skew:** During fast horizontal drags, slide cards apply a subtle dynamic skew (`skewX` capped between `-3deg` and `3deg`) that settles back to `0deg` on release.
  * **Interactive Progress Bar:** A thin `2px` scrubbable progress track underneath synced directly to slider translation.

### 9. Page Transitions (Seamless Continuity)
* **Concept:** Eliminates jarring white flashes between the main portfolio and individual Case Study pages.
* **Mechanics:**
  * **Shared Element Morph (Hero Image):** Clicking a project card seamlessly expands its thumbnail from its grid position into the full-width Case Study hero banner using Framer Motion `layoutId`.
  * **Curtain Wipe (Route Changes):** For non-shared routes (e.g., Home $\rightarrow$ Contact), a sleek dark veil slides up from the bottom (`y: 100%` $\rightarrow$ `0%`), swaps the route, and exits upward (`0%` $\rightarrow$ `-100%`) in `0.65s` total.

### 10. Background Animations (Atmosphere)
* **Concept:** Subtle, living depth that never competes with foreground text contrast.
* **Mechanics:**
  * **Ambient Mesh Aurora:** Two to three large, heavily blurred (`blur(120px)`) radial gradient orbs drifting slowly on a `20s` infinite sinusoidal loop at `15%` opacity.
  * **Architectural Dot/Line Grid:** A subtle `1px` background grid with a radial mask (`mask-image: radial-gradient(...)`) that gently fades out toward the edges of the screen.

### 11. WebGL Shaders (High-Craft Visuals)
* **Concept:** GPU-accelerated visual polish reserved for focal points (Hero or Featured Showcase).
* **Mechanics:**
  * **Liquid Image Displacement on Hover:** Project showcase images rendered on a `<planeGeometry>` using a custom GLSL fragment shader. Hovering or scrolling passes velocity uniforms (`uVelocity`) that create subtle RGB channel shift (`chromatic aberration`) and organic wave distortion.
  * **Interactive Noise Flowfield:** A subtle, low-contrast Simplex noise shader behind the Hero section that gently ripples in response to mouse coordinates (`uMouse`).

### 12. 3D Animations (Spatial Interaction)
* **Concept:** Tactile 3D elements that showcase technical versatility without heavy load times.
* **Mechanics:**
  * **Interactive 3D Hero Artifact / Device Mockup:** A lightweight, compressed `.glb` model (e.g., an abstract geometric sculpture or interactive laptop/phone frame displaying live work) rendered in `React Three Fiber` with studio HDRI lighting.
  * **Scroll-Driven Camera Orbit:** As the user scrolls past the Hero section, the 3D object smoothly rotates (`rotation.y`) and scales down gracefully.
  * **3D Perspective Card Tilt:** Subtle CSS/JS `perspective(1000px)` tilt (`rotateX` / `rotateY` max $\pm 6^\circ$) with dynamic specular glare on featured cards.

### 13. Physics Effects (Organic Playfulness)
* **Concept:** Natural spring dynamics and real-world physical reactions for interactive UI elements.
* **Mechanics:**
  * **Magnetic Buttons & Social Icons:** Elements within a `60px` radius pull subtly toward the cursor (`x * 0.3, y * 0.3`) and snap back with an elastic spring (`stiffness: 150, damping: 15`) when the cursor leaves.
  * **Interactive Tech-Stack Pill Pit (Optional Footer/About Toy):** A `Matter.js` 2D physics container where skill badges (React, TypeScript, Figma, Node.js) drop in with gravity and can be dragged, tossed, and collided by the user.

### 14. SVG Animations (Precision & Craft)
* **Concept:** Crisp vector motion for branding, icons, and process diagrams.
* **Mechanics:**
  * **Signature / Logo Stroke Draw:** Custom brand monogram animates `stroke-dashoffset` from `100%` to `0%` on initial page load (`duration: 1.2s`).
  * **Scroll-Linked Connector Paths:** In the "Workflow / Process" section, an SVG curved line connects Step 1 $\rightarrow$ Step 2 $\rightarrow$ Step 3, drawing itself progressively as the user scrolls down.
  * **Morphing UI Icons:** Hamburger menu lines smoothly morph into an `X` (`d` path interpolation or rotational transform), and external link arrows slide diagonally (`translate(3px, -3px)`) on hover.

---

## 3. Recommended Technical Implementation Map

| Category | Primary Library / API | Fallback / Optimization Strategy |
| :--- | :--- | :--- |
| **Smooth Scroll & Triggers** | `Lenis` + `GSAP ScrollTrigger` | Native CSS `scroll-behavior` on mobile touch devices |
| **UI Transitions & Springs** | `Framer Motion` (`AnimatePresence`) | CSS transitions for simple hover states |
| **WebGL & 3D Scenes** | `Three.js` + `@react-three/fiber` + `drei` | Static high-res WebP fallback if `WEBGL_debug_renderer_info` is low-tier |
| **2D Physics** | `Matter.js` | Static flex-wrap badge cloud on reduced-motion |
| **Carousels** | `Embla Carousel` | Native CSS `scroll-snap-type: x mandatory` |
| **Icons & Vector Paths** | `Lucide React` + Custom Inline SVGs | Hardware-accelerated CSS `stroke-dashoffset` |

---

## 4. Next Steps to Customize Your Portfolio

To tailor this specification specifically to your profile, share:
1. **Your Role & Focus:** *(e.g., Frontend Engineer, UI/UX Designer, Creative Developer, Full-Stack)*
2. **Preferred Aesthetic:** *(e.g., Dark Minimalist, Swiss Editorial, High-Tech Glassmorphism)*
3. **Target Tech Stack:** *(e.g., Next.js + Tailwind, Vanilla HTML/JS, Webflow)*