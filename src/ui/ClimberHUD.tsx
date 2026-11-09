import React, { useState, useEffect } from 'react'
import {
  Compass,
  Mountain,
  Navigation,
  Wind,
  Layers,
  Sparkles,
  X,
  ChevronRight,
  Footprints,
  Flashlight,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useWorldStore } from '../state/useWorldStore'
import { STAGES } from '../content/stages'

export const ClimberHUD: React.FC = () => {
  const altitude = useWorldStore((s) => s.altitude)
  const isSprinting = useWorldStore((s) => s.isSprinting)
  const currentStage = useWorldStore((s) => s.currentStage)
  const currentStageIndex = useWorldStore((s) => s.currentStageIndex)
  const compassHeading = useWorldStore((s) => s.compassHeading)
  const windSpeed = useWorldStore((s) => s.windSpeed)
  const snowIntensity = useWorldStore((s) => s.snowIntensity)
  const teleportToStage = useWorldStore((s) => s.teleportToStage)
  const showQuickTravel = useWorldStore((s) => s.showQuickTravel)
  const setShowQuickTravel = useWorldStore((s) => s.setShowQuickTravel)
  const activeDialog = useWorldStore((s) => s.activeDialog)
  const setActiveDialog = useWorldStore((s) => s.setActiveDialog)
  const headlampOn = useWorldStore((s) => s.headlampOn)
  const toggleHeadlamp = useWorldStore((s) => s.toggleHeadlamp)
  const audioEnabled = useWorldStore((s) => s.audioEnabled)
  const toggleAudio = useWorldStore((s) => s.toggleAudio)

  // Listen for 'M' key to toggle audio
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return
      if (e.code === 'KeyM') {
        toggleAudio()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleAudio])

  // FPS monitor
  const [fps, setFps] = useState(60)
  useEffect(() => {
    let frameCount = 0
    let lastTime = performance.now()
    let handle: number

    const loop = () => {
      frameCount++
      const now = performance.now()
      if (now - lastTime >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)))
        frameCount = 0
        lastTime = now
      }
      handle = requestAnimationFrame(loop)
    }

    handle = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(handle)
  }, [])

  // Climb progress percentage: 2860m -> 8848.86m
  const climbPercent = Math.min(
    100,
    Math.max(0, Math.round(((altitude - 2860) / (8848.86 - 2860)) * 100))
  )

  return (
    <div className="climber-hud-container">
      {/* Top Bar: Altimeter & Stage Identity */}
      <header className="hud-top-bar">
        {/* Left: Altitude Altimeter */}
        <div className="altimeter-card">
          <div className="altimeter-icon-wrap">
            <Mountain className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="altimeter-label">ALTITUDE</div>
            <div className="altimeter-value">
              {altitude.toLocaleString()} <span className="altimeter-unit">m</span>
            </div>
          </div>
          <div className="progress-ring-mini">
            <div className="progress-fill" style={{ width: `${climbPercent}%` }} />
            <span className="progress-text">{climbPercent}%</span>
          </div>
        </div>

        {/* Center: Stage Header */}
        <div className="stage-banner">
          <div className="stage-nepali">{currentStage.nepaliName}</div>
          <div className="stage-title-wrap">
            <h1 className="stage-name">{currentStage.name}</h1>
            <span className="stage-badge">STAGE {currentStageIndex + 1} OF {STAGES.length}</span>
          </div>
          <p className="stage-role">{currentStage.role}</p>
        </div>

        {/* Right: Teleport & Weather Stats */}
        <div className="hud-right-actions">
          <button
            className={`hud-button ${headlampOn ? 'border-amber-400 text-amber-300' : ''}`}
            onClick={toggleHeadlamp}
            title="Toggle Headlamp [L]"
            style={headlampOn ? { borderColor: 'rgba(234, 179, 8, 0.6)', background: 'rgba(234, 179, 8, 0.15)', color: '#facc15' } : undefined}
          >
            <Flashlight className="w-4 h-4" />
            <span>Headlamp {headlampOn ? 'ON' : 'OFF'}</span>
          </button>

          <button
            className={`hud-button ${audioEnabled ? 'border-sky-400 text-sky-300' : 'text-stone-400'}`}
            onClick={toggleAudio}
            title="Toggle Soundscape [M]"
            style={audioEnabled ? { borderColor: 'rgba(56, 189, 248, 0.5)', background: 'rgba(56, 189, 248, 0.12)', color: '#7dd3fc' } : undefined}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4 text-sky-400" /> : <VolumeX className="w-4 h-4 text-stone-500" />}
            <span>{audioEnabled ? 'Audio ON' : 'Muted'}</span>
          </button>

          <button
            className="hud-button"
            onClick={() => setShowQuickTravel(!showQuickTravel)}
            title="Teleport to Waypoint"
          >
            <Navigation className="w-4 h-4" />
            <span>Expedition Waypoints</span>
          </button>

          <div className="weather-pill">
            <Wind className="w-4 h-4 text-sky-400" />
            <span>{Math.round(windSpeed * 35)} km/h</span>
            {snowIntensity > 0.1 && (
              <span className="snow-indicator">❄️ {Math.round(snowIntensity * 100)}%</span>
            )}
          </div>

          <div className="fps-counter" title="Performance Budget (Target 60 FPS)">
            <span className="fps-dot" style={{ backgroundColor: fps >= 50 ? '#22c55e' : '#eab308' }} />
            {fps} FPS
          </div>
        </div>
      </header>

      {/* Quick Travel Waypoints Modal */}
      {showQuickTravel && (
        <div className="waypoints-overlay">
          <div className="waypoints-modal">
            <div className="waypoints-header">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-semibold tracking-wide">Expedition Waypoints</h3>
              </div>
              <button
                className="close-button"
                onClick={() => setShowQuickTravel(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="waypoints-subtext">
              Fast travel along the Everest route to observe changing altitude, physics, light, and terrain:
            </p>
            <div className="waypoints-list">
              {STAGES.map((st, i) => (
                <button
                  key={st.id}
                  className={`waypoint-item ${i === currentStageIndex ? 'active' : ''}`}
                  onClick={() => teleportToStage(i)}
                >
                  <div className="waypoint-meta">
                    <span className="waypoint-num">0{i + 1}</span>
                    <div>
                      <div className="waypoint-name">
                        {st.name} <span className="waypoint-nepali">({st.nepaliName})</span>
                      </div>
                      <div className="waypoint-desc">{st.role}</div>
                    </div>
                  </div>
                  <div className="waypoint-alt">
                    <span>{st.altitude.toLocaleString()} m</span>
                    <ChevronRight className="w-4 h-4 text-stone-400" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Active Dialogue / Guide Modal */}
      {activeDialog && (
        <div className="dialogue-card">
          <div className="dialogue-header">
            <div className="dialogue-avatar">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <h4 className="dialogue-title">{activeDialog.title}</h4>
            <button
              className="dialogue-close"
              onClick={() => setActiveDialog(null)}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="dialogue-body">
            {activeDialog.text.split('\n\n').map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
          <div className="dialogue-footer">
            <span className="text-xs text-stone-400">Sherpa AI Guide • Stage Insight</span>
            <button
              className="dialogue-continue"
              onClick={() => setActiveDialog(null)}
            >
              Continue Climb
            </button>
          </div>
        </div>
      )}

      {/* Bottom Bar: Compass, Sprint Gauge & Desktop Controls */}
      <footer className="hud-bottom-bar">
        {/* Left: Compass */}
        <div className="compass-card">
          <Compass className="w-5 h-5 text-amber-400" />
          <span className="compass-degrees">{compassHeading}°</span>
          <span className="compass-cardinal">
            {compassHeading > 337 || compassHeading <= 22
              ? 'N'
              : compassHeading <= 67
              ? 'NE'
              : compassHeading <= 112
              ? 'E'
              : compassHeading <= 157
              ? 'SE'
              : compassHeading <= 202
              ? 'S'
              : compassHeading <= 247
              ? 'SW'
              : compassHeading <= 292
              ? 'W'
              : 'NW'}
          </span>
        </div>

        {/* Center: Controls Pill */}
        <div className="controls-hint-bar">
          <div className="key-hint">
            <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>
            <span>Move</span>
          </div>
          <div className="divider" />
          <div className={`key-hint ${isSprinting ? 'sprinting-active' : ''}`}>
            <kbd>Shift</kbd>
            <span>Sprint</span>
          </div>
          <div className="divider" />
          <div className="key-hint">
            <kbd>Space</kbd>
            <span>Jump</span>
          </div>
          <div className="divider" />
          <div className="key-hint">
            <kbd>E</kbd>
            <span>Inspect Project</span>
          </div>
          <div className="divider" />
          <div className="key-hint">
            <kbd>L</kbd>
            <span>Headlamp</span>
          </div>
          <div className="divider" />
          <div className="key-hint">
            <kbd>M</kbd>
            <span>Audio</span>
          </div>
          <div className="divider" />
          <div className="key-hint">
            <Footprints className="w-3.5 h-3.5 text-stone-300 inline" />
            <span>Mouse Orbit</span>
          </div>
        </div>

        {/* Right: Altitude Stage Indicator */}
        <div className="stage-mini-tracker">
          <span className="text-xs text-stone-400">TARGET:</span>
          <span className="text-xs font-bold text-amber-400 tracking-wider">SUMMIT 8,848.86m</span>
        </div>
      </footer>
    </div>
  )
}
