# IshiLens Frontend — Phase-Wise Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `subagent-driven-development` (recommended) or `executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build **IshiLens**, a colour-accessible, sunlit-field React + TypeScript tomato and leaf inspection web app for Indian farmers (Nirman 6.0 Hackathon 2026, Team Coding Mavericks) that operates identically in grayscale/CVD vision, supports English/Hindi/Odia voice and haptic cues, and runs at up to 5 FPS against a FastAPI YOLO backend or an offline Demo Sandbox.

**Architecture:** A two-view React 18+ SPA (`WelcomeView` pattern trainer and `ScannerViewport` field cockpit) backed by a two-lane Zustand store (`useIshiStore`) that isolates slow reactive UI controls from high-frequency 5 FPS detection arrays consumed imperatively via `store.subscribe()`. Frame capture uses an offscreen HTML5 `<canvas>` downscaled to 640 px max edge and binary multipart JPEG uploads (`AbortController` 2500 ms timeout), passing results through a Stage 4 confidence/IoU temporal stabilizer (`resultProcessor`) and `object-fit: cover` projector (`coordinateMapper`) into a cached 16×16 geometric `CanvasPattern` renderer (`patternRenderer`) with linear-RGB SVG CVD filters (`CvdSvgFilters`) applied strictly to the video/sample layer.

**Tech Stack:** React 18+, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Zustand, `lucide-react`, HTML5 Canvas, MediaDevices API, Web Speech API (`speechSynthesis`), Vibration API, Vitest + React Testing Library + jsdom.

**Spec:** [planning.md](../../planning.md)

---

## Global Constraints

- **Light Theme Only ("Sunlit Field"):** Base canvas `#FAF8F3`, card surface `#FFFFFF`, stone well `#F0ECE2`, ink `#0F172A`, primary brand CTA Cobalt `#005A9C` (hover `#00467A`), dark obsidian `#0F172A` used **exclusively** for floating AR camera label pills and double-stroke outlines.
- **Zero Red-Green Dependency:** Every crop/leaf state must be 100% distinguishable in pure grayscale/deuteranopia/protanopia via geometric patterns (`diagonal_crosshatch`, `polka_dots`, `vertical_stripes`, `dashed_warning_triangle`, `solid_healthy_ring`, `dashed_question`), text tags, voice, and vibration rhythms.
- **No OpenCV.js:** Do NOT install `opencv.js` or any WASM vision bundle; all resizing, JPEG encoding, and overlay painting use native HTML5 `<canvas>`.
- **Touch Target & Typography Floor:** Load `Atkinson Hyperlegible`, `Noto Sans Devanagari`, and `Noto Sans Oriya` via Google Fonts `<link>` in `index.html`. Primary CTAs `>= 56px` height; all secondary buttons/chips `>= 48x48px` with `>= 8px` gap; body text `>= 16px` (`1rem`, `line-height: 1.45`); AR pill labels `>= 14px` bold uppercase paired with a `20x20` pattern medallion icon.
- **i18n Purity:** Zero hardcoded user-facing strings in UI components; all copy comes from `src/constants/translations.ts` keyed by `en-IN`, `hi-IN`, and `or-IN`.
- **Clean Module Boundaries:** Small, single-responsibility files (`coordinateMapper.ts`, `resultProcessor.ts`, `patternRenderer.ts`, `feedbackEngine.ts`); no generic `utils.ts` dumping grounds.

## Review Focus

1. **Landscape Camera (`1280x720`) inside Portrait Viewport (`390x700`) with `object-fit: cover`:** Bounding boxes and Freeze tap hit-testing must subtract center crop offsets accurately so boxes never drift vertically or horizontally. (Pinned in Phase 4, Task 4.1)
2. **Stalled Network / Slow Backend (`> 200 ms` or offline):** Self-scheduling `setTimeout` loop must hold an in-flight lock, abort at `2500 ms`, never pile up requests, and gracefully downgrade `backendOnline` to offer Demo Sandbox without blank screens or uncaught exceptions. (Pinned in Phase 3, Task 3.2 & 3.3)
3. **Wind Flicker & Low-Confidence Detections (`< 0.30` and `0.30–0.55`):** `< 0.30` must be dropped; `0.30–0.55` must become `uncertain` (`dashed_question`, `PLEASE INSPECT`) with zero vibration; class switches require >= 2 of last 3 IoU-matched (`>= 0.40`) frames. (Pinned in Phase 4, Task 4.2)
4. **Mobile Browser Audio & Haptic Restrictions (iOS Safari / unactivated Android Chrome):** `speechSynthesis` must unlock on user gesture, handle `voiceschanged` with timeout + offline audio fallback clips when regional TTS voices are absent, enforce 3 s speech / 2 s vibration cooldowns, and guard `'vibrate' in navigator` with a calm iOS info notice. (Pinned in Phase 5, Task 5.3)
5. **Grayscale & CVD Mode on Demo Sandbox vs Live Video:** Linear-RGB SVG `<feColorMatrix>` filters (`#cvd-protanopia`, `#cvd-deuteranopia`, `#cvd-grayscale`) must filter only the `<video>` or Demo Sandbox `<img>` layer while leaving the `<canvas>` geometric patterns unfiltered and vivid. (Pinned in Phase 5, Task 5.2)

---

## Complete File Map

```text
frontend/
├── index.html                        # Google Fonts + viewport-fit=cover + #FAF8F3 theme-color
├── vite.config.ts                    # @tailwindcss/vite + /api -> 127.0.0.1:8000 proxy + Vitest config
├── package.json                      # react, react-dom, zustand, lucide-react, tailwindcss, @tailwindcss/vite, vitest, @testing-library/react, jsdom
├── public/
│   ├── audio/{en,hi,or}/*.mp3        # Offline fallback voice clips for state cues
│   └── samples/*.jpg                 # High-res sample tomato & leaf photos for Demo Sandbox
└── src/
    ├── main.tsx                      # React root mount + ErrorBoundary wrapper
    ├── index.css                     # @import "tailwindcss"; + @theme Sunlit Field tokens
    ├── App.tsx                       # Root shell (Welcome <-> Scanner), CvdSvgFilters, TopHeader, layout responsiveness
    ├── types/
    │   └── detection.ts              # Frozen backend JSON contract + UI/tracker state types
    ├── constants/
    │   ├── designTokens.ts           # Badge themes, Okabe-Ito HUD styles, vibration patterns, thresholds
    │   ├── translations.ts           # Complete EN / HI / OR dictionary + NHB market-goal copy
    │   └── mockSamples.ts            # Sample frames + realistic DetectResponse packets for Demo Sandbox
    ├── store/
    │   └── useIshiStore.ts           # Two-lane Zustand store (reactive UI vs transient 5 FPS detections)
    ├── services/
    │   └── apiClient.ts              # checkBackendHealth() + postFrameForDetection() with 2500ms AbortController
    ├── logic/
    │   ├── coordinateMapper.ts       # mapNormBoxToCoverScreen() + hitTestScreenPoint()
    │   ├── resultProcessor.ts        # Confidence gate (0.30/0.55) + 3-frame IoU (>=0.40) tracker + NHB remapper + summary builder
    │   ├── patternRenderer.ts        # Cached 16x16 offscreen CanvasPattern tiles + double-stroke AR boxes + 14px pills w/ 20x20 icon
    │   └── feedbackEngine.ts         # unlockAudioOnGesture(), voiceschanged + MP3 fallback, 3s speech / 2s haptic cooldowns
    ├── hooks/
    │   ├── useCameraStream.ts        # Rear camera getUserMedia({ facingMode: { ideal: 'environment' } }) + teardown
    │   ├── useBackendHealth.ts       # 5s /api/health polling updating backendOnline
    │   └── useDetectionLoop.ts       # Self-scheduling <=5 FPS loop (640px JPEG 0.72, live API or Demo Sandbox)
    └── components/
        ├── ErrorBoundary.tsx         # Resilient light-mode crash fallback with reset action
        ├── CvdSvgFilters.tsx         # Linear-RGB Viénot 1999 SVG filters (protanopia, deuteranopia, grayscale)
        ├── PatternIcon.tsx           # Crisp reusable 20x20+ SVG medallions for all 6 states
        ├── TopHeader.tsx             # Brand mark, EN/HI/OR switcher, Backend Health / Sandbox pill
        ├── WelcomeView.tsx           # Sunlit onboarding + Tap-to-Feel & Hear Pattern Cards + Start CTA
        ├── ScannerViewport.tsx       # <video>/sample <img> + <canvas> stack, Vision Lens pill, lighting banner, Freeze tap handler
        ├── HarvestTallyBar.tsx       # Light-mode live counters + interactive class filter + voice cue text mirror
        ├── ControlDock.tsx           # Bottom thumb cockpit: Scan Mode, Start/Pause, Freeze, Audio, Haptic, Guide trigger
        └── PatternGuideSheet.tsx     # Pull-up light-mode reference drawer + NHB tips + iOS vibration notice
```

---

## Phase 1: Project Scaffolding, Tailwind CSS v4 & Daylight Design Tokens

**Exit Gate:** `npm run dev` renders `#FAF8F3` Sunlit Field background, `Atkinson Hyperlegible` typography, Cobalt `#005A9C` focus rings, and `npm test` runs a passing smoke test.

