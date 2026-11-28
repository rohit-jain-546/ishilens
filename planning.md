# IshiLens Frontend — Complete UI/UX, Design System & Engineering Plan

> **Project:** IshiLens — Colour-Accessible Crop & Leaf Inspector (Nirman 6.0 Hackathon 2026, Team Coding Mavericks)  
> **Theme Mandate:** **Light Theme ("Sunlit Field")** engineered for bright outdoor readability, zero red-green color dependency, and one-handed operation by Indian farmers.  
> **Core Stack:** React 18+ · TypeScript · Vite · Tailwind CSS v4 · Zustand · HTML5 Canvas · MediaDevices API · Web Speech API · Browser Vibration API.

---

## 1. Design Philosophy: "Sunlit Field Almanac + Tactile Viewfinder"

Most computer-vision prototypes default to dark-mode "developer dashboards" filled with neon green text, tiny icons, and technical percentages. That fails completely on an Indian farm:

1. **Outdoor Glare Reality:** Under morning or midday sunlight, dark screens act like mirrors, whereas a warm, high-contrast **light theme** keeps labels legible outdoors.
2. **Zero Red-Green Reliance:** Red-green Colour Vision Deficiency (deuteranopia and protanopia) collapses ripe red tomatoes and unripe green tomatoes into nearly identical olive/brown shades. Our entire interface must remain **100% understandable even if viewed in pure black-and-white grayscale**.
3. **One-Handed Field Ergonomics:** A farmer holds a tomato vine with one hand and scans with the other. Every primary action must sit in the **bottom thumb zone**, use oversized touch targets, and deliver immediate sight, sound, and touch confirmation.

### Visual Identity Concept: Warm Daylight Meets Bauhaus Pattern Cards

To make IshiLens look genuinely innovative, warm, and memorable to judges—not like a generic template—build around a **"Tactile Seed-Packet & Field Card"** light-mode aesthetic:

* **Sun-Warmed Paper Canvas (`#FAF8F3`) + Crisp White Cards (`#FFFFFF`):** Softer against bright sun glare than sterile pure-white screens, paired with structured `2px` Slate borders and clean subtle depth so cards feel tangible and easy to distinguish.
* **Signature Pattern Medallions Everywhere:** Carry the three geometric maturity patterns from your pitch deck—**Diagonal Cross-Hatch (Unripe)**, **Polka Dots (Near Ripe)**, and **Vertical Stripes (Ripe)**—across the entire UI: inside onboarding cards, inside the live tally bar, inside filter pills, and painted live onto the camera overlay.
* **Hybrid Daylight + Dark-Pill AR Strategy:** Keep 100% of the app chrome (header, cards, buttons, modals, bottom dock) in the **Sunlit Field Light Theme**. Use a compact **dark obsidian capsule (`#0F172A`)** *only* for floating AR label pills drawn directly on top of the live camera feed, because raw camera pixels shift unpredictably between glaring sky and dark soil shadows.

---

## 2. Verified Light-Theme Colour Palette & WCAG Contrast Matrix

Every single color pair below is mathematically verified against **WCAG 2.1 Level AA** requirements (`4.5:1` minimum for normal text under SC 1.4.3; `3.0:1` minimum for icons, borders, and graphics under SC 1.4.11) and eliminates pure red-vs-green pairings by shifting brand actions to **Deep Cobalt Blue** and using the empirically validated **Okabe-Ito** CVD-safe palette for camera overlays.

### A. Light-Theme Surfaces, Typography & Brand Tokens

| Role | Token Name | Hex Code | Contrast Ratio (Verified) | Usage Rules |
| --- | --- | --- | --- | --- |
| Primary Page Background | `--color-canvas` | `#FAF8F3` | Base daylight surface | Main screen background, drawers, modals |
| Elevated Card Surface | `--color-surface` | `#FFFFFF` | Base elevated card | Pattern cards, summary tray, control dock |
| Subtle Muted Surface | `--color-stone` | `#F0ECE2` | Soft section well | Segmented toggle tracks, inactive chips |
| Primary Text (Ink) | `--color-ink` | `#0F172A` | 16.82:1 on Cream / 17.85:1 on White (AAA) | Headings, counts, primary instructions |
| Secondary Text | `--color-ink-soft` | `#334155` | 9.76:1 on Cream / 10.35:1 on White (AAA) | Subtitles, crop tips, guidance copy |
| Muted Helper Text | `--color-ink-muted` | `#475569` | 7.14:1 on Cream / 7.58:1 on White (AAA) | Metadata, connection latency, hints |
| Interactive Control Border | `--color-border-strong` | `#64748B` | 4.48:1 on Cream / 4.76:1 on White (AA UI) | Input borders, button outlines, focus boundaries (passes WCAG 1.4.11) |
| Decorative Divider Only | `--color-border-subtle` | `#CBD5E1` | 1.40:1 on Cream | Hairline card dividers ONLY; never sole cue for buttons |
| Primary Brand Action (CTA) | `--color-cobalt` | `#005A9C` | 7.14:1 with White text (AAA) | "Start Scanning" CTA, active tabs, focus rings |
| Primary Brand Hover/Press | `--color-cobalt-dark` | `#00467A` | 9.74:1 with White text (AAA) | Pressed button state and active borders |
| Brand Soft Highlight | `--color-cobalt-tint` | `#E6F2FE` | 6.29:1 with `#005A9C` text (AA) | Active mode pill background, informational banners |

### B. Light-Theme Semantic Crop Badges (Cards, Legend & Summary Strip)

Never use raw bright yellow (`#F0E442`) on a light background—it only reaches `1.32:1` contrast and becomes invisible outdoors. Instead, light-mode UI cards use rich, dark ink colors paired with soft tinted backgrounds that clear WCAG AA/AAA comfortably while staying completely distinct under protanopia, deuteranopia, and grayscale:

| Crop / Leaf State | Geometric Pattern | Light Card Ink | Light Card Tint BG | Verified Ink-on-Tint Contrast | Accent Border Hex |
| --- | --- | --- | --- | --- | --- |
| **UNRIPE** | Diagonal Cross-Hatch | `#005A9C` (Deep Blue) | `#E0F2FE` (Ice Blue) | 6.22:1 (AA) | `#005A9C` |
| **NEAR RIPE** | Polka Dots | `#8A4B00` (Deep Ochre) | `#FEF3C7` (Warm Cream) | 6.11:1 (AA) | `#B45309` |
| **RIPE** | Vertical Stripes | `#A83B00` (Deep Vermilion) | `#FFEDD5` (Soft Apricot) | 5.57:1 (AA) | `#C2410C` |
| **LEAF ALERT** | Dashed Triangle | `#86195E` (Deep Magenta) | `#FCE7F3` (Soft Lilac) | 7.72:1 (AAA) | `#A21CAF` |
| **HEALTHY LEAF** | Double Check Ring | `#00664B` (Deep Teal) | `#D1FAE5` (Soft Mint) | 6.17:1 (AA) | `#00664B` |
| **UNCERTAIN** | Dashed Outline + `?` | `#0F172A` (Slate 950) | `#F0ECE2` (Stone) | 15.10:1+ (AAA) | `#64748B` |

### C. Live Camera AR Overlay Tokens (Okabe-Ito Accents Inside `#0F172A` Dark Pills)

When painting live overlays directly onto unpredictable camera video, every bounding box gets a **double stroke** (`5px` `#0F172A` outer outline + `3px` Okabe-Ito inner color) and every floating label renders inside an obsidian `#0F172A` pill badge:

| AR Overlay State | Okabe-Ito / HUD Accent | Contrast on `#0F172A` Pill | Pattern Fill Inside Box | Vibration Pulse (Android) |
| --- | --- | --- | --- | --- |
| **UNRIPE** | `#56B4E9` (Sky Blue) | 7.74:1 (AAA) | Diagonal cross-hatch | Single short: `[100]` |
| **NEAR RIPE** | `#F0E442` (Okabe Yellow) | 13.50:1 (AAA) | Polka dots | Double tap: `[100, 80, 100]` |
| **RIPE** | `#D55E00` box / `#FF7F3F` pill accent | 4.62:1 (AA) / 7.11:1 (AAA) | Vertical stripes | Triple crisp: `[80, 60, 80, 60, 80]` |
| **LEAF ALERT** | `#CC79A7` (Reddish Purple) | 5.83:1 (AA) | Dashed warning triangle | Double long: `[250, 100, 250]` |
| **HEALTHY LEAF** | `#009E73` (Bluish Green) | 5.22:1 (AA) | Subtle solid ring + check | None (keep quiet) |
| **UNCERTAIN** | `#E2E8F0` (Light Slate) | 14.48:1 (AAA) | Dashed outline + `?` | None (never give false cue) |

---

## 3. Typography & Touch Ergonomics

### Accessible Multilingual Font Stack

Load three free Google Fonts specifically chosen for low-vision legibility and Indian regional scripts (English, Hindi, and Odia—ideal for Indian farmers and Odisha-based hackathon demos):

* **Primary Latin & Numeric Font:** **`Atkinson Hyperlegible`** — created by the Braille Institute with unmistakable character forms (differentiating `I`, `l`, `1` and `0`, `O`) and circular Braille-inspired dot details.
* **Hindi Font (`hi-IN`):** **`Noto Sans Devanagari`** — clean unmodulated sans-serif supporting 954 Devanagari glyphs.
* **Odia Font (`or-IN`):** **`Noto Sans Oriya`** — clean variable-weight sans-serif supporting 513 Odia glyphs.

### Type Scale & Touch Target Floor

While WCAG 2.2 SC 2.5.8 Level AA requires at least `24x24` CSS px for pointer targets, outdoor mobile accessibility guidelines recommend at least `44x44` CSS px. For dusty/wet farm hands holding a phone outdoors, enforce these minimums across every component:

* **Primary CTA ("Start Scanning" / "Freeze & Inspect"):** Minimum `56px` to `64px` height, full thumb width, bold `18px` label.
* **All Secondary Buttons & Mode Chips:** Minimum `48x48` CSS px with at least `8px` spacing between adjacent touch targets.
* **Body & Action Guidance Text:** Minimum `16px` (`1rem`), line-height `1.45`, high contrast (`>= 7:1`).
* **AR Pill Labels on Canvas:** Minimum `14px` bold uppercase (`RIPE`, `NEAR RIPE`, `UNRIPE`, `PLEASE INSPECT`) paired with a `20x20` pattern medallion icon.

---

## 4. Creative & Innovative UX Features (What Makes IshiLens Stand Out)

Instead of building a single plain camera box with a button, design **two clean, focused views** (a zero-clutter **Sunlit Welcome / Pattern Trainer Screen** and an **Active Field Scanner Cockpit**) enriched with five high-impact innovations:

### 1. Interactive "Tap-to-Feel & Hear" Pattern Cards (Home Screen)

On the sunlit welcome screen, display the three large maturity cards (**Unripe Cross-Hatch**, **Near Ripe Polka Dots**, **Ripe Vertical Stripes**) with animated SVG pattern medallions.

* **Why it is brilliant:** When a farmer (or judge!) taps any card, the phone immediately **plays that state's unique vibration rhythm** and **speaks its instruction** in the chosen language (English / Hindi / Odia).
* **Hidden technical superpower:** This first tap also unlocks `window.speechSynthesis` cleanly on mobile browsers before the camera even opens.

### 2. "Instant Empathy" Live CVD Vision Simulator (Judge Demo Drawer)

Add a sleek, collapsible pill button in the scanner header labeled **"Vision Lens"** with four options: `Normal | Deuteranopia | Protanopia | Grayscale`.

* **How it works:** It applies an exact scientifically grounded **Viénot, Brettel & Mollon (1999) linear-RGB SVG `<feColorMatrix>` filter** *strictly to the `<video>` element*—leaving the `<canvas>` AR pattern overlay unfiltered!
* **Demo Day magic:** Hand your phone to a hackathon judge, point it at a green tomato and a red tomato side-by-side, and tap **Deuteranopia**. The judge watches both tomatoes instantly melt into the exact same muddy olive color on the camera feed, while IshiLens's **Cross-Hatch**, **Vertical Stripes**, dark pill badges, voice prompts, and phone vibrations stay effortlessly readable!

### 3. Contextual NHB "Market Goal" Switcher (*Local Mandi* vs. *Long-Distance Shipping*)

Grounded directly in India's **National Horticulture Board (NHB)** post-harvest manual, tomatoes are picked at different maturity stages depending on destination: Breaker/Pink fruit (1/4 to 3/4 pink) resists transit bruising and fetches higher prices for **long-distance shipping**, whereas stiff Reddish-Pink fruit targets **local sales** and soft dark-red fruit goes to **processing**.

* A clean 2-option segmented toggle on the sunlit UI switches the farmer's **Market Goal** between `Local Mandi` and `Long-Distance`.
* Without changing a single AI model weight, `NEAR RIPE` dynamically updates its label & voice guidance from *"Check again soon"* (Local Mandi) to *"Prime Breaker/Pink — Ready to pack for shipping"* (Long-Distance).

### 4. "Freeze & Tap-to-Inspect" Snapshot Mode

Holding a phone steady over a dense, sunlit tomato cluster is tiring. Add a big **"Freeze"** button beside the scan toggle:

* Tapping **Freeze** pauses the 5 FPS backend loop and freezes the latest camera frame + crisp pattern boxes on screen.
* The farmer can lower the phone into the shade and **tap any individual detected tomato box** on the frozen canvas to hear that specific tomato's maturity, confidence status, and NHB harvesting tip spoken aloud!

### 5. Built-In "Offline Sample Mode" (Zero-Risk Demo & Solo Frontend Dev)

Because you are building the frontend while teammates finish the Python backend and YOLO training, build a clean toggle (`Live AI Server` vs. `Demo Sandbox`) that loads high-resolution sample tomato & leaf photos onto the scanner canvas and feeds realistic mock `/detect` JSON packets through the **exact same Stage 4 & Stage 5 pipeline**. You can build, polish, and test 100% of the frontend today without waiting for the backend!

---

## 5. Screen-by-Screen Wireframe Blueprint (Mobile-First, Responsive to Desktop)

```text
+-------------------------------------------------------+
| [IshiLens Logo]     [EN | HI | OR]   [Server: Ready]  | <- Warm Cream #FAF8F3 Top Bar
+-------------------------------------------------------+
| Market Goal:  ( * Local Mandi ) ( Long-Distance )     | <- NHB Context Switcher
+-------------------------------------------------------+
| +-------------------------------------------------+   |
| | [Vision Lens: Normal v]       [Lighting OK]     |   | <- Floating Light/Dark Pills
| |                                                 |   |
| |           LIVE REAR CAMERA (<video>)            |   |
| |       + overlaid transparent AR (<canvas>)      |   |
| |                                                 |   |
| |  [///////]  <- Cross-hatch box + Dark Pill      |   | <- Framed Viewfinder Card
| |  [|||||||]  <- Vertical stripes + Dark Pill     |   |    (rounded-3xl, 2px border)
| |                                                 |   |
| +-------------------------------------------------+   |
|                                                       |
| LIVE HARVEST TALLY (White Card #FFFFFF)               |
| +-----------+ +-----------+ +-----------+ +-------+   |
| | ||| RIPE  | | ::: NEAR  | | /// UNRPE | | ? CHK |   | <- Tap any chip to highlight
| |     2     | |     1     | |     3     | |   1   |   |    only that class on canvas
| +-----------+ +-----------+ +-----------+ +-------+   |
| Voice Cue: "2 ripe tomatoes ready to harvest."        | <- Always-visible text mirror
|                                                       |
| PRIMARY THUMB COCKPIT (Fixed Bottom Dock #FFFFFF)     |
| [Scan Mode: Tomatoes | Leaves | Both]                 | <- 48px Segmented Control
| [ Sound: ON ]  [  PAUSE / START SCAN  ]  [ Freeze ]   | <- 56-64px Cobalt Primary CTA
| [ Vibrate: ON ]          [ Pattern Guide Sheet ^ ]    |
+-------------------------------------------------------+
```

