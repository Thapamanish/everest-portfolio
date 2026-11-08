import React, { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Sky } from '@react-three/drei'
import * as THREE from 'three'
import { useWorldStore } from '../../state/useWorldStore'

export const EnvironmentManager: React.FC = () => {
  const { scene } = useThree()
  const sunLightRef = useRef<THREE.DirectionalLight>(null)

  const altitude = useWorldStore((s) => s.altitude)
  const currentStage = useWorldStore((s) => s.currentStage)
  const playerPosition = useWorldStore((s) => s.playerPosition)

  // Snow & Wind particles around player
  const particleCount = 1400
  const particlesRef = useRef<THREE.Points>(null)

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3)
    const vel = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * 60
      pos[i * 3 + 1] = Math.random() * 30
      pos[i * 3 + 2] = (Math.random() - 0.5) * 60

      vel[i * 3 + 0] = (Math.random() - 0.5) * 2.0 // wind drift X
      vel[i * 3 + 1] = -(Math.random() * 3.5 + 2.0) // fall speed
      vel[i * 3 + 2] = -(Math.random() * 2.0 + 1.0) // wind drift Z
    }
    return { positions: pos, velocities: vel }
  }, [particleCount])

  // Altitude factor: 0.0 at Lukla (~2860m) to 1.0 at Summit (8848m)
  const altT = Math.max(0, Math.min(1, (altitude - 2860) / (8848.86 - 2860)))

  useFrame((_, delta) => {
    // Dynamically update Three.js scene fog based on stage
    if (!scene.fog) {
      scene.fog = new THREE.FogExp2(currentStage.weather.fogColor, currentStage.weather.fogDensity)
    } else {
      const fog = scene.fog as THREE.FogExp2
      fog.color.lerp(new THREE.Color(currentStage.weather.fogColor), delta * 2)
      fog.density = THREE.MathUtils.lerp(fog.density, currentStage.weather.fogDensity, delta * 2)
    }

    // Directional sunlight follow & intensity
    if (sunLightRef.current) {
      const sun = sunLightRef.current
      sun.color.lerp(new THREE.Color(currentStage.weather.sunColor), delta * 2)
      sun.intensity = THREE.MathUtils.lerp(sun.intensity, currentStage.weather.sunIntensity, delta * 2)

      // Light target tracks player area
      sun.target.position.set(playerPosition[0], playerPosition[1], playerPosition[2])
      sun.target.updateMatrixWorld()

      const sunPos = currentStage.weather.sunPosition
      sun.position.set(
        playerPosition[0] + sunPos[0],
        playerPosition[1] + sunPos[1],
        playerPosition[2] + sunPos[2]
      )
    }

    // Update snow & wind particles
    if (particlesRef.current) {
      const pts = particlesRef.current
      const posAttr = pts.geometry.attributes.position as THREE.BufferAttribute
      const posArray = posAttr.array as Float32Array

      const windStrength = currentStage.weather.windSpeed * 12.0
      const activeSnow = currentStage.weather.snowIntensity > 0.05

      pts.visible = activeSnow

      if (activeSnow) {
        for (let i = 0; i < particleCount; i++) {
          const idx = i * 3
          // Apply velocity and altitude wind
          posArray[idx + 0] += (velocities[idx + 0] - windStrength * 0.4) * delta
          posArray[idx + 1] += velocities[idx + 1] * delta
          posArray[idx + 2] += (velocities[idx + 2] - windStrength * 0.7) * delta

          // Relative wrapping box around the player
          const relativeX = posArray[idx + 0] - playerPosition[0]
          const relativeY = posArray[idx + 1] - playerPosition[1]
          const relativeZ = posArray[idx + 2] - playerPosition[2]

          if (relativeY < -5) {
            posArray[idx + 1] = playerPosition[1] + 25 + Math.random() * 5
            posArray[idx + 0] = playerPosition[0] + (Math.random() - 0.5) * 50
            posArray[idx + 2] = playerPosition[2] + (Math.random() - 0.5) * 50
          }
          if (Math.abs(relativeX) > 30) {
            posArray[idx + 0] = playerPosition[0] + (Math.sign(relativeX) * -28)
          }
          if (Math.abs(relativeZ) > 30) {
            posArray[idx + 2] = playerPosition[2] + (Math.sign(relativeZ) * -28)
          }
        }
        posAttr.needsUpdate = true
      }
    }
  })

  // Atmospheric sky parameters
  const turbidity = THREE.MathUtils.lerp(3.5, 0.2, altT)
  const rayleigh = THREE.MathUtils.lerp(0.8, 4.2, altT)
  const mieCoefficient = THREE.MathUtils.lerp(0.005, 0.001, altT)

  return (
    <group>
      {/* Dynamic Himalayan Sky Dome */}
      <Sky
        distance={450000}
        sunPosition={currentStage.weather.sunPosition}
        turbidity={turbidity}
        rayleigh={rayleigh}
        mieCoefficient={mieCoefficient}
        mieDirectionalG={0.8}
      />

      {/* Primary Directional Sunlight with sharp mountain shadows */}
      <directionalLight
        ref={sunLightRef}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={250}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-bias={-0.0005}
      />

      {/* Atmospheric ambient fill (alpine sky bounce) */}
      <ambientLight intensity={0.55 + altT * 0.3} color={altT > 0.6 ? '#d6e8ff' : '#fff8e8'} />

      {/* Snow and wind particulate system */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.16}
          color="#ffffff"
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}
