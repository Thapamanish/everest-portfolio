# Everest Portfolio: Project Brief
*By Manish. Starting context for building, and keeping on building, my personal portfolio.*

---

## 1. What This Is
A personal portfolio that is a world you move through, not a page you scroll. You play a character climbing Mount Everest in third person. The climb is my story, and the places along the route are my projects, writing, and background. An AI guide walks with you and knows everything on the site.

This is not a job-hunting tool. It is a long-term personal project that I keep working on for years. Wow factor and room to grow matter more than getting to a finished state quickly.

---

## 2. References, Not Templates
- **bruno-simon.com**: A drivable 3D world where navigation is play.
- **jesse-zhou.com**: A themed 3D world with its own personality.

They show the feeling I want. Mine must be its own thing, built around my story, and must not copy their ideas, assets, or layout.

---

## 3. Theme and Story
I am from Nepal, and the theme is the real mountain. Altitude is the timeline. Each stage of the trek to Everest is a chapter of my story and work.

| Stage | Elevation | Role in the Story |
| :--- | :--- | :--- |
| **Lukla** | ~2,860 m | Where the journey starts (origin). Chapter content to be decided. |
| **Namche Bazaar** | ~3,440 m | Chapter to be decided. |
| **Tengboche** | ~3,867 m | Chapter to be decided. |
| **Base Camp** | ~5,364 m | Chapter to be decided. |
| **Khumbu Icefall** | ~5,486 m | Chapter to be decided. |
| **Higher Camps** | ~6,000 m - 7,900 m | Chapters to be decided. |
| **Summit** | 8,848.86 m | What is next. Cinematic payoff. |

*I will decide what each stage represents. New projects become new camps or side trails over time.*

---

## 4. The Experience
- **Third-person, game-like control**: Think GTA-style over-the-shoulder camera; a character I control walks the trail.
- **Keyboard and mouse**: `WASD` to move, `Shift` to sprint, mouse to orbit the camera.
- **Camera**: Follows behind and slightly above, with smoothing, and does not clip through rocks/terrain.
- **Desktop only**: No mobile support needed (no touch controls, no mobile performance compromises).
- **Weather and light change with altitude**: Warm valley light at the bottom, thin air, wind and snow higher up, sunrise at the summit.

---

## 5. Realism Goals
I want realistic view, physics, and movement.
- **Physics and movement**: Realistic from day one. Gravity, slopes, steps, and collisions with a proper character controller. Blended walk, run, and climb animations.
- **Terrain**: The real shape of the Himalayas, built from public elevation data, tiled with levels of detail.
- **Visuals**: Realistic-leaning, upgraded over time. Atmospheric sky, fog, wind-blown snow, shaders, and postprocessing. Target is cinematic and believable, not AAA photorealism.

---

## 6. The AI Guide
- A guide character (Sherpa-style) walks with you, tells the story of each stage, answers questions about my projects, and reacts to where you stop and what you approach.
- Projects and story live in structured content files (Markdown or JSON). The site and the guide read the same files, so adding a project means adding a file, and the guide always knows what is on the site.
- A small server-side endpoint calls an LLM API with streaming. The API key never reaches the browser.
- Wrap the model call in a thin layer so the provider can be swapped later.

---

## 7. Tech Stack
- **TypeScript + Vite**
- **Three.js with React Three Fiber and drei**
- **Rapier for physics** (`@react-three/rapier`), using its character controller
- **Postprocessing and custom shaders** for atmosphere and weather
- **Assets**: glTF compressed with Draco or Meshopt, textures as KTX2
- **Character animations**: Rigged library (Mixamo-compatible)
- **Zustand**: App state management (altitude, player position, checkpoints, dialogue)
- **Node.js backend**: Thin API gateway for the AI streaming endpoint

---

## 8. Hosting & Performance
- **Hostinger**: ~200 GB storage.
- The 3D world is static files from a Vite build.
- Node.js backend runs either on Hostinger or a serverless fallback (e.g. Cloudflare Workers).
- Download size budget: Stream and lazy-load assets. Fast first-load experience, then terrain and details stream in.

---

## 9. Build Order (Layers)
1. **Layer 1: The climb**: A character on a trail with real physics, a follow camera, terrain and weather that change with altitude.
2. **Layer 2: The first stops**: A few places along the route, each opening one real project.
3. **Layer 3: The AI guide**: Character, content files, and the backend endpoint.
4. **Layer 4: Free exploration**: Side trails, more camps, and the cinematic summit moment.
5. **Layer 5: Ongoing**: Keep upgrading visuals, adding projects, and expanding guide knowledge.

---

## 10. Rules for the Build
1. Stream and lazy-load heavy assets. Keep a performance budget and check frame rate as we go.
2. Content lives in files, never hardcoded into scenes.
3. Keep systems modular (movement, camera, terrain, weather, guide) so each can improve independently.
4. Never put API keys in client code.
5. Work in small steps. Show me each change and keep it running before moving on.
6. Record decisions as we go in a short decisions log in the repo (`DECISIONS.md`), so I do not have to re-explain the project.
