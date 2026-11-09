# Architecture & Engineering Decisions Log

This document records architectural, technical, and design decisions made throughout the lifecycle of the Everest 3D Portfolio project.

---

## Decision 001: Architecture & Modular System Design
- **Date**: 2026-11-08
- **Status**: Accepted
- **Context**: The portfolio is envisioned as a long-term personal world-building project. To allow independent iteration, systems must never be tangled or hardcoded into single monolithic Three.js scenes.
- **Decision**:
  - Adopt a domain-driven modular structure under `src/`:
    - `src/features/character/`: Rigged character, kinematic/dynamic Rapier controller, input handling (`WASD`, `Shift`, Jump), animation state machines.
    - `src/features/camera/`: Third-person over-the-shoulder follow camera with spring damping and terrain/obstacle raycasting to prevent clipping.
    - `src/features/terrain/`: Procedural & elevation-data-backed Himalayan terrain chunks, trail splines, rock formations, and prayer flags.
    - `src/features/environment/`: Altitude-driven lighting, atmospheric sky dome, dynamic fog, and wind/snow particle systems.
    - `src/features/guide/`: AI Sherpa guide companion avatar, dialogue state, proximity triggers, and streaming LLM client.
    - `src/content/`: Content files (JSON/Markdown) defining stages (Lukla, Namche, Tengboche, Base Camp, Khumbu, Camps, Summit) and project showcases.
    - `src/state/`: Zustand global stores for altitude, player coordinates, camera mode, and stage progression.
    - `src/ui/`: Minimalistic game HUD (elevation meter, compass/minimap indicator, stamina/sprint, stage prompts, performance stats).

---

## Decision 002: Core Technology Stack
- **Date**: 2026-11-08
- **Status**: Accepted
- **Context**: Smooth 60 FPS desktop 3D performance, robust physics, and modern web standards.
- **Decision**:
  - Vite + React 19 + TypeScript.
  - Three.js with `@react-three/fiber` and `@react-three/drei`.
  - Rapier physics via `@react-three/rapier` for realistic gravity, slopes, character controller, and collisions.
  - Zustand for non-rendering and low-overhead reactive state synchronization.

---

## Decision 003: Altitude-Driven Experience
- **Date**: 2026-11-08
- **Status**: Accepted
- **Context**: The user's story unfolds as altitude increases from Lukla (~2,860m) to the Summit (8,848.86m).
- **Decision**:
  - World height (Y-coordinate along the mountain trail) maps directly to real-world altitude.
  - Lighting, sky turbidity, fog density, wind velocity, and ambient audio reactively adjust based on current player altitude.

---

## Decision 004: Synchronous Camera Follow and Zero-Jitter Render Pipeline
- **Date**: 2026-11-08
- **Status**: Accepted
- **Context**: Passing physics positions through React component state (`useState` / `useCallback`) introduced a 1-to-2-frame asynchronous latency and batched re-render jitter.
- **Decision**:
  - Character world position is maintained as a synchronous vector (`playerWorldPosition`).
  - `CameraController` reads `playerWorldPosition` directly within `useFrame`, locking camera motion to the exact WebGL render loop with zero React re-render overhead.
  - Added `<Suspense fallback={null}>` and `<ErrorBoundary>` around physics and canvas to ensure clean WebAssembly startup.

---

## Decision 005: Layer 2 Structured Project Pavilions & Proximity Interaction System
- **Date**: 2026-11-08
- **Status**: Accepted
- **Context**: Projects along the route must be modular, living in structured content files rather than hardcoded into Three.js scenes, and discoverable through spatial traversal.
- **Decision**:
  - Structured content defined under `src/content/projects/` with metadata, story connection to the mountain, metrics, and technical highlights.
  - Interactive 3D shrines/pavilions (`ProjectWaypoints.tsx`) positioned at their corresponding stage elevations with rotating holographic beacons.
  - Interactive proximity detection: approaching a shrine triggers a contextual HUD prompt (`[E] Inspect Project`), opening a rich glassmorphic showcase drawer with direct links and an "Ask Guide Tenzing" integration.

---

## Decision 006: Himalayan Cultural Visual Landmarks, Distant Mountain Vistas & Summit Sunrise Horizon
- **Date**: 2026-11-08
- **Status**: Accepted
- **Context**: The mountain world needed authentic Himalayan visual grounding, architectural storytelling for each stage (Lukla to Summit), distant peak vistas to eliminate the floating-island feeling, and high-altitude mountaineering realism.
- **Decision**:
  - `HimalayanPeaks.tsx`: Majestic surrounding massifs (Ama Dablam, Nuptse-Lhotse wall, Pumori, Everest summit ridge) with height-based snowcaps and low-poly flat shading for 60 FPS performance.
  - `StageLandmarks.tsx`: Authentic stage-specific cultural and architectural features:
    - Lukla: Tenzing-Hillary sloped runway, animated windsock, air traffic tower, and blue-roofed stone tea houses.
    - Namche Bazaar: Terraced hillside lodges and rotating bronze Mani prayer wheel pavilion.
    - Tengboche: Red monastery sanctuary with golden deer/Dharma wheel finials, whitewashed Chorten with Buddha eyes, and radiating prayer flags.
    - Base Camp: Painted EBC 5364M boulder with yellow kata scarves, expedition supply drums, and satellite dishes.
    - Khumbu Icefall: Blue glacial ice seracs, bottomless crevasse chasms, and horizontal aluminum ladders with safety ropes.
    - Camp IV (South Col): High-altitude storm tents, stacked Poisk oxygen cylinders, and yellow fixed line guides.
    - Everest Summit: Geodetic survey tripod, dense prayer flag canopy, and commemorative brass summit monument.
  - `PlayerCharacter.tsx` & `BreathVapor.tsx`: Cold breath condensation vapor pulsing realistically at altitudes >= 3,200m, toggleable headlamp spotlight (`[L]` hotkey), strapped ice axe, and boot crampons.
  - `SummitCelebration.tsx`: Golden sunrise cinematic modal and smooth 360° panoramic summit orbit camera.

---

## Decision 007: Procedural Web Audio API Soundscape & Footstep Engine
- **Date**: 2026-11-08
- **Status**: Accepted
- **Context**: Immersion requires auditory feedback (mountain wind, footsteps, monastery chimes), but loading external audio files risks network latency, 404s, CORS restrictions, and bundle bloat.
- **Decision**:
  - `SoundManager.tsx`: Built an entirely procedural audio engine using the native browser **Web Audio API**:
    - **Altitude-Reactive Wind**: 4-second pink noise buffer with dynamic biquad bandpass filter and slow LFO (0.18Hz) creating surging gusts. Filter cutoff opens from 380Hz (Lukla breeze) to 1,600Hz+ (howling Summit gale).
    - **Adaptive Stride Footsteps**: Triggered by player movement and ground contact with walk (~440ms) and sprint (~260ms) cadence. Synthesizes gravel/stone impact below 3,800m and crispy compact snow/ice crunch at high altitudes.
    - **Tibetan Singing Bowl**: Resonant harmonic sine waves (fundamental 216Hz, 2.76x, 5.4x overtones with beating detune) echoing at Tengboche Monastery.
    - **Summit Dawn Chord**: Triumphant D Major 9th chime sequence when reaching the 8,848.86m summit platform.
    - **Mute / Hotkey Controls**: HUD toggle and `[M]` keyboard shortcut with seamless AudioContext autoplay resumption on first user gesture.