**Desktop / Tablet Responsiveness (`>= 1024px`):** On laptop screens (great for judges reviewing on a large monitor), the layout shifts gracefully into a **2-column daylight studio layout**: left column holds the `16:10` Live Viewfinder + Bottom Cockpit (`60%` width), while the right column displays the Live Harvest Tally, interactive Pattern Legend Cards, NHB Market Goal Switch, and Vision Lens CVD Simulator side-by-side (`40%` width)—zero scrolling required.

---

## 6. Frontend Tech Stack & Architecture Rules

### What to Keep vs. Cut

* **Keep:** React 18+, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Zustand, `lucide-react` (crisp icons), native HTML5 `<canvas>`, Browser MediaDevices API, Web Speech API, Browser Vibration API.
* **CUT Completely — Do NOT install `OpenCV.js`:** OpenCV.js adds an ~8 MB WebAssembly payload and stores every image `cv.Mat` on an unmanaged WebAssembly heap that JavaScript's garbage collector cannot free. Forgetting even a single `.delete()` during a 5 FPS loop causes Out-of-Memory tab crashes on Android phones. Native HTML5 Canvas performs frame resizing, JPEG compression, and geometric overlay rendering faster with zero WebAssembly leaks.

### Clean Folder Structure (`frontend/`)

```text
frontend/
├── index.html                        # Loads Atkinson Hyperlegible + Noto Sans Devanagari/Oriya
├── vite.config.ts                    # Tailwind v4 plugin + /api proxy to FastAPI (127.0.0.1:8000)
├── public/
│   ├── audio/                        # Tiny offline MP3 fallback clips (en/, hi/, or/)
│   └── samples/                      # Demo Sandbox sample tomato & leaf photos
└── src/
    ├── main.tsx
    ├── index.css                     # @import "tailwindcss"; + @theme daylight tokens
    ├── App.tsx                       # Root shell switching Welcome <-> Scanner + global SVG filters
    ├── types/
    │   └── detection.ts              # Frozen JSON contract + frontend state types
    ├── constants/
    │   ├── designTokens.ts           # Okabe-Ito canvas colors, pattern configs, vibration rhythms
    │   ├── translations.ts           # Complete EN / HI / OR dictionary + NHB market-goal copy
    │   └── mockSamples.ts            # Realistic mock frames & detections for Demo Sandbox
    ├── store/
    │   └── useIshiStore.ts           # Zustand store (reactive UI lane + transient 5 FPS lane)
    ├── hooks/
    │   ├── useCameraStream.ts        # Rear camera getUserMedia + clean teardown + error states
    │   ├── useBackendHealth.ts       # Polls /api/health every 5s for live connection pill
    │   └── useDetectionLoop.ts       # Self-scheduling <=5 FPS capture loop with in-flight lock
    ├── services/
    │   └── apiClient.ts              # Binary multipart JPEG upload + 2500ms AbortController timeout
    ├── logic/
    │   ├── coordinateMapper.ts       # Exact object-fit: cover projection + hit-testing on Freeze
    │   ├── resultProcessor.ts        # Confidence gate (0.30/0.55) + 3-frame IoU anti-flicker
    │   ├── patternRenderer.ts        # Offscreen 16x16 pattern tile cache + double-stroke AR painter
    │   └── feedbackEngine.ts         # Speech unlock, voiceschanged, 3s cooldown, MP3 + vibration
    └── components/
        ├── CvdSvgFilters.tsx         # Hidden SVG <defs> with exact linearRGB Viénot 1999 matrices
        ├── TopHeader.tsx             # Brand mark, EN/HI/OR switcher, Backend Health badge
        ├── WelcomeView.tsx           # Sunlit onboarding + interactive Tap-to-Feel Pattern Cards
        ├── ScannerViewport.tsx       # <video> + <canvas> stack, Vision Lens toggle, lighting banner
        ├── HarvestTallyBar.tsx       # Light-mode live counters + interactive class highlight filter
        ├── ControlDock.tsx           # Bottom thumb cockpit: Mode, Start/Pause, Freeze, Audio, Haptics
        ├── PatternGuideSheet.tsx     # Pull-up light-mode reference drawer + NHB tips
        └── PatternIcon.tsx           # Crisp reusable SVG medallions (Cross-Hatch, Dots, Stripes)
```

---

## 7. Step-by-Step Frontend Implementation Phases

Follow these **6 clean build phases** in order. Every phase ends with a concrete visual check you can verify in your browser before moving on.

---

### Phase 1: Project Scaffolding, Tailwind CSS v4 & Daylight Design Tokens

#### 1.1 Terminal Setup

Tailwind CSS v4 uses the native `@tailwindcss/vite` plugin—no `tailwind.config.js` or `postcss.config.js` is needed. (Note: Tailwind v4 supports Chrome 111+, Safari 16.4+, and Firefox 128+.)

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install tailwindcss @tailwindcss/vite zustand lucide-react
```

#### 1.2 Configure `vite.config.ts` (Tailwind v4 + Reverse Proxy)

Proxying `/api` to your teammate's local FastAPI server eliminates both **CORS errors** and **HTTPS-to-HTTP Mixed Content blocks** when testing on a real smartphone over Cloudflare Tunnel or USB.

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
```

#### 1.3 Load Accessible Fonts in `index.html`

Put Google Fonts `<link>` tags directly in `index.html` (avoiding the Tailwind v4 CSS `@import` ordering gotcha where external `@import url(...)` rules placed after `@import "tailwindcss"` are ignored):

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#FAF8F3" />
    <title>IshiLens — Accessible Crop & Leaf Inspector</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Noto+Sans+Devanagari:wght@500;700&family=Noto+Sans+Oriya:wght@500;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-canvas text-ink antialiased selection:bg-cobalt-tint selection:text-cobalt">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

#### 1.4 Define the "Sunlit Field" Light Theme in `src/index.css`

All variables defined inside `@theme` automatically generate Tailwind utility classes (`bg-canvas`, `text-ink`, `border-border-strong`, `bg-unripe-tint`, etc.):

```css
@import "tailwindcss";

@theme {
  /* Typography */
  --font-sans: "Atkinson Hyperlegible", "Noto Sans Devanagari", "Noto Sans Oriya", system-ui, sans-serif;

  /* Sunlit Field Light Surfaces */
  --color-canvas: #FAF8F3;
  --color-surface: #FFFFFF;
  --color-stone: #F0ECE2;

  /* Daylight Ink Hierarchy */
  --color-ink: #0F172A;
  --color-ink-soft: #334155;
  --color-ink-muted: #475569;
  --color-border-strong: #64748B;
  --color-border-subtle: #CBD5E1;

  /* CVD-Safe Brand Accent (Deep Cobalt) */
  --color-cobalt: #005A9C;
  --color-cobalt-dark: #00467A;
  --color-cobalt-tint: #E6F2FE;

  /* Light-Mode Semantic Crop Badges */
  --color-unripe-ink: #005A9C;
  --color-unripe-tint: #E0F2FE;

  --color-near-ink: #8A4B00;
  --color-near-accent: #B45309;
  --color-near-tint: #FEF3C7;

  --color-ripe-ink: #A83B00;
  --color-ripe-accent: #C2410C;
  --color-ripe-tint: #FFEDD5;

  --color-alert-ink: #86195E;
  --color-alert-accent: #A21CAF;
  --color-alert-tint: #FCE7F3;

  --color-healthy-ink: #00664B;
  --color-healthy-tint: #D1FAE5;

  /* Dark HUD Capsule (Camera Overlay Only) */
  --color-hud-bg: #0F172A;
}

@layer base {
  button, [role="button"] {
    touch-action: manipulation;
  }
  *:focus-visible {
    outline: 3px solid var(--color-cobalt);
    outline-offset: 2px;
  }
}
```

**Phase 1 Exit Check:** Run `npm run dev` and verify warm cream `#FAF8F3` background, crisp `Atkinson Hyperlegible` font rendering, and Cobalt focus rings on keyboard tabbing.

