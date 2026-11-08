/**
 * Mathematical model representing the Everest expedition route elevation profile:
 * - Lukla (Z: 40, Y: 2m)
 * - Namche Bazaar (Z: -40, Y: 18m)
 * - Tengboche (Z: -140, Y: 38m)
 * - Dingboche / Alpine Valley (Z: -200, Y: 52m)
 * - Base Camp (Z: -260, Y: 68m)
 * - Khumbu Icefall (Z: -380, Y: 96m)
 * - Camp IV South Col (Z: -510, Y: 132m)
 * - Everest Summit Pyramid (Z: -650, Y: 175m)
 */

// Trail center curve in X as it meanders through valleys and ridges
export function getTrailCenterX(z: number): number {
  if (z > 0) {
    // Approach into Lukla
    return Math.sin(z * 0.05) * 6
  } else if (z > -80) {
    // Switchbacks up to Namche Bazaar
    return Math.sin(z * 0.08) * 14
  } else if (z > -180) {
    // Ridge path to Tengboche
    return Math.cos(z * 0.04) * 10
  } else if (z > -300) {
    // Moraine walk to Base Camp
    return Math.sin(z * 0.03) * 8
  } else if (z > -450) {
    // Khumbu Icefall winding route
    return Math.sin(z * 0.06) * 12 + Math.cos(z * 0.02) * 5
  } else if (z > -580) {
    // South Col ridge
    return Math.sin(z * 0.03) * 6
  } else {
    // Summit ridge knife-edge
    return Math.sin(z * 0.015) * 3
  }
}

// Trail width at coordinate Z
export function getTrailWidth(z: number): number {
  if (z > -100) return 6.0 // wide valley trail
  if (z > -280) return 5.0 // moraine trail
  if (z > -450) return 3.5 // icefall route
  return 2.5 // narrow summit knife-edge ridge
}

// Procedural noise simulation using trigonometric harmonics
function fbmNoise(x: number, z: number): number {
  let v = 0
  v += Math.sin(x * 0.02 + 0.3) * Math.cos(z * 0.02) * 8.0
  v += Math.sin(x * 0.05 + 1.2) * Math.sin(z * 0.05 + 0.7) * 4.0
  v += Math.cos(x * 0.11) * Math.cos(z * 0.11 + 2.1) * 1.8
  v += Math.sin(x * 0.23 + 0.5) * Math.cos(z * 0.23) * 0.8
  return v
}

// Master elevation function
export function getTerrainHeight(x: number, z: number): number {
  // Base elevation curve along expedition route
  let baseElevation = 0
  if (z > 40) {
    baseElevation = 2.0
  } else if (z > -40) {
    const t = (40 - z) / 80 // 0 to 1
    baseElevation = 2.0 + t * 16.0 // 2 to 18
  } else if (z > -140) {
    const t = (-40 - z) / 100 // 0 to 1
    baseElevation = 18.0 + t * 20.0 // 18 to 38
  } else if (z > -260) {
    const t = (-140 - z) / 120 // 0 to 1
    baseElevation = 38.0 + t * 30.0 // 38 to 68
  } else if (z > -380) {
    const t = (-260 - z) / 120 // 0 to 1
    baseElevation = 68.0 + t * 28.0 // 68 to 96
  } else if (z > -510) {
    const t = (-380 - z) / 130 // 0 to 1
    baseElevation = 96.0 + t * 36.0 // 96 to 132
  } else if (z > -650) {
    const t = (-510 - z) / 140 // 0 to 1
    baseElevation = 132.0 + t * 43.0 // 132 to 175
  } else {
    baseElevation = 175.0
  }

  // Distance from trail center line
  const trailCenterX = getTrailCenterX(z)
  const distFromTrail = Math.abs(x - trailCenterX)
  const trailWidth = getTrailWidth(z)

  // Mountain flank walls (valley rises steeply on either side of the trail)
  let flankRise = 0
  if (distFromTrail > trailWidth) {
    const flankDist = distFromTrail - trailWidth
    // Exponential rise forming valley walls & dramatic peaks
    flankRise = Math.pow(flankDist * 0.12, 1.7) * 4.5
    // Add jagged crags to flanking peaks
    flankRise += Math.abs(Math.sin(x * 0.08) * Math.cos(z * 0.07)) * (flankDist * 0.35)
  }

  // Extra Himalayan landmark peaks on the sides
  // e.g. Ama Dablam needle peak towering near Tengboche
  const distToAmaDablam = Math.hypot(x - 90, z - (-140))
  const amaDablamHeight = Math.max(0, 140 - distToAmaDablam * 1.2) * 1.2

  // Lhotse wall towering near South Col
  const distToLhotse = Math.hypot(x - (-70), z - (-480))
  const lhotseHeight = Math.max(0, 160 - distToLhotse * 1.4) * 1.1

  // Natural rock roughness
  const roughness = fbmNoise(x, z)

  // Trail flattening: keep the trail itself smooth and walkable
  const trailBlend = Math.min(1.0, distFromTrail / (trailWidth * 1.5))
  const totalElevation = baseElevation + flankRise + amaDablamHeight + lhotseHeight + (roughness * trailBlend)

  return totalElevation
}

// Calculate normal vector at any (x, z) for slope alignment
export function getTerrainNormal(x: number, z: number, delta = 0.5): [number, number, number] {
  const hL = getTerrainHeight(x - delta, z)
  const hR = getTerrainHeight(x + delta, z)
  const hD = getTerrainHeight(x, z - delta)
  const hU = getTerrainHeight(x, z + delta)

  const nx = hL - hR
  const ny = 2.0 * delta
  const nz = hD - hU
  const len = Math.hypot(nx, ny, nz)
  return [nx / len, ny / len, nz / len]
}