### Task 1.1: Initialize Vite React-TS Workspace & Toolchain

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/tsconfig.json`, `frontend/tsconfig.app.json`, `frontend/tsconfig.node.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/index.html`

**Interfaces:**
- Produces: Dev server on `:5173` proxying `/api/*` -> `http://127.0.0.1:8000/*`; Vitest runner via `npm test`.

- [x] **Step 1: Scaffold `frontend` with Vite React-TS and install core + test dependencies**
  Run inside `c:\Users\rohit jain\OneDrive\Documents\Nirman-IshiLens`:
  ```powershell
  npm create vite@latest frontend -- --template react-ts
  cd frontend
  npm install tailwindcss @tailwindcss/vite zustand lucide-react
  npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom
  ```
- [x] **Step 2: Configure `frontend/vite.config.ts` with `@tailwindcss/vite`, `/api` reverse proxy, and Vitest `jsdom` environment**
  - `plugins: [react(), tailwindcss()]`
  - `server: { host: true, port: 5173, proxy: { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true, rewrite: (p) => p.replace(/^\/api/, '') } } }`
  - `test: { environment: 'jsdom', globals: true }` (using `vitest/config` `defineConfig`).
- [x] **Step 3: Update `frontend/index.html` with Google Fonts `<link>` tags and Sunlit Field body classes**
  - Include `viewport-fit=cover`, `<meta name="theme-color" content="#FAF8F3" />`, `Atkinson Hyperlegible` (400, 700, 400 italic), `Noto Sans Devanagari` (500, 700), `Noto Sans Oriya` (500, 700).
  - Body class: `bg-canvas text-ink antialiased selection:bg-cobalt-tint selection:text-cobalt`.
- [x] **Step 4: Add `"test": "vitest run"` script to `frontend/package.json` and run `npm run build` to verify TypeScript + Vite config**
  Expected: Build succeeds cleanly with zero errors.

### Task 1.2: Sunlit Field `@theme` Tokens & Reusable `PatternIcon` Medallions

**Files:**
- Create: `frontend/src/index.css`
- Create: `frontend/src/types/detection.ts`
- Create: `frontend/src/constants/designTokens.ts`
- Create: `frontend/src/components/PatternIcon.tsx`
- Test: `frontend/src/components/__tests__/PatternIcon.test.tsx`

**Interfaces:**
- Produces:
  - `CropCategory`, `DetectionLabel`, `PatternType`, `ScanMode`, `AppLanguage`, `MarketGoal`, `VisionSimMode`, `DetectionBox`, `SceneSummary`, `DetectResponse` in `src/types/detection.ts`.
  - `BADGE_THEMES`, `HUD_STYLES`, `VIBRATION_PATTERNS`, `CONFIDENCE_DROP_THRESHOLD = 0.30`, `CONFIDENCE_UNCERTAIN_THRESHOLD = 0.55`, `IOU_MATCH_THRESHOLD = 0.40` in `src/constants/designTokens.ts`.
  - `PatternIcon({ pattern, size?, className? })` rendering deterministic accessible `<svg>` medallions for all 6 `PatternType` values.

- [x] **Step 1: Define `frontend/src/index.css` with `@import "tailwindcss";` and `@theme` tokens**
  Include exact hex tokens from `planning.md` Section 2A/2B/7.1.4 (`--color-canvas: #FAF8F3` through `--color-hud-bg: #0F172A`), `touch-action: manipulation` on buttons, and `3px solid var(--color-cobalt)` `:focus-visible` outline.
- [x] **Step 2: Create `frontend/src/types/detection.ts` matching the frozen `POST /detect` schema**
- [x] **Step 3: Create `frontend/src/constants/designTokens.ts` centralizing WCAG-verified light badge tokens, Okabe-Ito HUD tokens, vibration rhythms, and pipeline thresholds**
- [x] **Step 4: Write failing test `frontend/src/components/__tests__/PatternIcon.test.tsx`**
  Assert that each of the 6 `PatternType` values renders an `<svg>` with distinct geometric elements (e.g., crosshatch lines, circles for polka dots, vertical lines for stripes, dashed triangle, double ring, dashed outline) and respects `size` prop (default `24`).
- [x] **Step 5: Implement `PatternIcon` in `frontend/src/components/PatternIcon.tsx` and run `npm test`**
  Expected: PASS.

---

## Phase 2: Two-Lane Zustand Store, i18n Dictionary & Demo Sandbox Data

**Exit Gate:** Store unit tests verify two-lane state updates, freeze/filter resets, and `translations.ts` covers 100% of keys across `en-IN`, `hi-IN`, and `or-IN`.

### Task 2.1: Two-Lane Zustand Store (`useIshiStore`)

**Files:**
- Create: `frontend/src/store/useIshiStore.ts`
- Test: `frontend/src/store/__tests__/useIshiStore.test.ts`

**Interfaces:**
- Produces: `useIshiStore` with reactive UI state (`screen`, `demoSandbox`, `backendOnline`, `lastInferenceMs`, `lightingWarning`, `isScanning`, `isFrozen`, `scanMode`, `language`, `marketGoal`, `audioEnabled`, `hapticEnabled`, `visionSim`, `activeFilter`, `selectedDetectionId`, `summary`) and transient 5 FPS array (`latestDetections`), plus actions (`setScreen`, `setDemoSandbox`, `setBackendOnline`, `setScanning`, `toggleFreeze`, `setScanMode`, `setLanguage`, `setMarketGoal`, `toggleAudio`, `toggleHaptic`, `setVisionSim`, `setActiveFilter`, `setSelectedDetectionId`, `pushFrameResult`, `resetSession`).

- [x] **Step 1: Write failing tests in `frontend/src/store/__tests__/useIshiStore.test.ts`**
  - Verify default state (`screen: 'welcome'`, `scanMode: 'both'`, `language: 'en-IN'`, `marketGoal: 'local_mandi'`, `visionSim: 'normal'`).
  - Verify `toggleFreeze()` clears `selectedDetectionId`.
  - Verify `setScanning(false)` clears `isFrozen`.
  - Verify `pushFrameResult()` updates `latestDetections`, `summary`, `lastInferenceMs`, and `lightingWarning` in a single atomic `set()`.
- [x] **Step 2: Run `npm test` to confirm failure**
- [x] **Step 3: Implement `frontend/src/store/useIshiStore.ts`**
- [x] **Step 4: Run `npm test` to confirm PASS**

### Task 2.2: Multilingual Dictionary (`en-IN`, `hi-IN`, `or-IN`) & NHB Copy

**Files:**
- Create: `frontend/src/constants/translations.ts`
- Test: `frontend/src/constants/__tests__/translations.test.ts`

**Interfaces:**
- Produces: `TRANSLATIONS: Record<AppLanguage, TranslationBundle>`, `getLabelCopy(lang, label, marketGoal)` returning `{ displayLabel, actionText, nhbHint, voiceCue }`.

- [x] **Step 1: Write failing test verifying key parity across `en-IN`, `hi-IN`, and `or-IN` and dynamic NHB remapping**
  - Assert every key in `TRANSLATIONS['en-IN']` exists and is non-empty in `'hi-IN'` and `'or-IN'`.
  - Assert `getLabelCopy('en-IN', 'near_ripe', 'local_mandi')` vs `getLabelCopy('en-IN', 'near_ripe', 'long_distance')` returns distinct Breaker/Pink shipping guidance for `long_distance`.
- [x] **Step 2: Implement `frontend/src/constants/translations.ts`**
  Include all UI labels (Header, Welcome Pattern Cards, Scanner Vision Lens, Lighting Banner, Harvest Tally, Control Dock, Pattern Guide Sheet, iOS vibration note, Error states) and spoken summaries in English, Hindi (Devanagari), and Odia (Oriya script).
- [x] **Step 3: Run `npm test` to confirm PASS**

### Task 2.3: Demo Sandbox Sample Assets & Realistic Mock Packets

**Files:**
- Create: `frontend/public/samples/` (3 curated high-res tomato/leaf sample images: `mixed-cluster.jpg`, `leaf-blight.jpg`, `low-light-cluster.jpg`)
- Create: `frontend/src/constants/mockSamples.ts`
- Test: `frontend/src/constants/__tests__/mockSamples.test.ts`

**Interfaces:**
- Produces: `DEMO_SAMPLES: DemoSample[]` where each sample includes `id`, `titleKey`, `imageUrl`, `naturalWidth`, `naturalHeight`, and `frames: DetectResponse[]` (including high-confidence ripe/near_ripe/unripe boxes, a `0.42` confidence box to exercise the `0.30–0.55` Uncertain gate, a `< 0.25` noise box to exercise dropping, a `spot_or_blight_leaf` alert, and a `lighting_warning: true` sample).

- [x] **Step 1: Write failing test validating all `DEMO_SAMPLES` conform to `DetectResponse` with normalized `[0,1]` `bbox_norm` coordinates and cover all confidence tiers**
- [x] **Step 2: Source/create lightweight sample images in `frontend/public/samples/` and implement `frontend/src/constants/mockSamples.ts`**
- [x] **Step 3: Run `npm test` to confirm PASS**

---

## Phase 3: Camera Stream, API Transport & Self-Scheduling 5 FPS Capture Loop

**Exit Gate:** Unit tests verify `apiClient` binary `FormData` upload + 2500 ms abort timeout, `useBackendHealth` polling, and `useDetectionLoop` in-flight lock + 640 px JPEG downscaling without request pile-up.

### Task 3.1: Binary Multipart API Client & Health Polling Hook

**Files:**
- Create: `frontend/src/services/apiClient.ts`
- Create: `frontend/src/hooks/useBackendHealth.ts`
- Test: `frontend/src/services/__tests__/apiClient.test.ts`

**Interfaces:**
- Produces:
  - `postFrameForDetection(jpegBlob: Blob, mode: ScanMode, frameId: number): Promise<DetectResponse>`
  - `checkBackendHealth(timeoutMs?: number): Promise<boolean>`
  - `useBackendHealth(enabled: boolean): void` (polls `/api/health` every `5000 ms`, sets `backendOnline` in `useIshiStore`).

- [x] **Step 1: Write failing tests in `frontend/src/services/__tests__/apiClient.test.ts`**
  - Mock `fetch`: assert `postFrameForDetection` sends `POST /api/detect?mode=both&frame_id=1` with `FormData` containing `'file'` (Blob, filename `frame_1.jpg`).
  - Assert non-2xx throws `Error`.
  - Assert `AbortController` triggers at `2500 ms` using fake timers.
  - Assert `checkBackendHealth()` returns `true` on 200 OK and `false` on network error / timeout.
- [x] **Step 2: Implement `frontend/src/services/apiClient.ts` and `frontend/src/hooks/useBackendHealth.ts`**
- [x] **Step 3: Run `npm test` to confirm PASS**

### Task 3.2: Rear Camera Stream Hook (`useCameraStream`)

**Files:**
- Create: `frontend/src/hooks/useCameraStream.ts`
- Test: `frontend/src/hooks/__tests__/useCameraStream.test.ts`

**Interfaces:**
- Produces: `useCameraStream(videoRef: RefObject<HTMLVideoElement | null>, active: boolean): { ready: boolean; error: string | null }`

- [x] **Step 1: Write failing tests for `useCameraStream`**
  - Verify `getUserMedia` called with `facingMode: { ideal: 'environment' }`, `width: { ideal: 1280 }`, `height: { ideal: 720 }`, `audio: false`.
  - Verify `NotAllowedError` produces permission guidance error.
  - Verify missing `navigator.mediaDevices` surfaces HTTPS/localhost guidance.
  - Verify unmount stops every `MediaStreamTrack` and clears `videoRef.current.srcObject = null`.
- [x] **Step 2: Implement `frontend/src/hooks/useCameraStream.ts`**
- [x] **Step 3: Run `npm test` to confirm PASS**

### Task 3.3: Self-Scheduling <= 5 FPS Capture Loop (`useDetectionLoop`)

**Files:**
- Create: `frontend/src/hooks/useDetectionLoop.ts`
- Test: `frontend/src/hooks/__tests__/useDetectionLoop.test.ts`

**Interfaces:**
- Consumes: `postFrameForDetection`, `processDetections` (from Task 4.2), `DEMO_SAMPLES`, `useIshiStore`.
- Produces: `useDetectionLoop(params: { videoRef: RefObject<HTMLVideoElement | null>; activeSampleIndex: number; active: boolean })` + helper `computeDownscaledDimensions(srcW: number, srcH: number, maxEdge?: number): { width: number; height: number }`.

- [x] **Step 1: Write failing tests for `computeDownscaledDimensions` and loop scheduling**
  - `1280x720` with `maxEdge = 640` -> `{ width: 640, height: 360 }`.
  - `720x1280` with `maxEdge = 640` -> `{ width: 360, height: 640 }`.
  - Loop pauses immediately when `isFrozen === true` or `isScanning === false`.
  - In `demoSandbox === true`, loop cycles mock sample frames through `processDetections` and calls `pushFrameResult` without calling `fetch`.
  - Next `setTimeout` is scheduled only *after* current request settles (`Math.max(0, 200 - elapsedMs)`), preventing overlapping requests.
- [x] **Step 2: Implement `frontend/src/hooks/useDetectionLoop.ts`**
  Reuse a single offscreen `<canvas>` instance per hook lifecycle (`canvas.toBlob(..., 'image/jpeg', 0.72)`) to avoid GC churn.
- [x] **Step 3: Run `npm test` to confirm PASS**

---

## Phase 4: Stage 4 Result Logic (Coordinate Projection, Confidence Gate & 3-Frame IoU Stabilizer)

**Exit Gate:** Unit tests prove exact `object-fit: cover` math (including landscape-in-portrait crop and Freeze tap hit-testing), two-tier confidence gating (`0.30` / `0.55`), 3-frame `IoU >= 0.40` majority smoothing, and NHB `long_distance` remapping.

### Task 4.1: Exact `object-fit: cover` Projection & Tap Hit-Testing

**Files:**
- Create: `frontend/src/logic/coordinateMapper.ts`
- Test: `frontend/src/logic/__tests__/coordinateMapper.test.ts`

**Interfaces:**
- Produces:
  - `ScreenRect` (`{ x, y, w, h }`)
  - `mapNormBoxToCoverScreen(bboxNorm, videoW, videoH, dispW, dispH): ScreenRect`
  - `hitTestScreenPoint(tapX, tapY, detections, videoW, videoH, dispW, dispH, activeFilter): DetectionBox | null`

- [x] **Step 1: Write failing tests in `frontend/src/logic/__tests__/coordinateMapper.test.ts`**
  - Verify `1280x720` video in `390x700` portrait container crops `(1280 * (700/720) - 390) / 2 = 427.22 px` horizontally (`mapNormBoxToCoverScreen([0.5, 0.5, 0.6, 0.6], 1280, 720, 390, 700)`).
  - Verify `hitTestScreenPoint` returns the matching visible box (skipping boxes filtered out by `activeFilter`), and when two boxes overlap, returns the smaller-area (inner/foreground) box.
  - Verify tapping outside any box returns `null`.
- [x] **Step 2: Implement `frontend/src/logic/coordinateMapper.ts`**
- [x] **Step 3: Run `npm test` to confirm PASS**

### Task 4.2: Confidence Gate, 3-Frame IoU Tracker & NHB Market-Goal Remapper

**Files:**
- Create: `frontend/src/logic/resultProcessor.ts`
- Test: `frontend/src/logic/__tests__/resultProcessor.test.ts`

**Interfaces:**
- Consumes: `DetectionBox`, `SceneSummary`, `AppLanguage`, `MarketGoal`, `ScanMode`, `getLabelCopy`.
- Produces: `createResultProcessor()` returning `{ processFrame(detections: DetectionBox[], opts: { language: AppLanguage; marketGoal: MarketGoal; scanMode: ScanMode }): { detections: DetectionBox[]; summary: SceneSummary }; reset(): void }` and pure helper `computeIoU(a: [number, number, number, number], b: [number, number, number, number]): number`.

- [x] **Step 1: Write failing tests in `frontend/src/logic/__tests__/resultProcessor.test.ts`**
  - Drops detections with `confidence < 0.30`.
  - Converts `0.30 <= confidence < 0.55` into `label: 'uncertain'`, `pattern_type: 'dashed_question'`, `is_uncertain: true`, `display_label: 'PLEASE INSPECT'`.
  - Preserves stable track `id` when consecutive frames have `IoU >= 0.40`.
  - Prevents single-frame flicker: Frame 1 `ripe`, Frame 2 `near_ripe`, Frame 3 `ripe` keeps displayed label `ripe`; only switches after >= 2 of last 3 frames agree on new label.
  - Filters by `scanMode` (`tomato` hides leaves; `leaf` hides tomatoes).
  - Applies `marketGoal === 'long_distance'` to remap `near_ripe` display label/action copy & summary voice cue.
- [x] **Step 2: Implement `frontend/src/logic/resultProcessor.ts`**
- [x] **Step 3: Run `npm test` to confirm PASS**

---

## Phase 5: Stage 5 Visual Patterns, CVD Simulator & Multimodal Feedback Engine

**Exit Gate:** Offscreen `16x16` pattern renderer draws all 6 states with `14px` pill labels + `20x20` medallion icons; `CvdSvgFilters` mounts all 3 linear-RGB/grayscale filters; `feedbackEngine` passes cooldown, unlock, and fallback tests.

### Task 5.1: Cached Offscreen 16×16 Canvas Pattern Renderer

**Files:**
- Create: `frontend/src/logic/patternRenderer.ts`
- Test: `frontend/src/logic/__tests__/patternRenderer.test.ts`

**Interfaces:**
- Consumes: `HUD_STYLES` (`designTokens.ts`), `mapNormBoxToCoverScreen` (`coordinateMapper.ts`).
- Produces: `drawDetectionsOverlay(canvas: HTMLCanvasElement, detections: DetectionBox[], videoW: number, videoH: number, activeFilter: string, selectedId: string | null): void`

- [x] **Step 1: Write failing tests in `frontend/src/logic/__tests__/patternRenderer.test.ts`**
  - Mock `HTMLCanvasElement.getContext('2d')`: verify DPR scaling (`canvas.width = Math.round(dispW * dpr)`), `activeFilter` skips non-matching labels, `16x16` tile pattern creation is cached across multiple `drawDetectionsOverlay` calls, double-stroke `#0F172A` + Okabe-Ito inner stroke executes, and pill font is `700 14px "Atkinson Hyperlegible", sans-serif` with a `20x20` pattern medallion rendered inside the pill.
- [x] **Step 2: Implement `frontend/src/logic/patternRenderer.ts`**
  - Align font to `700 14px "Atkinson Hyperlegible", sans-serif` (matching the Section 3 `14px` accessibility floor) and draw a miniature `20x20` pattern medallion badge on the left edge of each `#0F172A` capsule pill.
- [x] **Step 3: Run `npm test` to confirm PASS**

### Task 5.2: Linear-RGB CVD Vision Simulator (`CvdSvgFilters`)

**Files:**
- Create: `frontend/src/components/CvdSvgFilters.tsx`
- Test: `frontend/src/components/__tests__/CvdSvgFilters.test.tsx`

**Interfaces:**
- Produces: `CvdSvgFilters()`, plus helper `getVisionFilterCss(mode: VisionSimMode): string | undefined` returning `'url(#cvd-protanopia)'`, `'url(#cvd-deuteranopia)'`, `'url(#cvd-grayscale)'`, or `undefined`.

- [x] **Step 1: Write failing test verifying `#cvd-protanopia`, `#cvd-deuteranopia` (exact Viénot 1999 matrices with `colorInterpolationFilters="linearRGB"`), and `#cvd-grayscale` (`0.2126 0.7152 0.0722`) exist in DOM and `getVisionFilterCss` maps all 4 `VisionSimMode` values**
- [x] **Step 2: Implement `frontend/src/components/CvdSvgFilters.tsx`**
- [x] **Step 3: Run `npm test` to confirm PASS**

### Task 5.3: Bulletproof Voice & Haptic Feedback Engine + Offline Audio Clips

**Files:**
- Create: `frontend/public/audio/{en,hi,or}/` fallback audio clips (`ripe.mp3`/`.wav`, `near_ripe.mp3`, `unripe.mp3`, `leaf_alert.mp3`, `uncertain.mp3`)
- Create: `frontend/src/logic/feedbackEngine.ts`
- Test: `frontend/src/logic/__tests__/feedbackEngine.test.ts`

**Interfaces:**
- Consumes: `VIBRATION_PATTERNS`, `AppLanguage`, `DetectionLabel`.
- Produces:
  - `unlockAudioOnGesture(): void`
  - `triggerHaptic(label: DetectionLabel, enabled: boolean): boolean`
  - `speakCue(text: string, lang: AppLanguage, fallbackKey: DetectionLabel | null, enabled: boolean, bypassCooldown?: boolean): void`
  - `isVibrationSupported(): boolean`

- [x] **Step 1: Write failing tests in `frontend/src/logic/__tests__/feedbackEngine.test.ts`**
  - Verify `unlockAudioOnGesture()` primes `window.speechSynthesis`.
  - Verify `speakCue` sets `utterance.lang = lang`, ignores duplicate/rapid calls within `3000 ms` unless `bypassCooldown = true` (used for Tap-to-Feel cards and Freeze tap-to-inspect), and triggers `Audio.play()` fallback when `getVoices()` has no voice matching `lang`.
  - Verify `triggerHaptic` respects `2000 ms` cooldown, triggers exact `VIBRATION_PATTERNS` arrays (`[100]`, `[100, 80, 100]`, `[80, 60, 80, 60, 80]`, `[250, 100, 250]`), and does nothing for `healthy_leaf` / `uncertain` or when `navigator.vibrate` is absent.
- [x] **Step 2: Generate/add lightweight offline audio fallback clips in `frontend/public/audio/` and implement `frontend/src/logic/feedbackEngine.ts`**
- [x] **Step 3: Run `npm test` to confirm PASS**

---

## Phase 6: Sunlit Field UI Components, Responsive Studio Layout & QA Verification

**Exit Gate:** All UI components render cleanly in `jsdom` tests, TypeScript compiles with zero errors, Vite production bundle builds cleanly, and mobile/browser QA checklist passes.

### Task 6.1: Header, Welcome Trainer & Pattern Guide Sheet

**Files:**
- Create: `frontend/src/components/ErrorBoundary.tsx`
- Create: `frontend/src/components/TopHeader.tsx`
- Create: `frontend/src/components/WelcomeView.tsx`
- Create: `frontend/src/components/PatternGuideSheet.tsx`
- Test: `frontend/src/components/__tests__/WelcomeView.test.tsx`

**Interfaces:**
- Consumes: `useIshiStore`, `TRANSLATIONS`, `BADGE_THEMES`, `PatternIcon`, `speakCue`, `triggerHaptic`, `unlockAudioOnGesture`.
- Produces:
  - `TopHeader`: Brand mark + `EN | HI | OR` language switcher (`>= 48x48px`) + clickable Server Health / Demo Sandbox status pill.
  - `WelcomeView`: 3 interactive Tap-to-Feel & Hear Pattern Cards (`Unripe`, `Near Ripe`, `Ripe`), NHB Market Goal toggle, Demo Sandbox switch, and `56px–64px` Cobalt "Start Scanning" CTA that calls `unlockAudioOnGesture()` and switches `screen` to `'scanner'`.
  - `PatternGuideSheet`: Accessible modal/drawer (`role="dialog"`, Escape + backdrop close) showing all 6 states with `PatternIcon`, NHB harvesting tips, and calm iOS Safari vibration notice when `!isVibrationSupported()`.

- [x] **Step 1: Write failing tests in `frontend/src/components/__tests__/WelcomeView.test.tsx`**
  - Tapping a Pattern Card calls `unlockAudioOnGesture`, `triggerHaptic`, and `speakCue`.
  - Switching `EN | HI | OR` updates all visible headings/buttons without hardcoded English leftovers.
  - Clicking "Start Scanning" unlocks audio and sets `screen: 'scanner'` & `isScanning: true`.
- [x] **Step 2: Implement `ErrorBoundary.tsx`, `TopHeader.tsx`, `WelcomeView.tsx`, and `PatternGuideSheet.tsx`**
- [x] **Step 3: Run `npm test` to confirm PASS**

### Task 6.2: Scanner Viewport, Harvest Tally Bar, Control Dock & Responsive `App.tsx`

**Files:**
- Create: `frontend/src/components/ScannerViewport.tsx`
- Create: `frontend/src/components/HarvestTallyBar.tsx`
- Create: `frontend/src/components/ControlDock.tsx`
- Create: `frontend/src/App.tsx`
- Create: `frontend/src/main.tsx`
- Test: `frontend/src/components/__tests__/ScannerFlow.test.tsx`

**Interfaces:**
- Consumes: `useCameraStream`, `useBackendHealth`, `useDetectionLoop`, `drawDetectionsOverlay`, `hitTestScreenPoint`, `getVisionFilterCss`, `speakCue`, `triggerHaptic`, `useIshiStore`.
- Produces:
  - `ScannerViewport`: `<video autoPlay playsInline muted>` (or Demo Sandbox `<img>` + sample selector pills) with `getVisionFilterCss(visionSim)` applied strictly to the media layer; overlaid transparent `<canvas>` updated imperatively via `useIshiStore.subscribe(...)` on `latestDetections`, `activeFilter`, `selectedDetectionId`, and `ResizeObserver` changes; floating top pills (`Vision Lens` 4-mode selector + `Lighting Warning` banner); tap-on-canvas inspection when `isFrozen` is true; camera permission/error recovery banner with "Switch to Demo Sandbox" CTA.
  - `HarvestTallyBar`: 4+ interactive semantic chip counters (`Ripe`, `Near Ripe`, `Unripe`, `Inspect` + `Leaf Alert` badge when present) acting as `activeFilter` toggles, plus always-visible `Voice Cue` text mirror.
  - `ControlDock`: Fixed bottom thumb cockpit (`Scan Mode: Tomatoes | Leaves | Both`, `Sound`, `Start/Pause Scan`, `Freeze`, `Vibrate`, `Pattern Guide ^`), all targets `>= 48x48px` with `>= 8px` spacing and primary CTA `56px–64px`.
  - `App.tsx`: Responsive layout (`flex-col` mobile-first; `lg:grid lg:grid-cols-[3fr_2fr]` 60%/40% 2-column daylight studio on `>= 1024px`).

- [x] **Step 1: Write failing integration tests in `frontend/src/components/__tests__/ScannerFlow.test.tsx`**
  - Render `<App />`, enter Scanner in Demo Sandbox mode, verify `HarvestTallyBar` counters update, clicking a tally chip toggles `activeFilter`, clicking Freeze pauses scanning and enables canvas tap-to-inspect (`setSelectedDetectionId` + `speakCue`), and selecting `Deuteranopia` applies `url(#cvd-deuteranopia)` only to the media element and NOT the `<canvas>`.
- [x] **Step 2: Implement `ScannerViewport.tsx`, `HarvestTallyBar.tsx`, `ControlDock.tsx`, `App.tsx`, and `main.tsx`**
- [x] **Step 3: Run full unit + integration test suite and production build**
  ```powershell
  cd frontend
  npm test
  npx tsc --noEmit
  npm run build
  ```
  Expected: All Vitest tests PASS, `tsc --noEmit` exits 0, `npm run build` outputs `dist/` cleanly.

### Task 6.3: Local-to-Phone Networking Bridges & Field QA Verification

**Files:**
- Modify (if needed for LAN HTTPS): `frontend/vite.config.ts` (optional `vite-plugin-mkcert` documented for offline LAN)

- [ ] **Step 1: Verify production/dev preview locally in browser** (both mobile `390x844` and desktop `1280x800` viewports, checking zero horizontal overflow and zero console errors).
- [ ] **Step 2: Bridge to Android Chrome via USB (`adb reverse tcp:5173 tcp:5173`) or Wireless HTTPS (`cloudflared tunnel --url http://localhost:5173`)**.
- [ ] **Step 3: Execute the 7-point `planning.md` Section 8 QA Checklist on real hardware:**
  1. True Zero-Color Grayscale Audit (Android Monochromacy or `Vision Lens -> Grayscale`).
  2. Outdoor Sunlight Readability Check (`#FAF8F3`, `#0F172A`, `#005A9C`, `#0F172A` HUD pills).
  3. One-Handed Thumb Test (`>= 48px` targets, `56–64px` CTA, zero top-edge reach required for primary actions).
  4. Coordinate Alignment Check (center, top-left, bottom-right in portrait mode).
  5. Uncertain `PLEASE INSPECT` gate (`0.30–0.55` partial occlusion).
  6. Multilingual Voice (`en-IN`, `hi-IN`, `or-IN`) + Offline MP3 Fallback + 4 Android Vibration Pulses.
  7. Backend Disconnect Resilience (`/api/health` drop -> graceful offline pill + Demo Sandbox recovery).

---

## Self-Review

- **Spec Coverage:** Every section of `planning.md` (Sections 1–9: Sunlit Field palette & WCAG ratios, 6 semantic/HUD states, 3 Google Fonts, touch target floors, 5 innovations, mobile/desktop responsive wireframes, folder tree, 6 build phases, 7 QA checks) maps to an explicit task above.
- **Discrepancies Resolved:**
  1. `patternRenderer.ts` pill label aligned from `13px` (line 869) to `14px` bold uppercase + `20x20` pattern medallion icon (matching Section 3).
  2. Added `#cvd-grayscale` filter to `CvdSvgFilters.tsx` alongside `#cvd-protanopia` and `#cvd-deuteranopia`, and ensured filters apply to Demo Sandbox `<img>` as well as `<video>`.
  3. Specified exact algorithms for the 3 modules omitted as code in `planning.md`: `resultProcessor.ts`, `feedbackEngine.ts`, and `hitTestScreenPoint` in `coordinateMapper.ts`, plus `checkBackendHealth` in `apiClient.ts`.
- **Type Consistency:** All symbols (`DetectionBox`, `SceneSummary`, `DetectResponse`, `PatternType`, `VisionSimMode`, `useIshiStore`, `mapNormBoxToCoverScreen`, `drawDetectionsOverlay`) use identical names and signatures across phases.

---

## AgroFirm Editorial Reference & Design Evolution (Phases 7–10)

> **Reference:** [AgroFirm - Modern Agriculture & Sustainable Farming Website](https://dribbble.com/shots/27783050-AgroFirm-Modern-Agriculture-Sustainable-Farming-Website) by Tanmoy Vision (`tanmoy2`).  
> **Transparency Note:** Reference characteristics were derived from indexed public search metadata for Dribbble shot `27783050` (no browser agent used): modern sustainable-agriculture editorial storytelling, crisp off-white canvas paired with deep organic forest greens and warm harvest earth accents, expressive sans-serif display typography, structured nav utility bar, split visual hero with crop showcase, editorial workflow storytelling, and anchored footer. Because live reference screenshots were not opened in a browser, proportions and spacing are authored originally within IshiLens's Sunlit Field + mobile-first grid rather than pixel-copied.  
> **Craft-Floor & Farmer-First Fusion ("Botanical Editorial × Sunlit Field"):**  
> - **Brand & Editorial Shell:** Shifts primary non-semantic brand chrome to **Deep Botanical Pine (`#0B5D46`, hover `#074433`, soft tint `#E5F3EE`)** paired with **Warm Sunlit Paper (`#FAF8F3`)** and **Sage Linen (`#EEF2EC`)** wells (`8.1:1` white-on-pine contrast, outdoor sunlight crispness).  
> - **Semantic Crop & Leaf Detection Tokens Stay Unchanged:** Crop ripeness badges (`#005A9C` Unripe Cobalt, `#8A4B00` Near Ripe Ochre, `#A83B00` Ripe Vermilion, `#86195E` Leaf Alert Magenta, `#00664B` Healthy Teal, `#0F172A` Uncertain) and Okabe-Ito `<canvas>` HUD strokes (`#56B4E9`, `#F0E442`, `#D55E00`, `#CC79A7`, `#009E73`) keep **0% red-vs-green reliance**.  
> - **Typography, Surfaces & Motion:** Pairs `Bricolage Grotesque` display headings (`font-display`) with `Atkinson Hyperlegible`, `Noto Sans Devanagari`, and `Noto Sans Oriya`; uses real offset soft shadows (`0 12px 28px -12px rgba(11, 93, 70, 0.14)`), tabular numerals (`tabular-nums`), themed browser scrollbars/selection/focus rings, and `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` honoring `prefers-reduced-motion`.  
> - **Anti-Clutter Craft Discipline:** No hero eyebrow/kicker labels above headlines, no generic 3-stat SaaS card strips, and no uniform 4-card icon grids—replacing them with a **working Interactive Crop Inspector Preview** inside the Hero, a clean **3-Step Farmer Field Flow** rail, and an **Asymmetric Empathy Lens Showcase** using real `/samples/` produce photos.

---

## Phase 7: Botanical Editorial Tokens, Expressive Display Type & Motion System

**Exit Gate:** Google Fonts loads `Bricolage Grotesque` alongside `Atkinson Hyperlegible` + Indic scripts, `@theme` exposes pine/sage/display/easing tokens and browser-surface styling cleanly, and `npm test` + `npm run build` stay green.

### Task 7.1: Typography Pairing, Botanical Tokens, Browser Surfaces & Reduced-Motion Utilities

**Files:**
- Modify: `frontend/index.html:12-23`
- Modify: `frontend/src/index.css:1-74`

**Interfaces:**
- Produces: `--font-display`, `--color-pine` (`#0B5D46`), `--color-pine-dark` (`#074433`), `--color-pine-tint` (`#E5F3EE`), `--color-sage` (`#EEF2EC`), `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`), `--ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`), `.font-display`, `.press-tactile`, `.field-surface`, `.tabular-nums`, themed focus/selection/scrollbar styles, and `@media (prefers-reduced-motion: reduce)` handling.

- [x] **Step 1: Add `Bricolage Grotesque` (weights 600, 700, 800) to `frontend/index.html` and theme selection highlight (`selection:bg-pine-tint selection:text-pine`) without removing `Atkinson Hyperlegible`, `Noto Sans Devanagari`, or `Noto Sans Oriya`**
- [x] **Step 2: Extend `@theme` and base layers in `frontend/src/index.css` with Pine/Sage tokens, display font variable, custom ease curves, offset botanical shadow surface, and reduced-motion safeguards**
- [x] **Step 3: Run `npm test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` inside `frontend/` to confirm zero regressions**
  Expected: 14 test files PASS, `dist/` builds cleanly.

---

## Phase 8: Editorial Storytelling Copy & Agritech Top Bar (`translations.ts`, `TopHeader.tsx`)

**Exit Gate:** `en-IN`, `hi-IN`, and `or-IN` keep 100% key parity for all new Field Flow, Hero Showcase, Empathy Lens Preview, and Footer keys; `TopHeader` renders a structured editorial agritech header while preserving single-line mobile fit (`>= 360px`) and `>= 48px` targets.

### Task 8.1: Expand Multilingual `TRANSLATIONS` Dictionary (TDD)

**Files:**
- Modify: `frontend/src/constants/__tests__/translations.test.ts:14-35`
- Modify: `frontend/src/constants/translations.ts:10-658`

**Interfaces:**
- Produces: Additional keys in `TranslationBundle.welcome` (`heroShowcaseTitle`, `heroShowcaseCaption`, `fieldStepsTitle`, `fieldSteps`: 3 ordered objects `{ step, title, detail }`, `empathyTitle`, `empathyBody`, `empathyCompareNormal`, `empathyCompareSimulated`, `empathyTakeaways`: 3 concise points `{ title, detail }`, `footerNote`, `footerStart`, `footerSandbox`) across `'en-IN'`, `'hi-IN'`, and `'or-IN'`.

- [x] **Step 1: Write failing test assertions in `translations.test.ts` validating key parity across `en-IN`, `hi-IN`, `or-IN`, `fieldSteps.length === 3`, and `empathyTakeaways.length === 3`**
- [x] **Step 2: Run `cd frontend; npm test` and verify RED failure**
- [x] **Step 3: Author clean, natural English, Hindi (Devanagari), and Odia (Oriya) farmer-clear copy in `frontend/src/constants/translations.ts`**
- [x] **Step 4: Run `npm test` to confirm GREEN pass**

### Task 8.2: Upgrade `TopHeader.tsx` Editorial Navigation & Brand Crest

**Files:**
- Modify: `frontend/src/components/TopHeader.tsx:1-135`

**Interfaces:**
- Consumes: `useIshiStore`, `TRANSLATIONS`, `acquireCameraOnGesture`, `releaseCameraStream`.
- Produces: Botanical editorial top bar (`bg-pine` brand crest + `font-display` `IshiLens` wordmark, subtle hairline bottom rule, single-line mobile-safe header row with `Home` back control in scanner, tactile `EN | HI | OR` segmented pill toggle with Pine active fill `#0B5D46`, and responsive server/sandbox pill).

- [x] **Step 1: Refine `TopHeader.tsx` markup with Pine brand crest (`bg-pine`), `font-display` wordmark, Sage border tokens, and `--ease-out` tactile transitions**
- [x] **Step 2: Verify existing `ScannerFlow.test.tsx` header selectors (`Home`, `EN|HI|OR`, `Use Demo Sandbox`, `Demo Sandbox`) continue passing cleanly**

---

## Phase 9: AgroFirm-Inspired Structured Home & Farmer Trainer Showcase (`WelcomeView.tsx`, `MarketGoalSwitch.tsx`)

**Exit Gate:** Mobile (`360px+`) and Desktop (`1024px+`) Welcome Screen presents a clean, structured AgroFirm editorial flow: Split Hero with an **Interactive Live Crop Pattern Preview** over `/samples/mixed-cluster.jpg`, 3-Step Farmer Quick-Start Rail, NHB Harvest Destination Protocol, interactive Tap-to-Feel & Hear Pattern Cards with visual haptic beat meters, an Asymmetric Empathy Lens Comparison Showcase, and a grounded quick-launch footer—passing all `WelcomeView.test.tsx` assertions.

### Task 9.1: Asymmetric Split Hero, Interactive Showcase, Field Flow Rail & Empathy Preview (TDD)

**Files:**
- Modify: `frontend/src/components/__tests__/WelcomeView.test.tsx:1-60`
- Modify: `frontend/src/components/WelcomeView.tsx:1-145`
- Modify: `frontend/src/components/MarketGoalSwitch.tsx:1-89`

**Interfaces:**
- Consumes: `/samples/mixed-cluster.jpg`, `/samples/leaf-blight.jpg`, `PatternIcon`, `BADGE_THEMES`, `getVisionFilterCss`, `TRANSLATIONS`, `MarketGoalSwitch`.
- Produces:
  - **Split Hero (`grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]`):** Left column leads directly with `<h1>` in `font-display` (no decorative kicker above headline), clear outdoor body copy (`max-w-xl`), `56–64px` Botanical Pine `Start Scanning` CTA, and secondary `Open Demo Sandbox` button; Right column renders `/samples/mixed-cluster.jpg` inside an editorial produce frame overlaid with **interactive clickable state pills (`RIPE`, `NEAR RIPE`, `UNRIPE`)** and a live anchored bounding callout showing that state's geometric SVG pattern and NHB guidance right on first paint.
  - **3-Step Farmer Field Flow Rail:** Hairline-divided 3-step horizontal guide (`bg-sage`) teaching the physical workflow in seconds.
  - **Post-Harvest Protocol (`MarketGoalSwitch`):** Restyled with Sage `#EEF2EC` track and Pine `#0B5D46` active button.
  - **Interactive "Tap-to-Feel & Hear" Pattern Cards:** Enlarged `PatternIcon`, visual rhythmic pulse bar indicator matching `[100]`, `[100,80,100]`, `[80,60,80,60,80]`, NHB hint badge, and tactile active highlight.
  - **Asymmetric Empathy Lens Band & Anchored Footer:** Side-by-side comparison toggle (`Normal` vs `Deuteranopia` vs `Grayscale`) over `/samples/leaf-blight.jpg` paired with geometric Pattern Overlay proof (using real `#cvd-*` filters mounted globally) plus a minimal quick-launch footer.

- [x] **Step 1: Expand `frontend/src/components/__tests__/WelcomeView.test.tsx` with assertions verifying:**
  - `fieldSteps` (3 steps) and `empathyTakeaways` (3 items) render in English and translate cleanly to Hindi (`hi-IN`).
  - Hero produce showcase `/samples/mixed-cluster.jpg` renders with descriptive `alt`, `Start Scanning` CTA enforces `min-h-14` (`>= 56px`), and toggling the Empathy Preview applies `url(#cvd-deuteranopia)` only to the preview `<img>` while leaving pattern callouts unfiltered.
  - Existing `Ripe` Tap-to-Feel haptic (`[80, 60, 80, 60, 80]`) + voice test continues passing cleanly.
- [x] **Step 2: Run `npm test` to confirm new assertions fail RED**
- [x] **Step 3: Implement editorial redesign of `MarketGoalSwitch.tsx` and `WelcomeView.tsx` preserving every accessibility invariant (`>= 48px` secondary targets, `56–64px` CTA, zero hardcoded text, `overflow-x: clip`, balanced vertical rhythm)**
- [x] **Step 4: Run `npm test` to confirm PASS**

---

## Phase 10: Field Cockpit Surface Polish, `impeccable` Audit & Full Verification

**Exit Gate:** Operate-mode scanner screens inherit Pine/Sage editorial craft and `tabular-nums` clarity with zero regression in mobile ergonomics, `impeccable detect` reports zero unresolved mechanical issues, `ORPHAN_COUNT=0`, and `npm test` + `tsc --noEmit` + `npm run lint` + `npm run build` + `localhost:5173` checks all succeed.

### Task 10.1: Unify Field Cockpit Visual Grammar & Mobile Hardening (`App.tsx`, `ScannerViewport.tsx`, `HarvestTallyBar.tsx`, `ControlDock.tsx`, `PatternGuideSheet.tsx`, `ErrorBoundary.tsx`, `useCameraStream.ts`, `useDetectionLoop.ts`, `feedbackEngine.ts`)

**Files:**
- Modify: `frontend/src/index.css:1-120`
- Modify: `frontend/src/App.tsx:1-99`
- Modify: `frontend/src/components/TopHeader.tsx:1-135`
- Modify: `frontend/src/components/WelcomeView.tsx:50-180`
- Modify: `frontend/src/components/ScannerViewport.tsx:6-510`
- Modify: `frontend/src/components/HarvestTallyBar.tsx:30-118`
- Modify: `frontend/src/components/ControlDock.tsx:58-174`
- Modify: `frontend/src/components/PatternGuideSheet.tsx:55-131`
- Modify: `frontend/src/components/ErrorBoundary.tsx:22-40`
- Modify: `frontend/src/hooks/useCameraStream.ts:24-230`
- Modify: `frontend/src/hooks/useDetectionLoop.ts:50-240`
- Modify: `frontend/src/logic/feedbackEngine.ts:8-170`

**Interfaces:**
- Preserves 100% of existing props, camera stream lifecycles (`useCameraStream`), detection loop (`useDetectionLoop`), native `<input capture="environment">` fallback, `data-testid` attributes, and ARIA roles.
- Unifies active controls, segmented selectors, sticky thumb CTA, and focus/highlight treatments to Botanical Pine (`#0B5D46` / `#E5F3EE`) and Sage Linen (`#EEF2EC`) surfaces with `font-display` section headings, `tabular-nums` tally counts/latency readouts, and `cubic-bezier(0.23, 1, 0.32, 1)` press feedback, keeping all 6 crop/leaf semantics strictly locked to Section 2B/2C Okabe-Ito tokens.

- [x] **Step 1: Apply Pine/Sage/Display/tabular-nums polish, remove dead `--color-cobalt*` tokens, wire `.sheet-enter` drawer ease, and harden mobile camera race (`sessionEpoch`), background battery/data throttling (`visibilitychange`), 640 px snapped photo downscaling, overlapping `.wav` cutoff, and `md:sticky` mobile viewport layout**
- [x] **Step 2: Run `npm test` (including `ScannerFlow.test.tsx`) to verify all Operate-mode interactions, CVD filters, Freeze inspection, HTTP Snap Photo recovery, and mobile sticky dock classes still pass**

### Task 10.2: Final Audit, Dead-Code Check, Build & Localhost Verification

**Files:**
- Verify only (fix any mechanical findings in `frontend/src/**` if flagged).

- [x] **Step 1: Run `impeccable.cmd detect --json` on modified `frontend/src/` TSX/CSS files and resolve any mechanical contrast/spacing/anti-pattern issues**
- [x] **Step 2: Run dead-export scan (`ORPHAN_COUNT=0`), `npm test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` cleanly after the final edit**
- [x] **Step 3: Restart/verify `npm run dev` on `http://localhost:5173/` and check HTTP `200` on app entrypoints + `/api/health`**

---

## Phase 11: Multilingual Dashboard Translations & State Architecture (TDD)

**Exit Gate:** `TRANSLATIONS` in `src/constants/translations.ts` replaces obsolete landing page editorial text with compact, functional dashboard copy across `en-IN`, `hi-IN`, and `or-IN`; `useIshiStore` adds active plot tracking and batch telemetry; unit tests in `translations.test.ts` and `useIshiStore.test.ts` pass with 100% key parity.

### Task 11.1: Dashboard Multilingual Dictionary (TDD)
**Files:**
- Modify: `frontend/src/constants/translations.ts`
- Modify: `frontend/src/constants/__tests__/translations.test.ts`

**Interfaces:**
- Produces: `TranslationBundle.dashboard` containing:
  - `fieldHeader`: `{ plotLabel, plots, luxLabel, aiReady, aiOffline }`
  - `launchpad`: `{ liveScanTitle, liveScanSubtitle, snapPhotoTitle, snapPhotoSubtitle, demoTitle, demoSubtitle }`
  - `readiness`: `{ title, indexLabel, ripeCount, turningCount, growingCount, uncertainCount, viewFilterAction }`
  - `blight`: `{ title, healthyStatus, warningStatus, inspectAction }`
  - `market`: `{ title, localOption, transportOption, localAdvisory, transportAdvisory, estimatedPayoff }`
  - `trainer`: `{ title, subtitle, tapToTest, unripeRhythm, turningRhythm, ripeRhythm }`
  - `activity`: `{ title, totalAudited, resetAction, noRecentScans }`
  - `nav`: `{ dashboardTab, scannerTab, guideTab }`
- Removes obsolete marketing copy (`heroShowcaseTitle`, `fieldSteps`, `empathyTakeaways`, etc.).

- [x] **Step 1: Write failing test assertions in `translations.test.ts` validating complete `dashboard` dictionary across `en-IN`, `hi-IN`, and `or-IN`**
- [x] **Step 2: Author concise, farmer-friendly strings in `translations.ts` for English, Hindi (Devanagari), and Odia (Oriya script)**
- [x] **Step 3: Run `npm test` to confirm GREEN pass**

### Task 11.2: Store Enhancements for Field Telemetry (`useIshiStore`)
**Files:**
- Modify: `frontend/src/store/useIshiStore.ts`
- Modify: `frontend/src/store/__tests__/useIshiStore.test.ts`

**Interfaces:**
- Produces: `activePlot: string`, `selectedPlotIndex: number`, `batchAuditCount: number`, `setActivePlot(plot: string): void`, `incrementBatchCount(delta: number): void`, `resetBatchCount(): void`.

- [x] **Step 1: Write failing unit tests for plot selection and batch counters in `useIshiStore.test.ts`**
- [x] **Step 2: Implement state fields and actions in `useIshiStore.ts`**
- [x] **Step 3: Run `npm test` to confirm PASS**

---

## Phase 12: Interactive Farmer Dashboard Components (TDD)

**Exit Gate:** All dashboard widgets (`FieldStatusBar`, `QuickActionLaunchpad`, `HarvestReadinessWidget`, `BlightSentryCard`, `MarketAdvisoryWidget`, `TactileTrainerWidget`, `RecentActivityFeed`) render cleanly with `>= 48px` touch targets, Pine/Sage daylight styling, Okabe-Ito geometric patterns, and full audio/haptic feedback, verified by comprehensive unit tests in `FarmerDashboard.test.tsx`.

### Task 12.1: Modular Dashboard Widget Suite
**Files:**
- Create: `frontend/src/components/dashboard/FieldStatusBar.tsx`
- Create: `frontend/src/components/dashboard/QuickActionLaunchpad.tsx`
- Create: `frontend/src/components/dashboard/HarvestReadinessWidget.tsx`
- Create: `frontend/src/components/dashboard/BlightSentryCard.tsx`
- Create: `frontend/src/components/dashboard/MarketAdvisoryWidget.tsx`
- Create: `frontend/src/components/dashboard/TactileTrainerWidget.tsx`
- Create: `frontend/src/components/dashboard/RecentActivityFeed.tsx`
- Create: `frontend/src/components/FarmerDashboard.tsx`
- Create: `frontend/src/components/__tests__/FarmerDashboard.test.tsx`

**Interfaces:**
- `FieldStatusBar`: Plot picker dropdown (`min-h-12`), lux meter indicator (`84,000 Lux`), server latency pill, and language selector.
- `QuickActionLaunchpad`: 60px Pine primary CTA for Live Scanner, plus 48px secondary cards for Snap Cluster Photo and Demo Sandbox.
- `HarvestReadinessWidget`: Interactive SVG circular yield gauge + 4 pattern chips (`Ripe`, `Near Ripe`, `Unripe`, `Uncertain`). Tapping a chip filters the scan view.
- `BlightSentryCard`: Double-ring checkmark or alert triangle with direct "Inspect Foliage" action.
- `MarketAdvisoryWidget`: Interactive `Local Mandi` vs `Long-Distance` switcher updating harvest timing and price advisory.
- `TactileTrainerWidget`: 3-slot vibration and voice audition strip with tactile visual rhythm bars.
- `RecentActivityFeed`: Batch inspection counter with clear action.

- [x] **Step 1: Write failing tests in `frontend/src/components/__tests__/FarmerDashboard.test.tsx` testing widget rendering, launch triggers, audio unlocking, and market goal switching**
- [x] **Step 2: Implement all 7 dashboard subcomponents in `frontend/src/components/dashboard/`**
- [x] **Step 3: Assemble `FarmerDashboard.tsx` and run `npm test` to confirm PASS**

---

## Phase 13: Core Navigation Integration & Dead Code Retirement

**Exit Gate:** `App.tsx` replaces old `WelcomeView` with `FarmerDashboard`; `TopHeader.tsx` and a sticky mobile bottom dock (`Dashboard`, `Live Scanner`, `Pattern Guide`) provide instantaneous switching without top-edge reaching; old landing page code is retired; `ORPHAN_COUNT=0`.

### Task 13.1: App Navigation & Sticky Mobile Bottom Dock
**Files:**
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/components/TopHeader.tsx`
- Modify: `frontend/src/components/ControlDock.tsx`
- Delete/Retire: `frontend/src/components/WelcomeView.tsx` (and its test `WelcomeView.test.tsx`)
- Modify: `frontend/src/components/__tests__/ScannerFlow.test.tsx`

**Interfaces:**
- `App.tsx` conditionally mounts `FarmerDashboard` or `ScannerViewport` based on `screen` state, backed by sticky bottom mobile navigation.
- Smooth transitions with `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`.

- [x] **Step 1: Update `App.tsx` and navigation to integrate `FarmerDashboard` as the primary view**
- [x] **Step 2: Retire `WelcomeView.tsx` and update integration tests in `ScannerFlow.test.tsx`**
- [x] **Step 3: Run `npm test` and dead-export check to verify 0 dead code or broken imports**

---

## Phase 14: Mobile Optimization, Impeccable Audit & Production Verification

**Exit Gate:** Mobile layout verified across 360px–412px viewports (`min-h-12` touch floors, safe area insets, no horizontal scroll); `impeccable detect` returns 0 issues; `npm test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass cleanly; dev server running on `http://localhost:5173/`.

### Task 14.1: Mobile Ergonomics & Impeccable Audit
**Files:**
- Verify/Polish: `frontend/src/**/*`

- [x] **Step 1: Audit all touch targets (`>= 48px` secondary, `56–60px` primary) and run `impeccable.cmd detect --json` on modified files**
- [x] **Step 2: Run `npm test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`**
- [x] **Step 3: Verify dev server on `http://localhost:5173/` serving live HTTP 200**

