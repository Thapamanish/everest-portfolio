# Everest Portfolio

**Status** · Retired interactive portfolio prototype.

This personal portfolio is a third-person trek through a 3D Everest route. The climb is the navigation: each waypoint represents a chapter, and visitors can inspect project context as they explore.

## Take a short tour

1. Choose **Begin Expedition** to start in Lukla.
2. Move with **WASD** or the arrow keys. Hold **Shift** to sprint, use **Space** to jump, and drag to orbit the camera.
3. Open **Expedition Waypoints** and choose **Everest Base Camp** to see a higher-altitude stage without hiking the whole route.

The preserved build includes altitude-dependent scenery, seven waypoints, project stops, and a procedural soundscape. The [design brief](PROJECT_BRIEF.md) also describes a planned AI guide backend.

## Run the preserved build

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The app uses TypeScript, React, and Three.js through React Three Fiber. The production build passed on Node.js 26, and the browser check verified starting the expedition and jumping to Base Camp. The historical GitHub Pages deployment did not succeed.

For implementation details, see the [engineering decisions](DECISIONS.md) and [handover notes](PROJECT_HANDOVER_SUMMARY.md).
