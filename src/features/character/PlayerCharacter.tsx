import React, { useRef, useState, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CapsuleCollider, RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useKeyboardInput } from './useKeyboardInput'
import { cameraAzimuth } from '../camera/CameraController'
import { useWorldStore } from '../../state/useWorldStore'
import { getTerrainHeight, getTerrainNormal } from '../terrain/himalayanElevation'
import { BreathVapor } from './BreathVapor'

// Synchronous player world position read directly by camera to avoid React state lag
// Lukla spawn at trail center (X: 5.45, Y: 2.5, Z: 40)
export const playerWorldPosition = new THREE.Vector3(5.45, 2.5, 40)

interface PlayerCharacterProps {
  onPositionUpdate?: (pos: THREE.Vector3) => void
}

export const PlayerCharacter: React.FC<PlayerCharacterProps> = ({ onPositionUpdate }) => {
  const rigidBodyRef = useRef<RapierRigidBody>(null)
  const keyboard = useKeyboardInput()

  // Character mesh group for rotation & procedural animation
  const avatarGroupRef = useRef<THREE.Group>(null)
  const headGroupRef = useRef<THREE.Group>(null)
  const leftLegRef = useRef<THREE.Group>(null)
  const rightLegRef = useRef<THREE.Group>(null)
  const leftArmRef = useRef<THREE.Group>(null)
  const rightArmRef = useRef<THREE.Group>(null)
  const headlampSpotRef = useRef<THREE.SpotLight>(null)
  const headlampTargetRef = useRef<THREE.Object3D>(null)

  // Animation cycle accumulator
  const animTimeRef = useRef<number>(0)
  const currentRotationY = useRef<number>(Math.PI)
  const playerPosVector = useMemo(() => new THREE.Vector3(5.45, 2.5, 40), [])

  const [isSprintingState, setIsSprintingState] = useState(false)

  // Global store triggers
  const updatePlayerState = useWorldStore((s) => s.updatePlayerState)
  const teleportTarget = useWorldStore((s) => s.teleportTarget)
  const clearTeleport = useWorldStore((s) => s.clearTeleport)
  const headlampOn = useWorldStore((s) => s.headlampOn)
  const toggleHeadlamp = useWorldStore((s) => s.toggleHeadlamp)

  // Keyboard shortcut: L toggles headlamp
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return
      if (e.code === 'KeyL') {
        toggleHeadlamp()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleHeadlamp])

  useFrame((_, delta) => {
    const rb = rigidBodyRef.current
    if (!rb) return

    // Handle instant teleportation if requested from HUD
    if (teleportTarget) {
      rb.setTranslation({ x: teleportTarget[0], y: teleportTarget[1], z: teleportTarget[2] }, true)
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true)
      clearTeleport()
      return
    }

    const currentPos = rb.translation()
    const currentVel = rb.linvel()

    // Sync headlamp target if active
    if (headlampSpotRef.current && headlampTargetRef.current && headlampSpotRef.current.target !== headlampTargetRef.current) {
      headlampSpotRef.current.target = headlampTargetRef.current
    }

    playerPosVector.set(currentPos.x, currentPos.y, currentPos.z)
    playerWorldPosition.copy(playerPosVector)
    onPositionUpdate?.(playerPosVector)

    // Ground check: check current altitude vs terrain height with mesh tolerance
    const groundY = getTerrainHeight(currentPos.x, currentPos.z)
    const distToGround = currentPos.y - groundY
    const isGrounded = distToGround <= 0.85 && currentVel.y <= 1.5

    // Safety net: if player falls below terrain, smoothly lift them back onto the trail
    if (currentPos.y < groundY - 1.2) {
      rb.setTranslation({ x: currentPos.x, y: groundY + 0.5, z: currentPos.z }, true)
      rb.setLinvel({ x: currentVel.x, y: 0, z: currentVel.z }, true)
    }

    const { forward, backward, left, right, sprint, jump } = keyboard.current
    setIsSprintingState(sprint)

    // Compute input direction in raw 2D
    let inputX = 0
    let inputZ = 0

    if (forward) inputZ -= 1
    if (backward) inputZ += 1
    if (left) inputX -= 1
    if (right) inputX += 1

    const hasInput = inputX !== 0 || inputZ !== 0

    // Rotate input direction by camera azimuth
    let targetVelX = 0
    let targetVelY = currentVel.y
    let targetVelZ = 0
    const azimuth = cameraAzimuth.value

    const moveSpeed = sprint ? 8.8 : 4.8

    if (hasInput) {
      // Normalize input vector
      const len = Math.hypot(inputX, inputZ)
      const normX = inputX / len
      const normZ = inputZ / len

      // Rotate by camera yaw
      const cosA = Math.cos(azimuth)
      const sinA = Math.sin(azimuth)

      const worldDirX = normX * cosA - normZ * sinA
      const worldDirZ = normX * sinA + normZ * cosA

      targetVelX = worldDirX * moveSpeed
      targetVelZ = worldDirZ * moveSpeed

      // Slope-assist: project movement along terrain slope so climber glides uphill effortlessly
      if (isGrounded) {
        const [nx, ny, nz] = getTerrainNormal(currentPos.x, currentPos.z, 0.4)
        if (ny > 0.15) {
          const slopeDy = -(worldDirX * nx + worldDirZ * nz) / ny
          if (slopeDy > 0) {
            targetVelY = Math.min(6.5, slopeDy * moveSpeed)
          }
        }
      }

      // Smooth avatar rotation towards movement direction
      const targetAngle = Math.atan2(worldDirX, worldDirZ)
      let diff = targetAngle - currentRotationY.current
      while (diff < -Math.PI) diff += Math.PI * 2
      while (diff > Math.PI) diff -= Math.PI * 2
      currentRotationY.current += diff * Math.min(1, delta * 15)
    }

    // Smoothly apply horizontal velocity while preserving physics gravity on Y
    const accel = isGrounded ? 18.0 : 5.0
    const newVelX = THREE.MathUtils.lerp(currentVel.x, targetVelX, Math.min(1, delta * accel))
    const newVelZ = THREE.MathUtils.lerp(currentVel.z, targetVelZ, Math.min(1, delta * accel))

    let newVelY = targetVelY

    // Jump impulse
    if (jump && isGrounded) {
      newVelY = 6.2
    }

    rb.setLinvel({ x: newVelX, y: newVelY, z: newVelZ }, true)

    // Update avatar mesh visual transform
    if (avatarGroupRef.current) {
      avatarGroupRef.current.rotation.y = currentRotationY.current

      // Procedural limb animation
      const horizSpeed = Math.hypot(newVelX, newVelZ)
      const isActuallyMoving = horizSpeed > 0.4

      if (isActuallyMoving) {
        animTimeRef.current += delta * (sprint ? 14 : 9)
        const cycle = Math.sin(animTimeRef.current)

        // Leg stride
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = cycle * 0.7
          rightLegRef.current.rotation.x = -cycle * 0.7
        }

        // Arm and trekking pole swing (opposite to legs)
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -cycle * 0.6 + 0.2
          rightArmRef.current.rotation.x = cycle * 0.6 + 0.2
        }

        // Torso forward lean into the climb
        avatarGroupRef.current.rotation.x = sprint ? 0.22 : 0.12
      } else {
        // Return to idle pose
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, delta * 8)
          rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, delta * 8)
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0.2, delta * 8)
          rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0.2, delta * 8)
        }
        if (avatarGroupRef.current) {
          avatarGroupRef.current.rotation.x = THREE.MathUtils.lerp(avatarGroupRef.current.rotation.x, 0, delta * 8)
        }
      }
    }

    // Inform global state store for HUD altimeter & dynamic weather
    const headingDeg = Math.round(((-azimuth * 180) / Math.PI + 360) % 360)
    updatePlayerState(
      [currentPos.x, currentPos.y, currentPos.z],
      hasInput,
      isSprintingState,
      isGrounded,
      headingDeg
    )
  })

  return (
    <RigidBody
      ref={rigidBodyRef}
      colliders={false}
      type="dynamic"
      position={[5.45, 2.5, 40]}
      enabledRotations={[false, false, false]}
      linearDamping={0.8}
      friction={0.0}
      mass={75}
    >
      {/* Physics Capsule: matches climber height ~1.8m */}
      <CapsuleCollider args={[0.5, 0.4]} position={[0, 0.9, 0]} />

      {/* Stylized Mountaineer 3D Character Model */}
      <group ref={avatarGroupRef} position={[0, 0, 0]}>
        {/* Torso & Mountaineer Parka */}
        <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.26, 0.45, 8, 12]} />
          <meshStandardMaterial color="#e04822" roughness={0.7} />
        </mesh>

        {/* Head, Beanie & Headlamp */}
        <group ref={headGroupRef} position={[0, 1.48, 0]}>
          {/* Mountain Beanie / Hood */}
          <mesh castShadow>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
          {/* Snow Goggles */}
          <mesh position={[0, 0, 0.16]} castShadow>
            <boxGeometry args={[0.22, 0.08, 0.08]} />
            <meshStandardMaterial color="#eab308" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Mountaineer Headlamp Unit */}
          <group position={[0, 0.07, 0.17]}>
            <mesh castShadow>
              <boxGeometry args={[0.08, 0.05, 0.04]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
            {/* Lamp Lens */}
            <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.01, 8]} />
              <meshStandardMaterial
                color={headlampOn ? '#fef08a' : '#94a3b8'}
                emissive={headlampOn ? '#fef08a' : '#000000'}
                emissiveIntensity={headlampOn ? 1.0 : 0}
              />
            </mesh>
            {/* Forward Headlamp Beam */}
            {headlampOn && (
              <>
                <spotLight
                  ref={headlampSpotRef}
                  position={[0, 0, 0.05]}
                  angle={0.55}
                  penumbra={0.65}
                  intensity={4.2}
                  distance={35}
                  color="#fffbeb"
                  castShadow
                />
                <object3D ref={headlampTargetRef} position={[0, -0.2, 5.0]} />
              </>
            )}
          </group>
        </group>

        {/* Realistic Cold Breath Condensation Vapor */}
        <BreathVapor headPositionRef={headGroupRef} />

        {/* Heavy Expedition Backpack */}
        <group position={[0, 0.98, -0.26]}>
          {/* Main pack */}
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.55, 0.28]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.8} />
          </mesh>
          {/* Sleeping roll on top */}
          <mesh position={[0, 0.32, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.4, 8]} />
            <meshStandardMaterial color="#ea580c" roughness={0.7} />
          </mesh>
          {/* Coiled climbing rope */}
          <mesh position={[0, -0.15, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.12, 0.03, 8, 16]} />
            <meshStandardMaterial color="#facc15" roughness={0.6} />
          </mesh>
          {/* Strapped Mountaineering Ice Axe */}
          <group position={[0.18, 0.02, 0.12]} rotation={[0, 0, -0.6]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.012, 0.012, 0.65, 6]} />
              <meshStandardMaterial color="#38bdf8" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.32, 0]} castShadow>
              <boxGeometry args={[0.18, 0.025, 0.03]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.34, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.012, 0.05, 4]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
            </mesh>
          </group>
        </group>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.15, 0.72, 0]}>
          {/* Thigh & shin */}
          <mesh position={[0, -0.32, 0]} castShadow>
            <capsuleGeometry args={[0.1, 0.42, 6, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          {/* Mountaineering Boot with Steel Crampons */}
          <mesh position={[0, -0.65, 0.06]} castShadow>
            <boxGeometry args={[0.14, 0.14, 0.24]} />
            <meshStandardMaterial color="#1f2937" roughness={0.9} />
          </mesh>
          <group position={[0, -0.73, 0.06]}>
            <mesh>
              <boxGeometry args={[0.13, 0.015, 0.22]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
            </mesh>
            {[-0.04, 0.04].map((spX, idx) => (
              <mesh key={idx} position={[spX, -0.015, 0.07]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.012, 0.025, 4]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.15, 0.72, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <capsuleGeometry args={[0.1, 0.42, 6, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          {/* Mountaineering Boot with Steel Crampons */}
          <mesh position={[0, -0.65, 0.06]} castShadow>
            <boxGeometry args={[0.14, 0.14, 0.24]} />
            <meshStandardMaterial color="#1f2937" roughness={0.9} />
          </mesh>
          <group position={[0, -0.73, 0.06]}>
            <mesh>
              <boxGeometry args={[0.13, 0.015, 0.22]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
            </mesh>
            {[-0.04, 0.04].map((spX, idx) => (
              <mesh key={idx} position={[spX, -0.015, 0.07]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.012, 0.025, 4]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Left Arm with Trekking Pole */}
        <group ref={leftArmRef} position={[-0.34, 1.15, 0]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.38, 6, 8]} />
            <meshStandardMaterial color="#e04822" roughness={0.7} />
          </mesh>
          {/* Trekking Pole */}
          <group position={[-0.04, -0.4, 0.12]} rotation={[0.2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.015, 0.012, 1.25, 6]} />
              <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Pole handle */}
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.22, 6]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
            {/* Basket near bottom */}
            <mesh position={[0, -0.45, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.01, 8]} />
              <meshStandardMaterial color="#1f2937" />
            </mesh>
          </group>
        </group>

        {/* Right Arm with Trekking Pole */}
        <group ref={rightArmRef} position={[0.34, 1.15, 0]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.38, 6, 8]} />
            <meshStandardMaterial color="#e04822" roughness={0.7} />
          </mesh>
          {/* Trekking Pole */}
          <group position={[0.04, -0.4, 0.12]} rotation={[0.2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.015, 0.012, 1.25, 6]} />
              <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.22, 6]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
            <mesh position={[0, -0.45, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.01, 8]} />
              <meshStandardMaterial color="#1f2937" />
            </mesh>
          </group>
        </group>
      </group>
    </RigidBody>
  )
}
