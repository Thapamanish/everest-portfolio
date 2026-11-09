import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getTrailCenterX, getTerrainHeight } from './himalayanElevation'

/**
 * StageLandmarks
 * Renders authentic cultural, architectural, and geographic landmarks for each
 * stage along the Everest route.
 */
export const StageLandmarks: React.FC = () => {
  return (
    <group>
      <LuklaAirstrip />
      <NamcheBazaarVillage />
      <TengbocheMonastery />
      <EverestBaseCampLandmark />
      <KhumbuIcefallLadders />
      <CampIVSouthCol />
      <SummitPanoramicLandmark />
    </group>
  )
}

/* =========================================================================
   1. LUKLA AIRSTRIP (~2,860m, Z = 40)
   The iconic Tenzing-Hillary mountain airport perched on the cliff edge.
   ========================================================================= */
const LuklaAirstrip: React.FC = () => {
  const z = 40
  const x = getTrailCenterX(z)
  const y = getTerrainHeight(x, z)
  const windsockRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (windsockRef.current) {
      // Gentle windsock sway in valley breeze
      const t = clock.getElapsedTime() * 1.8
      windsockRef.current.rotation.y = Math.sin(t * 0.5) * 0.25 + 0.3
      windsockRef.current.rotation.z = Math.sin(t) * 0.08
    }
  })

  return (
    <group position={[x, y, z]}>
      {/* Tenzing-Hillary Sloped Runway */}
      <group position={[-16, 0.05, 5]} rotation={[0, 0.05, 0]}>
        {/* Asphalt Runway Surface */}
        <mesh receiveShadow>
          <planeGeometry args={[10, 48]} />
          <meshStandardMaterial color="#2d3036" roughness={0.9} />
        </mesh>
        {/* White Center Dashed Line */}
        {[-18, -10, -2, 6, 14, 22].map((markZ, i) => (
          <mesh key={i} position={[0, 0.02, markZ]}>
            <planeGeometry args={[0.5, 4.0]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.6} />
          </mesh>
        ))}
        {/* Runway "06" Threshold Bar */}
        <mesh position={[0, 0.02, 21]}>
          <planeGeometry args={[7, 0.8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Lukla Air Traffic Control Tower */}
      <group position={[-9, 0, 16]}>
        {/* Stone base */}
        <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 5.0, 3.2]} />
          <meshStandardMaterial color="#475569" roughness={0.8} />
        </mesh>
        {/* Observation glass cab */}
        <mesh position={[0, 5.8, 0]} castShadow>
          <cylinderGeometry args={[1.9, 1.8, 1.6, 8]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.2} metalness={0.7} />
        </mesh>
        {/* Radar Dome & Antenna */}
        <mesh position={[0, 7.0, 0]} castShadow>
          <sphereGeometry args={[0.7, 10, 8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, 8.2, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.8, 4]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>

        {/* Animated Windsock */}
        <group ref={windsockRef} position={[2.2, 5.5, 0]}>
          <mesh position={[0, 1.0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 2.0, 4]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} />
          </mesh>
          <mesh position={[0.7, 1.8, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.22, 1.4, 8, 1, true]} />
            <meshStandardMaterial color="#ea580c" side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>

      {/* Traditional Sherpa Tea-House Lodges at Lukla */}
      {[-2, 6].map((offsetZ, i) => (
        <group key={i} position={[12, 0, offsetZ]}>
          {/* Main Stone Lodge */}
          <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.5, 3.2, 4.2]} />
            <meshStandardMaterial color="#64748b" roughness={0.9} />
          </mesh>
          {/* Blue Corrugated Sheet Metal Roof */}
          <mesh position={[0, 3.5, 0]} rotation={[0, 0, 0]} castShadow>
            <coneGeometry args={[3.8, 1.2, 4]} />
            <meshStandardMaterial color="#0284c7" roughness={0.5} metalness={0.3} />
          </mesh>
          {/* Wooden Window frames */}
          <mesh position={[-2.8, 1.8, 0]}>
            <boxGeometry args={[0.1, 1.0, 1.2]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* =========================================================================
   2. NAMCHE BAZAAR VILLAGE (~3,440m, Z = -40)
   The crescent amphitheater town with terraced lodges & prayer wheel pavilion.
   ========================================================================= */
const NamcheBazaarVillage: React.FC = () => {
  const z = -40
  const x = getTrailCenterX(z)
  const y = getTerrainHeight(x, z)
  const prayerWheelRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (prayerWheelRef.current) {
      // Continuous rotation of the holy Mani prayer wheels
      prayerWheelRef.current.rotation.y += delta * 0.8
    }
  })

  return (
    <group position={[x, y, z]}>
      {/* Terraced Village Lodges along the hillside */}
      {[
        { pos: [10, 0, -6], color: '#16a34a', scale: 1.1 },
        { pos: [16, 2.5, -2], color: '#0284c7', scale: 1.0 },
        { pos: [-12, 0.5, -5], color: '#0284c7', scale: 1.05 },
        { pos: [-16, 2.8, 2], color: '#d97706', scale: 0.95 },
      ].map((lodge, i) => (
        <group key={i} position={lodge.pos as [number, number, number]}>
          <mesh position={[0, 1.5 * lodge.scale, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.8 * lodge.scale, 3.0 * lodge.scale, 3.8 * lodge.scale]} />
            <meshStandardMaterial color="#57534e" roughness={0.9} />
          </mesh>
          <mesh position={[0, 3.3 * lodge.scale, 0]} castShadow>
            <coneGeometry args={[3.5 * lodge.scale, 1.0 * lodge.scale, 4]} />
            <meshStandardMaterial color={lodge.color} roughness={0.6} metalness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Mani Prayer Wheel Covered Pavilion */}
      <group position={[5.5, 0, 2]}>
        {/* Timber Columns */}
        {[[-1.2, -1.0], [1.2, -1.0], [-1.2, 1.0], [1.2, 1.0]].map(([colX, colZ], idx) => (
          <mesh key={idx} position={[colX, 1.4, colZ]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 2.8, 6]} />
            <meshStandardMaterial color="#78350f" roughness={0.7} />
          </mesh>
        ))}
        {/* Tiered Wooden Roof with Golden Spire */}
        <mesh position={[0, 3.0, 0]} castShadow>
          <coneGeometry args={[2.0, 0.8, 4]} />
          <meshStandardMaterial color="#991b1b" roughness={0.8} />
        </mesh>
        <mesh position={[0, 3.6, 0]}>
          <coneGeometry args={[0.2, 0.5, 6]} />
          <meshStandardMaterial color="#eab308" metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Large Rotating Bronze Mani Prayer Wheel */}
        <group ref={prayerWheelRef} position={[0, 1.3, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.42, 1.4, 16]} />
            <meshStandardMaterial color="#d97706" metalness={0.65} roughness={0.35} />
          </mesh>
          {/* Wheel Bands */}
          <mesh position={[0, 0.55, 0]}>
            <torusGeometry args={[0.44, 0.03, 8, 20]} />
            <meshStandardMaterial color="#facc15" metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.55, 0]}>
            <torusGeometry args={[0.44, 0.03, 8, 20]} />
            <meshStandardMaterial color="#facc15" metalness={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/* =========================================================================
   3. TENGBOCHE MONASTERY & GREAT STUPA (~3,867m, Z = -140)
   The spiritual sanctuary beneath Ama Dablam: Tibetan Gompa & Whitewashed Chorten.
   ========================================================================= */
const TengbocheMonastery: React.FC = () => {
  const z = -140
  const x = getTrailCenterX(z)
  const y = getTerrainHeight(x, z)

  return (
    <group position={[x, y, z]}>
      {/* Tengboche Main Gompa Sanctuary */}
      <group position={[14, 0, -4]}>
        {/* White stone base */}
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[9, 3, 7]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.9} />
        </mesh>
        {/* Deep Tibetan Red Upper Sanctuary */}
        <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.2, 2.5, 6.2]} />
          <meshStandardMaterial color="#991b1b" roughness={0.8} />
        </mesh>
        {/* Golden Tiered Monastery Roof */}
        <mesh position={[0, 6.0, 0]} castShadow>
          <boxGeometry args={[9.2, 0.5, 7.2]} />
          <meshStandardMaterial color="#ca8a04" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Roof Finials: Dharma Wheel (Dharmachakra) Flanked by Two Deer */}
        <group position={[0, 6.8, 0]}>
          {/* Central Golden Dharma Wheel */}
          <mesh castShadow>
            <torusGeometry args={[0.45, 0.08, 8, 16]} />
            <meshStandardMaterial color="#eab308" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Left & Right Deer figures */}
          <mesh position={[-0.8, -0.2, 0]} castShadow>
            <boxGeometry args={[0.4, 0.4, 0.2]} />
            <meshStandardMaterial color="#ca8a04" metalness={0.8} />
          </mesh>
          <mesh position={[0.8, -0.2, 0]} castShadow>
            <boxGeometry args={[0.4, 0.4, 0.2]} />
            <meshStandardMaterial color="#ca8a04" metalness={0.8} />
          </mesh>
        </group>
      </group>

      {/* The Great Whitewashed Stupa (Chorten with Eyes of the Buddha) */}
      <group position={[-8, 0, 2]}>
        {/* Square stepped stone plinth */}
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 0.8, 4.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.6, 3.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
        {/* Rounded whitewashed dome (Bumpa) */}
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <sphereGeometry args={[1.4, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.75]} />
          <meshStandardMaterial color="#ffffff" roughness={0.85} />
        </mesh>
        {/* Harmika (Square top containing Buddha Eyes) */}
        <mesh position={[0, 3.4, 0]} castShadow>
          <boxGeometry args={[1.0, 0.8, 1.0]} />
          <meshStandardMaterial color="#facc15" metalness={0.4} roughness={0.4} />
        </mesh>
        {/* Golden 13-ring Spire */}
        <mesh position={[0, 4.6, 0]} castShadow>
          <coneGeometry args={[0.4, 1.6, 12]} />
          <meshStandardMaterial color="#eab308" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* 8 Multi-Color Prayer Flag Rays radiating from spire to ground anchors */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
          const rad = (deg * Math.PI) / 180
          const anchorX = Math.cos(rad) * 4.5
          const anchorZ = Math.sin(rad) * 4.5
          return (
            <group key={idx}>
              <line>
                <bufferGeometry
                  attach="geometry"
                  onUpdate={(self) => {
                    self.setFromPoints([
                      new THREE.Vector3(0, 4.4, 0),
                      new THREE.Vector3(anchorX, 0.2, anchorZ),
                    ])
                  }}
                />
                <lineBasicMaterial attach="material" color="#cbd5e1" linewidth={1} />
              </line>
              {/* Ground anchor peg */}
              <mesh position={[anchorX, 0.15, anchorZ]}>
                <cylinderGeometry args={[0.04, 0.04, 0.3, 4]} />
                <meshStandardMaterial color="#475569" />
              </mesh>
            </group>
          )
        })}
      </group>
    </group>
  )
}

