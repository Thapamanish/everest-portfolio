import React, { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PROJECTS } from '../../content/projects'
import { type ProjectData } from '../../content/projects/types'
import { STAGES } from '../../content/stages'
import { getTrailCenterX, getTerrainHeight } from '../terrain/himalayanElevation'
import { playerWorldPosition } from '../character/PlayerCharacter'
import { useWorldStore } from '../../state/useWorldStore'

export const ProjectWaypoints: React.FC = () => {
  const setActiveProject = useWorldStore((s) => s.setActiveProject)
  const setNearbyProject = useWorldStore((s) => s.setNearbyProject)
  const nearbyProject = useWorldStore((s) => s.nearbyProject)

  // Listen for 'E' key to open nearby project
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE') {
        const currentNearby = useWorldStore.getState().nearbyProject
        if (currentNearby) {
          setActiveProject(currentNearby)
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setActiveProject])

  return (
    <group>
      {PROJECTS.map((project) => {
        const stage = STAGES.find((s) => s.id === project.worldPlacement.stageId)
        if (!stage) return null

        const targetZ = stage.worldZ + project.worldPlacement.zOffset
        const trailX = getTrailCenterX(targetZ)
        const targetX = trailX + project.worldPlacement.xOffset
        const targetY = getTerrainHeight(targetX, targetZ)

        return (
          <SingleProjectWaypoint
            key={project.id}
            project={project}
            position={[targetX, targetY, targetZ]}
            isNearby={nearbyProject?.id === project.id}
            onSelect={() => setActiveProject(project)}
            onProximityChange={(inside) => {
              const current = useWorldStore.getState().nearbyProject
              if (inside) {
                setNearbyProject(project)
              } else if (current?.id === project.id) {
                setNearbyProject(null)
              }
            }}
          />
        )
      })}
    </group>
  )
}

interface SingleProjectWaypointProps {
  project: ProjectData
  position: [number, number, number]
  isNearby: boolean
  onSelect: () => void
  onProximityChange: (inside: boolean) => void
}

const SingleProjectWaypoint: React.FC<SingleProjectWaypointProps> = ({
  project: _project,
  position,
  isNearby,
  onSelect,
  onProximityChange,
}) => {
  const beaconRef = useRef<THREE.Mesh>(null)
  const haloRef = useRef<THREE.Mesh>(null)
  const wasInsideRef = useRef(false)

  const waypointPos = new THREE.Vector3(position[0], position[1], position[2])

  useFrame((_, delta) => {
    // Proximity check against character
    const dist = playerWorldPosition.distanceTo(waypointPos)
    const isInside = dist < 5.0

    if (isInside !== wasInsideRef.current) {
      wasInsideRef.current = isInside
      onProximityChange(isInside)
    }

    // Gentle floating and rotation animation of the project beacon
    if (beaconRef.current) {
      beaconRef.current.rotation.y += delta * 1.4
      beaconRef.current.rotation.x = Math.sin(Date.now() * 0.002) * 0.2
      beaconRef.current.position.y = 2.4 + Math.sin(Date.now() * 0.003) * 0.15
    }

    if (haloRef.current) {
      haloRef.current.rotation.z += delta * 0.8
    }
  })

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default'
      }}
    >
      {/* Stone Pedestal Base */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.9, 1.6]} />
        <meshStandardMaterial color="#474744" roughness={0.9} />
      </mesh>

      {/* Tiered upper altar */}
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.35, 1.2]} />
        <meshStandardMaterial color="#5a5751" roughness={0.85} />
      </mesh>

      {/* Brass Project Seal / Plaque */}
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.08, 16]} />
        <meshStandardMaterial color="#d4a34b" metalness={0.7} roughness={0.25} />
      </mesh>

      {/* Floating Holographic Project Crystal Beacon */}
      <mesh ref={beaconRef} position={[0, 2.4, 0]} castShadow>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color={isNearby ? '#38bdf8' : '#eab308'}
          emissive={isNearby ? '#0284c7' : '#ca8a04'}
          emissiveIntensity={isNearby ? 1.5 : 0.8}
          metalness={0.4}
          roughness={0.1}
          wireframe={false}
        />
      </mesh>

      {/* Energy Halo Ring */}
      <mesh ref={haloRef} position={[0, 2.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.65, 0.02, 8, 24]} />
        <meshBasicMaterial
          color={isNearby ? '#38bdf8' : '#fbbf24'}
          transparent
          opacity={isNearby ? 0.9 : 0.4}
        />
      </mesh>

      {/* Subtle Point Light illuminating the shrine */}
      <pointLight
        position={[0, 2.4, 0]}
        color={isNearby ? '#38bdf8' : '#eab308'}
        intensity={isNearby ? 3.5 : 1.8}
        distance={8}
      />
    </group>
  )
}