---

## Camera-First Redesign Phases (Phases 15–18 — "Google Lens Meets Tactile Soundboard")

> **Scope & Codebase Crawl Findings:** Replaces the multi-card scrolling `FarmerDashboard` (`FarmerDashboard.tsx`, `components/dashboard/*`) and verbose UI chrome (`TopHeader`, `HarvestTallyBar`, `PatternGuideSheet`, `ControlDock`) with a **2-screen `100dvh` zero-scroll mobile UI + 1 hidden Judge Drawer**. Retains and hardens the existing Camera stream (`useCameraStream.ts`), 5 FPS capture loop (`useDetectionLoop.ts`), `object-fit: cover` projection (`coordinateMapper.ts`), 3-frame IoU smoother (`resultProcessor.ts`), cached `16x16` `CanvasPattern` tiles (`patternRenderer.ts`), linear-RGB CVD SVG filters (`CvdSvgFilters.tsx`), and offline `.wav` + gesture speech engine (`feedbackEngine.ts`).

### Review Focus (Pinned Spec Edge Cases)
1. **Color-Word Leak Ban:** No UI text, card action, sample hint, or voice cue in `en-IN`, `hi-IN`, or `or-IN` may contain color words (`red`, `green`, `yellow`, `pink`, `vermilion`, `लाल`, `हरा`, `गुलाबी`, `पीला`, `ଲାଲ୍`, `ସବୁଜ`, `ଗୋଲାପୀ`, `ହଳଦିଆ`). (Pinned in Phase 15, Task 15.2)
2. **Zero-Scroll `100dvh` & `360px` Zero-Truncation Fit:** `[ Eng | हिंदी | ଓଡ଼ିଆ ]` + `[ 🔊 ]` + `[ ⚙️ ]` top bar, `[ 🏪 Local | 🚚 Ship ]` toggle, icon-only tally pill, `[ Fruit / Leaf / Both ]` + `68x68px` shutter, and all 4 Soundboard cards must fit `360x640px` without scrolling or ellipsis overflow while keeping bottom-third interactive controls `>= 56x56px`. (Pinned in Phase 16 & Phase 17)
3. **Default Camera Boot Over Insecure HTTP / Denied Permission:** Screen 1 opens directly to `'scanner'`; if `window.isSecureContext === false` or permission is denied, render a compact `#111827` retry / demo / snap fallback overlay inside the viewfinder without crashing or blocking Demo Sandbox inside Judge Drawer. (Pinned in Phase 16, Task 16.3)
4. **`NEAR RIPE` Dynamic Copy Sync (`Local` vs `Ship`):** Toggling `[ 🏪 Local | 🚚 Ship ]` immediately switches `NEAR RIPE` copy (`"Check Soon"` vs `"Pick for Ship"`) across live canvas boxes, Tally voice summary, and Screen 2 Soundboard Card #2. (Pinned in Phase 15 & Phase 17, Task 17.1)
5. **Deuteranopia Filter Isolation & Live Judge Diagnostics:** Judge Drawer's CVD toggle filters ONLY `<video>` / Sample `<img>` (`#cvd-deuteranopia`) while `<canvas>` patterns and floating `#111827` pills stay crisp, and `demoSandbox` stops `/api/health` polling while displaying live FPS + inference `ms`. (Pinned in Phase 17, Task 17.2 & 17.3)

