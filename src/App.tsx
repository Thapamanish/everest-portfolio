import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import * as THREE from 'three'
import { Terrain } from './features/terrain/Terrain'
import { StageLandmarks } from './features/terrain/StageLandmarks'
import { PlayerCharacter } from './features/character/PlayerCharacter'
import { CameraController } from './features/camera/CameraController'
import { EnvironmentManager, ATMOSPHERE_SETTINGS } from './features/environment/EnvironmentManager'
import { HimalayanPeaks } from './features/environment/HimalayanPeaks'
import { SherpaGuide } from './features/guide/SherpaGuide'
import { ProjectWaypoints } from './features/projects/ProjectWaypoints'
import { ClimberHUD } from './ui/ClimberHUD'
import { ProjectModal } from './ui/ProjectModal'
import { SummitCelebration } from './ui/SummitCelebration'
import { SoundManager } from './features/audio/SoundManager'
import { ErrorBoundary } from './ui/ErrorBoundary'
import { useWorldStore } from './state/useWorldStore'
import { Mountain, ArrowRight } from 'lucide-react'

export default function App() {
  const isSprinting = useWorldStore((s) => s.isSprinting)
  const [showWelcome, setShowWelcome] = useState(true)

  return (
    <ErrorBoundary>
      <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
        {/* 3D WebGL Canvas */}
        <div className="canvas-container">
          <Canvas
            shadows
            camera={{ position: [0, 6, 48], fov: 58, near: 0.1, far: 1500 }}
            dpr={[1, 2]}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: ATMOSPHERE_SETTINGS.exposure,
              outputColorSpace: THREE.SRGBColorSpace,
            }}
          >
            <Suspense fallback={null}>
              {/* Rapier Physics World */}
              <Physics gravity={[0, -18.0, 0]} timeStep="vary">
                <EnvironmentManager />
                <HimalayanPeaks />
                <Terrain />
                <StageLandmarks />
                <PlayerCharacter />
                <SherpaGuide />
                <ProjectWaypoints />
              </Physics>

              {/* Third-Person Camera with Smooth Spring & Non-Clipping Anti-Terrain Raycast */}
              <CameraController isSprinting={isSprinting} />
            </Suspense>
          </Canvas>
        </div>

      {/* Climber HUD & Project Overlays */}
      <SoundManager />
      <ClimberHUD />
      <ProjectModal />
      <SummitCelebration />

      {/* Welcome & Starting Context Overlay */}
      {showWelcome && (
        <div className="waypoints-overlay">
          <div className="waypoints-modal" style={{ maxWidth: '580px', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', padding: '12px', background: 'rgba(212, 163, 75, 0.15)', borderRadius: '16px', border: '1px solid rgba(212, 163, 75, 0.3)', marginBottom: '16px' }}>
              <Mountain className="w-8 h-8 text-amber-400" />
            </div>

            <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', marginBottom: '8px' }}>
              Everest Portfolio
            </h2>
            <p style={{ fontSize: '13px', color: '#d4a34b', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '14px' }}>
              By Manish • Layer 1: The Climb
            </p>

            <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#cbd5e1', marginBottom: '20px' }}>
              A personal portfolio that is a world you move through, not a page you scroll.
              You are embarking on the trek to Mount Everest. Each stage represents a chapter of craft, and the weather and light evolve with altitude.
            </p>

            <div style={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', padding: '14px', marginBottom: '24px', display: 'flex', justifyContent: 'space-around', fontSize: '12px' }}>
              <div>
                <span style={{ color: '#94a3b8', display: 'block', marginBottom: '4px' }}>CONTROLS</span>
                <strong style={{ color: '#ffffff' }}>WASD / Arrows</strong>
              </div>
              <div style={{ width: '1px', background: 'rgba(255, 255, 255, 0.1)' }} />
              <div>
                <span style={{ color: '#94a3b8', display: 'block', marginBottom: '4px' }}>SPRINT</span>
                <strong style={{ color: '#ffffff' }}>Shift</strong>
              </div>
              <div style={{ width: '1px', background: 'rgba(255, 255, 255, 0.1)' }} />
              <div>
                <span style={{ color: '#94a3b8', display: 'block', marginBottom: '4px' }}>CAMERA</span>
                <strong style={{ color: '#ffffff' }}>Mouse Drag Orbit</strong>
              </div>
            </div>

            <button
              onClick={() => setShowWelcome(false)}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #eab308, #d97706)',
                color: '#1c1917',
                border: 'none',
                padding: '14px 20px',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '15px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(234, 179, 8, 0.35)',
              }}
            >
              <span>Begin Expedition</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      </div>
    </ErrorBoundary>
  )
}
