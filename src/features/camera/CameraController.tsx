import React, { useEffect, useRef } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getTerrainHeight } from '../terrain/himalayanElevation'
import { playerWorldPosition } from '../character/PlayerCharacter'
import { useWorldStore } from '../../state/useWorldStore'

// Shared ref for camera yaw so player movement can orient relative to camera
export const cameraAzimuth = { value: 0 }

interface CameraControllerProps {
  targetPosition?: THREE.Vector3
  isSprinting: boolean
}

export const CameraController: React.FC<CameraControllerProps> = ({
  targetPosition,
  isSprinting,
}) => {
  const { camera, gl } = useThree()

  // Spherical angles for orbit
  const yawRef = useRef<number>(Math.PI) // Face towards -Z (up the trail) by default
  const pitchRef = useRef<number>(0.22) // Slightly looking down
  const distanceRef = useRef<number>(5.5) // Distance from player
  const targetDistanceRef = useRef<number>(5.5)
  const isDraggingRef = useRef<boolean>(false)
  const previousMousePosition = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const cinematicOrbit = useWorldStore((s) => s.cinematicOrbit)

  // Current smoothed position and look target
  const currentCamPos = useRef(new THREE.Vector3(5.45, 10, 50))
  const currentLookAt = useRef(new THREE.Vector3(5.45, 5, 40))

  useEffect(() => {
    const domElement = gl.domElement

    const onMouseDown = (e: MouseEvent) => {
      // Allow drag orbit with left (0) or right (2) mouse button
      if (e.button === 0 || e.button === 2) {
        isDraggingRef.current = true
        previousMousePosition.current = { x: e.clientX, y: e.clientY }
      }
    }

    const onMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return

      const deltaX = e.clientX - previousMousePosition.current.x
      const deltaY = e.clientY - previousMousePosition.current.y

      previousMousePosition.current = { x: e.clientX, y: e.clientY }

      const sensitivity = 0.004
      yawRef.current -= deltaX * sensitivity
      pitchRef.current -= deltaY * sensitivity

      // Clamp vertical pitch so camera cannot flip upside down
      pitchRef.current = Math.max(-0.25, Math.min(1.25, pitchRef.current))

      // Keep yaw within [-PI, PI] or [0, 2PI]
      cameraAzimuth.value = yawRef.current
    }

    const onMouseUp = () => {
      isDraggingRef.current = false
    }

    const onWheel = (e: WheelEvent) => {
      targetDistanceRef.current += e.deltaY * 0.003
      targetDistanceRef.current = Math.max(3.0, Math.min(10.0, targetDistanceRef.current))
    }

    // Context menu prevention on canvas to allow right-click drag
    const onContextMenu = (e: MouseEvent) => e.preventDefault()

    domElement.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    domElement.addEventListener('wheel', onWheel, { passive: true })
    domElement.addEventListener('contextmenu', onContextMenu)

    return () => {
      domElement.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      domElement.removeEventListener('wheel', onWheel)
      domElement.removeEventListener('contextmenu', onContextMenu)
    }
  }, [gl])

  useFrame((_, delta) => {
    // Cinematic 360 panoramic orbit mode
    if (cinematicOrbit && !isDraggingRef.current) {
      yawRef.current += delta * 0.22
      pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, 0.12, delta * 2)
      targetDistanceRef.current = 7.0
    }

    cameraAzimuth.value = yawRef.current

    // Smooth distance zoom
    distanceRef.current = THREE.MathUtils.lerp(distanceRef.current, targetDistanceRef.current, delta * 8)

    // Player target center (shoulder height)
    const target = targetPosition || playerWorldPosition
    const shoulderHeight = 1.65
    const lookTarget = new THREE.Vector3(
      target.x,
      target.y + shoulderHeight,
      target.z
    )

    // Calculate over-the-shoulder offset vector in camera yaw space
    // Over-the-shoulder framing: +0.65m right of player
    const rightOffset = 0.65
    const cosYaw = Math.cos(yawRef.current)
    const sinYaw = Math.sin(yawRef.current)

    const offsetX = Math.sin(yawRef.current) * Math.cos(pitchRef.current) * distanceRef.current + (cosYaw * rightOffset)
    const offsetY = Math.sin(pitchRef.current) * distanceRef.current
    const offsetZ = Math.cos(yawRef.current) * Math.cos(pitchRef.current) * distanceRef.current - (sinYaw * rightOffset)

    let idealCamX = lookTarget.x + offsetX
    let idealCamY = lookTarget.y + offsetY
    let idealCamZ = lookTarget.z + offsetZ

    // Anti-clipping system: check ground elevation at camera location
    const groundElevation = getTerrainHeight(idealCamX, idealCamZ)
    const minHeightAboveGround = 0.75

    if (idealCamY < groundElevation + minHeightAboveGround) {
      // If camera is clipping into rock or slope behind the player,
      // push camera upward and forward towards player
      const penetration = (groundElevation + minHeightAboveGround) - idealCamY
      idealCamY = groundElevation + minHeightAboveGround
      // Pull camera closer to prevent clipping into steep slope
      const pullFactor = Math.min(0.6, penetration * 0.15)
      idealCamX = THREE.MathUtils.lerp(idealCamX, lookTarget.x, pullFactor)
      idealCamZ = THREE.MathUtils.lerp(idealCamZ, lookTarget.z, pullFactor)
    }

    // Dynamic FOV: sprint expansion for speed sensation
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFOV = isSprinting ? 64 : 58
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFOV, delta * 4)
      camera.updateProjectionMatrix()
    }

    // Smoothly interpolate current camera position towards ideal position
    const followSpeed = 12.0
    currentCamPos.current.x = THREE.MathUtils.lerp(currentCamPos.current.x, idealCamX, delta * followSpeed)
    currentCamPos.current.y = THREE.MathUtils.lerp(currentCamPos.current.y, idealCamY, delta * followSpeed)
    currentCamPos.current.z = THREE.MathUtils.lerp(currentCamPos.current.z, idealCamZ, delta * followSpeed)

    currentLookAt.current.lerp(lookTarget, delta * 14.0)

    camera.position.copy(currentCamPos.current)
    camera.lookAt(currentLookAt.current)
  })

  return null
}