---

### Phase 2: Frozen TypeScript Contract & Zero-Re-Render Zustand Store

#### 2.1 `src/types/detection.ts`

Match the exact JSON schema your backend teammate exposes on `POST /detect`:

```ts
export type CropCategory = 'tomato' | 'leaf';

export type DetectionLabel =
  | 'unripe'
  | 'near_ripe'
  | 'ripe'
  | 'healthy_leaf'
  | 'spot_or_blight_leaf'
  | 'yellowing_or_viral_leaf'
  | 'uncertain';

export type PatternType =
  | 'diagonal_crosshatch'
  | 'polka_dots'
  | 'vertical_stripes'
  | 'dashed_warning_triangle'
  | 'solid_healthy_ring'
  | 'dashed_question';

export type ScanMode = 'tomato' | 'leaf' | 'both';
export type AppLanguage = 'en-IN' | 'hi-IN' | 'or-IN';
export type MarketGoal = 'local_mandi' | 'long_distance';
export type VisionSimMode = 'normal' | 'deuteranopia' | 'protanopia' | 'grayscale';

export interface DetectionBox {
  id: string;
  category: CropCategory;
  label: DetectionLabel;
  display_label: string;
  action_text: string;
  nhb_stage_hint: string | null;
  pattern_type: PatternType;
  confidence: number;
  is_uncertain: boolean;
  /** Normalized [x1, y1, x2, y2] in range [0.0, 1.0] */
  bbox_norm: [number, number, number, number];
}

export interface SceneSummary {
  ripe_count: number;
  near_ripe_count: number;
  unripe_count: number;
  uncertain_count: number;
  leaf_alert_count: number;
  primary_voice_cue: string;
}

export interface DetectResponse {
  frame_id: number;
  inference_ms: number;
  lighting_warning: boolean;
  detections: DetectionBox[];
  summary: SceneSummary;
}
```

#### 2.2 `src/store/useIshiStore.ts` (Two-Lane State Architecture)

Never let 5 FPS bounding-box updates re-render your entire React component tree. Separate **slow reactive UI state** (toggles, summary counts) from **transient canvas frame state** (consumed imperatively via `useIshiStore.subscribe(...)` inside `ScannerViewport.tsx` without triggering React re-renders, yielding 10 to 100x smoother rendering on budget Android phones):

```ts
import { create } from 'zustand';
import type {
  AppLanguage,
  DetectionBox,
  DetectionLabel,
  MarketGoal,
  ScanMode,
  SceneSummary,
  VisionSimMode,
} from '../types/detection';

interface IshiState {
  // Navigation & Connection
  screen: 'welcome' | 'scanner';
  demoSandbox: boolean;
  backendOnline: boolean;
  lastInferenceMs: number | null;
  lightingWarning: boolean;

  // Farmer Controls (Reactive via fine-grained selectors)
  isScanning: boolean;
  isFrozen: boolean;
  scanMode: ScanMode;
  language: AppLanguage;
  marketGoal: MarketGoal;
  audioEnabled: boolean;
  hapticEnabled: boolean;
  visionSim: VisionSimMode;
  activeFilter: DetectionLabel | 'all';
  selectedDetectionId: string | null;

  // Lightweight UI Summary
  summary: SceneSummary;

  // High-frequency 5 FPS array (read transiently via store.subscribe!)
  latestDetections: DetectionBox[];

  // Actions
  setScreen: (screen: 'welcome' | 'scanner') => void;
  setDemoSandbox: (enabled: boolean) => void;
  setBackendOnline: (online: boolean) => void;
  setScanning: (scanning: boolean) => void;
  toggleFreeze: () => void;
  setScanMode: (mode: ScanMode) => void;
  setLanguage: (lang: AppLanguage) => void;
  setMarketGoal: (goal: MarketGoal) => void;
  toggleAudio: () => void;
  toggleHaptic: () => void;
  setVisionSim: (mode: VisionSimMode) => void;
  setActiveFilter: (filter: DetectionLabel | 'all') => void;
  setSelectedDetectionId: (id: string | null) => void;
  pushFrameResult: (payload: {
    detections: DetectionBox[];
    summary: SceneSummary;
    inferenceMs: number;
    lightingWarning: boolean;
  }) => void;
}

const EMPTY_SUMMARY: SceneSummary = {
  ripe_count: 0,
  near_ripe_count: 0,
  unripe_count: 0,
  uncertain_count: 0,
  leaf_alert_count: 0,
  primary_voice_cue: '',
};

export const useIshiStore = create<IshiState>((set) => ({
  screen: 'welcome',
  demoSandbox: false,
  backendOnline: false,
  lastInferenceMs: null,
  lightingWarning: false,

  isScanning: false,
  isFrozen: false,
  scanMode: 'both',
  language: 'en-IN',
  marketGoal: 'local_mandi',
  audioEnabled: true,
  hapticEnabled: true,
  visionSim: 'normal',
  activeFilter: 'all',
  selectedDetectionId: null,

  summary: EMPTY_SUMMARY,
  latestDetections: [],

  setScreen: (screen) => set({ screen }),
  setDemoSandbox: (demoSandbox) => set({ demoSandbox }),
  setBackendOnline: (backendOnline) => set({ backendOnline }),
  setScanning: (isScanning) => set({ isScanning, isFrozen: false }),
  toggleFreeze: () =>
    set((s) => ({
      isFrozen: !s.isFrozen,
      selectedDetectionId: null,
    })),
  setScanMode: (scanMode) => set({ scanMode }),
  setLanguage: (language) => set({ language }),
  setMarketGoal: (marketGoal) => set({ marketGoal }),
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  toggleHaptic: () => set((s) => ({ hapticEnabled: !s.hapticEnabled })),
  setVisionSim: (visionSim) => set({ visionSim }),
  setActiveFilter: (activeFilter) => set({ activeFilter }),
  setSelectedDetectionId: (selectedDetectionId) => set({ selectedDetectionId }),

  pushFrameResult: ({ detections, summary, inferenceMs, lightingWarning }) =>
    set({
      latestDetections: detections,
      summary,
      lastInferenceMs: inferenceMs,
      lightingWarning,
    }),
}));
```

---

### Phase 3: Camera Stream, Self-Scheduling 5 FPS Capture & API Transport

#### 3.1 Rear Camera Hook (`src/hooks/useCameraStream.ts`)

Always request the rear camera gently using `{ ideal: "environment" }` so laptops without a rear lens still open their webcam seamlessly. On the `<video>` element itself, **always include `autoPlay`, `playsInline`, and `muted`**—otherwise iOS Safari refuses inline live playback.

```ts
import { useEffect, useState, type RefObject } from 'react';

export function useCameraStream(videoRef: RefObject<HTMLVideoElement | null>, active: boolean) {
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!active) {
      setReady(false);
      return;
    }

    let cancelled = false;
    let stream: MediaStream | null = null;

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          'Camera API unavailable. Open IshiLens over HTTPS (Cloudflare Tunnel) or localhost (USB adb reverse).'
        );
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setReady(true);
          setError(null);
        }
      } catch (err) {
        setError(
          err instanceof DOMException && err.name === 'NotAllowedError'
            ? 'Camera permission was denied. Please allow camera access in browser settings.'
            : 'Could not open rear camera. Try Demo Sandbox mode or check another app using the camera.'
        );
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setReady(false);
    };
  }, [active, videoRef]);

  return { ready, error };
}
```

#### 3.2 Binary Multipart Upload (`src/services/apiClient.ts`)

Send raw binary JPEG `Blob` files via `FormData` instead of Base64 JSON—Base64 inflates every frame by 33.3% (raising a typical 40 KB 5 FPS stream from `1.60 Mbps` to `2.13 Mbps`). Enforce a `2500 ms` `AbortController` timeout so network stalls never hang the capture loop:

