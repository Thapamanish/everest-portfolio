import React from 'react'
import {
  Trophy,
  Sun,
  Eye,
  RotateCcw,
  X,
  Compass,
} from 'lucide-react'
import { useWorldStore } from '../state/useWorldStore'

export const SummitCelebration: React.FC = () => {
  const isAtSummit = useWorldStore((s) => s.isAtSummit)
  const showSummitCelebration = useWorldStore((s) => s.showSummitCelebration)
  const setShowSummitCelebration = useWorldStore((s) => s.setShowSummitCelebration)
  const cinematicOrbit = useWorldStore((s) => s.cinematicOrbit)
  const setCinematicOrbit = useWorldStore((s) => s.setCinematicOrbit)
  const teleportToStage = useWorldStore((s) => s.teleportToStage)

  if (!isAtSummit && !showSummitCelebration) return null

  // If dismissed but still at summit, show a floating "Summit Reached" pill
  if (!showSummitCelebration) {
    return (
      <div
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 40,
        }}
      >
        <button
          onClick={() => setShowSummitCelebration(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 16px',
            background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.9), rgba(217, 119, 6, 0.9))',
            color: '#1c1917',
            borderRadius: '9999px',
            fontWeight: 700,
            fontSize: '13px',
            border: 'none',
            boxShadow: '0 8px 24px rgba(234, 179, 8, 0.35)',
            cursor: 'pointer',
          }}
        >
          <Trophy className="w-4 h-4" />
          <span>Summit Milestone (8,848.86 m)</span>
        </button>
      </div>
    )
  }

  return (
    <div className="waypoints-overlay" style={{ backdropFilter: 'blur(8px)' }}>
      <div
        className="waypoints-modal"
        style={{
          maxWidth: '640px',
          background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.92) 100%)',
          border: '1px solid rgba(234, 179, 8, 0.45)',
          boxShadow: '0 25px 60px -15px rgba(234, 179, 8, 0.25), 0 0 40px rgba(234, 179, 8, 0.1)',
          padding: '32px',
          borderRadius: '24px',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        {/* Close Button */}
        <button
          onClick={() => setShowSummitCelebration(false)}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#94a3b8',
            cursor: 'pointer',
          }}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Golden Sun & Trophy Icon */}
        <div style={{ display: 'inline-flex', position: 'relative', marginBottom: '16px' }}>
          <div
            style={{
              padding: '16px',
              borderRadius: '24px',
              background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.25), rgba(217, 119, 6, 0.15))',
              border: '1px solid rgba(234, 179, 8, 0.5)',
              boxShadow: '0 0 30px rgba(234, 179, 8, 0.3)',
            }}
          >
            <Sun className="w-10 h-10 text-amber-400" />
          </div>
          <div
            style={{
              position: 'absolute',
              bottom: '-4px',
              right: '-4px',
              background: '#eab308',
              borderRadius: '50%',
              padding: '5px',
              color: '#0f172a',
            }}
          >
            <Trophy className="w-4 h-4" />
          </div>
        </div>

        {/* Stage Badge & Nepali Name */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '6px' }}>
          <span style={{ fontSize: '13px', color: '#eab308', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            TOP OF THE WORLD • सगरमाथा
          </span>
          <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#eab308' }} />
          <span style={{ fontSize: '13px', color: '#cbd5e1', fontWeight: 600 }}>
            8,848.86 METERS
          </span>
        </div>

        <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', marginBottom: '12px' }}>
          Mount Everest Summit Reached
        </h2>

        <p style={{ fontSize: '14px', lineHeight: 1.65, color: '#94a3b8', marginBottom: '24px' }}>
          You have stood atop the highest point on Earth. From the valley airstrip of Lukla through the high ice of the Khumbu,
          altitude has mirrored the timeline of craft, distributed architecture, and resilient engineering.
        </p>

        {/* Elevation & Stats Panel */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            background: 'rgba(15, 23, 42, 0.65)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '24px',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, letterSpacing: '0.05em' }}>ELEVATION</div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#facc15' }}>8,848.86 m</div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, letterSpacing: '0.05em' }}>VERTICAL GAIN</div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>+5,988 m</div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, letterSpacing: '0.05em' }}>COMPLETED</div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#38bdf8' }}>100% ASCENT</div>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Panoramic Orbit Toggle */}
          <button
            onClick={() => setCinematicOrbit(!cinematicOrbit)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '14px 20px',
              background: cinematicOrbit
                ? 'linear-gradient(135deg, #10b981, #059669)'
                : 'linear-gradient(135deg, #eab308, #d97706)',
              color: '#0f172a',
              borderRadius: '14px',
              fontWeight: 700,
              fontSize: '14px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 8px 20px rgba(234, 179, 8, 0.25)',
              transition: 'all 0.2s',
            }}
          >
            {cinematicOrbit ? <RotateCcw className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{cinematicOrbit ? 'Pause 360° Cinematic Orbit' : 'Start 360° Panoramic Orbit'}</span>
          </button>

          <div style={{ display: 'flex', gap: '10px' }}>
            {/* Free Exploration */}
            <button
              onClick={() => setShowSummitCelebration(false)}
              style={{
                flex: 1,
                padding: '12px 16px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '12px',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Explore Summit Platform
            </button>

            {/* Return to Base Camp */}
            <button
              onClick={() => {
                setShowSummitCelebration(false)
                teleportToStage(3) // Everest Base Camp
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '12px 16px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '12px',
                color: '#cbd5e1',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              <Compass className="w-4 h-4" />
              <span>Base Camp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
