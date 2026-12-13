# Portfolio Website — Build Guide & Tech Stack

> **Project:** Upadesh Gajanan Janjal — Interactive 3D & Animation-First Developer Portfolio  
> **Profile Source:** [`upadesh_janjal_portfolio_profile.md`](./upadesh_janjal_portfolio_profile.md)

---

## 1. Vision & Design Focus

This portfolio is engineered around two core priorities:

1. **High-Craft Real-Time Animation & Shaders:** Fluid WebGL backgrounds, metallic liquid-shader emblems, interactive 3D scenes, and physics-inspired UI transitions that immediately demonstrate engineering craft.
2. **Clear Showcase of Abilities & Projects:** Structured, interactive presentation of skills and real-world engineering work across **AI & Data Science (RAG, ML, Computer Vision)**, **Full-Stack Web**, **Mobile (React Native / Expo / Android / KMP)**, and **IoT & Embedded Systems (ESP32)**.

---

## 2. Technology Stack

### Core Web Framework
| Technology | Purpose |
| :--- | :--- |
| **React 18 / 19 + TypeScript** | Component-driven UI with full type safety across profile data, 3D props, and shader uniforms. |
| **Vite** | Ultra-fast HMR development server and optimized production bundling. |
| **Tailwind CSS** | Utility-first dark-mode styling, responsive layouts, and glassmorphic surfaces. |

### 3D Graphics, Camera & Shader Stack
| Package | Role in the Portfolio |
| :--- | :--- |
| **`three`** | Core WebGL / Three.js rendering engine powering 3D geometry, materials, lighting, and custom GLSL shaders. |
| **`@types/three`** | TypeScript definitions for Three.js objects, vectors, shaders, and uniforms. |
| **`@react-three/fiber`** | Declarative React renderer for Three.js (`<Canvas>`, `useFrame`, `useThree`) enabling reactive 3D scenes. |
| **`@shadergradient/react`** | GPU-accelerated, smoothly undulating 3D mesh gradient backgrounds (`ShaderGradientCanvas` & `ShaderGradient`) for atmospheric depth in the Hero and section backdrops. |
| **`three-stdlib`** | Standard Three.js extras (including `FlakesTexture` metallic micro-flake normal mapping, loaders, geometries, and helpers) compatible with modern ES modules. |
| **`camera-controls`** | Smooth, damped interactive camera orbit/zoom/dolly transitions and view reset for inspecting 3D ability nodes and interactive showcases. |
| **`liquid-logo` (`collidingScopes/liquid-logo`)** | WebGL / GLSL liquid-metal dispersion shader technique used to render an interactive molten-chrome emblem (`UJ` / `AI` / `</>`) that ripples and refracts dynamically. |

### Motion & UI Icons
| Package | Role in the Portfolio |
| :--- | :--- |
| **`motion` (`motion/react`)** | Scroll-progress indicator, scroll-linked timeline beams, shared `layoutId` transitions, pointer-spotlight card reflections, staggered skill pills, and spring modals. |
| **`lucide-react`** | Crisp vector icons for domains (AI, IoT, Mobile, Cloud, Security) and navigation actions. |

---

## 3. Starting the Web Build (Setup Commands)

### 3.1 Initialize or Install Dependencies

Choose your preferred package manager:

**With `npm`:**
```bash
npm install three @react-three/fiber @shadergradient/react three-stdlib camera-controls framer-motion lucide-react
npm install -D @types/three
```

**With `yarn`:**
```bash
yarn add @shadergradient/react @react-three/fiber three three-stdlib camera-controls framer-motion lucide-react
yarn add -D @types/three
```

**With `pnpm`:**
```bash
pnpm add @shadergradient/react @react-three/fiber three three-stdlib camera-controls framer-motion lucide-react
pnpm add -D @types/three
```

### 3.2 Reference `liquid-logo` Repository

To inspect or reuse the original liquid-metal shader source from `collidingScopes/liquid-logo`:

```bash
git clone https://github.com/collidingScopes/liquid-logo.git
cd liquid-logo
```