```ts
import type { DetectResponse, ScanMode } from '../types/detection';

export async function postFrameForDetection(
  jpegBlob: Blob,
  mode: ScanMode,
  frameId: number
): Promise<DetectResponse> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 2500);

  try {
    const formData = new FormData();
    formData.append('file', jpegBlob, `frame_${frameId}.jpg`);

    const response = await fetch(`/api/detect?mode=${mode}&frame_id=${frameId}`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Detection server returned HTTP ${response.status}`);
    }

    return (await response.json()) as DetectResponse;
  } finally {
    window.clearTimeout(timeout);
  }
}
```

#### 3.3 Self-Scheduling 5 FPS Capture Loop (`src/hooks/useDetectionLoop.ts`)

**Never use `setInterval(..., 200)`!** Use an in-flight guarded `setTimeout` loop scaled down to a `640 px` longest edge (matching YOLOv11n's native inference resolution) at JPEG quality `0.72`:

* Frame budget ceiling for 5 FPS is `200 ms`.
* After each request returns, wait `Math.max(0, 200 - elapsedMs)` before encoding the next frame.
* Fast responses hold a steady `5.0 FPS`; slow responses drop gracefully to `3–4 FPS` with zero request pile-up or lag backlog.

---

### Phase 4: Stage 4 Result Logic (Coordinate Mapping, Uncertainty Gate & Anti-Flicker)

#### 4.1 Exact `object-fit: cover` Coordinate Projection (`src/logic/coordinateMapper.ts`)

Because the live `<video>` uses CSS `object-fit: cover` to fill the rounded viewfinder without black bars, CSS crops overhanging edges whenever the camera stream aspect ratio differs from the screen container. Projecting normalized bounding boxes `[x1, y1, x2, y2]` accurately requires computing the uniform cover scale and center crop offsets:

$$s = \max\left(\frac{W_{\text{disp}}}{W_{\text{vid}}},\, \frac{H_{\text{disp}}}{H_{\text{vid}}}\right), \quad W_{\text{ren}} = W_{\text{vid}} \cdot s, \quad H_{\text{ren}} = H_{\text{vid}} \cdot s$$

$$\text{offset}_x = \frac{W_{\text{ren}} - W_{\text{disp}}}{2}, \quad \text{offset}_y = \frac{H_{\text{ren}} - H_{\text{disp}}}{2}$$

$$x_{\text{screen}} = x_{\text{norm}} \cdot W_{\text{ren}} - \text{offset}_x, \quad y_{\text{screen}} = y_{\text{norm}} \cdot H_{\text{ren}} - \text{offset}_y$$

For example, mapping a landscape `1280x720` stream onto a `390x700` portrait phone viewport crops `427.2 px` from each horizontal side—applying this exact projection locks every geometric pattern squarely onto the tomato:

```ts
export interface ScreenRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function mapNormBoxToCoverScreen(
  bboxNorm: [number, number, number, number],
  videoW: number,
  videoH: number,
  dispW: number,
  dispH: number
): ScreenRect {
  const scale = Math.max(dispW / videoW, dispH / videoH);
  const renderedW = videoW * scale;
  const renderedH = videoH * scale;
  const offsetX = (renderedW - dispW) / 2;
  const offsetY = (renderedH - dispH) / 2;

  const x1 = bboxNorm[0] * renderedW - offsetX;
  const y1 = bboxNorm[1] * renderedH - offsetY;
  const x2 = bboxNorm[2] * renderedW - offsetX;
  const y2 = bboxNorm[3] * renderedH - offsetY;

  return {
    x: x1,
    y: y1,
    w: Math.max(0, x2 - x1),
    h: Math.max(0, y2 - y1),
  };
}
```

#### 4.2 Confidence Gate & 3-Frame IoU Temporal Smoother (`src/logic/resultProcessor.ts`)

1. **Two-Tier Safety Gate (Slide 4 Requirement):** Drop detections below `0.30` confidence. Convert detections between `0.30` and `0.55` confidence into `label: 'uncertain'`, `pattern_type: 'dashed_question'`, and `display_label: 'PLEASE INSPECT'` so the app never guesses falsely.
2. **3-Frame Majority Smoothing:** Maintain a rolling window of the last 3 frames. Match boxes across frames using Intersection over Union:

$$\text{IoU}(A, B) = \frac{\text{Area}(A \cap B)}{\text{Area}(A \cup B)} \ge 0.40$$

Only switch a tracked tomato's displayed pattern when the new class wins at least **2 out of the last 3 frames**. This eliminates visual flicker when wind rustles leaves.
3. **Dynamic NHB Market-Goal Remapping:** Whenever `marketGoal === 'long_distance'`, rewrite `near_ripe` action copy to highlight Breaker/Pink shipping readiness per National Horticulture Board guidance.

---

### Phase 5: Stage 5 Visual Patterns, CVD Simulator & Multimodal Feedback

#### 5.1 Cached Offscreen Canvas Pattern Renderer (`src/logic/patternRenderer.ts`)

Generate each `16x16` geometric pattern **once** into offscreen tile canvases and cache the resulting `CanvasPattern` objects so painting 10 overlapping tomatoes at 5 FPS takes under `3 ms`. Always scale the main overlay canvas backing buffer by `window.devicePixelRatio` for razor-sharp diagonal lines and polka dots on high-DPI phones.

```ts
import type { DetectionBox, PatternType } from '../types/detection';
import { mapNormBoxToCoverScreen } from './coordinateMapper';

const HUD_STYLES: Record<
  PatternType,
  { stroke: string; pillAccent: string; shortTag: string; dashed?: boolean }
> = {
  diagonal_crosshatch: { stroke: '#56B4E9', pillAccent: '#56B4E9', shortTag: 'UNRIPE' },
  polka_dots: { stroke: '#F0E442', pillAccent: '#F0E442', shortTag: 'NEAR RIPE' },
  vertical_stripes: { stroke: '#D55E00', pillAccent: '#FF7F3F', shortTag: 'RIPE' },
  dashed_warning_triangle: {
    stroke: '#CC79A7',
    pillAccent: '#CC79A7',
    shortTag: 'LEAF ALERT',
    dashed: true,
  },
  solid_healthy_ring: { stroke: '#009E73', pillAccent: '#009E73', shortTag: 'HEALTHY' },
  dashed_question: {
    stroke: '#E2E8F0',
    pillAccent: '#E2E8F0',
    shortTag: 'PLEASE INSPECT',
    dashed: true,
  },
};

const patternCache = new Map<PatternType, CanvasPattern | null>();

function getPattern(ctx: CanvasRenderingContext2D, type: PatternType): CanvasPattern | null {
  if (patternCache.has(type)) return patternCache.get(type)!;

  const tile = document.createElement('canvas');
  tile.width = 16;
  tile.height = 16;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  const color = HUD_STYLES[type].stroke;
  tctx.strokeStyle = color;
  tctx.fillStyle = color;

  if (type === 'diagonal_crosshatch') {
    // Slide 2 UNRIPE: diagonal cross-hatch mesh
    tctx.lineWidth = 2;
    tctx.beginPath();
    tctx.moveTo(0, 0);
    tctx.lineTo(16, 16);
    tctx.moveTo(16, 0);
    tctx.lineTo(0, 16);
    tctx.stroke();
  } else if (type === 'polka_dots') {
    // Slide 2 NEAR RIPE: crisp polka dots
    tctx.beginPath();
    tctx.arc(4, 4, 2.4, 0, Math.PI * 2);
    tctx.arc(12, 12, 2.4, 0, Math.PI * 2);
    tctx.fill();
  } else if (type === 'vertical_stripes') {
    // Slide 2 RIPE: bold vertical stripes
    tctx.lineWidth = 3;
    tctx.beginPath();
    tctx.moveTo(4, 0);
    tctx.lineTo(4, 16);
    tctx.moveTo(12, 0);
    tctx.lineTo(12, 16);
    tctx.stroke();
  } else {
    patternCache.set(type, null);
    return null;
  }

  const created = ctx.createPattern(tile, 'repeat');
  patternCache.set(type, created);
  return created;
}

