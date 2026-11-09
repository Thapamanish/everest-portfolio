import React, { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Sky } from '@react-three/drei'
import * as THREE from 'three'
import { useWorldStore } from '../../state/useWorldStore'

// =========================================================================
// HIMALAYAN ATMOSPHERE & LIGHTING SETTINGS
// Tweak these values easily to adjust the entire look & feel of the world.
// =========================================================================
export const ATMOSPHERE_SETTINGS = {
  // 1. Physically-based morning sun angle
  sunElevation: 14, // Low-angle morning sun in degrees (0 = horizon, 90 = zenith)
  sunAzimuth: 135, // Morning sun direction in degrees (southeast bearing)
  sunColor: '#fff3db', // Warm golden-white high-altitude morning sunlight
  sunIntensity: 2.1, // Direct sunlight intensity

  // 2. Soft, high-resolution shadows
  shadowMapSize: 2048, // 2048x2048 high-resolution shadow map
  shadowRadius: 3.5, // Soft shadow blur radius (keeps shadows subtle, not harsh)
  shadowBias: -0.0004, // Prevents shadow acne and clipping

  // 3. Hemisphere light (keeps shadowed slopes readable instead of pitch black)
  hemisphereSkyColor: '#d8eaff', // Pale alpine sky bounce from above
  hemisphereGroundColor: '#5c544a', // Warm mountain slate/rock bounce from below
  hemisphereIntensity: 0.95, // Shadow ambient fill intensity

  // 4. Distance fog (pale blue-white Himalayan atmospheric haze)
  fogColor: '#c7ddf2', // Pale blue-white haze matching morning horizon
  fogNear: 50, // Distance (in meters) where atmospheric haze begins
  fogFar: 580, // Distance where distant peaks fade softly into the sky

  // 5. Procedural atmospheric sky (Rayleigh / Mie scattering)
  skyTurbidity: 1.8, // Low turbidity = pristine, clear thin mountain air
  skyRayleigh: 2.4, // Atmospheric blue sky scattering
  skyMieCoefficient: 0.0035, // Atmospheric particulate scattering
  skyMieDirectionalG: 0.82, // Forward solar flare scattering

  // 6. Camera & Tone Mapping Exposure
  exposure: 1.06, // Snow is luminous and bright without blowing out, rocks keep visible detail
}

// Convert elevation & azimuth angles into a 3D Cartesian sun vector
export function getSunVector(elevationDeg: number, azimuthDeg: number, distance = 120): [number, number, number] {
  const phi = THREE.MathUtils.degToRad(90 - elevationDeg)
  const theta = THREE.MathUtils.degToRad(azimuthDeg)
  const x = distance * Math.sin(phi) * Math.sin(theta)
  const y = distance * Math.cos(phi)
  const z = distance * Math.sin(phi) * Math.cos(theta)
  return [x, y, z]
}

