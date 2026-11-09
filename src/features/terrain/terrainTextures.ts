import * as THREE from 'three'

/**
 * Procedural PBR Texture Generator for Mountain Terrain
 * Produces seamless tileable normal, diffuse detail, and roughness maps
 * using multi-octave toroidal noise and gradient finite-differencing.
 *
 * 100% client-side, zero external asset downloads, zero network lag.
 */

// Simple pseudo-random permutation table for fast seamless noise
function createSeamlessNoise(size: number) {
  const data = new Float32Array(size * size)

  // Multi-frequency toroidal sine synthesis for perfect seamless wrap
  const octaves = [
    { freq: 2, amp: 0.45 },
    { freq: 5, amp: 0.28 },
    { freq: 11, amp: 0.16 },
    { freq: 24, amp: 0.08 },
    { freq: 48, amp: 0.03 },
  ]

  const twoPi = Math.PI * 2

  for (let y = 0; y < size; y++) {
    const v = y / size
    const sinV = Math.sin(v * twoPi)
    const cosV = Math.cos(v * twoPi)

    for (let x = 0; x < size; x++) {
      const u = x / size
      const sinU = Math.sin(u * twoPi)
      const cosU = Math.cos(u * twoPi)

      let val = 0
      for (const oct of octaves) {
        // Toroidal coordinates eliminate seam discontinuities across wrap boundaries
        const s1 = Math.sin(sinU * oct.freq * Math.PI + cosV * oct.freq * Math.PI * 0.8)
        const s2 = Math.cos(cosU * oct.freq * Math.PI * 0.7 - sinV * oct.freq * Math.PI)
        const s3 = Math.sin((u + v * 0.5) * oct.freq * twoPi)
        val += ((s1 + s2 + s3) / 3) * oct.amp
      }

      data[y * size + x] = val
    }
  }

  // Normalize to 0..1
  let min = Infinity
  let max = -Infinity
  for (let i = 0; i < data.length; i++) {
    if (data[i] < min) min = data[i]
    if (data[i] > max) max = data[i]
  }
  const range = max - min || 1
  for (let i = 0; i < data.length; i++) {
    data[i] = (data[i] - min) / range
  }

  return data
}

export interface TerrainPBRTextures {
  diffuseMap: THREE.CanvasTexture
  normalMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
}

export function generateTerrainPBRTextures(size = 512, repeatX = 45, repeatY = 220): TerrainPBRTextures {
  const heightData = createSeamlessNoise(size)

  // 1. Normal Map Generation via Sobel/finite differences
  const normalCanvas = document.createElement('canvas')
  normalCanvas.width = size
  normalCanvas.height = size
  const normalCtx = normalCanvas.getContext('2d')!
  const normalImg = normalCtx.createImageData(size, size)
  const nData = normalImg.data

  const normalStrength = 4.2

  for (let y = 0; y < size; y++) {
    const yPrev = (y - 1 + size) % size
    const yNext = (y + 1) % size

    for (let x = 0; x < size; x++) {
      const xPrev = (x - 1 + size) % size
      const xNext = (x + 1) % size

      // Sobel gradient
      const hL = heightData[y * size + xPrev]
      const hR = heightData[y * size + xNext]
      const hD = heightData[yPrev * size + x]
      const hU = heightData[yNext * size + x]

      const dx = (hR - hL) * normalStrength
      const dy = (hU - hD) * normalStrength
      const dz = 1.0

      // Normalize normal vector
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz)
      const nx = -dx / len
      const ny = -dy / len
      const nz = dz / len

      const idx = (y * size + x) * 4
      nData[idx + 0] = Math.floor((nx * 0.5 + 0.5) * 255)
      nData[idx + 1] = Math.floor((ny * 0.5 + 0.5) * 255)
      nData[idx + 2] = Math.floor((nz * 0.5 + 0.5) * 255)
      nData[idx + 3] = 255
    }
  }
  normalCtx.putImageData(normalImg, 0, 0)

  // 2. Diffuse Detail Map (Micro-pebbles, stone grain, snow crust contrast)
  const diffuseCanvas = document.createElement('canvas')
  diffuseCanvas.width = size
  diffuseCanvas.height = size
  const diffuseCtx = diffuseCanvas.getContext('2d')!
  const diffuseImg = diffuseCtx.createImageData(size, size)
  const dData = diffuseImg.data

  for (let i = 0; i < heightData.length; i++) {
    const h = heightData[i]
    // Value centered around 0.88 with high-contrast rock/gravel grain
    const lum = 0.68 + h * 0.48
    const idx = i * 4
    dData[idx + 0] = Math.floor(lum * 255)
    dData[idx + 1] = Math.floor(lum * 255)
    dData[idx + 2] = Math.floor(lum * 255)
    dData[idx + 3] = 255
  }
  diffuseCtx.putImageData(diffuseImg, 0, 0)

  // 3. Roughness Map (Micro variations between dusty scree and crystalline rock)
  const roughnessCanvas = document.createElement('canvas')
  roughnessCanvas.width = size
  roughnessCanvas.height = size
  const roughnessCtx = roughnessCanvas.getContext('2d')!
  const roughnessImg = roughnessCtx.createImageData(size, size)
  const rData = roughnessImg.data

  for (let i = 0; i < heightData.length; i++) {
    const h = heightData[i]
    // Roughness ranges from 0.72 (smoother crystalline stone / icy grain) to 0.95 (matte dust/scree)
    const roughness = 0.72 + h * 0.24
    const idx = i * 4
    const val = Math.floor(roughness * 255)
    rData[idx + 0] = val
    rData[idx + 1] = val
    rData[idx + 2] = val
    rData[idx + 3] = 255
  }
  roughnessCtx.putImageData(roughnessImg, 0, 0)

  // Convert to Three.js textures with repeat wrapping and mipmapping
  function setupTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeatX, repeatY)
    tex.anisotropy = 8
    tex.needsUpdate = true
    return tex
  }

  const diffuseMap = setupTexture(diffuseCanvas)
  const normalMap = setupTexture(normalCanvas)
  const roughnessMap = setupTexture(roughnessCanvas)

  return { diffuseMap, normalMap, roughnessMap }
}