export function drawDetectionsOverlay(
  canvas: HTMLCanvasElement,
  detections: DetectionBox[],
  videoW: number,
  videoH: number,
  activeFilter: string,
  selectedId: string | null
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const dispW = canvas.clientWidth;
  const dispH = canvas.clientHeight;

  if (canvas.width !== Math.round(dispW * dpr) || canvas.height !== Math.round(dispH * dpr)) {
    canvas.width = Math.round(dispW * dpr);
    canvas.height = Math.round(dispH * dpr);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, dispW, dispH);

  for (const det of detections) {
    if (activeFilter !== 'all' && det.label !== activeFilter) continue;

    const rect = mapNormBoxToCoverScreen(det.bbox_norm, videoW, videoH, dispW, dispH);
    if (rect.w < 12 || rect.h < 12) continue;

    const style = HUD_STYLES[det.pattern_type];
    const isSelected = selectedId === det.id;

    // 1. Semi-transparent geometric pattern fill inside the box
    const pat = getPattern(ctx, det.pattern_type);
    if (pat) {
      ctx.save();
      ctx.globalAlpha = isSelected ? 0.48 : 0.34;
      ctx.fillStyle = pat;
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
      ctx.fill();
      ctx.restore();
    }

    // 2. Double-stroke high-contrast border (dark outer + Okabe-Ito inner)
    ctx.save();
    if (style.dashed) ctx.setLineDash([8, 6]);
    ctx.lineWidth = isSelected ? 7 : 5;
    ctx.strokeStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
    ctx.stroke();

    ctx.lineWidth = isSelected ? 4 : 3;
    ctx.strokeStyle = style.stroke;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
    ctx.stroke();
    ctx.restore();

    // 3. Dark Obsidian Pill Label (#0F172A) pinned safely inside viewport
    const labelText = det.display_label || style.shortTag;
    ctx.font = '700 13px "Atkinson Hyperlegible", sans-serif';
    const textW = ctx.measureText(labelText).width;
    const pillW = textW + 24;
    const pillH = 26;
    const pillX = Math.max(8, Math.min(rect.x, dispW - pillW - 8));
    const pillY = rect.y - pillH - 6 >= 8 ? rect.y - pillH - 6 : rect.y + 8;

    ctx.save();
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = style.pillAccent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 999);
    ctx.fill();
    ctx.stroke();

    // Pattern swatch dot + crisp uppercase text
    ctx.fillStyle = style.pillAccent;
    ctx.beginPath();
    ctx.arc(pillX + 11, pillY + pillH / 2, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, pillX + 20, pillY + pillH / 2 + 0.5);
    ctx.restore();
  }
}
```

#### 5.2 Exact Linear-RGB CVD Simulator SVG (`src/components/CvdSvgFilters.tsx`)

Render this once at the root of `App.tsx`, then apply `style={{ filter: visionSim === 'deuteranopia' ? 'url(#cvd-deuteranopia)' : ... }}` **exclusively to the `<video>` element** so the AR overlay canvas stays 100% vivid. Both matrices below use the Viénot, Brettel & Mollon (1999) linear-RGB projections with explicit `color-interpolation-filters="linearRGB"` to prevent browser gamma distortion:

```tsx
export function CvdSvgFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute pointer-events-none">
      <defs>
        <filter id="cvd-protanopia" colorInterpolationFilters="linearRGB">
          <feColorMatrix
            type="matrix"
            in="SourceGraphic"
            values="
              0.10889 0.89111 0.00000 0 0
              0.10889 0.89111 0.00000 0 0
              0.00447 -0.00447 1.00000 0 0
              0       0       0       1 0"
          />
        </filter>
        <filter id="cvd-deuteranopia" colorInterpolationFilters="linearRGB">
          <feColorMatrix
            type="matrix"
            in="SourceGraphic"
            values="
              0.29031 0.70969 0.00000 0 0
              0.29031 0.70969 0.00000 0 0
              -0.02197 0.02197 1.00000 0 0
              0       0       0       1 0"
          />
        </filter>
      </defs>
    </svg>
  );
}
```

#### 5.3 Bulletproof Voice & Vibration Engine (`src/logic/feedbackEngine.ts`)

Handle every real-world mobile quirk deliberately:

1. **User-Gesture Unlock:** Mobile browsers (Android Chrome & iOS Safari) silently drop `speechSynthesis.speak()` calls triggered from timers or fetch callbacks until unlocked inside a real tap event. Call `unlockAudioOnGesture()` inside both the **"Start Scanning"** button `onClick` and the Welcome screen's Tap-to-Feel Pattern cards.
2. **Explicit `lang` + `voiceschanged` + Offline MP3 Fallback:** Always set `utterance.lang = language` (`en-IN`, `hi-IN`, or `or-IN`) because setting `.voice` alone can fail on Android Chrome Google voices. Attach a `voiceschanged` listener with a short fallback timeout and prefer `localService === true` voices. Because Chrome on Android sometimes lists regional languages whose offline Google TTS packs are not installed yet (causing silent English fallbacks), bundle 6–8 tiny pre-recorded MP3 files in `public/audio/{en,hi,or}/` and fall back to HTML5 `new Audio(url).play()` when a Hindi or Odia native voice is unavailable!
3. **Cooldowns & Anti-Spam:** Enforce a **3-second speech cooldown** and announce only when the dominant scene summary changes, calling `speechSynthesis.cancel()` right before speaking a fresh alert. Enforce a **2-second vibration cooldown** and always check `if (typeof navigator !== 'undefined' && 'vibrate' in navigator)`.
4. **iOS Safari Compatibility Banner:** Because Safari on iOS has zero support for `navigator.vibrate()`, detect `!('vibrate' in navigator)` and render a calm light-mode info chip in the settings sheet: *"Visual patterns & voice guidance active. Phone vibration requires Android Chrome."*

---

### Phase 6: Local-to-Phone Networking, Accessibility Audits & Demo Polish

Because mobile browsers **block `getUserMedia()` on plain `http://192.168.x.x`** local Wi-Fi URLs, verify both smartphone testing bridges before Demo Day:

| Bridge Method | Command to Run on Laptop | URL Opened on Android Chrome | Best Used For |
| --- | --- | --- | --- |
| **USB Cable (Zero-Wi-Fi Offline Failover)** | `adb reverse tcp:5173 tcp:5173` | `http://localhost:5173` (trusted Secure Context!) | Hackathon venue judging when hall Wi-Fi is crowded or blocked |
| **Wireless HTTPS (Cloudflare Quick Tunnel)** | `cloudflared tunnel --url http://localhost:5173` | `https://<random>.trycloudflare.com` | Walking around freely while holding real tomato plants |
| **Local LAN HTTPS (`vite-plugin-mkcert`)** | `npm i -D vite-plugin-mkcert` | `https://192.168.x.x:5173` | Offline Wi-Fi router demos without internet access |

---

## 8. Frontend QA & Judge-Readiness Checklist

Complete every item below on your real **Android Chrome** phone before final presentation:

- [ ] **True Zero-Color Grayscale Audit:** Turn on Android *Developer Options -> Simulate color space -> Monochromacy* (or tap `Vision Lens -> Grayscale` inside the app). Scan Unripe, Near Ripe, Ripe, Leaf Alert, and Uncertain objects—confirm all 5 states are immediately recognizable by geometric pattern and text alone.
- [ ] **Outdoor Sunlight Readability Check:** Take the phone outside into bright daylight. Confirm warm cream `#FAF8F3` cards, `#0F172A` text, Cobalt `#005A9C` primary buttons, and `#0F172A` camera HUD pills stay sharp with zero washed-out labels.
- [ ] **One-Handed Thumb Test:** Hold the phone in one hand and tap *Start/Pause*, *Freeze*, *Scan Mode*, and *Audio* without stretching across the top half of the screen; confirm all buttons feel spacious (`>= 48px`).
- [ ] **Coordinate Alignment Check:** Point the camera at a tomato in the center, top-left corner, and bottom-right corner in portrait mode; verify the cross-hatch/stripe box hugs the tomato accurately without vertical or horizontal drift.
- [ ] **Uncertain "Please Inspect" Check:** Cover half of a tomato with fingers or shake the phone; verify the box cleanly switches to the dashed slate **`PLEASE INSPECT`** badge instead of flickering between ripeness classes.
- [ ] **Voice & Vibration Check:** Pre-download Google TTS packs for **English (India)**, **Hindi**, and **Odia** on your Android demo phone (*Settings -> Languages & input -> Text-to-speech -> Google TTS -> Download languages*), verify offline MP3 fallback clips play cleanly, and test all 4 vibration rhythms.
- [ ] **Backend Disconnect Resilience:** Stop the FastAPI server while scanning—confirm the header pill smoothly changes from `AI Server: Ready` to `Server Offline (Switch to Demo Sandbox)` with zero blank screens or uncaught console errors.

