import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useWorldStore } from '../../state/useWorldStore'

interface BreathVaporProps {
  headPositionRef: React.RefObject<THREE.Group | null>
}

/**
 * BreathVapor
 * Simulates realistic mountaineer cold breath condensation puffs.
 * Activates when above ~3,200m (Namche Bazaar and higher) in rhythmic intervals
 * and drifts away with the altitude wind.
 */
export const BreathVapor: React.FC<BreathVaporProps> = ({ headPositionRef }) => {
  const altitude = useWorldStore((s) => s.altitude)
  const isSprinting = useWorldStore((s) => s.isSprinting)
  const particlesRef = useRef<THREE.Points>(null)

  // Cold breath activates in sub-zero alpine altitudes (> 3200m)
  const isColdAltitude = altitude >= 3200
  const count = 35

  const initialPositions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = 0
      pos[i * 3 + 1] = -100 // hide offscreen initially
      pos[i * 3 + 2] = 0
    }
    return pos
  }, [count])

  // Mutable animation state in refs
  const opacitiesRef = useRef(new Float32Array(count))
  const velocitiesRef = useRef(new Float32Array(count * 3))
  const breathTimer = useRef(0)
  const currentParticleIdx = useRef(0)

  useFrame((_, delta) => {
    if (!particlesRef.current || !headPositionRef.current) return

    const pts = particlesRef.current
    const posAttr = pts.geometry.attributes.position as THREE.BufferAttribute
    const posArr = posAttr.array as Float32Array
    const velocities = velocitiesRef.current
    const opacities = opacitiesRef.current

    // Breath cadence: faster when sprinting, steady rhythm otherwise
    const breathInterval = isSprinting ? 0.8 : 1.6
    breathTimer.current += delta

    if (isColdAltitude && breathTimer.current >= breathInterval) {
      breathTimer.current = 0

      // Emit a cluster of breath vapor puffs from the climber's face
      const headWorldPos = new THREE.Vector3()
      headPositionRef.current.getWorldPosition(headWorldPos)
      const headWorldDir = new THREE.Vector3(0, 0, 1)
      headPositionRef.current.getWorldDirection(headWorldDir)

      // Emit 5 particles per breath puff
      const emitCount = 5
      for (let k = 0; k < emitCount; k++) {
        const idx = (currentParticleIdx.current + k) % count
        posArr[idx * 3 + 0] = headWorldPos.x + headWorldDir.x * 0.22 + (Math.random() - 0.5) * 0.05
        posArr[idx * 3 + 1] = headWorldPos.y + 0.05 + (Math.random() - 0.5) * 0.04
        posArr[idx * 3 + 2] = headWorldPos.z + headWorldDir.z * 0.22 + (Math.random() - 0.5) * 0.05

        // Initial forward momentum plus slight upward buoyancy and wind drift
        velocities[idx * 3 + 0] = headWorldDir.x * 0.6 + (Math.random() - 0.5) * 0.15
        velocities[idx * 3 + 1] = 0.18 + Math.random() * 0.1
        velocities[idx * 3 + 2] = headWorldDir.z * 0.6 + (Math.random() - 0.5) * 0.15
        opacities[idx] = 0.65
      }
      currentParticleIdx.current = (currentParticleIdx.current + emitCount) % count
    }

    // Update active vapor particles: expand, rise, fade, and dissipate
    for (let i = 0; i < count; i++) {
      if (opacities[i] > 0.01) {
        posArr[i * 3 + 0] += velocities[i * 3 + 0] * delta
        posArr[i * 3 + 1] += velocities[i * 3 + 1] * delta
        posArr[i * 3 + 2] += velocities[i * 3 + 2] * delta

        // Dissipate opacity & expand puff
        opacities[i] -= delta * 0.55
      } else {
        opacities[i] = 0
        posArr[i * 3 + 1] = -100 // offscreen
      }
    }

    posAttr.needsUpdate = true
  })

  if (!isColdAltitude) return null

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[initialPositions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        color="#f1f5f9"
        transparent
        opacity={0.45}
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  )
}