---

## Phase 15: `#111827` Okabe-Ito Tokens, Zero-Color-Word Dictionary & Store Refactor (TDD)

**Exit Gate:** `#111827` surface + Okabe-Ito WCAG 2.1 AA palette tokens and `#111827` canvas strokes pass renderer tests; `TRANSLATIONS` enforces `Eng | हिंदी | ଓଡ଼ିଆ`, `<= 3` word UI tags, and 0 forbidden color words across all scripts; `useIshiStore` and `useDetectionLoop` track `screen: 'scanner' | 'patterns'`, `lightingTone`, and `liveFps`.

### Task 15.1: Obsidian `#111827` Design Tokens, `100dvh` Base & Canvas Stroke Update (TDD)
**Files:**
- Modify: `frontend/index.html`
- Modify: `frontend/src/index.css`
- Modify: `frontend/src/types/detection.ts`
- Modify: `frontend/src/constants/designTokens.ts`
- Modify: `frontend/src/logic/patternRenderer.ts`
- Modify: `frontend/src/logic/__tests__/patternRenderer.test.ts`

**Interfaces:**
- `types/detection.ts`: Adds `AppScreen = 'scanner' | 'patterns'`, `LightingTone = 'bright' | 'dark'`.
- `constants/designTokens.ts`: Replaces light badge palette with dark `#111827` pill styles + exact spec accents (`#56B4E9` Unripe, `#F0E442` Near Ripe, `#D55E00` Ripe, `#CC79A7` Leaf Alert, `#FFFFFF` Uncertain, `#009E73` Healthy), `SURFACE_DARK_HEX = '#111827'`, and `VIBRATION_PATTERNS`.
- `patternRenderer.ts`: `drawDetectionsOverlay(canvas, detections, videoW, videoH)` draws `5px` `#111827` outer stroke + `3px` Okabe-Ito inner stroke, `16x16` cached pattern fill, and `#111827` dark pill badge with `20x20` pattern medallion + uppercase 1–3 word label.