---

## 9. Recommended 3-Day Solo Frontend Build Schedule

| Milestone | Focus Area | Concrete Deliverable |
| --- | --- | --- |
| **Day 1 Morning** | Phase 1 & Phase 2 | Vite + React + TS + Tailwind v4 setup, "Sunlit Field" `@theme` tokens, `detection.ts`, two-lane Zustand store, reusable SVG `PatternIcon` medallions. |
| **Day 1 Afternoon** | Phase 4 & Welcome UI | `WelcomeView.tsx` with interactive Tap-to-Feel Pattern Cards, `TopHeader.tsx` (EN/HI/OR + NHB Market Goal switcher), and `mockSamples.ts` Demo Sandbox. |
| **Day 2 Morning** | Phase 3 & Phase 5 (Visuals) | `useCameraStream.ts`, `coordinateMapper.ts`, `patternRenderer.ts` (cached `16x16` patterns + dark pills), `CvdSvgFilters.tsx`, and `ScannerViewport.tsx`. |
| **Day 2 Afternoon** | Phase 5 (Audio/Haptics) & Controls | `feedbackEngine.ts` (speech unlock, cooldowns, MP3 fallbacks, vibration pulses), `HarvestTallyBar.tsx`, `ControlDock.tsx`, and Freeze-and-Tap-Box inspection. |
| **Day 3 Morning** | Live Backend Hookup | Connect `apiClient.ts` + `useDetectionLoop.ts` to teammate's real FastAPI `/detect` via Vite `/api` proxy, tune 3-frame IoU anti-flicker on real tomatoes. |
| **Day 3 Afternoon** | Phase 6 Field & Judge Polish | Test `cloudflared` + USB `adb reverse` on Android Chrome, complete the Grayscale + Sunlight + Multilingual QA checklist, and rehearse the **Vision Lens Deuteranopia** live judge reveal! |

---

## 10. AgroFirm Botanical Editorial Evolution (Phases 7–10 Summary)

