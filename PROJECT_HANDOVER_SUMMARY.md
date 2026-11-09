# Everest Portfolio: Master Project Status & Handover Report

**Repository**: [github.com/Thapamanish/everest-portfolio](https://github.com/Thapamanish/everest-portfolio)  
**Author**: Manish Thapa  
**Branch**: `main`  
**Current Git Head**: `e7969be` (100% synchronized with origin)

---

## 1. Project Aim & Vision

### What This Is
A personal portfolio designed as an interactive 3D world you move through, not a page you scroll. You play a mountaineer climbing Mount Everest in third person. The climb is Manish's personal story and engineering evolution: **altitude is the timeline**.

The journey begins in the valley airstrip of **Lukla (~2,860 m)** and ascends through the high Himalayas to the **Summit (8,848.86 m)**. Along the route, expedition camps, monasteries, and shrines represent major projects, technical writing, and architectural breakthroughs. An AI companion (**Sherpa Guide Tenzing**) walks with you, contextualizing each stage and answering questions about the projects.

### Core Philosophy
- **Long-term craft**: This is a personal world to expand and refine over years, prioritizing wow factor, technical depth, and room to grow.
- **Authentic theme**: Grounded in Nepal and the real geography of the Khumbu region.
- **Desktop-first**: Engineered for desktop keyboard and mouse controls (no compromise for mobile touch limits).
- **Modular systems**: Movement, camera, terrain, weather, guide, and project content are strictly separated to allow independent evolution.
- **Content-first**: Projects and stories live in structured data files (`src/content/`), never hardcoded into Three.js scenes.

---

## 2. What Was Built & Accomplished

### Layer 1: The Climb (Foundations, Physics & Atmosphere)
- **Rapier Physics Controller** ([`PlayerCharacter.tsx`](file:///home/antigravity/Thapamanish/everest-portfolio/src/features/character/PlayerCharacter.tsx)):
  - Dynamic capsule collider with realistic gravity, mass, and slope friction.
  - `WASD` / Arrow movement oriented relative to camera azimuth.
  - `Shift` to sprint (with dynamic FOV acceleration) and `Space` to jump.
  - Procedural mountaineer avatar with down parka, climbing rucksack, coiled rope, and trekking poles that swing in cadence with footsteps.
- **Over-the-Shoulder Follow Camera** ([`CameraController.tsx`](file:///home/antigravity/Thapamanish/everest-portfolio/src/features/camera/CameraController.tsx)):
  - Third-person GTA-style over-the-shoulder framing (+0.65m offset) with smooth spring damping.
  - Full mouse orbit (360° yaw, clamped pitch) and scroll wheel zoom (3m to 10m).
  - **Terrain anti-clipping**: continuous ground raycasting that pulls the camera forward when backing into steep slopes or boulders.
- **Zero-Jitter Synchronous Render Pipeline** (Commit `6febeed`):
  - Solved character/camera jitter by removing asynchronous React state latency (`useState`/`setPlayerPos`).
  - Implemented direct synchronous frame reading between character and camera in lockstep with the WebGL render loop.
  - Added `<Suspense fallback={null}>` and `<ErrorBoundary>` for clean WebAssembly physics startup.
- **Himalayan Elevation & Terrain** ([`Terrain.tsx`](file:///home/antigravity/Thapamanish/everest-portfolio/src/features/terrain/Terrain.tsx), [`himalayanElevation.ts`](file:///home/antigravity/Thapamanish/everest-portfolio/src/features/terrain/himalayanElevation.ts)):
  - Procedural elevation profile spanning 8 milestones across ~700 world units.
  - Dual-geometry architecture: high-fidelity visual terrain with altitude vertex coloration (valley moss -> slate -> granite -> glacial ice -> snow), paired with a lightweight ~1,500-triangle physics collider that initializes in milliseconds.
  - Authentic cultural props: 5-colored Tibetan prayer flags (*Lung ta*), stone cairns (*Mani stones*), geodesic expedition tents at Base Camp, and the summit monument.
- **Altitude-Reactive Weather & Environment** ([`EnvironmentManager.tsx`](file:///home/antigravity/Thapamanish/everest-portfolio/src/features/environment/EnvironmentManager.tsx)):
  - Dynamic Rayleigh and Mie sky scattering (warm valley golden hour shifting to thin, deep indigo alpine sky).
  - Volumetric mountain fog and dynamic sunlight angle with sharp mountain shadows.
  - 1,400-particle wind and swirling snow system that intensifies with elevation.
- **Climber HUD & Waypoints Modal** ([`ClimberHUD.tsx`](file:///home/antigravity/Thapamanish/everest-portfolio/src/ui/ClimberHUD.tsx)):
  - Real-time altimeter measuring altitude from 2,860m to 8,848.86m with progress percentage.
  - Compass heading and cardinal direction.
  - Live performance budget counter (target 60 FPS).
  - Fast-travel expedition waypoints modal to instantly teleport to any stage.
- **Automated Web Deployment**:
  - GitHub Actions workflow ([`.github/workflows/deploy.yml`](file:///home/antigravity/Thapamanish/everest-portfolio/.github/workflows/deploy.yml)) configured for automatic deployment to **GitHub Pages**.

---

### Layer 2: The First Stops (Interactive Projects & Shrines)
- **Structured Project Catalog** ([`src/content/projects/`](file:///home/antigravity/Thapamanish/everest-portfolio/src/content/projects)):
  - Defined TypeScript schema for project metadata, metrics, and mountain story connections.
  - Created 4 initial project showcases:
    1. **Lukla (~2,860m)**: *Engineer From Nepal* (Origin story, technical writing, web performance foundations).
    2. **Namche Bazaar (~3,440m)**: *Distributed Event Pipeline* (High-throughput message routing, Go, Kafka, Redis).
    3. **Tengboche (~3,867m)**: *Everest 3D Spatial Engine* (Procedural terrain, Rapier physics, WebGL shaders).
    4. **Everest Base Camp (~5,364m)**: *Cloud Resilience & Self-Healing Toolkit* (Chaos engineering, Kubernetes, Rust).
- **3D Interactive Project Shrines** ([`ProjectWaypoints.tsx`](file:///home/antigravity/Thapamanish/everest-portfolio/src/features/projects/ProjectWaypoints.tsx)):
  - Positioned stone altars with brass seals and rotating holographic crystals at project coordinates.
  - Built-in proximity detection highlighting the shrine when the player approaches within 5 meters.
- **Contextual Proximity HUD & Project Modal** ([`ProjectModal.tsx`](file:///home/antigravity/Thapamanish/everest-portfolio/src/ui/ProjectModal.tsx)):
  - Contextual floating prompt: `[E] INSPECT EXPEDITION WORK`.
  - Pressing **`E`** or clicking opens a glassmorphic showcase drawer with:
    - Mountain story narrative.
    - Key engineering benchmarks & metrics.
    - Technical highlights with verified status icons.
    - Tech stack pills.
    - Repository and live demo action buttons.
    - **"Ask Guide Tenzing"** action connecting the project to the Sherpa companion.

---

## 3. What Is Planned (Roadmap for Next Layers)

### Layer 3: The AI Guide Backend
- **Streaming LLM API**: Thin server-side endpoint calling a modern LLM (Gemini / Anthropic / OpenAI) with streaming responses so the API key never touches the browser.
- **Knowledge Base Ingestion**: Automatic ingestion of `src/content/projects/` and `src/content/stages.ts` so the guide inherently knows every project, metric, and story on the site.
- **Contextual Dialogue & Personality**:
  - Guide Tenzing speaks as an experienced, reflective Sherpa mountaineer who draws parallels between high-altitude climbing and software craftsmanship.
  - Reacts dynamically to where the character is standing (e.g., commenting on the thin air of Camp IV or the bustle of Namche).

### Layer 4: Free Exploration & Cinematic Polish
- **Summit Sunrise Sequence**: Cinematic payoff when reaching 8,848.86m, with golden morning light breaking over the curvature of the Earth.
- **Audio Soundscapes**:
  - Spatial audio: howling mountain wind that scales with altitude, footstep crunch on gravel vs. snow, and distant Tibetan prayer bowl hums at monasteries.
- **Character Rigging Upgrade**:
  - Option to plug in rigged Mixamo / custom glTF character models with blended walk/run/idle/climb animations.
- **Technical Route Features**:
  - Khumbu Icefall aluminum ladders and crevasse crossings.
  - Hillary Step rocky knife-edge traverse.

### Layer 5: Long-Term Growth
- Expanding project stops and side trails for new writing and engineering releases.
- Multi-language support (English and Nepali).
- Hostinger Node.js production deployment or serverless fallback.

---

## 4. How to Continue in Another Project

1. Open or create your other project in Antigravity.
2. In the project resources / settings, mount the repository:
   👉 **`Thapamanish/everest-portfolio`**
3. The new assistant will have access to the complete codebase, commit history, and this handover document.