- [x] **Step 1: Update `patternRenderer.test.ts` assertions for `#111827` outer stroke, `#111827` pill fill, and `RIPE` `#D55E00` accent; verify RED failure**
- [x] **Step 2: Update `index.html` (`theme-color="#111827"`), `index.css` (`#090D16` obsidian backdrop, `#111827` surface tokens, `.h-dvh` zero-scroll rules, remove `.farmer-dashboard-bg`), `detection.ts`, `designTokens.ts`, and `patternRenderer.ts`**
- [x] **Step 3: Run `npx vitest run src/logic/__tests__/patternRenderer.test.ts` to confirm PASS**

### Task 15.2: Zero-Color-Word Dictionary (`Eng | हिंदी | ଓଡ଼ିଆ`) & Clean Samples (TDD)
**Files:**
- Modify: `frontend/src/constants/translations.ts`
- Modify: `frontend/src/constants/mockSamples.ts`
- Modify: `frontend/src/constants/__tests__/translations.test.ts`
- Modify: `frontend/src/constants/__tests__/mockSamples.test.ts`

**Interfaces:**
- `TRANSLATIONS`: Keeps 100% parity across `'en-IN'`, `'hi-IN'`, `'or-IN'`.
- `languageNames`: Fixed native script pills `'Eng' | 'हिंदी' | 'ଓଡ଼ିଆ'` in all bundles.
- Compact copy namespaces replacing `dashboard`: `nav` (`scan`, `patterns`), `topBar` (`tooBright`, `tooDark`, `muteAria`, `unmuteAria`, `judgeGearAria`), `controls` (`local`, `ship`, `fruit`, `leaf`, `both`, `start`, `pause`, `tallySpeakAria`, `retry`, `cameraOff`), `soundboard` (`ripeAction: 'Pick Now'`, `nearLocalAction: 'Check Soon'`, `nearShipAction: 'Pick for Ship'`, `unripeAction: 'Leave It'`, `leafAction: 'Check Leaf'`), `judge` (`title`, `cvdLabel`, `normalMode`, `deuteranopiaMode`, `demoLabel`, `liveCamera`, `demoMode`, `sampleLabels`, `diagnosticsLabel`, `online`, `offline`, `latencyLabel`, `fpsLabel`, `iosVibrateNote`).
- Strips all color words from every UI tag, `nhbHint`, `voiceCue`, `formatSummaryVoiceCue`, and `DEMO_SAMPLES`.