/* =========================================================================
   4. EVEREST BASE CAMP (~5,364m, Z = -260)
   The sprawling tent city on the glacier & the iconic painted EBC stone.
   ========================================================================= */
const EverestBaseCampLandmark: React.FC = () => {
  const z = -260
  const x = getTrailCenterX(z)
  const y = getTerrainHeight(x, z)

  return (
    <group position={[x, y, z]}>
      {/* The Famous EBC Painted Memorial Stone Boulder */}
      <group position={[-5, 0, 1]}>
        {/* Main Glacial Boulder */}
        <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1.5, 1]} />
          <meshStandardMaterial color="#475569" roughness={0.9} />
        </mesh>
        {/* White Inscription Plaque Area */}
        <mesh position={[0, 1.3, 1.35]} rotation={[0, 0, 0]}>
          <planeGeometry args={[1.6, 1.0]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.8} />
        </mesh>
        {/* Red & Black Text Inscription Sim */}
        <mesh position={[0, 1.45, 1.36]}>
          <planeGeometry args={[1.4, 0.3]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        <mesh position={[0, 1.15, 1.36]}>
          <planeGeometry args={[1.2, 0.2]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Ceremonial Yellow Silk Khata Scarves Drape */}
        <mesh position={[0, 1.9, 0.2]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[0.9, 0.08, 6, 16]} />
          <meshStandardMaterial color="#fef08a" roughness={0.6} />
        </mesh>
      </group>

      {/* Expedition Staging Gear: Fuel Barrels & Satellite Comm */}
      <group position={[8, 0, 2]}>
        {/* Blue/Yellow Expedition Drums */}
        {[-0.6, 0.4].map((barrelX, idx) => (
          <mesh key={idx} position={[barrelX, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.9, 10]} />
            <meshStandardMaterial color={idx === 0 ? '#1e40af' : '#ca8a04'} metalness={0.4} />
          </mesh>
        ))}
        {/* Satellite Dish on Tripod */}
        <group position={[1.5, 0, 0]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.6, 4]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} />
          </mesh>
          <mesh position={[0, 1.6, 0]} rotation={[0.6, 0.4, 0]}>
            <sphereGeometry args={[0.65, 12, 8, 0, Math.PI * 2, 0, Math.PI / 3]} />
            <meshStandardMaterial color="#f8fafc" side={THREE.DoubleSide} metalness={0.3} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/* =========================================================================
   5. KHUMBU ICEFALL (~5,486m, Z = -380)
   Towering blue glacial seracs & aluminum expedition ladders over crevasses.
   ========================================================================= */
