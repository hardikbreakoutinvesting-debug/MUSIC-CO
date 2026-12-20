# Chirag Music Co. — musical instruments store

A demo e-commerce storefront whose home page opens with a scroll-driven 3D guitar story.

Next.js 15 · React 19 · Three.js · React Three Fiber · drei · GSAP ScrollTrigger · Framer Motion

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

> **Note:** the scripts use Turbopack (`--turbopack`). Webpack can't build from a folder whose path contains `#` (like `#D`). If you move the project somewhere else, plain `next build` works too.

## How it works

The whole story is **one pinned section** driven by **one scrubbed GSAP master timeline**.

```
ScrollTrigger (pin, scrub: 1, 7 viewport-heights)
   └─ master timeline ──tweens──▶ sceneState (plain numbers)  ◀──reads every frame── 3D components
                     └─tweens──▶ DOM copy panels, progress bar
```

- `lib/sceneState.ts` holds a single mutable object (rotation, camera, explode, finish, lights…). Only the scrubbed timeline writes to it, so every state is a pure function of scroll position. That makes the sequence fully reversible and keeps the text and the 3D in sync. Scrolling causes no React re-renders.
- Time-based motion is limited to the Scene 1 idle sway (bounded, and it fades to zero as you scroll), particle drift and pointer parallax. None of it accumulates, so scrolling back always lands on exactly the same framing.

| Module | Role |
|---|---|
| `components/experience/ScrollController.tsx` | Pin + master timeline. Scene timings live in `SCENES`. Breakpoint variants via `gsap.matchMedia` |
| `components/experience/GuitarExperience.tsx` | Page orchestration, lazy canvas, reduced-motion and no-WebGL layouts |
| `components/three/GuitarScene.tsx` | Canvas, adaptive DPR (`PerformanceMonitor` + `AdaptiveDpr`), transform rig, load-time reveal |
| `components/three/GuitarModel.tsx` | Asset loader: GLB if configured, otherwise the procedural placeholder |
| `components/three/ProceduralGuitar.tsx` + `lib/guitarGeometry.ts` | Placeholder guitar built in code (about 20 draw calls) |
| `components/three/ExplodedView.tsx` | Part displacement, string/bridge highlight, floating labels |
| `components/three/CameraController.tsx` | Camera position, look-at, FOV and damped parallax |
| `components/three/SceneTransitions.tsx` | Lighting rig, environment, contact shadow, finish blending |
| `components/ui/*` | Scene copy, chapter indicator, product panel (Framer Motion) |
| `components/showroom/ArtPlaceholder.tsx` | Instrument illustrations, used as the fallback when a product has no photo |

To retime or restage a scene, edit the `S({...}, at, duration)` calls in `ScrollController.tsx`. The chapter boundaries in `CHAPTERS` (`lib/sceneState.ts`) should match `SCENES`.

## Visual identity

- **Page:** warm paper background `#F3EFE7`, near-black ink `#151412`, vermilion accent `#E8451E`; square buttons and hairline rules. Tokens are at the top of `app/globals.css`.
- **Fonts:** Archivo (variable width: condensed capitals for headlines, normal width for text, expanded for the wordmark) and IBM Plex Mono for small labels. Loaded in `app/layout.tsx`.
- **3D stage:** near-black stage `#0F0D0B` under warm tungsten light with an ember glow on the back wall. Light, fog, wall and floor colours are `STAGE` in `lib/theme.ts`, read by `components/three/SceneTransitions.tsx` and `Particles.tsx`.
- **Stage styles:** `app/stage.css`, scoped to `.night`.
- **Saved looks:** `.backups/look3-paper-vermilion/` is this look; `.backups/look6-indigo-green/` is the indigo + green look built from the UI/UX Pro Max skill.

## Adding the real guitar model

1. Optimise your model, then copy it to `public/models/`:
   ```bash
   npx @gltf-transform/cli optimize input.glb public/models/guitar.glb --compress meshopt --texture-compress webp
   ```
   Draco and Meshopt are both decoded automatically.