- [x] **Step 1: Update `translations.test.ts` with 100% key parity checks, `Eng | हिंदी | ଓଡ଼ିଆ` assertions, `"Check Soon"` / `"Pick for Ship"` checks, `<= 3` word tag length checks, and a zero-color-word regex audit (`/red|green|yellow|pink|vermilion|orange|blue|लाल|हरा|हरे|पीला|गुलाबी|ଲାଲ୍|ସବୁଜ|ଗୋଲାପୀ|ହଳଦିଆ/i`); run test to verify RED**
- [x] **Step 2: Author compact localized copy in `translations.ts` and clean `mockSamples.ts` (`id: 'lowLight'` carries dark luma hint)**
- [x] **Step 3: Run `npx vitest run src/constants/__tests__/translations.test.ts src/constants/__tests__/mockSamples.test.ts` to confirm PASS**

### Task 15.3: Streamlined Store (`useIshiStore`) & Real-Time Luma / FPS Loop (`useDetectionLoop`) (TDD)
**Files:**
- Modify: `frontend/src/store/useIshiStore.ts`
- Modify: `frontend/src/store/__tests__/useIshiStore.test.ts`
- Modify: `frontend/src/hooks/useDetectionLoop.ts`
- Modify: `frontend/src/hooks/__tests__/useDetectionLoop.test.ts`