const KhumbuIcefallLadders: React.FC = () => {
  const z = -380
  const x = getTrailCenterX(z)
  const y = getTerrainHeight(x, z)

  return (
    <group position={[x, y, z]}>
      {/* Glacial Ice Pinnacles (Seracs) */}
      {[
        { pos: [-6, 0, -5], scale: [2.5, 7.5, 2.5] },
        { pos: [7, 0, -8], scale: [3.2, 9.0, 3.0] },
        { pos: [-9, 0, 4], scale: [2.8, 6.0, 2.8] },
        { pos: [8, 0, 5], scale: [2.4, 7.0, 2.4] },
      ].map((serac, idx) => (
        <mesh
          key={idx}
          position={serac.pos as [number, number, number]}
          castShadow
          receiveShadow
        >
          <coneGeometry args={[serac.scale[0], serac.scale[1], 5]} />
          <meshStandardMaterial
            color="#7dd3fc"
            roughness={0.2}
            metalness={0.1}
            transparent
            opacity={0.88}
          />
        </mesh>
      ))}

      {/* Deep Glacial Crevasse Chasm cutting across the route */}
      <group position={[0, -0.4, 0]}>
        {/* Dark abyss floor */}
        <mesh position={[0, -2.5, 0]}>
          <boxGeometry args={[14, 5, 2.6]} />
          <meshStandardMaterial color="#021c38" roughness={0.9} />
        </mesh>
      </group>

      {/* Horizontal Aluminum Expedition Ladder spanning the Crevasse */}
      <group position={[0, 0.1, 0]}>
        {/* Left Side Rail */}
        <mesh position={[-0.32, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 3.4, 6]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Right Side Rail */}
        <mesh position={[0.32, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 3.4, 6]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Aluminum Rungs */}
        {[-1.4, -1.0, -0.6, -0.2, 0.2, 0.6, 1.0, 1.4].map((rungZ, idx) => (
          <mesh key={idx} position={[0, 0, rungZ]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 0.62, 6]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
          </mesh>
        ))}

        {/* Safety Guide Ropes & Snow Anchors */}
        {[-0.55, 0.55].map((ropeX, idx) => (
          <group key={idx}>
            {/* Front & Rear Snow Pickets */}
            <mesh position={[ropeX, 0.35, -1.8]}>
              <cylinderGeometry args={[0.02, 0.02, 0.8, 4]} />
              <meshStandardMaterial color="#facc15" />
            </mesh>
            <mesh position={[ropeX, 0.35, 1.8]}>
              <cylinderGeometry args={[0.02, 0.02, 0.8, 4]} />
              <meshStandardMaterial color="#facc15" />
            </mesh>
            {/* Guide rope line */}
            <mesh position={[ropeX, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 3.6, 4]} />
              <meshStandardMaterial color="#eab308" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/* =========================================================================
   6. CAMP IV (SOUTH COL) IN THE DEATH ZONE (~7,900m, Z = -510)
   Windswept high altitude assault tents & oxygen cylinder depot.
   ========================================================================= */
const CampIVSouthCol: React.FC = () => {
  const z = -510
  const x = getTrailCenterX(z)
  const y = getTerrainHeight(x, z)

  return (
    <group position={[x, y, z]}>
      {/* High-Altitude Assault Tents Battened Down with Stones */}
      {[-4, 4.5].map((tentX, idx) => (
        <group key={idx} position={[tentX, 0, -2]}>
          <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
            <sphereGeometry args={[1.1, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={idx === 0 ? '#eab308' : '#ea580c'} roughness={0.7} />
          </mesh>
          {/* Stone weights anchoring tent skirt */}
          {[0, 1.2, 2.4, 3.6, 4.8].map((angle, sIdx) => {
            const stoneX = Math.cos(angle) * 1.15
            const stoneZ = Math.sin(angle) * 1.15
            return (
              <mesh key={sIdx} position={[stoneX, 0.12, stoneZ]} castShadow>
                <boxGeometry args={[0.25, 0.2, 0.25]} />
                <meshStandardMaterial color="#334155" roughness={0.9} />
              </mesh>
            )
          })}
        </group>
      ))}

      {/* Oxygen Cylinder Cache Depot */}
      <group position={[0, 0, 3]}>
        {/* Steel rack frame */}
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[1.8, 0.7, 0.8]} />
          <meshStandardMaterial color="#475569" metalness={0.7} />
        </mesh>
        {/* Stacked Neon Green & Blue Poisk Oxygen Cylinders */}
        {[-0.6, -0.2, 0.2, 0.6].map((cylX, idx) => (
          <group key={idx} position={[cylX, 0.75, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.08, 0.08, 0.55, 8]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#22c55e' : '#38bdf8'}
                metalness={0.6}
                roughness={0.3}
              />
            </mesh>
            {/* Brass Valve */}
            <mesh position={[0, 0.32, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.1, 6]} />
              <meshStandardMaterial color="#ca8a04" metalness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Fixed Polypropylene Climbing Line Leading Towards Summit Ridge */}
      <mesh position={[1.5, 0.2, -6]} rotation={[0.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 12, 4]} />
        <meshStandardMaterial color="#facc15" roughness={0.6} />
      </mesh>
    </group>
  )
}

/* =========================================================================
   7. EVEREST SUMMIT PANORAMIC LANDMARK (8,848.86m, Z = -650)
   The true summit crest, survey tripod & dense Tibetan prayer flag shrine.
   ========================================================================= */
const SummitPanoramicLandmark: React.FC = () => {
  const z = -650
  const x = getTrailCenterX(z)
  const y = getTerrainHeight(x, z)
  const flagColors = ['#2563eb', '#ffffff', '#dc2626', '#16a34a', '#eab308']

  return (
    <group position={[x, y, z]}>
      {/* Summit Crest Platform with Snow Cornice */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[4.5, 6.0, 0.6, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>

      {/* Chinese / Nepali Geodetic Survey Tripod */}
      <group position={[0, 0, 0]}>
        {/* 3 Red Metal Legs */}
        {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((rad, idx) => {
          const legX = Math.cos(rad) * 0.7
          const legZ = Math.sin(rad) * 0.7
          return (
            <mesh
              key={idx}
              position={[legX * 0.5, 1.1, legZ * 0.5]}
              rotation={[0.3 * Math.sin(rad), 0, 0.3 * Math.cos(rad)]}
              castShadow
            >
              <cylinderGeometry args={[0.035, 0.035, 2.4, 6]} />
              <meshStandardMaterial color="#dc2626" metalness={0.6} roughness={0.3} />
            </mesh>
          )
        })}
        {/* Survey Prism Target on top */}
        <mesh position={[0, 2.3, 0]} castShadow>
          <octahedronGeometry args={[0.22]} />
          <meshStandardMaterial color="#facc15" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* Dense Canopy of Summit Tibetan Prayer Flags fluttering in high wind */}
      {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
        const rad = (idx * Math.PI * 2) / 7
        const endX = Math.cos(rad) * 3.6
        const endZ = Math.sin(rad) * 3.6
        const color = flagColors[idx % flagColors.length]

        return (
          <group key={idx}>
            <line>
              <bufferGeometry
                attach="geometry"
                onUpdate={(self) => {
                  self.setFromPoints([
                    new THREE.Vector3(0, 2.1, 0),
                    new THREE.Vector3(endX, 0.15, endZ),
                  ])
                }}
              />
              <lineBasicMaterial attach="material" color="#cbd5e1" linewidth={1} />
            </line>
            {/* Clustered Fluttering Flags along the strand */}
            {[0.25, 0.5, 0.75].map((t, flagSubIdx) => (
              <mesh
                key={flagSubIdx}
                position={[endX * t, 2.1 * (1 - t) + 0.15 * t - 0.15, endZ * t]}
                rotation={[0.3, rad, 0.2]}
              >
                <planeGeometry args={[0.35, 0.25]} />
                <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.9} />
              </mesh>
            ))}
          </group>
        )
      })}

      {/* Brass Commemorative Plaque: 8,848.86 M • SAGARMATHA */}
      <group position={[0, 0.4, 1.8]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.2, 0.5, 0.2]} />
          <meshStandardMaterial color="#d97706" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
    </group>
  )
}
