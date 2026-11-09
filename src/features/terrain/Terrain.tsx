import React, { useMemo } from 'react'
import * as THREE from 'three'
import { RigidBody } from '@react-three/rapier'
import { getTerrainHeight, getTrailCenterX, getTrailWidth } from './himalayanElevation'
import { STAGES } from '../../content/stages'

interface TerrainProps {
  // Grid bounds in world units
  minZ?: number
  maxZ?: number
  width?: number
  resolutionZ?: number
  resolutionX?: number
}

export const Terrain: React.FC<TerrainProps> = ({
  minZ = -700,
  maxZ = 70,
  width = 160,
  resolutionZ = 120,
  resolutionX = 48,
}) => {
  // Generate visual terrain geometry and vertex colors
  const { geometry, colliderGeometry, trailPoints } = useMemo(() => {
    // 1. Visual Geometry
    const geo = new THREE.PlaneGeometry(width, maxZ - minZ, resolutionX, resolutionZ)
    geo.rotateX(-Math.PI / 2)
    geo.translate(0, 0, (minZ + maxZ) / 2)

    const pos = geo.attributes.position
    const count = pos.count
    const colors = new Float32Array(count * 3)

    const colTrail = new THREE.Color('#94826b')
    const colValleyRock = new THREE.Color('#4a4843')
    const colValleyGrass = new THREE.Color('#414d35')
    const colGranite = new THREE.Color('#6b6e72')
    const colGlacialIce = new THREE.Color('#7ca6c4')
    const colSnow = new THREE.Color('#f2f7fa')
    const tempCol = new THREE.Color()

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const y = getTerrainHeight(x, z)
      pos.setY(i, y)

      const trailX = getTrailCenterX(z)
      const trailW = getTrailWidth(z)
      const distToTrail = Math.abs(x - trailX)
      const isTrail = distToTrail < trailW * 0.9

      if (isTrail) {
        tempCol.copy(colTrail).offsetHSL(0, 0, Math.sin(z * 0.4) * 0.05)
      } else if (y > 110) {
        const snowNoise = Math.sin(x * 0.3) * Math.cos(z * 0.3)
        if (snowNoise > 0.4) {
          tempCol.copy(colGlacialIce)
        } else {
          tempCol.copy(colSnow)
        }
      } else if (y > 60) {
        const t = (y - 60) / 50
        tempCol.lerpColors(colGranite, colSnow, t)
      } else if (y > 22) {
        const t = (y - 22) / 38
        tempCol.lerpColors(colValleyRock, colGranite, t)
      } else {
        const vegNoise = Math.sin(x * 0.15) * Math.cos(z * 0.15)
        if (vegNoise > 0.0) {
          tempCol.copy(colValleyGrass)
        } else {
          tempCol.copy(colValleyRock)
        }
      }

      colors[i * 3 + 0] = tempCol.r
      colors[i * 3 + 1] = tempCol.g
      colors[i * 3 + 2] = tempCol.b
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geo.computeVertexNormals()

    // 2. High-performance physics collider geometry (~1,500 triangles for instant Rapier BVH build)
    const cGeo = new THREE.PlaneGeometry(width, maxZ - minZ, 20, 50)
    cGeo.rotateX(-Math.PI / 2)
    cGeo.translate(0, 0, (minZ + maxZ) / 2)
    const cPos = cGeo.attributes.position
    for (let i = 0; i < cPos.count; i++) {
      cPos.setY(i, getTerrainHeight(cPos.getX(i), cPos.getZ(i)))
    }
    cGeo.computeVertexNormals()

    // 3. Sample trail waypoints
    const points: [number, number, number][] = []
    for (let z = 50; z >= -660; z -= 15) {
      const x = getTrailCenterX(z)
      const y = getTerrainHeight(x, z)
      points.push([x, y, z])
    }

    return { geometry: geo, colliderGeometry: cGeo, trailPoints: points }
  }, [minZ, maxZ, width, resolutionZ, resolutionX])

  return (
    <group>
      {/* Optimized Physics Collider */}
      <RigidBody type="fixed" colliders="trimesh">
        <mesh geometry={colliderGeometry} visible={false} />
      </RigidBody>

      {/* Visual Render Mesh */}
      <mesh geometry={geometry} receiveShadow castShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.88}
          metalness={0.05}
          flatShading={false}
        />
      </mesh>

      {/* Cultural landmarks & trail props */}
      <TrailDecorations trailPoints={trailPoints} />
    </group>
  )
}

