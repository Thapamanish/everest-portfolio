import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useWorldStore } from '../../state/useWorldStore'
import { getTrailCenterX, getTerrainHeight } from '../terrain/himalayanElevation'

export const SherpaGuide: React.FC = () => {
  const currentStage = useWorldStore((s) => s.currentStage)
  const playerPosition = useWorldStore((s) => s.playerPosition)
  const setActiveDialog = useWorldStore((s) => s.setActiveDialog)

  const guideMeshRef = useRef<THREE.Group>(null)

  // Position guide near the current stage milestone
  const stageZ = currentStage.worldZ
  const stageX = getTrailCenterX(stageZ) + 2.0
  const stageY = getTerrainHeight(stageX, stageZ)

  useFrame(() => {
    if (guideMeshRef.current) {
      // Guide looks towards player when in proximity
      const pPos = new THREE.Vector3(playerPosition[0], playerPosition[1], playerPosition[2])
      const gPos = guideMeshRef.current.position
      const dist = pPos.distanceTo(gPos)

      if (dist < 15) {
        guideMeshRef.current.lookAt(pPos.x, gPos.y, pPos.z)
      }
    }
  })

  const handleInteract = () => {
    setActiveDialog({
      title: `Guide Tenzing • ${currentStage.name} (${currentStage.nepaliName})`,
      text: `${currentStage.summary}\n\n"Every meter gained in elevation reveals a broader horizon. In this stage, Manish explores ${currentStage.role}."`,
      stageId: currentStage.id,
    })
  }

  return (
    <group
      ref={guideMeshRef}
      position={[stageX, stageY, stageZ]}
      onClick={(e) => {
        e.stopPropagation()
        handleInteract()
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default'
      }}
    >
      {/* Sherpa Guide Avatar */}
      {/* Traditional Warm Woolen Chuba / Coat */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <capsuleGeometry args={[0.26, 0.45, 8, 12]} />
        <meshStandardMaterial color="#854d0e" roughness={0.8} />
      </mesh>

      {/* Sherpa Fur-lined Earflap Mountain Cap (Topi) */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Cap Brim */}
      <mesh position={[0, 1.42, 0.1]} castShadow>
        <boxGeometry args={[0.26, 0.08, 0.12]} />
        <meshStandardMaterial color="#f5f5f4" roughness={1.0} />
      </mesh>

      {/* Traditional Khata (White blessing silk scarf) */}
      <mesh position={[0, 1.15, 0.12]} rotation={[0.2, 0, 0]}>
        <torusGeometry args={[0.16, 0.035, 8, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>

      {/* Legs & Mountain boots */}
      <mesh position={[-0.14, 0.35, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.4, 6, 8]} />
        <meshStandardMaterial color="#1c1917" />
      </mesh>
      <mesh position={[0.14, 0.35, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.4, 6, 8]} />
        <meshStandardMaterial color="#1c1917" />
      </mesh>

      {/* Floating Prompt Indicator */}
      <group position={[0, 2.05, 0]}>
        <mesh>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>
    </group>
  )
}
