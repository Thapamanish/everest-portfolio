import React, { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Sky } from '@react-three/drei'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { useWorldStore } from '../../state/useWorldStore'

// =========================================================================
// STYLIZED CINEMATIC HIMALAYAN DAWN — ATMOSPHERE & POSTPROCESSING SETTINGS
// Tweak these values in one place to adjust the look & feel of the scene.
// =========================================================================
export const ATMOSPHERE_SETTINGS = {
  // 1. Dawn Sun Angle & Color (kept between 20°–30° so valleys are never black)
  sunElevation: 25, // 25° above the horizon (20°–30° sweet spot)
  sunAzimuth: 130, // Southeast dawn sun bearing in degrees
  sunColor: '#ffcca0', // Warm pink-gold dawn sunlight
  sunIntensity: 2.15, // Direct dawn key light intensity

  // 2. Fill Light & Blue-Tinted Shadows (no area of the scene is near-black)
  fillIntensity: 1.45, // Strong hemisphere fill so shadowed slopes stay clearly readable
  hemisphereSkyColor: '#dfd2f5', // Pale pink-blue sky bounce color
  hemisphereGroundColor: '#8c694e', // Warm brown mountain ground bounce color
  shadowTintColor: '#7ea8f0', // Cool alpine blue tint lifted into shadowed slopes
  shadowTintIntensity: 0.65, // Opposite-direction sky fill to tint shadows slightly blue

  // 3. Soft, High-Resolution Directional Shadows
  shadowMapSize: 2048, // 2048x2048 high-resolution directional shadow map
  shadowRadius: 4.0, // Soft shadow blur radius
  shadowBias: -0.0004, // Prevents shadow acne on steep slopes

  // 4. Layered, Color-Graded Atmospheric Haze & Valley Mist
  fogColor: '#decce8', // Pale pink-blue atmospheric haze for distant ridges
  fogDensity: 0.0022, // Exponential haze density factor (controls fog falloff)
  fogNear: 45, // Distance where haze begins
  fogFar: 550, // Distance where far ridges fade into pale pink-blue
  valleyMistColor: '#eadbf5', // Soft pale pink-blue mist pooled in the lower valleys
  valleyMistOpacity: 0.22, // Subtle translucent valley mist intensity

  // 5. Procedural Atmospheric Sky (warm pink-gold dawn horizon)
  skyTurbidity: 4.6, // Warm golden-pink dawn horizon glow
  skyRayleigh: 1.65, // Stylized dawn violet-blue upper sky scattering
  skyMieCoefficient: 0.005, // Soft atmospheric solar glow
  skyMieDirectionalG: 0.84, // Directional dawn sun halo

  // 6. Tone Mapping & Exposure
  exposure: 0.95, // ACES Filmic exposure tuned so snow is bright without clipping

  // 7. Postprocessing & Adaptive Performance
  bloomStrength: 0.22, // Subtle cinematic bloom on sunlit snow & prayer flags
  bloomRadius: 0.55, // Soft bloom spread
  bloomThreshold: 0.78, // Only bright sunlit highlights bloom
  aoIntensity: 0.28, // Subtle ambient occlusion so objects separate from the ground
  gradeWarmHighlights: '#ffd8b0', // Warm pink-gold highlight color grade
  gradeCoolShadows: '#7b9ed9', // Cool blue shadow color grade
  gradeStrength: 0.26, // Gentle animated-film split-toning intensity
  vignetteIntensity: 0.22, // Light cinematic vignette at frame edges
  minFpsThreshold: 55, // Automatically reduces postprocessing effects if FPS drops below 55
}

// Convert elevation & azimuth angles into a 3D Cartesian sun vector
export function getSunVector(elevationDeg: number, azimuthDeg: number, distance = 120): [number, number, number] {
  const clampedElevation = THREE.MathUtils.clamp(elevationDeg, 20, 30)
  const phi = THREE.MathUtils.degToRad(90 - clampedElevation)
  const theta = THREE.MathUtils.degToRad(azimuthDeg)
  const x = distance * Math.sin(phi) * Math.sin(theta)
  const y = distance * Math.cos(phi)
  const z = distance * Math.sin(phi) * Math.cos(theta)
  return [x, y, z]
}

// Pre-generate snow particle buffers outside component render for strict purity
const PARTICLE_COUNT = 1200
function createSnowBuffers(count: number) {
  const positions = new Float32Array(count * 3)
  const velocities = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 60
    positions[i * 3 + 1] = Math.random() * 30
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60

    velocities[i * 3 + 0] = (Math.random() - 0.5) * 1.8
    velocities[i * 3 + 1] = -(Math.random() * 3.0 + 1.8)
    velocities[i * 3 + 2] = -(Math.random() * 1.8 + 0.8)
  }
  return { positions, velocities }
}
const INITIAL_SNOW_BUFFERS = createSnowBuffers(PARTICLE_COUNT)

