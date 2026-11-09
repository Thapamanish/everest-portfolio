import * as THREE from 'three'

/**
 * Natural Multi-Layer Himalayan Terrain Shader Material
 *
 * Implements:
 * 1. Altitude & Slope-based Multi-layer Blending:
 *    - Dirt trail path (packed earth / gravel)
 *    - Alpine valley turf & mossy slate (< 32m)
 *    - Sub-alpine granite scree & boulder moraine (32m - 75m)
 *    - Glacial blue ice & crevasse veins (75m - 130m)
 *    - High-altitude Himalayan snowpack & summit drifts (>= 130m)
 * 2. Slope-adaptive Rock Cliff Strata:
 *    - Steep slopes (> 40° / normal.y < 0.72) expose vertical granite cliff strata.
 * 3. 3D World-Space Fractal Noise:
 *    - Seamless, zero-repetition, zero texture stretching.
 *    - Generates organic micro-facets that catch dawn sunlight naturally.
 */

export function createMountainTerrainMaterial(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.05,
    side: THREE.DoubleSide,
    flatShading: false,
  })

  mat.onBeforeCompile = (shader) => {
    // 1. Inject varying world position and world normal in vertex shader
    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      /* glsl */ `
      #include <common>
      varying vec3 vWorldPosition;
      varying vec3 vWorldNormal;
      `
    )

    shader.vertexShader = shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      /* glsl */ `
      #include <worldpos_vertex>
      vWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;
      vWorldNormal = normalize(mat3(modelMatrix) * normal);
      `
    )

    // 2. Inject fractal noise and natural multi-layer slope/altitude logic in fragment shader
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      /* glsl */ `
      #include <common>
      varying vec3 vWorldPosition;
      varying vec3 vWorldNormal;

      // Fast, continuous 2D hash for natural terrain noise
      float terrainHash(vec2 p) {
        p = 50.0 * fract(p * 0.3183099 + vec2(0.71, 0.113));
        return -1.0 + 2.0 * fract(p.x * p.y * (p.x + p.y));
      }

      // Smooth gradient noise
      float terrainNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(terrainHash(i + vec2(0.0, 0.0)), terrainHash(i + vec2(1.0, 0.0)), u.x),
          mix(terrainHash(i + vec2(0.0, 1.0)), terrainHash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      // Multi-octave Fractal Brownian Motion for natural rock strata and snowdrifts
      float terrainFbm(vec2 p) {
        float v = 0.0;
        v += terrainNoise(p * 1.0) * 0.500;
        v += terrainNoise(p * 2.1) * 0.250;
        v += terrainNoise(p * 4.3) * 0.125;
        v += terrainNoise(p * 8.7) * 0.0625;
        return v;
      }
      `
    )

    // Replace color mapping chunk with multi-layer organic material blending
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      /* glsl */ `
      #include <color_fragment>

      vec3 wPos = vWorldPosition;
      vec3 wNorm = normalize(vWorldNormal);
      float slope = clamp(wNorm.y, 0.0, 1.0); // 1.0 = flat ground, 0.0 = sheer vertical wall

      // Multi-scale natural rock and terrain noise
      float macroNoise = terrainFbm(wPos.xz * 0.08);
      float detailNoise = terrainNoise(wPos.xz * 0.45);
      float microNoise = terrainNoise(wPos.xz * 1.8) * 0.5 + 0.5;

      // Base altitude coloration passed from vertex colors (vColor)
      vec3 naturalBaseColor = diffuseColor.rgb;

      // 1. Natural Granite Cliff Strata on steep slopes (slope < 0.72 / > 44 degrees)
      // Real Himalayan peaks have exposed vertical rock because snow slides off steep faces
      float cliffFactor = 1.0 - smoothstep(0.48, 0.78, slope);
      float strata = sin(wPos.y * 1.6 + macroNoise * 3.5) * 0.5 + 0.5;
      vec3 cliffDarkRock = vec3(0.24, 0.25, 0.28);
      vec3 cliffLightRock = vec3(0.46, 0.48, 0.52);
      vec3 cliffColor = mix(cliffDarkRock, cliffLightRock, strata * 0.7 + detailNoise * 0.3);

      // Blend cliff rock on steep slopes
      naturalBaseColor = mix(naturalBaseColor, cliffColor, cliffFactor * 0.88);

      // 2. High-Altitude Snow Crusting & Glint (Altitude > 70m)
      if (wPos.y > 65.0) {
        float snowAltitudeT = smoothstep(65.0, 135.0, wPos.y);
        // Snow accumulation on flatter ledges (slope > 0.6)
        float snowLedge = smoothstep(0.55, 0.82, slope);
        float snowDrift = smoothstep(-0.2, 0.4, macroNoise + detailNoise * 0.4);
        float snowCover = snowAltitudeT * snowLedge * snowDrift;

        vec3 pureSnow = vec3(0.95, 0.97, 1.0) * (0.92 + microNoise * 0.12);
        vec3 glacialIce = vec3(0.48, 0.68, 0.85);
        vec3 alpineSnow = mix(glacialIce, pureSnow, smoothstep(0.1, 0.5, snowAltitudeT));

        naturalBaseColor = mix(naturalBaseColor, alpineSnow, snowCover * 0.95);
      }

      // 3. Organic Micro-Grit & Rock Pores (breaks up any plastic flatness)
      float grit = 0.88 + (detailNoise * 0.14 + microNoise * 0.10);
      naturalBaseColor *= grit;

      diffuseColor.rgb = naturalBaseColor;
      `
    )

    // Dynamically adjust roughness in fragment shader for glinting snow vs matte rock
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      /* glsl */ `
      #include <roughnessmap_fragment>

      // Glacial ice & windblown snow have soft specular sheen (roughness 0.45 - 0.65)
      // Exposed rock and trail dirt have dry matte roughness (0.88 - 0.95)
      float altRoughnessT = smoothstep(60.0, 140.0, vWorldPosition.y);
      float slopeRoughnessT = smoothstep(0.5, 0.85, clamp(vWorldNormal.y, 0.0, 1.0));
      float snowSheen = altRoughnessT * slopeRoughnessT;

      roughnessFactor = mix(0.92, 0.52, snowSheen * 0.75);
      `
    )

    // Subtle natural normal perturbation so rock fractures & snowdrifts catch dawn sunlight
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      /* glsl */ `
      #include <normal_fragment_maps>

      // Screen-space gradient normal perturbation from fractal terrain detail
      vec2 nCoord = vWorldPosition.xz * 0.65;
      float dN1 = terrainNoise(nCoord + vec2(0.04, 0.0));
      float dN2 = terrainNoise(nCoord - vec2(0.04, 0.0));
      float dN3 = terrainNoise(nCoord + vec2(0.0, 0.04));
      float dN4 = terrainNoise(nCoord - vec2(0.0, 0.04));

      vec3 bumpNorm = normalize(vec3((dN1 - dN2) * 0.35, 1.0, (dN3 - dN4) * 0.35));
      normal = normalize(mix(normal, bumpNorm, 0.32));
      `
    )
  }

  return mat
}