2. Set `"guitar": "guitar.glb"` in `public/models/manifest.json`.
3. Orientation: Y-up, headstock up, playing face toward +Z. If your model isn't oriented that way, set `MODEL_CONFIG.rotation` in `lib/modelConfig.ts`. It is auto-scaled to the same framing as the placeholder.
4. To make the exploded view work, give the GLB's nodes these names (case-insensitive; the full patterns are in `lib/modelConfig.ts`):
   `Body`, `Neck`, `Neck_Pickup`, `Bridge_Pickup`, `Bridge`, `Strings`, `Controls`.
   Materials under `Body` get the finish colours. Materials under `Bridge` and `Strings` get the highlight glow. A model with no named nodes still works, but nothing separates.

If the GLB fails to load, the procedural guitar is used and a warning is logged.

## Demo storefront

The home page is the 3D scroll story **inside** a conventional light-theme shop: the store header (search, category nav, cart) stays on screen, the 3D stage pins directly beneath it, and the store sections follow.

| Route | What it does |
| --- | --- |
| `/` | Store header → pinned 3D scroll story (5 scenes, ends on Add to cart) → offers carousel, category tiles, deals, bestsellers, new arrivals |
| `/shop`, `/shop?q=` | All products / search results, with filters and sort |
| `/shop/[category]` | Category page: sidebar filters (type, price, in stock, on offer), applied-filter chips, sort |
| `/deals` | Everything on offer, biggest discount first |
| `/product/[id]` | Gallery with zoom, price / MRP / discount, finish, quantity, Add to cart, Buy now, tabs, related |
| `/checkout` | Order summary, delivery options, demo order confirmation |
| `/experience` | Redirects to `/` (the 3D story lives on the home page) |
| `/credits` | Photo credits and licences |

- **Embedding the stage:** `<GuitarExperience embedded />` in `app/page.tsx`. Embedded, the stage is `100vh` minus the measured header height and ScrollTrigger pins it at the header's bottom edge; "Skip to shop" jumps to `#shop`.
- **Products:** `lib/products.ts` — 48 fictional Chirag Music Co. models, prices in **INR** (`Intl.NumberFormat('en-IN')`). MRP, discount, rating and review count are **generated sample values** (a deterministic hash of the product id), not real data — replace them before going live.
- **Photos:** `public/photos/`, mapped in `lib/productImages.ts`. They are freely licensed stand-ins (CC0 / public domain / CC BY / CC BY-SA), not photos of these products; attribution is in `lib/photoCredits.ts` and shown on `/credits`. Keep that page (or replace the photos) — CC BY and BY-SA require the credit.
- **Cart:** `lib/cart.tsx` — client-side, persisted in `localStorage`; drawer in `components/site/CartDrawer.tsx`.
- **Checkout is demo-only:** no payment or personal details are collected; placing an order shows a confirmation and clears the cart. Connect a real payment provider (e.g. Razorpay / Stripe) in `components/shop/CheckoutView.tsx` before going live.

### Motion

Scroll-scrubbed 3D timeline (rotation, exploded view, finish cycle), auto-rotating offers carousel, staggered card and category reveals, hover lifts, cart-count spring, drawer slide and route fades. All of it respects `prefers-reduced-motion`. Helpers live in `components/motion/Motion.tsx`.

## Accessibility & performance

- `prefers-reduced-motion`: no pinning or scrubbing. The guitar is shown statically beside the product panel, with the story copy below.
- No WebGL: a static product page.
- Mobile: tighter explode spread, fewer labels and particles, no shadow maps, DPR capped at 1.5.
- The render loop stops when the stage is off-screen. Three.js is code-split out of the first load.
- `?debug` exposes `window.__sonora` (state + ScrollTrigger) for automated sync tests. It also turns off GSAP lag smoothing, so tweens keep wall-clock time under slow software rendering.
