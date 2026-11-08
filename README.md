# Everest Portfolio

> A personal portfolio that is a 3D world you move through, not a page you scroll.
> By Manish.

---

## The Vision
You play a character climbing Mount Everest in third person. The climb is my story, and the places along the route are my projects, writing, and background. Altitude is the timeline: starting in the valley airstrip of Lukla (~2,860m) and ascending through the Himalayas to the Summit (8,848.86m). An AI guide (Sherpa Tenzing) walks with you and knows everything on the site.

---

## Build Order (Layers)
- [x] **Layer 1: The Climb**
  - Third-person game-like over-the-shoulder follow camera with mouse orbit, zoom, and non-clipping terrain raycasting.
  - Realistic physics via Rapier (`@react-three/rapier`): dynamic character controller, gravity, slope friction, step-up, and jump.
  - Procedural Himalayan terrain elevation profile across 8 stages (Lukla -> Namche Bazaar -> Tengboche -> Base Camp -> Khumbu Icefall -> Camp IV -> Summit).
  - Altitude-reactive environment: sun color & angle, sky Rayleigh & turbidity scattering, dynamic fog density, wind, and swirling snow particles.
  - Climber HUD: live altimeter, stage indicators, compass bearing, sprint gauge, performance budget (target 60 FPS), and fast-travel expedition waypoints.
  - Sherpa AI Guide companion stationed along the route with conversational insight.
- [ ] **Layer 2: The First Stops**
  - Integrating project content files (Markdown/JSON) at specific camps along the trail.
  - Interactive project pavilions, code artifacts, and deep-dive showcases.
- [ ] **Layer 3: The AI Guide Backend**
  - Streaming LLM API endpoint with provider-agnostic abstraction layer.
  - Voice/chat interaction with Sherpa guide about projects, engineering craft, and background.
- [ ] **Layer 4: Free Exploration**
  - Side trails, glacier explorations, and cinematic summit sunrise sequence.
- [ ] **Layer 5: Continuous Growth**
  - Rigged avatar models, audio soundscapes, and ongoing project updates.

---

## Tech Stack
- **Framework**: React 19 + TypeScript + Vite
- **3D Engine**: Three.js + `@react-three/fiber` + `@react-three/drei`
- **Physics Engine**: Rapier (`@react-three/rapier`)
- **State Management**: Zustand (`useWorldStore`)
- **Icons & UI**: Lucide React + Custom Alpine Glass Design System

---

## Controls (Desktop)
| Key / Input | Action |
| :--- | :--- |
| `W` / `A` / `S` / `D` or `Arrow Keys` | Move character relative to camera |
| `Shift` (hold) | Sprint |
| `Space` | Jump |
| `Mouse Drag` (Left or Right click) | Orbit camera around character |
| `Mouse Scroll` | Zoom camera in / out |
| `Click on Guide / Milestone` | Inspect stage lore & project context |

---

## Project Structure
```
├── PROJECT_BRIEF.md         # Original vision & requirements document
├── DECISIONS.md             # Architecture & technical decisions log
├── src/
│   ├── content/
│   │   └── stages.ts        # Stage metadata, altitude, and weather profiles
│   ├── state/
│   │   └── useWorldStore.ts # Global Zustand store (altitude, player pos, weather, UI)
│   ├── features/
│   │   ├── character/       # Physics controller, movement, procedural limbs, input
│   │   ├── camera/          # Third-person over-the-shoulder follow & anti-clipping
│   │   ├── terrain/         # Elevation math, procedural mesh, flags, chortens, tents
│   │   ├── environment/     # Sky atmosphere, sunlight, dynamic fog, snow particles
│   │   └── guide/           # Sherpa guide avatar & dialogue system
│   └── ui/
│       └── ClimberHUD.tsx   # Altimeter, compass, waypoint modal, controls HUD
```

---

## Getting Started
```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Production build
npm run build
```