export const EnvironmentManager: React.FC = () => {
  const { scene, gl } = useThree()
  const sunLightRef = useRef<THREE.DirectionalLight>(null)

  const currentStage = useWorldStore((s) => s.currentStage)
  const playerPosition = useWorldStore((s) => s.playerPosition)

  // Compute fixed physical morning sun vector
  const morningSunPos = useMemo(() => {
    return getSunVector(ATMOSPHERE_SETTINGS.sunElevation, ATMOSPHERE_SETTINGS.sunAzimuth)
  }, [])

  // Configure rendering tone mapping, color space & distance fog on mount
  useEffect(() => {
    // 1. Color space & Tone mapping
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = ATMOSPHERE_SETTINGS.exposure
    gl.outputColorSpace = THREE.SRGBColorSpace

    // 2. Soft distance fog with pale blue-white haze
    scene.fog = new THREE.Fog(
      ATMOSPHERE_SETTINGS.fogColor,
      ATMOSPHERE_SETTINGS.fogNear,
      ATMOSPHERE_SETTINGS.fogFar
    )
  }, [gl, scene])

  // Snow & Wind particulate buffer around the player
  const particleCount = 1200
  const particlesRef = useRef<THREE.Points>(null)

  const initialPositions = useMemo(() => {
    const pos = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * 60
      pos[i * 3 + 1] = Math.random() * 30
      pos[i * 3 + 2] = (Math.random() - 0.5) * 60
    }
    return pos
  }, [particleCount])

  const velocitiesRef = useRef<Float32Array>(
    (() => {
      const vel = new Float32Array(particleCount * 3)
      for (let i = 0; i < particleCount; i++) {
        vel[i * 3 + 0] = (Math.random() - 0.5) * 1.8
        vel[i * 3 + 1] = -(Math.random() * 3.0 + 1.8)
        vel[i * 3 + 2] = -(Math.random() * 1.8 + 0.8)
      }
      return vel
    })()
  )

  useFrame((_, delta) => {
    // Dynamically update tone mapping exposure if settings change
    if (gl.toneMappingExposure !== ATMOSPHERE_SETTINGS.exposure) {
      gl.toneMappingExposure = ATMOSPHERE_SETTINGS.exposure
    }

    // Directional sunlight follows the player to keep high-res soft shadows active
    if (sunLightRef.current) {
      const sun = sunLightRef.current
      sun.target.position.set(playerPosition[0], playerPosition[1], playerPosition[2])
      sun.target.updateMatrixWorld()

      sun.position.set(
        playerPosition[0] + morningSunPos[0],
        playerPosition[1] + morningSunPos[1],
        playerPosition[2] + morningSunPos[2]
      )
    }

    // Update snow particulate system
    if (particlesRef.current) {
      const pts = particlesRef.current
      const posAttr = pts.geometry.attributes.position as THREE.BufferAttribute
      const posArray = posAttr.array as Float32Array
      const vels = velocitiesRef.current

      const activeSnow = currentStage.weather.snowIntensity > 0.1
      pts.visible = activeSnow

      if (activeSnow) {
        const windStrength = currentStage.weather.windSpeed * 10.0

        for (let i = 0; i < particleCount; i++) {
          const idx = i * 3
          posArray[idx + 0] += (vels[idx + 0] - windStrength * 0.35) * delta
          posArray[idx + 1] += vels[idx + 1] * delta
          posArray[idx + 2] += (vels[idx + 2] - windStrength * 0.6) * delta

          // Relative wrapping box around the climber
          const relativeX = posArray[idx + 0] - playerPosition[0]
          const relativeY = posArray[idx + 1] - playerPosition[1]
          const relativeZ = posArray[idx + 2] - playerPosition[2]

          if (relativeY < -4) {
            posArray[idx + 1] = playerPosition[1] + 24 + Math.random() * 4
            posArray[idx + 0] = playerPosition[0] + (Math.random() - 0.5) * 45
            posArray[idx + 2] = playerPosition[2] + (Math.random() - 0.5) * 45
          }
          if (Math.abs(relativeX) > 28) {
            posArray[idx + 0] = playerPosition[0] + Math.sign(relativeX) * -26
          }
          if (Math.abs(relativeZ) > 28) {
            posArray[idx + 2] = playerPosition[2] + Math.sign(relativeZ) * -26
          }
        }
        posAttr.needsUpdate = true
      }
    }
  })

  return (
    <group>
      {/* 1. Physically-based procedural atmospheric sky (drei Sky) */}
      <Sky
        distance={450000}
        sunPosition={morningSunPos}
        turbidity={ATMOSPHERE_SETTINGS.skyTurbidity}
        rayleigh={ATMOSPHERE_SETTINGS.skyRayleigh}
        mieCoefficient={ATMOSPHERE_SETTINGS.skyMieCoefficient}
        mieDirectionalG={ATMOSPHERE_SETTINGS.skyMieDirectionalG}
      />

      {/* 2. Hemisphere Light: keeps shadowed slopes readable instead of jet black */}
      <hemisphereLight
        color={ATMOSPHERE_SETTINGS.hemisphereSkyColor}
        groundColor={ATMOSPHERE_SETTINGS.hemisphereGroundColor}
        intensity={ATMOSPHERE_SETTINGS.hemisphereIntensity}
      />

      {/* 3. Directional Morning Sunlight with subtle, soft, high-resolution shadows */}
      <directionalLight
        ref={sunLightRef}
        color={ATMOSPHERE_SETTINGS.sunColor}
        intensity={ATMOSPHERE_SETTINGS.sunIntensity}
        castShadow
        shadow-mapSize-width={ATMOSPHERE_SETTINGS.shadowMapSize}
        shadow-mapSize-height={ATMOSPHERE_SETTINGS.shadowMapSize}
        shadow-radius={ATMOSPHERE_SETTINGS.shadowRadius}
        shadow-bias={ATMOSPHERE_SETTINGS.shadowBias}
        shadow-camera-near={0.5}
        shadow-camera-far={260}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
      />

      {/* Snow particulate system */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[initialPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.14}
          color="#ffffff"
          transparent
          opacity={0.8}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}