In this portfolio, the liquid-metal shader pipeline is integrated directly as a reusable React/WebGL component (`src/components/LiquidLogo.tsx`) so it runs seamlessly inside the Vite app without external build conflicts.

---

## 4. Application Architecture

```text
Portfolio/
├── upadesh_janjal_portfolio_profile.md   # Content source of truth
├── PORTFOLIO_BUILD_AND_TECH_GUIDE.md     # This build & tech guide
├── index.html                            # Entry HTML & typography
├── package.json                          # Dependencies & scripts
├── src/
│   ├── main.tsx                          # React root mount
│   ├── App.tsx                           # Main portfolio layout & navigation
│   ├── index.css                         # Dark-mode theme & custom utilities
│   ├── data/
│   │   └── portfolioData.ts              # Structured bio, skills, projects & education
│   └── components/
│       ├── Navbar.tsx                    # Animated floating navigation bar
│       ├── ScrollProgressBar.tsx         # Scroll-linked progress bar & back-to-top button
│       ├── HeroScene.tsx                 # @shadergradient/react + palette switcher + rotating ticker
│       ├── LiquidLogo.tsx                # Molten metallic GLSL shader emblem ("UJ" / "AI" / "</>")
│       ├── TechMarquee.tsx               # Dual-track animated technology marquee ribbon
│       ├── AbilityOrbit3D.tsx            # Interactive Three.js + FlakesTexture + camera-controls scene
│       ├── SkillsSection.tsx             # Animated domain-grouped ability matrix & linked projects
│       ├── ProjectsSection.tsx           # Spotlight-hover filterable project cards & detail modal
│       ├── ExperienceTimeline.tsx        # Scroll-linked vertical beam timeline (MIT, SIH, Sponsored, Labs)
│       ├── AboutEducation.tsx            # Bio, MIT CSN academic profile & career objective
│       └── ContactFooter.tsx             # Role pitch generator, copy CTA, GitHub & LinkedIn links
```

---

## 5. Animation & Ability Highlights

1. **Interactive Hero Backdrop (`@shadergradient/react` + `@react-three/fiber`)**
   - Full-bleed animated 3D shader gradient with smooth color interpolation and subtle mouse-reactive parallax.
2. **Molten Metallic Monogram (`LiquidLogo`)**
   - Custom fragment shader simulating liquid chrome dispersion, refraction, and specular flow around the `"UJ"` brand mark, with interactive speed/pattern/refraction controls or pointer response.
3. **3D Ability Constellation (`three` + `@react-three/fiber` + `camera-controls`)**
   - Interactive 3D orbital visualization representing Upadesh's 4 core engineering pillars (**AI & Data Science**, **Full-Stack Web**, **Mobile Apps**, **IoT & Embedded**). Users can rotate, zoom, and click pillars to inspect technologies.
4. **Filterable Project Matrix (`framer-motion`)**
   - Showcases all projects from the profile (Home Automation ESP32, GAAI RAG Model, Linkora Mesh, QuizMaster, School Office Automation, DineLoop, Fake Job Posting Detection, ChaosGuard SIH 2026, Pashu Mitra, Farmer Nursery Marketplace) with transparent status badges (`Implemented`, `Prototype`, `In Development`, `Concept`).

---

## 6. Running & Building Locally

```bash
# Start development server with hot reload
npm run dev

# Type-check and create production bundle
npm run build

# Preview production bundle locally
npm run preview
```

---

## 7. Pre-Publish Verification Checklist

Before deploying publicly, verify the items flagged in `upadesh_janjal_portfolio_profile.md`:

- [ ] Confirm exact degree title (e.g., B.Tech / B.E. in AI & Data Science) and latest official CGPA (currently listed as `9.26`).
- [ ] Add public professional email address and downloadable resume PDF link.
- [ ] Verify GitHub links (`HomeAutomation`, `GAAI_RAG_Model`, `Linkora`) and add screenshots / live demo URLs.
- [ ] Confirm permission before displaying sponsored school details (*Tuljabhavani Madhyamik Vidyalaya*).
- [ ] Verify project status labels so concepts/prototypes are clearly distinguished from completed builds.