**Interfaces:**
- `useIshiStore`: Defaults `screen: 'scanner'`, adds `activeSampleIndex: number`, `lightingTone: LightingTone`, `liveFps: number`, `setActiveSampleIndex(idx)`, removes obsolete dashboard & freeze state (`activePlot`, `batch*`, `isFrozen`, `selectedDetectionId`, `activeFilter`).
- `useDetectionLoop`: Computes frame luminance on capture canvas (`luma > 185 ? 'bright' : 'dark'`) + rolling `liveFps`, passing both via `pushFrameResult({ detections, summary, inferenceMs, lightingWarning, lightingTone, liveFps })`. Pauses inference when `!isScanning` without blocking live `<video>` preview in `LiveScannerScreen`.

- [x] **Step 1: Update `useIshiStore.test.ts` and `useDetectionLoop.test.ts` for `'scanner'` default screen, `lightingTone`, `liveFps`, and `activeSampleIndex`; run to confirm RED**
- [x] **Step 2: Implement updated `useIshiStore.ts` and `useDetectionLoop.ts` + adjust `resultProcessor.ts` voice/pattern formatting cleanly**
- [x] **Step 3: Run `npx vitest run src/store/__tests__/useIshiStore.test.ts src/hooks/__tests__/useDetectionLoop.test.ts src/logic/__tests__/resultProcessor.test.ts` to confirm PASS**

---

## Phase 16: Screen 1 — Full-Bleed Live Scanner, Top Floating Bar & Thumb Control Dock (TDD)

**Exit Gate:** Opening the app lands immediately in full-bleed `100dvh` `LiveScannerScreen` (`<video autoPlay playsInline muted>` + `<canvas>`), top floating `#111827/85` bar renders `[ Eng | हिंदी | ଓଡ଼ିଆ ]`, mute toggle, gear icon, and conditional `☀️ Too Bright` / `🌙 Too Dark` pill, and bottom floating dock renders `[ 🏪 Local | 🚚 Ship ]`, clickable Icon-Only Tally Pill (`[ ||| N · ::: N · ### N ]`), `[ Fruit / Leaf / Both ]` cycler (`>= 56x56px`), and centered `68x68px` `[ START / PAUSE ]` shutter unlocking speech.

### Task 16.1: Top Floating Bar (`TopFloatingBar.tsx`) (TDD)
**Files:**
- Create: `frontend/src/components/TopFloatingBar.tsx`
- Test: `frontend/src/components/__tests__/TopFloatingBar.test.tsx`

**Interfaces:**
- Consumes: `useIshiStore` (`language`, `audioEnabled`, `lightingWarning`, `lightingTone`), `TRANSLATIONS`, `cancelSpeech`, `unlockAudioOnGesture`.
- Produces: `TopFloatingBar({ onOpenJudge: () => void })` rendering fixed/floating translucent `#111827/85` bar with `[ Eng | हिंदी | ଓଡ଼ିଆ ]`, Audio Mute/Unmute (`min-h-12 min-w-12`), Gear button (`min-h-12 min-w-12`), and conditional 2-word alert badge (`☀️ Too Bright` / `🌙 Too Dark`) ONLY when `lightingWarning === true`.

- [x] **Step 1: Write failing test in `TopFloatingBar.test.tsx` covering native `[ Eng | हिंदी | ଓଡ଼ିଆ ]` switch, mute/unmute audio unlock/cancel, conditional lighting pill visibility & text, and gear trigger**
- [x] **Step 2: Implement `TopFloatingBar.tsx` (fits `360px` single-line width with zero wrapping or truncation)**
- [x] **Step 3: Run `npx vitest run src/components/__tests__/TopFloatingBar.test.tsx` to confirm PASS**

### Task 16.2: Bottom Floating Thumb Dock (`ScannerControlDock.tsx`) (TDD)
**Files:**
- Create: `frontend/src/components/ScannerControlDock.tsx`
- Test: `frontend/src/components/__tests__/ScannerControlDock.test.tsx`