Building on Phases 1–6 (all core implementation `[x]` complete), Phases 7–10 elevate the storefront/onboarding experience and field cockpit framing using the **AgroFirm - Modern Agriculture & Sustainable Farming Website** editorial structure ([Dribbble 27783050](https://dribbble.com/shots/27783050-AgroFirm-Modern-Agriculture-Sustainable-Farming-Website)) while strictly preserving IshiLens's **Zero Red-Green Reliance** and **Sunlit Field Accessibility** guarantees:

1. **Palette Evolution ("Botanical Editorial × Sunlit Field"):** Retain `#FAF8F3` Sunlit Cream canvas and `#FFFFFF` cards; warm secondary wells with `#EEF2EC` Sage Linen; adopt **Deep Botanical Pine (`#0B5D46`, hover `#074433`, tint `#E5F3EE`)** as the primary agricultural brand & editorial CTA accent (`8.1:1` white-on-pine contrast). **Strict Boundary:** All 6 detection badges (`#005A9C` Unripe Cobalt, `#8A4B00` Near Ripe Ochre, `#A83B00` Ripe Vermilion, `#86195E` Leaf Alert Magenta, `#00664B` Healthy Teal, `#0F172A` Uncertain) and Okabe-Ito `<canvas>` AR strokes remain locked so Deuteranopia/Protanopia/Grayscale separation stays 100% intact.
2. **Expressive Agricultural Display Typography:** Pair `Bricolage Grotesque` (`font-display`) editorial headings with `Atkinson Hyperlegible` + `Noto Sans Devanagari` + `Noto Sans Oriya` body/numeric/multilingual text.
3. **Editorial Landing Flow (`WelcomeView.tsx` & `TopHeader.tsx`):**
   - **Asymmetric Split Hero:** Clean display `<h1>` heading (zero eyebrow kicker clutter), primary `56–64px` Botanical Pine `Start Scanning` CTA + Demo Sandbox trigger, paired with a framed live tomato cluster showcase (`/samples/mixed-cluster.jpg`) carrying interactive clickable geometric AR callouts (`RIPE`, `NEAR RIPE`, `UNRIPE`).
   - **3-Step Farmer Quick-Start Flow & NHB Destination Protocol:** Structured horizontal hairline step guide (`Select Goal` -> `Scan or Snap` -> `Follow Shape & Pulse`) plus upgraded `MarketGoalSwitch`.
   - **Interactive Tap-to-Feel & Hear Cards + Asymmetric Empathy Lens Band + Footer:** Enlarged SVG pattern swatches paired with visual haptic rhythm bars, interactive `Normal` vs `Deuteranopia` vs `Grayscale` produce preview proving zero red-green reliance before launching the camera, and an anchored quick-launch footer—100% localized in English, Hindi, and Odia.
4. **Full Task Breakdown:** Tracked in [2026-11-28-ishilens-frontend.md](file:///c:/Users/rohit%20jain/OneDrive/Documents/Nirman-IshiLens/docs/superpowers/plans/2026-11-28-ishilens-frontend.md) (Phases 7–10) to keep all planning strictly within these 2 files.

---

## 11. Farmer Operations Dashboard Specification (Phases 11–14)

### 11.1 Shift from Marketing Landing Page to Farmer Field Cockpit

In real agricultural field conditions, farmers do not need or want to read long marketing copy, promotional storytelling, or abstract project explanations on their smartphones. Educational marketing content will reside on a separate future website. 

The IshiLens web application itself must open directly into a **high-efficiency, mobile-first Farmer Operations Dashboard** designed for one-handed operation in bright sunlight.

### 11.2 Core Dashboard Modules & Bento Layout (Mobile-First)

```text
+-------------------------------------------------------+
| [IshiLens Crest]  [Plot 4: North v]  [84k Lux] [EN|HI|OR]| <- 48px Compact Field Bar
+-------------------------------------------------------+
| QUICK LAUNCHPAD                                       |
| +---------------------------------------------------+ |
| | [>] LIVE CROP SCANNER (Primary 60px Pine CTA)     | | <- Opens rear camera 5 FPS loop
| +---------------------------------------------------+ |
| | [o] Snap Cluster Photo  |  [::] Demo Sandbox      | | <- Secondary 48px touch cards
| +---------------------------------------------------+ |
|                                                       |
| HARVEST READINESS BENTO (White Card #FFFFFF)          |
| +---------------------------------------------------+ |
| | READINESS INDEX: 68% Ready to Pick                | | <- Circular SVG gauge / metric
| | [||| Ripe: 14]   [::: Breaker: 8]   [/// Unripe: 22]| | <- Tap chip to filter scan
| +---------------------------------------------------+ |
|                                                       |
| CROP HEALTH & BLIGHT SENTRY                           |
| +---------------------------------------------------+ |
| | [Check Ring] Canopy Health: 98% Normal            | | <- Double-ring checkmark
| | [Inspect Foliage Action Button]                   | | <- Direct leaf inspection
| +---------------------------------------------------+ |
|                                                       |
| NHB MARKET ADVISORY & DESTINATION PROTOCOL            |
| [ ( * Local Mandi )   |   ( Long-Distance Transit ) ] | <- 48px Segmented Switch
| +---------------------------------------------------+ |
| | Dynamic harvest timing payoff recommendation      | | <- Actionable market guidance
| +---------------------------------------------------+ |
|                                                       |
| TACTILE VIBRATION & VOICE TRAINER                     |
| +---------------------------------------------------+ |
| | [/// Unripe: 100ms] [::: Breaker: 2-Tap] [||| Ripe]| | <- Tap-to-feel training strip
| +---------------------------------------------------+ |
|                                                       |
| RECENT SCAN LOG & BATCH TELEMETRY                     |
| +---------------------------------------------------+ |
| | Latest Plot Scans • 44 Tomatoes Audited • Reset   | | <- Batch inspection ledger
| +---------------------------------------------------+ |
|                                                       |
| STICKY MOBILE DOCK (Fixed Bottom #FFFFFF)             |
| [ Dashboard (Active) ]  [ Live Scanner ]  [ Guide ]   | <- 56px Quick navigation bar
+-------------------------------------------------------+
```

### 11.3 Accessibility & Mobile Ergonomics Invariants

1. **Sunlit Field Color Palette:** Retain `#FAF8F3` Cream canvas, `#FFFFFF` Surface cards, `#EEF2EC` Sage wells, `#0B5D46` Botanical Pine accents, and strict Okabe-Ito CVD tokens (`#005A9C`, `#8A4B00`, `#A83B00`, `#86195E`, `#00664B`, `#0F172A`).
2. **Zero Red-Green Reliance:** All data metrics, status cards, and dials pair numbers and text with geometric patterns (`vertical_stripes`, `polka_dots`, `diagonal_crosshatch`, `dashed_warning_triangle`, `solid_healthy_ring`).
3. **Thumb-Zone Optimization:** Primary launch actions sit within the thumb reach zone; sticky bottom navigation allows effortless switching without stretching to top corners.
4. **Touch Target Floor:** Primary launch buttons `>= 56px–60px` height; all chips, toggles, and secondary buttons `>= 48x48px` with `>= 8px` spacing.
5. **Multilingual Purity:** Zero hardcoded text; complete dictionary coverage across `en-IN`, `hi-IN`, and `or-IN`.

---

## 12. Camera-First Redesign Specification ("Google Lens Meets Tactile Soundboard" — Phases 15–18)

> **Supersedes Section 10–11 Editorial & Dashboard Flows:** Following field usability review, the multi-card scrolling dashboard and marketing copy are replaced by a **Camera-First, Zero-Reading** interface designed specifically for budget Android smartphones (Chrome `360px+` viewport, `>= 640px` height) in harsh outdoor sunlight.

### 12.1 Non-Negotiable Architecture & Copy Rules

1. **Zero Scrolling on Primary Screens (`h-dvh overflow-hidden`):** Both primary screens fit cleanly inside `100dvh` with zero vertical or horizontal scrolling.
2. **1–3 Word UI Cap & Native Language Switcher:** Every visible button/badge label is capped at 1–3 words so nothing truncates with `...` on `360px` viewports. Replace `"EN | HI | OR"` with native scripts: **`Eng | हिंदी | ଓଡ଼ିଆ`**.
3. **Zero Color Words Anywhere:** Forbidden color terms (`red`, `green`, `yellow`, `pink`, `vermilion`, plus Hindi/Odia equivalents `लाल`, `हरा`, `गुलाबी`, `पीला`, `ଲାଲ୍`, `ସବୁଜ`, `ଗୋଲାପୀ`, `ହଳଦିଆ`) must never appear in UI copy or voice cues; anchor every cue to geometric patterns and physical actions.
4. **High-Contrast Outdoor System (`#111827` Surfaces + Okabe-Ito Accents):**
   - Primary cards, HUD bars, floating pills, and canvas outer strokes (`5px`) use `#111827` with crisp `#FFFFFF` ink (`17.74:1`) paired with verified WCAG 2.1 AA Okabe-Ito accents (`3px` inner border & pattern swatch):
     - `UNRIPE`: `diagonal_crosshatch`, `#56B4E9` (`7.69:1` on `#111827`), `Leave to grow` / `Leave It`, `[100]`
     - `NEAR RIPE`: `polka_dots`, `#F0E442` (`13.42:1` on `#111827`), `Check Soon` (Local) / `Pick for Ship` (Ship), `[100, 80, 100]`
     - `RIPE`: `vertical_stripes`, `#D55E00` (`4.59:1` on `#111827`), `Pick Now` / `Ready to harvest`, `[80, 60, 80, 60, 80]`
     - `LEAF ALERT`: `dashed_warning_triangle`, `#CC79A7` (`5.80:1` on `#111827`), `Check Leaf`, `[250, 100, 250]`
     - `PLEASE INSPECT` (Uncertain `0.30–0.55`): `dashed_question`, `#FFFFFF` (`17.74:1` on `#111827`), `Check closely`, no vibration
5. **Thumb-Zone Ergonomics:** Every bottom-third interactive control (`Local|Ship`, clickable Icon-Only Tally Pill, `[ Fruit | Leaf | Both ]` cycler, `Scan|Patterns` nav tabs, and all 4 Soundboard cards) enforces `>= 56x56px` (`min-h-14`), with a centered `68x68px` (`w-[68px] h-[68px]`) camera shutter CTA.

### 12.2 Screen & Drawer Blueprint (2 Screens + 1 Hidden Drawer)

```text
================================================================
SCREEN 1: LIVE SCANNER (Default Home Screen — 100dvh full-bleed)
================================================================
+--------------------------------------------------------------+
| [ Eng | हिंदी | ଓଡ଼ିଆ ]                      [ 🔊 ]  [ ⚙️ ]  | <- Top Floating Bar (#111827/85)
|              [ ☀️ Too Bright / 🌙 Too Dark ]                 | <- Conditional only on warning
|                                                              |
|                FULL-BLEED LIVE CAMERA <video>                |
|            + Unfiltered AR Overlay <canvas> (5 FPS)          |
|         5px #111827 outer + 3px Okabe-Ito pattern boxes      |
|                                                              |
|              [ 🏪 Local  |  🚚 Ship ]                        | <- Compact 2-pill toggle (>=56px)
|         [ ||| 2  ·  ::: 1  ·  ### 3 ]  (Tap = Speak)         | <- Clickable Icon-Only Tally (#111827)
|   [ 🍅 Fruit / 🌿 Leaf / Both ]     ( 📷 START / PAUSE )      | <- >=56px cycler + 68x68px shutter
+--------------------------------------------------------------+
|     [ 📷 Scan (Active) ]     |     [ 📖 Patterns ]           | <- Fixed 2-tab Bottom Nav (>=56px)
+--------------------------------------------------------------+

================================================================
SCREEN 2: "TAP-TO-FEEL" PATTERN SOUNDBOARD (100dvh zero-scroll)
================================================================
+--------------------------------------------------------------+
| [ Eng | हिंदी | ଓଡ଼ିଆ ]                      [ 🔊 ]  [ ⚙️ ]  |
+--------------------------------------------------------------+
| [ 48px ||| ]   RIPE         Pick Now            ■ ■ ■        | <- Stacked #111827 card 1 (>=56px)
| [ 48px ::: ]   NEAR RIPE    Check Soon*         ■ ■          | <- *Dynamic w/ Ship mode
| [ 48px ### ]   UNRIPE       Leave It            ■            | <- Stacked #111827 card 3
| [ 48px /!\ ]   LEAF ALERT   Check Leaf          ▬▬ ▬▬        | <- Stacked #111827 card 4
+--------------------------------------------------------------+
|        [ 📷 Scan ]           |     [ 📖 Patterns (Active) ]  |
+--------------------------------------------------------------+

HIDDEN JUDGE / DEMO DRAWER (Triggered by Top-Right ⚙️ Gear):
- CVD Deuteranopia Simulator Toggle (filters <video>/<img> ONLY; keeps <canvas> sharp)
- Demo Sandbox Toggle + Sample Selector (Mixed / Leaf / Low Light)
- Live System Diagnostics (/api/health Online/Offline, Latency ms, Live FPS)
```

### 12.3 Full Phase-Wise Execution Plan (Phases 15–18)
Tracked step-by-step in [2026-11-28-ishilens-frontend.md](file:///c:/Users/rohit%20jain/OneDrive/Documents/Nirman-IshiLens/docs/superpowers/plans/2026-11-28-ishilens-frontend.md#L683) (strictly maintaining the 2-file planning rule and preserving all prior `[x]` completed tasks).