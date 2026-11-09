import React, { useMemo } from 'react'
import * as THREE from 'three'

/**
 * HimalayanPeaks
 * Renders majestic distant mountain ranges surrounding the player's trek.
 * Includes iconic high peaks (Ama Dablam, Nuptse-Lhotse wall, Everest massif)
 * with altitude snowcaps and atmospheric depth.
 */
export const HimalayanPeaks: React.FC = () => {
  // Generate low-poly mountain peak clusters positioned strategically around the valley & ridge
  const peaks = useMemo(() => {
    return [
      // Left side mountain wall (Ama Dablam & surrounding ridges)
      {
        name: 'Ama Dablam Massif',
        position: [-130, 75, -160] as [number, number, number],
        radius: 65,
        height: 140,
        radialSegments: 7,
        rotationY: 0.4,
        colorRock: '#474c52',
        colorSnow: '#f1f5f9',
      },
      {
        name: 'Kangtega Ridge',
        position: [-110, 50, 20] as [number, number, number],
        radius: 55,
        height: 100,
        radialSegments: 6,
        rotationY: 1.1,
        colorRock: '#3e4348',
        colorSnow: '#e2e8f0',
      },
      {
        name: 'Thamserku Peak',
        position: [-125, 60, -70] as [number, number, number],
        radius: 58,
        height: 115,
        radialSegments: 6,
        rotationY: 0.8,
        colorRock: '#42484f',
        colorSnow: '#edf2f7',
      },
      {
        name: 'Western Valley Ridge',
        position: [-145, 90, -320] as [number, number, number],
        radius: 80,
        height: 160,
        radialSegments: 7,
        rotationY: 2.2,
        colorRock: '#394046',
        colorSnow: '#f8fafc',
      },
      {
        name: 'Pumori Sentinel',
        position: [-135, 120, -480] as [number, number, number],
        radius: 75,
        height: 185,
        radialSegments: 6,
        rotationY: 1.5,
        colorRock: '#353c42',
        colorSnow: '#ffffff',
      },

      // Right side mountain wall (Nuptse, Lhotse, and Eastern ridge)
      {
        name: 'Kusum Kanguru',
        position: [115, 45, 30] as [number, number, number],
        radius: 52,
        height: 95,
        radialSegments: 6,
        rotationY: 0.6,
        colorRock: '#434950',
        colorSnow: '#e2e8f0',
      },
      {
        name: 'Khumbila Ridge',
        position: [120, 65, -80] as [number, number, number],
        radius: 60,
        height: 120,
        radialSegments: 7,
        rotationY: 1.9,
        colorRock: '#3f454d',
        colorSnow: '#edf2f7',
      },
      {
        name: 'Taboche Peak',
        position: [135, 80, -190] as [number, number, number],
        radius: 70,
        height: 145,
        radialSegments: 6,
        rotationY: 0.3,
        colorRock: '#3b4148',
        colorSnow: '#f1f5f9',
      },
      {
        name: 'Nuptse Wall',
        position: [140, 115, -340] as [number, number, number],
        radius: 85,
        height: 175,
        radialSegments: 8,
        rotationY: 2.6,
        colorRock: '#353c44',
        colorSnow: '#f8fafc',
      },
      {
        name: 'Lhotse Massif (8,516m)',
        position: [130, 145, -490] as [number, number, number],
        radius: 90,
        height: 210,
        radialSegments: 7,
        rotationY: 0.9,
        colorRock: '#32373e',
        colorSnow: '#ffffff',
      },

      // Far Northern Massif (Mount Everest Summit & South Col Ridge)
      {
        name: 'Mount Everest Massif (8,848.86m)',
        position: [15, 175, -740] as [number, number, number],
        radius: 120,
        height: 250,
        radialSegments: 8,
        rotationY: 0.78,
        colorRock: '#2f343a',
        colorSnow: '#ffffff',
      },
      {
        name: 'Changtse Ridge',
        position: [-90, 150, -710] as [number, number, number],
        radius: 95,
        height: 215,
        radialSegments: 7,
        rotationY: 1.4,
        colorRock: '#33383f',
        colorSnow: '#ffffff',
      },
      {
        name: 'Northeast Ridge',
        position: [100, 155, -720] as [number, number, number],
        radius: 100,
        height: 220,
        radialSegments: 7,
        rotationY: 2.1,
        colorRock: '#33383f',
        colorSnow: '#ffffff',
      },
    ]
  }, [])

  return (
    <group>
      {peaks.map((p, idx) => (
        <MountainPeakMesh key={`peak-${idx}`} {...p} />
      ))}
    </group>
  )
}

interface MountainPeakProps {
  position: [number, number, number]
  radius: number
  height: number
  radialSegments: number
  rotationY: number
  colorRock: string
  colorSnow: string
}

const MountainPeakMesh: React.FC<MountainPeakProps> = ({
  position,
  radius,
  height,
  radialSegments,
  rotationY,
  colorRock,
  colorSnow,
}) => {
  const geometry = useMemo(() => {
    // Generate a cone with irregular vertices and vertex colors for snowcaps
    const geo = new THREE.ConeGeometry(radius, height, radialSegments, 6)
    geo.translate(0, height / 2, 0)

    const pos = geo.attributes.position
    const count = pos.count
    const colors = new Float32Array(count * 3)

    const rock = new THREE.Color(colorRock)
    const snow = new THREE.Color(colorSnow)
    const c = new THREE.Color()

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)

      // Add jagged mountain ridge perturbations
      const factor = (1 - y / height)
      const noise = (Math.sin(x * 0.12) + Math.cos(z * 0.12)) * factor * 3.5
      pos.setX(i, x + noise)
      pos.setZ(i, z + noise)

      // Snow line starts roughly 45% up the peak and transitions to pure white snow cap
      const snowThreshold = height * 0.45
      if (y > snowThreshold) {
        const t = Math.min(1, (y - snowThreshold) / (height * 0.35))
        c.lerpColors(rock, snow, t)
      } else {
        c.copy(rock)
      }

      colors[i * 3 + 0] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    return geo
  }, [radius, height, radialSegments, colorRock, colorSnow])

  return (
    <mesh position={position} rotation={[0, rotationY, 0]} geometry={geometry}>
      <meshStandardMaterial
        vertexColors
        roughness={0.92}
        metalness={0.05}
        flatShading={true}
      />
    </mesh>
  )
}