// Custom shader for subtle screen-space ambient occlusion, warm/cool color grading & light vignette
const CinematicDawnGradingShader = {
  name: 'CinematicDawnGradingShader',
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uResolution: { value: new THREE.Vector2(1920, 1080) },
    uAoIntensity: { value: ATMOSPHERE_SETTINGS.aoIntensity },
    uGradeWarm: { value: new THREE.Color(ATMOSPHERE_SETTINGS.gradeWarmHighlights) },
    uGradeCool: { value: new THREE.Color(ATMOSPHERE_SETTINGS.gradeCoolShadows) },
    uGradeStrength: { value: ATMOSPHERE_SETTINGS.gradeStrength },
    uVignetteIntensity: { value: ATMOSPHERE_SETTINGS.vignetteIntensity },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uAoIntensity;
    uniform vec3 uGradeWarm;
    uniform vec3 uGradeCool;
    uniform float uGradeStrength;
    uniform float uVignetteIntensity;
    varying vec2 vUv;

    float getLuma(vec3 c) {
      return dot(c, vec3(0.2126, 0.7152, 0.0722));
    }

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 color = texel.rgb;
      float centerLuma = getLuma(color);

      // 1. Subtle multi-radius local cavity Ambient Occlusion so objects separate from the ground
      if (uAoIntensity > 0.001) {
        vec2 texelSize = 1.0 / max(uResolution, vec2(1.0));
        float l1 = getLuma(texture2D(tDiffuse, vUv + vec2( 1.5,  0.0) * texelSize).rgb);
        float l2 = getLuma(texture2D(tDiffuse, vUv + vec2(-1.5,  0.0) * texelSize).rgb);
        float l3 = getLuma(texture2D(tDiffuse, vUv + vec2( 0.0,  1.5) * texelSize).rgb);
        float l4 = getLuma(texture2D(tDiffuse, vUv + vec2( 0.0, -1.5) * texelSize).rgb);
        float l5 = getLuma(texture2D(tDiffuse, vUv + vec2( 3.0,  3.0) * texelSize).rgb);
        float l6 = getLuma(texture2D(tDiffuse, vUv + vec2(-3.0,  3.0) * texelSize).rgb);
        float l7 = getLuma(texture2D(tDiffuse, vUv + vec2( 3.0, -3.0) * texelSize).rgb);
        float l8 = getLuma(texture2D(tDiffuse, vUv + vec2(-3.0, -3.0) * texelSize).rgb);

        float avgSurround = (l1 + l2 + l3 + l4) * 0.15 + (l5 + l6 + l7 + l8) * 0.10;
        float cavity = clamp((avgSurround - centerLuma) * 3.2, 0.0, 1.0);
        float aoFactor = 1.0 - cavity * uAoIntensity;
        // Tint contact crevices slightly cool blue rather than muddy black
        color *= mix(vec3(0.78, 0.85, 0.96), vec3(1.0), aoFactor);
      }

      // 2. Gentle Cinematic Color Grading (warm pink-gold highlights, cool blue shadows)
      float luma = clamp(getLuma(color), 0.0, 1.0);
      vec3 coolShadowTarget = color * mix(vec3(1.0), uGradeCool * 1.28, (1.0 - luma) * 0.65);
      vec3 warmHighlightTarget = color * mix(vec3(1.0), uGradeWarm * 1.08, smoothstep(0.35, 0.95, luma) * 0.6);
      vec3 gradedColor = mix(coolShadowTarget, warmHighlightTarget, smoothstep(0.25, 0.8, luma));
      color = mix(color, gradedColor, uGradeStrength);

      // Floor lift guarantee so no shadow region ever approaches near-black
      color = max(color, vec3(0.035, 0.042, 0.065));

      // 3. Light Cinematic Vignette
      vec2 centeredUv = vUv - 0.5;
      float distSq = dot(centeredUv, centeredUv);
      float vignette = 1.0 - smoothstep(0.18, 0.58, distSq) * uVignetteIntensity;
      color *= vignette;

      gl_FragColor = vec4(color, texel.a);
    }
  `,
}

// Valley mist layer altitudes and scales for layered atmospheric haze
const VALLEY_MIST_LAYERS = [
  { y: 4, scale: 620, opacityFactor: 1.0 },
  { y: 16, scale: 560, opacityFactor: 0.78 },
  { y: 32, scale: 500, opacityFactor: 0.55 },
  { y: 52, scale: 440, opacityFactor: 0.35 },
]

export const EnvironmentManager: React.FC = () => {
  const { scene, camera, gl, size } = useThree()
  const sunLightRef = useRef<THREE.DirectionalLight>(null)

  const currentStage = useWorldStore((s) => s.currentStage)
  const playerPosition = useWorldStore((s) => s.playerPosition)

  // Compute dawn sun vector (25° above the horizon) and opposite cool-blue shadow fill vector
  const dawnSunPos = useMemo(() => {
    return getSunVector(ATMOSPHERE_SETTINGS.sunElevation, ATMOSPHERE_SETTINGS.sunAzimuth)
  }, [])

  const shadowFillPos = useMemo(() => {
    return getSunVector(35, (ATMOSPHERE_SETTINGS.sunAzimuth + 180) % 360)
  }, [])

  // Soft radial mist texture for valley haze layers
  const valleyMistTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 64)
      grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)')
      grad.addColorStop(0.45, 'rgba(245, 232, 255, 0.65)')
      grad.addColorStop(0.8, 'rgba(225, 210, 242, 0.22)')
      grad.addColorStop(1, 'rgba(225, 210, 242, 0.0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 128, 128)
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [])

  // Configure ACES Filmic tone mapping, sRGB color space, and layered atmospheric fog
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = ATMOSPHERE_SETTINGS.exposure
    gl.outputColorSpace = THREE.SRGBColorSpace

    // Distance fog scaled by fogDensity so distant ridges fade softly toward pale pink-blue
    const densityScale = 0.0022 / Math.max(0.0004, ATMOSPHERE_SETTINGS.fogDensity)
    scene.fog = new THREE.Fog(
      ATMOSPHERE_SETTINGS.fogColor,
      ATMOSPHERE_SETTINGS.fogNear * densityScale,
      ATMOSPHERE_SETTINGS.fogFar * densityScale
    )
  }, [gl, scene])

  // Set up postprocessing pipeline (RenderPass -> UnrealBloomPass -> CinematicDawnGradingPass -> OutputPass)
  const composerRef = useRef<EffectComposer | null>(null)
  const bloomPassRef = useRef<UnrealBloomPass | null>(null)
  const gradingPassRef = useRef<ShaderPass | null>(null)
  const smoothedFpsRef = useRef<number>(60)
  const elapsedWarmupRef = useRef<number>(0)
  const effectScaleRef = useRef<number>(1.0)

  useEffect(() => {
    const pixelRatio = Math.min(gl.getPixelRatio(), 2)
    const width = Math.max(1, Math.floor(size.width * pixelRatio))
    const height = Math.max(1, Math.floor(size.height * pixelRatio))

    const renderTarget = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      samples: 4,
    })

    const composer = new EffectComposer(gl, renderTarget)
    composer.setPixelRatio(pixelRatio)
    composer.setSize(size.width, size.height)

    const renderPass = new RenderPass(scene, camera)
    composer.addPass(renderPass)

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      ATMOSPHERE_SETTINGS.bloomStrength,
      ATMOSPHERE_SETTINGS.bloomRadius,
      ATMOSPHERE_SETTINGS.bloomThreshold
    )
    composer.addPass(bloomPass)

    const gradingPass = new ShaderPass(CinematicDawnGradingShader)
    gradingPass.uniforms.uResolution.value.set(width, height)
    composer.addPass(gradingPass)

    const outputPass = new OutputPass()
    composer.addPass(outputPass)

    composerRef.current = composer
    bloomPassRef.current = bloomPass
    gradingPassRef.current = gradingPass

    return () => {
      composer.dispose()
      renderTarget.dispose()
      composerRef.current = null
      bloomPassRef.current = null
      gradingPassRef.current = null
    }
  }, [gl, scene, camera, size.width, size.height])

  // Snow & Wind particulate buffer around the player
  const particlesRef = useRef<THREE.Points>(null)

  useFrame((_, delta) => {
    // Keep exposure synced with ATMOSPHERE_SETTINGS
    if (gl.toneMappingExposure !== ATMOSPHERE_SETTINGS.exposure) {
      gl.toneMappingExposure = ATMOSPHERE_SETTINGS.exposure
    }

    // Monitor rolling FPS and automatically reduce effects if FPS drops below 55
    const safeDelta = Math.max(0.001, Math.min(delta, 0.2))
    elapsedWarmupRef.current += safeDelta
    if (elapsedWarmupRef.current > 1.5) {
      const instantFps = 1.0 / safeDelta
      smoothedFpsRef.current = smoothedFpsRef.current * 0.92 + instantFps * 0.08

      if (smoothedFpsRef.current < ATMOSPHERE_SETTINGS.minFpsThreshold) {
        effectScaleRef.current = Math.max(0.25, effectScaleRef.current - safeDelta * 0.8)
      } else if (smoothedFpsRef.current > ATMOSPHERE_SETTINGS.minFpsThreshold + 3) {
        effectScaleRef.current = Math.min(1.0, effectScaleRef.current + safeDelta * 0.4)
      }
    }

    const scale = effectScaleRef.current
    if (bloomPassRef.current) {
      // Disable or reduce bloom when FPS drops below threshold
      bloomPassRef.current.enabled = scale > 0.45 && ATMOSPHERE_SETTINGS.bloomStrength > 0.001
      bloomPassRef.current.strength = ATMOSPHERE_SETTINGS.bloomStrength * scale
      bloomPassRef.current.radius = ATMOSPHERE_SETTINGS.bloomRadius
      bloomPassRef.current.threshold = ATMOSPHERE_SETTINGS.bloomThreshold
    }
    if (gradingPassRef.current) {
      // Reduce multi-sample AO if FPS drops below 55
      gradingPassRef.current.uniforms.uAoIntensity.value =
        scale > 0.55 ? ATMOSPHERE_SETTINGS.aoIntensity * scale : 0.0
      gradingPassRef.current.uniforms.uGradeStrength.value = ATMOSPHERE_SETTINGS.gradeStrength
      gradingPassRef.current.uniforms.uVignetteIntensity.value = ATMOSPHERE_SETTINGS.vignetteIntensity
    }

    // Directional dawn sunlight follows the player for crisp, soft high-resolution shadows
    if (sunLightRef.current) {
      const sun = sunLightRef.current
      sun.target.position.set(playerPosition[0], playerPosition[1], playerPosition[2])
      sun.target.updateMatrixWorld()

      sun.position.set(
        playerPosition[0] + dawnSunPos[0],
        playerPosition[1] + dawnSunPos[1],
        playerPosition[2] + dawnSunPos[2]
      )
    }

    // Update snow particulate system
    if (particlesRef.current) {
      const pts = particlesRef.current
      const posAttr = pts.geometry.attributes.position as THREE.BufferAttribute
      const posArray = posAttr.array as Float32Array
      const vels = INITIAL_SNOW_BUFFERS.velocities

      const activeSnow = currentStage.weather.snowIntensity > 0.1
      pts.visible = activeSnow

      if (activeSnow) {
        const windStrength = currentStage.weather.windSpeed * 10.0

        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const idx = i * 3
          posArray[idx + 0] += (vels[idx + 0] - windStrength * 0.35) * safeDelta
          posArray[idx + 1] += vels[idx + 1] * safeDelta
          posArray[idx + 2] += (vels[idx + 2] - windStrength * 0.6) * safeDelta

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

    // Render scene through the cinematic postprocessing composer
    if (composerRef.current) {
      composerRef.current.render(safeDelta)
    }
  }, 1)

  return (
    <group>
      {/* 1. Procedural Atmospheric Dawn Sky (sun 25° above horizon, warm pink-gold glow) */}
      <Sky
        distance={450000}
        sunPosition={dawnSunPos}
        turbidity={ATMOSPHERE_SETTINGS.skyTurbidity}
        rayleigh={ATMOSPHERE_SETTINGS.skyRayleigh}
        mieCoefficient={ATMOSPHERE_SETTINGS.skyMieCoefficient}
        mieDirectionalG={ATMOSPHERE_SETTINGS.skyMieDirectionalG}
      />

      {/* 2. Strong Hemisphere Fill Light (pale pink-blue sky & warm brown ground bounce) */}
      <hemisphereLight
        color={ATMOSPHERE_SETTINGS.hemisphereSkyColor}
        groundColor={ATMOSPHERE_SETTINGS.hemisphereGroundColor}
        intensity={ATMOSPHERE_SETTINGS.fillIntensity}
      />

      {/* Secondary Cool-Blue Sky Fill Light from opposite azimuth so shadows are tinted slightly blue & never near-black */}
      <directionalLight
        position={shadowFillPos}
        color={ATMOSPHERE_SETTINGS.shadowTintColor}
        intensity={ATMOSPHERE_SETTINGS.shadowTintIntensity}
      />

      {/* Base Ambient Lift so deep crevices remain readable */}
      <ambientLight color="#c9daf8" intensity={0.42} />

      {/* 3. Warm Pink-Gold Dawn Sun with Soft, High-Resolution Shadows following the character */}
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

      {/* 4. Layered Valley Mist Planes for gentle pale pink-blue mist in the valleys */}
      <group position={[0, 0, -140]}>
        {VALLEY_MIST_LAYERS.map((layer) => (
          <mesh
            key={layer.y}
            position={[0, layer.y, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow={false}
          >
            <planeGeometry args={[layer.scale, layer.scale]} />
            <meshBasicMaterial
              map={valleyMistTexture}
              color={ATMOSPHERE_SETTINGS.valleyMistColor}
              transparent
              opacity={ATMOSPHERE_SETTINGS.valleyMistOpacity * layer.opacityFactor}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* Snow particulate system */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[INITIAL_SNOW_BUFFERS.positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.14}
          color="#fff5fa"
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}