**Interfaces:**
- Consumes: `useIshiStore` (`language`, `marketGoal`, `scanMode`, `isScanning`, `summary`, `audioEnabled`), `TRANSLATIONS`, `PatternIcon`, `unlockAudioOnGesture`, `acquireCameraOnGesture`, `releaseCameraStream`, `speakCue`, `cancelSpeech`.
- Produces: `ScannerControlDock()` rendering in the bottom thumb zone (above `BottomNavBar`):
  1. Compact 2-pill toggle `[ 🏪 Local | 🚚 Ship ]` (`min-h-14`).
  2. Clickable Icon-Only `#111827` Tally Pill (`min-h-14`, renders `[ PatternIcon('vertical_stripes') count · PatternIcon('polka_dots') count · PatternIcon('diagonal_crosshatch') count ]` + Leaf Alert icon badge if `leaf_alert_count > 0`); tapping reads `summary.primary_voice_cue` aloud (`bypassCooldown = true`).
  3. Primary Action Row (`grid-cols-[1fr_auto_1fr] items-center`): Left `min-h-14` (`>= 56px`) Scan Mode toggle cycling `Fruit -> Leaf -> Both`, and Center `w-[68px] h-[68px]` (`68x68px`) circular shutter button (`[ 📷 START / PAUSE ]`) calling `unlockAudioOnGesture()`.

- [x] **Step 1: Write failing tests in `ScannerControlDock.test.tsx` asserting `min-h-14` / `68x68px` targets, Local/Ship switch, Icon-Only Tally tap calling `speakCue`, Fruit/Leaf/Both cycler, and Shutter calling `unlockAudioOnGesture()`**
- [x] **Step 2: Implement `ScannerControlDock.tsx`**
- [x] **Step 3: Run `npx vitest run src/components/__tests__/ScannerControlDock.test.tsx` to confirm PASS**

### Task 16.3: Full-Bleed `LiveScannerScreen.tsx` & Camera Recovery
**Files:**
- Create: `frontend/src/components/LiveScannerScreen.tsx`

**Interfaces:**
- Consumes: `useCameraStream`, `useDetectionLoop`, `drawDetectionsOverlay`, `getVisionFilterCss`, `DEMO_SAMPLES`, `useIshiStore`, `TopFloatingBar`, `ScannerControlDock`.
- Produces: `LiveScannerScreen()` filling full viewport (`relative flex-1 overflow-hidden bg-black`):
  - Opens rear camera stream immediately when `!demoSandbox` (`active = !demoSandbox && screen === 'scanner'`); renders Sample `<img>` cleanly when `demoSandbox === true`.
  - Applies `getVisionFilterCss(visionSim)` ONLY to `data-testid="scanner-media-layer"`; updates `<canvas data-testid="scanner-overlay-canvas">` imperatively via `useIshiStore.subscribe()` + `ResizeObserver`.
  - Shows a compact, zero-paragraph `#111827` error pill overlay ONLY when `cameraErrorCode` occurs (with concise 2-word `[ Retry ]` & `[ Demo Mode ]` buttons, plus hidden `<input capture="environment">` photo snap button when `insecure_context`).

- [x] **Step 1: Implement `LiveScannerScreen.tsx` wrapping `TopFloatingBar`, full-bleed media/canvas stack, compact camera recovery, and floating `ScannerControlDock`**
- [x] **Step 2: Verify TypeScript compiles and no layout overflow occurs at `360px` width**

---

## Phase 17: Screen 2 ("Tap-to-Feel" Soundboard), Hidden Judge Drawer & 2-Tab Shell (TDD)

**Exit Gate:** Screen 2 renders all 4 tactile `#111827` cards (`RIPE`, `NEAR RIPE`, `UNRIPE`, `LEAF ALERT`) with `48x48px` pattern swatches and Morse indicators inside `100dvh` with zero scroll; Judge Drawer provides Deuteranopia simulator, Demo Sandbox + samples, and Backend/Latency/FPS telemetry cleanly hidden behind `[ ⚙️ ]`; `App.tsx` switches smoothly between `[ 📷 Scan ]` and `[ 📖 Patterns ]`.

### Task 17.1: "Tap-to-Feel" Pattern Soundboard Screen (`PatternSoundboardScreen.tsx`) (TDD)
**Files:**
- Create: `frontend/src/components/PatternSoundboardScreen.tsx`
- Test: `frontend/src/components/__tests__/PatternSoundboardScreen.test.tsx`

**Interfaces:**
- Consumes: `useIshiStore` (`language`, `marketGoal`), `DESIGN_TOKENS` (`VIBRATION_PATTERNS`, dark Okabe-Ito accents), `TRANSLATIONS`, `PatternIcon`, `unlockAudioOnGesture`, `triggerHaptic`, `speakCue`.
- Produces: `PatternSoundboardScreen()` filling remaining `100dvh` below `TopFloatingBar` (`flex-1 grid grid-rows-4 gap-2.5 p-3 overflow-hidden`):
  - 4 giant stacked `#111827` buttons (`min-h-14`, border-2 with state accent, `aria-label`):
    1. `RIPE` | `vertical_stripes` (`48x48`) | `"Pick Now"` | `#D55E00` | `■ ■ ■`
    2. `NEAR RIPE` | `polka_dots` (`48x48`) | `"Check Soon"` (`"Pick for Ship"` in `long_distance`) | `#F0E442` | `■ ■`
    3. `UNRIPE` | `diagonal_crosshatch` (`48x48`) | `"Leave It"` | `#56B4E9` | `■`
    4. `LEAF ALERT` | `dashed_warning_triangle` (`48x48`) | `"Check Leaf"` | `#CC79A7` | `▬▬ ▬▬`
  - Tapping any card calls `unlockAudioOnGesture()`, `triggerHaptic(card.label, true, true)`, and `speakCue(voiceCue, language, card.label, true, true)`.

- [x] **Step 1: Write failing tests in `PatternSoundboardScreen.test.tsx` verifying 4 stacked `#111827` cards (`>= 56px`), exact vibration patterns (`[80,60,80,60,80]`, `[100,80,100]`, `[100]`, `[250,100,250]`), `speechSynthesis.speak`, `NEAR RIPE` `"Check Soon"` vs `"Pick for Ship"` sync, and zero color words**
- [x] **Step 2: Implement `PatternSoundboardScreen.tsx`**
- [x] **Step 3: Run `npx vitest run src/components/__tests__/PatternSoundboardScreen.test.tsx` to confirm PASS**

### Task 17.2: Hidden Judge / Demo Drawer (`JudgeDrawer.tsx`) & 2-Tab Navigation (`BottomNavBar.tsx`) (TDD)
**Files:**
- Create: `frontend/src/components/JudgeDrawer.tsx`
- Create: `frontend/src/components/BottomNavBar.tsx`
- Modify: `frontend/src/App.tsx`
- Rewrite: `frontend/src/components/__tests__/ScannerFlow.test.tsx`

**Interfaces:**
- `JudgeDrawer({ open, onClose })`: Accessible modal bottom sheet (`role="dialog"`, Escape + backdrop close, focus restore) on `#111827` dark surface containing:
  1. **Judge CVD Simulator Toggle** (`Normal` | `Deuteranopia`, plus compact `Protanopia` / `Grayscale` pills).
  2. **Demo Sandbox Mode** toggle + 3 sample buttons (`Mixed`, `Leaf`, `Low Light`).
  3. **Live System Diagnostics** (`backendOnline`: Online/Offline pill, `lastInferenceMs` ms, `liveFps` FPS) + iOS Safari vibration info note when `!isVibrationSupported()`.
- `BottomNavBar()`: Fixed `#111827` 2-tab bar (`min-h-14` `>= 56px` buttons, `pb-[env(safe-area-inset-bottom)]`): `[ 📷 Scan ] | [ 📖 Patterns ]`.
- `App.tsx`: `h-dvh overflow-hidden flex flex-col bg-[#090D16] text-white` mounting `<CvdSvgFilters />`, active screen (`LiveScannerScreen` default or `PatternSoundboardScreen`), `<BottomNavBar />`, and `<JudgeDrawer />`.

- [x] **Step 1: Rewrite `ScannerFlow.test.tsx` to test the full Camera-First -> Judge Drawer -> CVD Filter isolation (`<video>`/`<img>` filtered ONLY, `<canvas>` unfiltered) -> Demo Sandbox stops `/api/health` -> Icon Tally Speak -> Scan/Patterns 2-tab navigation flow; run to verify RED**
- [x] **Step 2: Implement `JudgeDrawer.tsx`, `BottomNavBar.tsx`, and wire `App.tsx`**
- [x] **Step 3: Run `npx vitest run src/components/__tests__/ScannerFlow.test.tsx` to confirm PASS**

---

## Phase 18: Dead Code Retirement, Mobile Audit & Full Verification Gate

**Exit Gate:** Zero legacy Dashboard/Editorial files remain (`ORPHAN_COUNT=0`), 100% of unit + integration tests pass, `oxlint` passes with 0 warnings/errors, `tsc -b` + `vite build` succeed cleanly, `360x640` mobile ergonomics pass, and `http://localhost:5173/` responds HTTP `200`.

### Task 18.1: Retire Obsolete Components & Cleanup Unused Code
**Files:**
- Delete: `frontend/src/components/FarmerDashboard.tsx`
- Delete: `frontend/src/components/dashboard/*` (all 7 dashboard widgets)
- Delete: `frontend/src/components/TopHeader.tsx`
- Delete: `frontend/src/components/HarvestTallyBar.tsx`
- Delete: `frontend/src/components/MarketGoalSwitch.tsx`
- Delete: `frontend/src/components/PatternGuideSheet.tsx`
- Delete: `frontend/src/components/ControlDock.tsx`
- Delete: `frontend/src/components/ScannerViewport.tsx`
- Delete: `frontend/src/components/__tests__/FarmerDashboard.test.tsx`
- Modify: `frontend/src/logic/coordinateMapper.ts` & `frontend/src/logic/__tests__/coordinateMapper.test.ts` (remove `hitTestScreenPoint` if unused after removing Freeze inspection)

- [x] **Step 1: Delete all superseded Dashboard/Landing/Verbose Scanner files listed above and clean any orphan exports**
- [x] **Step 2: Run repository-wide grep/reference audit confirming zero broken imports and zero references to deleted components or color words**

### Task 18.2: Final Verification, Mobile `360x640` Check & Dev Server Health
**Files:**
- Verify only (fix any findings surfaced during verification).

- [x] **Step 1: Run `npm test && npm run lint && npx tsc --noEmit && npm run build` inside `frontend/` cleanly**
- [x] **Step 2: Verify `100dvh` zero-scroll CSS + `>= 56x56px` bottom controls / `68x68px` shutter layout clearance at `360x640` and confirm `http://localhost:5173/` serves HTTP `200` (interactive browser DevTools check pending Chrome remote debugging)**
