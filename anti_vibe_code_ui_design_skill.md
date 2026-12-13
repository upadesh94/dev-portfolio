---
name: anti-vibe-code-ui
description: Design and engineering ruleset that eliminates generic AI-generated ("vibe-coded") UI patterns and enforces intentional, cohesive, human-crafted interfaces.
---

# Anti-Vibe-Code UI Design & Motion Skill

Use this skill whenever generating, refactoring, or auditing frontend interfaces, portfolios, landing pages, or web applications. Your primary directive is to **reject default LLM visual tropes** and produce restrained, structurally disciplined, high-craft UI.

---

## 1. The "Vibe-Coded" Anti-Pattern Blacklist (STRICTLY FORBIDDEN)

Never generate any of the following default AI tropes unless explicitly requested by the user:

1. **The AI Gradient Cliché:**
   - **Forbidden:** Indigo-to-purple-to-pink gradients (`from-indigo-500 via-purple-500 to-pink-500`) on text, buttons, or hero backgrounds.
   - **Forbidden:** Glowing neon mesh blobs behind every single section.
2. **Gratuitous Glassmorphism & Card Soup:**
   - **Forbidden:** Wrapping every piece of text in `backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl` cards.
   - **Forbidden:** 3-column feature grids with generic Lucide icons inside tinted rounded squares (`bg-purple-500/10 text-purple-400 p-3 rounded-lg`).
3. **Fake Social Proof & Placeholder Fluff:**
   - **Forbidden:** Generic buzzwords (*"Elevate your workflow"*, *"Next-gen synergy"*, *"Crafting digital experiences"*), fake star ratings, or meaningless floating stat pills (`+240% Growth`).
4. **Over-Animated "Toy" Motion:**
   - **Forbidden:** Continuous infinite floating (`animate-bounce`, `animate-pulse` on non-skeleton elements), excessive spring overshoot (`damping < 12`), or animating every element from `y: 50` on scroll.
   - **Forbidden:** Heavy custom cursors that lag behind the native pointer or obscure clickable targets.
5. **Inconsistent Spacing & Border Radii:**
   - **Forbidden:** Mixing `rounded-md`, `rounded-xl`, `rounded-3xl`, and `rounded-full` arbitrarily within the same component group.

---

## 2. Structural & Visual Craft Rules (What To Do Instead)

### A. Layout & Grid Discipline
* **Asymmetry & Editorial Rhythm:** Break out of monotonous centered-text + 3-card-grid templates. Use asymmetric 12-column grids (`4 cols` sticky metadata / `8 cols` content), crisp hairline dividers (`1px solid`), and generous negative space (`py-24` to `py-36`).
* **Content-First Containers:** Only put content inside a bordered card when it is genuinely an interactive unit (e.g., a clickable project item or form). Let typography sit directly on the canvas.

### B. Typography as Primary Architecture
* **Hierarchy via Scale & Weight, Not Color:** Establish contrast using tight display tracking (`tracking-[-0.03em]`), crisp line-heights (`leading-[1.05]` for display, `leading-[1.6]` for body), and deliberate font pairing (e.g., an editorial serif or geometric grotesk paired with a technical monospace for metadata/indices).
* **Measure Control:** Constrain reading width strictly to `55ch–68ch` (`max-w-prose`). Never allow full-width paragraph lines.

### C. Restrained Color System (The 90 / 8 / 2 Rule)
* **90% Canvas & Surface:** Warm off-whites (`#F8F8F6`, `#EFECE6`) or deep architectural charcoals (`#0C0C0E`, `#141417`)—never pure `#000000` paired with pure `#FFFFFF`.
* **8% Structural Ink & Borders:** High-legibility primary text (`>= 7:1` WCAG AAA contrast), muted secondary ink (`#6E6E77`), and subtle `1px` borders (`rgba(128,128,128,0.16)`).
* **2% Single Accent:** Choose **one** purposeful accent color (e.g., International Orange `#FF4D00`, Cobalt `#1D4ED8`, or Acid Lime `#B8FF00`) reserved strictly for primary actions, active states, and focal indicators.

### D. Surface, Depth & Radius Consistency
* **Concentric Border Radii:** Inner element radius must equal outer container radius minus padding ($R_{\text{inner}} = R_{\text{outer}} - P$).
* **Tactile Borders over Heavy Shadows:** Prefer crisp `1px` hairline borders and subtle inner highlights (`inset 0 1px 0 rgba(255,255,255,0.06)`) over blurry `shadow-2xl` drop shadows.

---

## 3. Purposeful Motion Rules (Anti-Slop Animation)

* **Motion Must Explain Spatial Relationships:** Elements enter from the direction they relate to—not every element needs to float upward.
* **Subtle Travel Distances:** Keep entrance translations tight (`12px` to `24px` max, never `80px–100px`).
* **Snappy, Decisive Easing:**
  * Use `cubic-bezier(0.22, 1, 0.36, 1)` (`duration: 0.45s–0.65s`) for entrances.
  * Use `cubic-bezier(0.2, 0, 0, 1)` (`duration: 0.18s–0.25s`) for hover and active states.
* **No Bouncy Physics on UI Chrome:** Modals, drawers, and navigation bars must settle cleanly with critical damping (`damping: 32–38`, `stiffness: 400`).

---

## 4. Pre-Output Quality Audit Checklist

Before outputting any UI code or design spec, verify every item below:

- [ ] **Zero AI Clichés:** Are there any purple/pink gradients, floating neon blobs, or icon-in-tinted-box 3-column grids? *(If yes, remove immediately.)*
- [ ] **Typography-Led:** If you remove all borders and background cards, does the page layout still look structured and legible?
- [ ] **Single Accent Discipline:** Is there only one primary accent color used sparingly?
- [ ] **Authentic Copy:** Does every heading, label, and microcopy sound like a real human engineer/designer wrote it?
- [ ] **Restrained Motion:** Are animations fast (`< 0.65s`), subtle (`<= 24px` offset), and strictly GPU-composited (`transform`, `opacity`, `clip-path`)?