// Himalayan Trail Props: Prayer Flags, Stone Cairns, Expedition Tents
const TrailDecorations: React.FC<{ trailPoints: [number, number, number][] }> = ({ trailPoints }) => {
  return (
    <group>
      {/* Chortens / Stone Cairns along the trail */}
      {trailPoints.filter((_, idx) => idx % 3 === 0).map((pt, i) => (
        <StoneCairn key={`cairn-${i}`} position={[pt[0] + 2.5, pt[1], pt[2]]} />
      ))}

      {/* Stage specific landmarks */}
      {STAGES.map((stage) => {
        const x = getTrailCenterX(stage.worldZ)
        const y = getTerrainHeight(x, stage.worldZ)

        return (
          <group key={stage.id} position={[x, y, stage.worldZ]}>
            {/* Prayer flag string spanning across the trail */}
            <PrayerFlagArch width={8} />

            {/* Stage Archway / Milestone Marker */}
            <StageMarker stageName={stage.name} nepaliName={stage.nepaliName} altitude={stage.altitude} />

            {/* Expedition tents at Base Camp and High Camps */}
            {(stage.id === 'base-camp' || stage.id === 'camp-iv') && (
              <group position={[6, 0, -4]}>
                <ExpeditionTent color="#e6a100" />
                <group position={[3.5, 0, 2]}>
                  <ExpeditionTent color="#d94b26" />
                </group>
                <group position={[-2.5, 0, 3]}>
                  <ExpeditionTent color="#e6a100" />
                </group>
              </group>
            )}

            {/* Summit Special Landmark */}
            {stage.id === 'summit' && (
              <group position={[0, 0, 0]}>
                {/* Summit survey tripod / prayer flag pyramid */}
                <SummitMonument />
              </group>
            )}
          </group>
        )
      })}
    </group>
  )
}

// Stone Cairn (Mani Stone Stupa)
const StoneCairn: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  return (
    <group position={position}>
      {/* Tiered stone chorten */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.8, 1.2]} />
        <meshStandardMaterial color="#54524d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.55, 0.6, 6]} />
        <meshStandardMaterial color="#6e6b65" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <coneGeometry args={[0.3, 0.5, 6]} />
        <meshStandardMaterial color="#d4a34b" metalness={0.3} roughness={0.5} />
      </mesh>
    </group>
  )
}

// Prayer Flags Arch across the path
const PrayerFlagArch: React.FC<{ width: number }> = ({ width }) => {
  const halfW = width / 2
  // Authentic 5 colors of Tibetan Lung Ta
  const flagColors = ['#2563eb', '#ffffff', '#dc2626', '#16a34a', '#eab308']

  return (
    <group position={[0, 0, 0]}>
      {/* Left Pole */}
      <mesh position={[-halfW, 2.0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 4.0, 6]} />
        <meshStandardMaterial color="#4a3728" roughness={0.8} />
      </mesh>
      {/* Right Pole */}
      <mesh position={[halfW, 2.0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 4.0, 6]} />
        <meshStandardMaterial color="#4a3728" roughness={0.8} />
      </mesh>

      {/* String catenary curve */}
      <group position={[0, 3.4, 0]}>
        {[-3, -1.8, -0.6, 0.6, 1.8, 3].map((flagX, idx) => {
          const color = flagColors[idx % flagColors.length]
          const sagY = -Math.cos((flagX / halfW) * Math.PI * 0.45) * 0.45 + 0.35
          return (
            <mesh
              key={idx}
              position={[flagX, sagY, 0]}
              rotation={[0.2, (idx % 2 === 0 ? 0.15 : -0.15), 0]}
              castShadow
            >
              <planeGeometry args={[0.45, 0.35]} />
              <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.9} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

// Expedition Tent (Dome Geodesic shape)
const ExpeditionTent: React.FC<{ color: string }> = ({ color }) => {
  return (
    <group>
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <sphereGeometry args={[1.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
    </group>
  )
}

// Summit Monument
const SummitMonument: React.FC = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* Survey tripod */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.4, 2.4, 4]} />
        <meshStandardMaterial color="#d44b28" metalness={0.4} roughness={0.4} />
      </mesh>
      {/* Summit Prayer flag cluster */}
      {[-0.6, 0, 0.6].map((xOffset, i) => (
        <group key={i} position={[xOffset, 1.5, 0]} rotation={[0, (i * Math.PI) / 3, 0.2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.02, 0.02, 2.0, 4]} />
            <meshStandardMaterial color="#554433" />
          </mesh>
          <mesh position={[0.25, 0.6, 0]} rotation={[0, 0, 0.1]}>
            <planeGeometry args={[0.5, 0.4]} />
            <meshStandardMaterial color={['#2563eb', '#eab308', '#dc2626'][i]} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// Stage Marker Pillar
const StageMarker: React.FC<{ stageName: string; nepaliName: string; altitude: number }> = ({
  stageName: _stageName,
  nepaliName: _nepaliName,
  altitude: _altitude,
}) => {
  return (
    <group position={[-4.5, 0, 0]}>
      {/* Carved stone pillar */}
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 2.4, 0.7]} />
        <meshStandardMaterial color="#505358" roughness={0.8} />
      </mesh>
      {/* Brass altitude plaque */}
      <mesh position={[0, 1.5, 0.36]}>
        <planeGeometry args={[0.5, 0.4]} />
        <meshStandardMaterial color="#d4a34b" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  )
}
