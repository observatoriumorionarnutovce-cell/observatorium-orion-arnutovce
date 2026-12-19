import * as THREE from 'three';

const GLSL_NOISE3_HELPERS = /* glsl */ `
  float hash3u(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3u(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3u(i + vec3(0,0,0)), hash3u(i + vec3(1,0,0)), f.x),
          mix(hash3u(i + vec3(0,1,0)), hash3u(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3u(i + vec3(0,0,1)), hash3u(i + vec3(1,0,1)), f.x),
          mix(hash3u(i + vec3(0,1,1)), hash3u(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
`;

/**
 * Dual Rayleigh + Mie atmospheric scattering rim glow shader.
 * Modulates day-side vs twilight terminator glow relative to uSunDir.
 */
export function createAtmosphereRimMaterial(
  colorHex: string | number,
  intensity = 0.85,
  power = 3.2,
  sunDir?: THREE.Vector3,
  mieHex = '#ffedd5'
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uMieColor: { value: new THREE.Color(mieHex) },
      uIntensity: { value: intensity },
      uPower: { value: power },
      uSunDir: { value: sunDir ? sunDir.clone().normalize() : new THREE.Vector3(1, 0.3, 0.6).normalize() },
      uUseSunPhase: { value: sunDir ? 1.0 : 0.0 },
      uCamAltitude: { value: 1.0 },
      uEclipseDim: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vWorldNormal;
      varying vec3 vViewPos;
      varying vec3 vWorldViewDir;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldViewDir = normalize(cameraPosition - worldPos.xyz);
        vec4 mvPos = viewMatrix * worldPos;
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform vec3 uMieColor;
      uniform float uIntensity;
      uniform float uPower;
      uniform vec3 uSunDir;
      uniform float uUseSunPhase;
      uniform float uCamAltitude;
      uniform float uEclipseDim;
      varying vec3 vNormal;
      varying vec3 vWorldNormal;
      varying vec3 vViewPos;
      varying vec3 vWorldViewDir;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float altFactor = mix(1.22, 0.88, clamp(uCamAltitude, 0.0, 1.0));
        float rim = pow(clamp(1.0 - max(0.0, dot(-N, V)), 0.0, 1.0), max(1.6, uPower * altFactor));

        float sunLit = 1.0;
        float mie = 0.0;
        vec3 horizonWarm = vec3(0.0);
        if (uUseSunPhase > 0.5) {
          vec3 sDir = normalize(uSunDir);
          float ndotl = dot(normalize(vWorldNormal), sDir);
          sunLit = smoothstep(-0.3, 0.48, ndotl);
          float twilight = exp(-pow(ndotl * 3.6, 2.0));
          float forward = pow(max(0.0, dot(-normalize(vWorldViewDir), sDir)), 5.5);
          mie = (forward * 0.72 + twilight * 0.48) * rim;
          horizonWarm = vec3(0.95, 0.42, 0.18) * twilight * rim * 0.36;
        }

        vec3 rayleighCol = uColor * (0.26 + 0.74 * sunLit);
        vec3 finalCol = (rayleighCol + uMieColor * mie + horizonWarm) * uIntensity * uEclipseDim;
        float alpha = rim * uIntensity * (0.18 + 0.56 * sunLit + mie * 0.38) * uEclipseDim;
        gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.94));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
}

/**
 * Earth MeshStandardMaterial extended with normal mapping, 3D spherical coastal/terrain
 * micro-detail at close-up zoom, ocean sun-glint Fresnel reflections, night-side city lights,
 * and solar eclipse umbra/penumbra shadow projection from the Moon.
 */
export function createEarthSurfaceMaterial(opts: {
  colorMap: THREE.Texture;
  normalMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
  bumpMap?: THREE.Texture;
  nightLightsMap?: THREE.Texture;
  sunDir: THREE.Vector3;
  enableShadows?: boolean;
}): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: opts.colorMap,
    normalMap: opts.normalMap,
    normalScale: opts.normalMap ? new THREE.Vector2(0.95, 0.95) : undefined,
    roughnessMap: opts.roughnessMap,
    bumpMap: opts.bumpMap,
    bumpScale: 0.028,
    roughness: 0.76,
    metalness: 0.08,
  });

  mat.userData.sunDirUniform = { value: opts.sunDir.clone().normalize() };
  mat.userData.nightMapUniform = { value: opts.nightLightsMap ?? null };
  mat.userData.hasNightMapUniform = { value: opts.nightLightsMap ? 1.0 : 0.0 };
  mat.userData.moonWorldPosUniform = { value: new THREE.Vector3(100, 0, 0) };
  mat.userData.moonRadiusUniform = { value: 0.65 };
  mat.userData.eclipseActiveUniform = { value: opts.enableShadows ? 1.0 : 0.0 };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = mat.userData.sunDirUniform;
    shader.uniforms.uNightMap = mat.userData.nightMapUniform;
    shader.uniforms.uHasNightMap = mat.userData.hasNightMapUniform;
    shader.uniforms.uMoonWorldPos = mat.userData.moonWorldPosUniform;
    shader.uniforms.uMoonRadius = mat.userData.moonRadiusUniform;
    shader.uniforms.uEclipseActive = mat.userData.eclipseActiveUniform;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vEarthWorldNormal;
         varying vec3 vEarthWorldPos;
         varying vec3 vEarthLocalPos;
         varying vec2 vEarthUv;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vEarthWorldNormal = normalize(mat3(modelMatrix) * normal);
         vEarthWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
         vEarthLocalPos = normalize(position);
         vEarthUv = uv;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         ${GLSL_NOISE3_HELPERS}
         uniform vec3 uSunDir;
         uniform sampler2D uNightMap;
         uniform float uHasNightMap;
         uniform vec3 uMoonWorldPos;
         uniform float uMoonRadius;
         uniform float uEclipseActive;
         varying vec3 vEarthWorldNormal;
         varying vec3 vEarthWorldPos;
         varying vec3 vEarthLocalPos;
         varying vec2 vEarthUv;`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
         float microE = noise3u(vEarthLocalPos * 64.0) * 0.55 + noise3u(vEarthLocalPos * 140.0) * 0.45;
         diffuseColor.rgb *= (0.93 + microE * 0.14);`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         if (uHasNightMap > 0.5) {
           float dayFactor = dot(normalize(vEarthWorldNormal), normalize(uSunDir));
           float nightMask = 1.0 - smoothstep(-0.22, 0.1, dayFactor);
           vec3 cityGlow = texture2D(uNightMap, vEarthUv).rgb;
           totalEmissiveRadiance += cityGlow * nightMask * 1.55;
         }`
      )
      .replace(
        '#include <opaque_fragment>',
        `vec3 eN = normalize(vEarthWorldNormal);
         vec3 eS = normalize(uSunDir);
         vec3 eV = normalize(cameraPosition - vEarthWorldPos);
         float eDay = max(0.0, dot(eN, eS));
         // Ocean sunglint boost (identifies smooth water pixels by blue dominance) & polar ice sheen
         float waterMask = smoothstep(0.06, 0.24, diffuseColor.b - diffuseColor.r);
         vec3 halfVec = normalize(eS + eV);
         float specGlint = pow(max(0.0, dot(eN, halfVec)), 52.0) * waterMask * smoothstep(0.0, 0.35, eDay);
         float iceSheen = smoothstep(0.75, 0.92, abs(vEarthLocalPos.y)) * pow(1.0 - max(0.0, dot(eN, eV)), 2.5) * eDay;
         outgoingLight += vec3(1.0, 0.95, 0.85) * specGlint * 0.58 + vec3(0.78, 0.9, 1.0) * iceSheen * 0.14;
         if (uEclipseActive > 0.5) {
           vec3 toFrag = vEarthWorldPos - uMoonWorldPos;
           float proj = dot(toFrag, -eS);
           if (proj > 0.0) {
             float perpDist = length(toFrag + eS * proj);
             float penumbra = smoothstep(uMoonRadius * 0.55, uMoonRadius * 1.35, perpDist);
             outgoingLight *= mix(0.2, 1.0, penumbra);
           }
         }
         #include <opaque_fragment>`
      );
  };
  mat.customProgramCacheKey = () => 'earth-photoreal-v4';

  return mat;
}

/**
 * Earth cloud shell shader with sunlit albedo, warm terminator twilight tint,
 * and dark night-side clouds so city lights glow clearly below.
 */
export function createEarthCloudMaterial(opts: {
  cloudsMap: THREE.Texture;
  sunDir: THREE.Vector3;
}): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: opts.cloudsMap,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    roughness: 0.92,
    metalness: 0.0,
  });

  mat.userData.uSunDir = { value: opts.sunDir.clone().normalize() };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = mat.userData.uSunDir;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vCloudWorldNormal;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vCloudWorldNormal = normalize(mat3(modelMatrix) * normal);`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform vec3 uSunDir;
         varying vec3 vCloudWorldNormal;`
      )
      .replace(
        '#include <opaque_fragment>',
        `float ndotlC = dot(normalize(vCloudWorldNormal), normalize(uSunDir));
         float dayTerm = smoothstep(-0.2, 0.25, ndotlC);
         float sunsetBand = exp(-pow(ndotlC * 5.2, 2.0));
         vec3 cloudTint = mix(vec3(0.08, 0.1, 0.16), vec3(1.0, 0.99, 0.97), dayTerm);
         cloudTint += vec3(0.95, 0.42, 0.16) * sunsetBand * 0.35;
         outgoingLight *= cloudTint;
         #include <opaque_fragment>`
      );
  };
  mat.customProgramCacheKey = () => 'earth-clouds-terminator-v1';
  return mat;
}

/**
 * Adds 3D spherical fractal micro-detail onto rocky/icy bodies (Mercury, Moon,
 * Europa, Enceladus, Ganymede, Callisto) so close-up zoom stays crisp.
 */
export function createRockyMicroDetailMaterial(opts: {
  colorMap: THREE.Texture;
  normalMap?: THREE.Texture;
  bumpMap?: THREE.Texture;
  bumpScale?: number;
  roughness?: number;
  metalness?: number;
  emissiveHex?: string;
  emissiveIntensity?: number;
  microContrast?: number;
}): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: opts.colorMap,
    normalMap: opts.normalMap,
    normalScale: opts.normalMap ? new THREE.Vector2(1.05, 1.05) : undefined,
    bumpMap: opts.bumpMap,
    bumpScale: opts.bumpScale ?? 0.032,
    roughness: opts.roughness ?? 0.86,
    metalness: opts.metalness ?? 0.05,
    emissive: opts.emissiveHex ? new THREE.Color(opts.emissiveHex) : new THREE.Color('#000000'),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });

  const contrast = opts.microContrast ?? 0.16;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vMicroLocalPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vMicroLocalPos = normalize(position);`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         ${GLSL_NOISE3_HELPERS}
         varying vec3 vMicroLocalPos;`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
         float regolith = noise3u(vMicroLocalPos * 58.0) * 0.6 + noise3u(vMicroLocalPos * 145.0) * 0.4;
         diffuseColor.rgb *= (1.0 - ${contrast.toFixed(2)} * 0.5 + regolith * ${contrast.toFixed(2)});`
      );
  };
  mat.customProgramCacheKey = () => `rocky-micro-detail-${contrast.toFixed(2)}`;
  return mat;
}

/**
 * Mars PBR surface material with normal map relief, subtle height displacement
 * on high-detail meshes, and close-up basalt/dust micro-grain.
 */
export function createMarsSurfaceMaterial(opts: {
  colorMap: THREE.Texture;
  normalMap?: THREE.Texture;
  bumpMap?: THREE.Texture;
  enableDisplacement?: boolean;
}): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: opts.colorMap,
    ...(opts.normalMap
      ? { normalMap: opts.normalMap, normalScale: new THREE.Vector2(1.18, 1.18) }
      : {}),
    ...(opts.bumpMap ? { bumpMap: opts.bumpMap, bumpScale: 0.036 } : {}),
    ...(opts.enableDisplacement && opts.bumpMap
      ? {
          displacementMap: opts.bumpMap,
          displacementScale: 0.03,
          displacementBias: -0.012,
        }
      : {}),
    roughness: 0.89,
    metalness: 0.04,
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vMarsLocalPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vMarsLocalPos = normalize(position);`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vMarsWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
         vMarsWorldNormal = normalize(mat3(modelMatrix) * normal);`
      );
    shader.vertexShader = shader.vertexShader.replace(
      'varying vec3 vMarsLocalPos;',
      `varying vec3 vMarsLocalPos;
       varying vec3 vMarsWorldPos;
       varying vec3 vMarsWorldNormal;`
    );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         ${GLSL_NOISE3_HELPERS}
         varying vec3 vMarsLocalPos;
         varying vec3 vMarsWorldPos;
         varying vec3 vMarsWorldNormal;`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
         float dustGrain = noise3u(vMarsLocalPos * 72.0) * 0.65 + noise3u(vMarsLocalPos * 160.0) * 0.35;
         diffuseColor.rgb *= (0.91 + dustGrain * 0.18);`
      )
      .replace(
        '#include <opaque_fragment>',
        `vec3 mN = normalize(vMarsWorldNormal);
         vec3 mV = normalize(cameraPosition - vMarsWorldPos);
         float dustLimb = pow(1.0 - max(0.0, dot(mN, mV)), 3.2) * 0.16;
         outgoingLight += vec3(0.88, 0.44, 0.24) * dustLimb;
         #include <opaque_fragment>`
      );
  };
  mat.customProgramCacheKey = () => 'mars-micro-detail-v3';
  return mat;
}

/**
 * Animated Jupiter Cloud Bands Shader: differential zonal jet shear across latitude
 * bands + turbulent eddy modulation around storms while keeping illumination crisp.
 */
export function createJupiterBandsShaderMaterial(opts: {
  colorMap: THREE.Texture;
}): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: opts.colorMap,
    roughness: 0.76,
    metalness: 0.04,
  });

  mat.userData.uTime = { value: 0 };
  mat.userData.uBandsMap = { value: opts.colorMap };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = mat.userData.uTime;
    shader.uniforms.uBandsMap = mat.userData.uBandsMap;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec2 vJupUv;
         varying vec3 vJupLocalPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vJupUv = uv;
         vJupLocalPos = normalize(position);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         ${GLSL_NOISE3_HELPERS}
         uniform float uTime;
         uniform sampler2D uBandsMap;
         varying vec2 vJupUv;
         varying vec3 vJupLocalPos;`
      )
      .replace(
        '#include <map_fragment>',
        `vec2 shearUv = vJupUv;
         float jetWave = sin(vJupUv.y * 30.0) * 0.009 + sin(vJupUv.y * 62.0) * 0.0038 + cos(vJupUv.y * 94.0) * 0.0016;
         float eddy = (noise3u(vJupLocalPos * 26.0 + vec3(uTime * 0.08, 0.0, 0.0)) - 0.5) * 0.008;
         shearUv.x = fract(shearUv.x + uTime * (0.0038 + jetWave) + eddy);
         shearUv.y = clamp(shearUv.y + eddy * 0.45, 0.002, 0.998);
         vec4 sampledJup = texture2D(uBandsMap, shearUv);
         float microCloud = noise3u(vJupLocalPos * 68.0 + vec3(uTime * 0.14, 0.0, 0.0));
         float fineCurl = noise3u(vJupLocalPos * 112.0 - vec3(uTime * 0.1, 0.0, 0.0));
         diffuseColor *= sampledJup;
         diffuseColor.rgb *= (0.92 + microCloud * 0.1 + fineCurl * 0.06);`
      );
  };
  mat.customProgramCacheKey = () => 'jupiter-zonal-shear-v4';

  return mat;
}

/**
 * Dynamic atmospheric gas/haze surface shader for Venus, Uranus, Neptune, and Titan:
 * gentle super-rotating cloud drift, subtle 3D turbulence, and velvety limb scattering.
 */
export function createGasAtmosphereSurfaceMaterial(opts: {
  colorMap: THREE.Texture;
  roughness?: number;
  driftSpeed?: number;
  microContrast?: number;
}): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: opts.colorMap,
    roughness: opts.roughness ?? 0.72,
    metalness: 0.04,
  });
  const drift = opts.driftSpeed ?? 0.0024;
  const contrast = opts.microContrast ?? 0.1;
  mat.userData.uTime = { value: 0 };
  mat.userData.uGasMap = { value: opts.colorMap };
  mat.userData.uBandsMap = mat.userData.uGasMap; // compatible with progressive upgrade hook

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = mat.userData.uTime;
    shader.uniforms.uGasMap = mat.userData.uGasMap;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec2 vGasUv;
         varying vec3 vGasLocalPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vGasUv = uv;
         vGasLocalPos = normalize(position);`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         ${GLSL_NOISE3_HELPERS}
         uniform float uTime;
         uniform sampler2D uGasMap;
         varying vec2 vGasUv;
         varying vec3 vGasLocalPos;`
      )
      .replace(
        '#include <map_fragment>',
        `vec2 gUv = vGasUv;
         gUv.x = fract(gUv.x + uTime * ${drift.toFixed(4)} * (0.7 + 0.6 * cos((vGasUv.y - 0.5) * 3.14159)));
         vec4 gCol = texture2D(uGasMap, gUv);
         float haze = noise3u(vGasLocalPos * 42.0 + vec3(uTime * 0.06, 0.0, 0.0));
         diffuseColor *= gCol;
         diffuseColor.rgb *= (${(1 - contrast * 0.5).toFixed(2)} + haze * ${contrast.toFixed(2)});`
      );
  };
  mat.customProgramCacheKey = () => `gas-atmo-surface-${drift.toFixed(4)}-${contrast.toFixed(2)}`;
  return mat;
}

/**
 * Saturn sphere PBR material with analytical shadow cast by Saturn's tilted rings
 * (including Cassini Division bright gap and semi-transparent C-ring transmission).
 */
export function createSaturnSurfaceShadowShader(opts: {
  colorMap: THREE.Texture;
  sunDir: THREE.Vector3;
  saturnCenter: THREE.Vector3;
  ringNormal: THREE.Vector3;
  ringInnerR: number;
  ringOuterR: number;
  enableShadows: boolean;
}): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: opts.colorMap,
    roughness: 0.8,
    metalness: 0.04,
  });

  mat.userData.uSunDir = { value: opts.sunDir.clone().normalize() };
  mat.userData.uSaturnCenter = { value: opts.saturnCenter.clone() };
  mat.userData.uRingNormal = { value: opts.ringNormal.clone().normalize() };
  mat.userData.uRingInnerR = { value: opts.ringInnerR };
  mat.userData.uRingOuterR = { value: opts.ringOuterR };
  mat.userData.uShadowsEnabled = { value: opts.enableShadows ? 1.0 : 0.0 };
  mat.userData.uMoonWorldPos = { value: new THREE.Vector3(1000, 0, 0) };
  mat.userData.uMoonRadius = { value: 0.27 };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = mat.userData.uSunDir;
    shader.uniforms.uSaturnCenter = mat.userData.uSaturnCenter;
    shader.uniforms.uRingNormal = mat.userData.uRingNormal;
    shader.uniforms.uRingInnerR = mat.userData.uRingInnerR;
    shader.uniforms.uRingOuterR = mat.userData.uRingOuterR;
    shader.uniforms.uShadowsEnabled = mat.userData.uShadowsEnabled;
    shader.uniforms.uMoonWorldPos = mat.userData.uMoonWorldPos;
    shader.uniforms.uMoonRadius = mat.userData.uMoonRadius;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vSatWorldPos;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vSatWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform vec3 uSunDir;
         uniform vec3 uSaturnCenter;
         uniform vec3 uRingNormal;
         uniform float uRingInnerR;
         uniform float uRingOuterR;
         uniform float uShadowsEnabled;
         uniform vec3 uMoonWorldPos;
         uniform float uMoonRadius;
         varying vec3 vSatWorldPos;`
      )
      .replace(
        '#include <opaque_fragment>',
        `if (uShadowsEnabled > 0.5) {
           vec3 sDir = normalize(uSunDir);
           vec3 rNorm = normalize(uRingNormal);
           float denom = dot(sDir, rNorm);
           if (abs(denom) > 0.001) {
             float tHit = dot(uSaturnCenter - vSatWorldPos, rNorm) / denom;
             if (tHit > 0.0) {
               vec3 hitPos = vSatWorldPos + sDir * tHit;
               float dist = length(hitPos - uSaturnCenter);
               if (dist >= uRingInnerR && dist <= uRingOuterR) {
                 float rNormDist = (dist - uRingInnerR) / max(0.001, uRingOuterR - uRingInnerR);
                 float cassiniLight = smoothstep(0.49, 0.525, rNormDist) * (1.0 - smoothstep(0.56, 0.595, rNormDist));
                 float bRingDensity = smoothstep(0.14, 0.25, rNormDist) * (1.0 - smoothstep(0.86, 0.98, rNormDist));
                 float shadowFactor = mix(1.0, 0.34, clamp(bRingDensity * (1.0 - cassiniLight * 0.88), 0.0, 1.0));
                 outgoingLight *= shadowFactor;
               }
             }
           }
           // Moon (e.g. Titan) eclipse shadow cast onto Saturn's cloud tops
           vec3 fromMoon = vSatWorldPos - uMoonWorldPos;
           float mProj = dot(fromMoon, -sDir);
           if (mProj > 0.0 && mProj < 12.0) {
             float mPerp = length(fromMoon + sDir * mProj);
             float mPenumbra = smoothstep(uMoonRadius * 0.72, uMoonRadius * 1.45, mPerp);
             outgoingLight *= mix(0.26, 1.0, mPenumbra);
           }
         }
         #include <opaque_fragment>`
      );
  };
  mat.customProgramCacheKey = () => 'saturn-ring-and-moon-shadow-v3';

  return mat;
}

/**
 * Saturn Ring material with fine ringlet diffraction sheen and analytical spherical
 * umbra/penumbra shadow cast by Saturn onto the far side of its ring plane.
 */
export function createSaturnRingShadowShader(opts: {
  ringMap: THREE.Texture;
  sunDir: THREE.Vector3;
  saturnCenter: THREE.Vector3;
  saturnRadius: number;
  enableShadows: boolean;
  opacity?: number;
}): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: opts.ringMap,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: opts.opacity ?? 0.94,
    roughness: 0.68,
    metalness: 0.06,
    depthWrite: false,
  });

  mat.userData.uSunDir = { value: opts.sunDir.clone().normalize() };
  mat.userData.uSaturnCenter = { value: opts.saturnCenter.clone() };
  mat.userData.uSaturnRadius = { value: opts.saturnRadius };
  mat.userData.uShadowsEnabled = { value: opts.enableShadows ? 1.0 : 0.0 };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = mat.userData.uSunDir;
    shader.uniforms.uSaturnCenter = mat.userData.uSaturnCenter;
    shader.uniforms.uSaturnRadius = mat.userData.uSaturnRadius;
    shader.uniforms.uShadowsEnabled = mat.userData.uShadowsEnabled;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vRingWorldPos;
         varying vec2 vRingUv;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vRingWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
         vRingUv = uv;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform vec3 uSunDir;
         uniform vec3 uSaturnCenter;
         uniform float uSaturnRadius;
         uniform float uShadowsEnabled;
         varying vec3 vRingWorldPos;
         varying vec2 vRingUv;`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
         float microRinglet = 0.94 + 0.06 * sin(vRingUv.x * 220.0);
         diffuseColor.rgb *= microRinglet;`
      )
      .replace(
        '#include <opaque_fragment>',
        `vec3 sDirR = normalize(uSunDir);
         vec3 rView = normalize(cameraPosition - vRingWorldPos);
         // Cassini opposition surge + translucent backlit forward scattering
         float phase = dot(rView, sDirR);
         float phaseBoost = 1.0 + pow(max(0.0, phase), 4.0) * 0.24 + pow(max(0.0, -phase), 6.0) * 0.34;
         outgoingLight *= phaseBoost;
         if (uShadowsEnabled > 0.5) {
           vec3 toRing = vRingWorldPos - uSaturnCenter;
           float projAlongAntiSun = dot(toRing, -sDirR);
           if (projAlongAntiSun > 0.0) {
             float radialDist = length(toRing + sDirR * projAlongAntiSun);
             float umbraMask = smoothstep(uSaturnRadius * 0.92, uSaturnRadius * 1.06, radialDist);
             outgoingLight *= mix(0.07, 1.0, umbraMask);
           }
         }
         #include <opaque_fragment>`
      );
  };
  mat.customProgramCacheKey = () => 'saturn-planet-shadow-on-rings-v3';

  return mat;
}

/**
 * Lunar surface PBR material with normal map relief, close-up regolith micro-grain,
 * and Earth's umbra/penumbra shadow during lunar eclipses.
 */
export function createMoonPhaseEclipseMaterial(opts: {
  colorMap: THREE.Texture;
  normalMap?: THREE.Texture;
  bumpMap?: THREE.Texture;
  sunDir: THREE.Vector3;
  earthWorldPos: THREE.Vector3;
  earthRadius: number;
  enableShadows?: boolean;
}): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: opts.colorMap,
    normalMap: opts.normalMap,
    normalScale: opts.normalMap ? new THREE.Vector2(1.08, 1.08) : undefined,
    bumpMap: opts.bumpMap,
    bumpScale: 0.042,
    roughness: 0.9,
    metalness: 0.04,
  });

  mat.userData.uSunDir = { value: opts.sunDir.clone().normalize() };
  mat.userData.uEarthWorldPos = { value: opts.earthWorldPos.clone() };
  mat.userData.uEarthRadius = { value: opts.earthRadius };
  mat.userData.uEclipseActive = { value: opts.enableShadows ? 1.0 : 0.0 };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = mat.userData.uSunDir;
    shader.uniforms.uEarthWorldPos = mat.userData.uEarthWorldPos;
    shader.uniforms.uEarthRadius = mat.userData.uEarthRadius;
    shader.uniforms.uEclipseActive = mat.userData.uEclipseActive;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vMoonWorldPos;
         varying vec3 vMoonLocalPos;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vMoonWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
         vMoonLocalPos = normalize(position);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         ${GLSL_NOISE3_HELPERS}
         uniform vec3 uSunDir;
         uniform vec3 uEarthWorldPos;
         uniform float uEarthRadius;
         uniform float uEclipseActive;
         varying vec3 vMoonWorldPos;
         varying vec3 vMoonLocalPos;`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
         float microLunar = noise3u(vMoonLocalPos * 85.0) * 0.6 + noise3u(vMoonLocalPos * 190.0) * 0.4;
         diffuseColor.rgb *= (0.91 + microLunar * 0.18);`
      )
      .replace(
        '#include <opaque_fragment>',
        `if (uEclipseActive > 0.5) {
           vec3 sDir = normalize(uSunDir);
           vec3 fromEarth = vMoonWorldPos - uEarthWorldPos;
           float antiSunProj = dot(fromEarth, -sDir);
           if (antiSunProj > 0.0) {
             float perpDist = length(fromEarth + sDir * antiSunProj);
             float penumbra = smoothstep(uEarthRadius * 0.72, uEarthRadius * 1.18, perpDist);
             vec3 eclipseTint = mix(vec3(0.45, 0.14, 0.07), vec3(1.0), penumbra);
             outgoingLight *= eclipseTint;
           }
         }
         #include <opaque_fragment>`
      );
  };
  mat.customProgramCacheKey = () => 'moon-phase-earth-eclipse-v2';

  return mat;
}

/**
 * Multi-layered Solar Photosphere GLSL Shader: 5-octave plasma convection granulation,
 * supergranule bright network boundaries, umbra/penumbra sunspots, and Eddington limb darkening.
 */
export function createSolarPhotosphereMaterial(
  baseHex = '#f59e0b',
  hotHex = '#fff7d6',
  spotHex = '#6b2708'
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color(baseHex) },
      uHotColor: { value: new THREE.Color(hotHex) },
      uSpotColor: { value: new THREE.Color(spotHex) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vPos;
      varying vec3 vViewPos;
      void main() {
        vPos = normalize(position);
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uHotColor;
      uniform vec3 uSpotColor;
      varying vec3 vNormal;
      varying vec3 vPos;
      varying vec3 vViewPos;

      ${GLSL_NOISE3_HELPERS}

      float fbm5(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 5; i++) {
          v += a * noise3u(p);
          p = p * 2.09 + vec3(0.14 * uTime, -0.09 * uTime, 0.07 * uTime);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        float t = uTime * 0.16;
        float gran = fbm5(vPos * 10.5 + vec3(t, -t * 0.6, t * 0.4));
        float superGran = 1.0 - abs(noise3u(vPos * 6.5 + vec3(t * 0.3, 0.0, -t * 0.25)) * 2.0 - 1.0);
        float fineCells = noise3u(vPos * 38.0 + vec3(-t * 1.5, t * 1.1, 0.0));
        float spots = fbm5(vPos * 3.8 + vec3(-t * 0.2, t * 0.12, 0.0));

        float plasma = clamp(gran * 0.62 + fineCells * 0.24 + pow(superGran, 3.0) * 0.22, 0.0, 1.0);
        vec3 col = mix(uBaseColor, uHotColor, smoothstep(0.42, 0.88, plasma));

        // Active magnetic sunspots with dark umbra + orange penumbra ring
        float latBand = 1.0 - smoothstep(0.14, 0.64, abs(vPos.y));
        float penumbra = smoothstep(0.62, 0.69, spots) * latBand;
        float umbra = smoothstep(0.71, 0.78, spots) * latBand;
        col = mix(col, uBaseColor * 0.72, penumbra * 0.65);
        col = mix(col, uSpotColor, umbra * 0.9);

        // Bright faculae plages flanking sunspots
        float faculae = clamp((penumbra - umbra) * 1.6, 0.0, 1.0);
        col += uHotColor * faculae * 0.18;

        // Eddington limb darkening preserving crisp convective relief
        float ndotv = clamp(dot(normalize(vNormal), normalize(vViewPos)), 0.0, 1.0);
        float limb = pow(ndotv, 0.54);
        col *= (0.42 + 0.72 * limb);

        gl_FragColor = vec4(col * 1.08, 1.0);
      }
    `,
  });
}

/**
 * H-alpha Chromosphere Rim & Spicule Plasma Shell surrounding the Sun.
 */
export function createSolarChromosphereMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vPos;
      varying vec3 vViewPos;
      void main() {
        vPos = normalize(position);
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vPos;
      varying vec3 vViewPos;
      ${GLSL_NOISE3_HELPERS}
      void main() {
        float rim = pow(clamp(1.0 - max(0.0, dot(-normalize(vNormal), normalize(vViewPos))), 0.0, 1.0), 3.6);
        float spicule = noise3u(vPos * 24.0 + vec3(uTime * 0.4, -uTime * 0.3, 0.0));
        vec3 hAlphaCol = mix(vec3(0.95, 0.28, 0.08), vec3(1.0, 0.72, 0.32), spicule);
        gl_FragColor = vec4(hAlphaCol * rim * 1.35, rim * (0.55 + spicule * 0.35));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
}

/**
 * Animated Solar Prominence Plasma Loop Shader flowing along coronal magnetic arcs.
 */
export function createSolarProminenceMaterial(colorHex = '#ff6b2b'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float arcEnv = sin(vUv.x * 3.14159265);
        float stream = 0.55 + 0.45 * sin(vUv.x * 18.0 - uTime * 2.8);
        float alpha = clamp(arcEnv * stream * 0.85, 0.0, 0.9);
        gl_FragColor = vec4(uColor * (0.9 + 0.6 * stream), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Volumetric FBM-perturbed Gas & Dust Cloud Shader for 3D Nebulae & Galaxy Dust Lanes.
 * Renders soft multi-lobed organic cloud puffs with internal turbulence rather than flat disks.
 */
export function createVolumetricNebulaCloudMaterial(opts: {
  baseSize?: number;
  opacity?: number;
  additive?: boolean;
}): THREE.ShaderMaterial {
  const additive = opts.additive ?? true;
  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseSize: { value: opts.baseSize ?? 34.0 },
      uOpacity: { value: opts.opacity ?? 0.55 },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vSeed;
      uniform float uBaseSize;
      void main() {
        vColor = aColor;
        vSeed = fract(sin(dot(position, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp((uBaseSize * aSize) / max(1.0, -mvPos.z), 2.0, 88.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vSeed;
      uniform float uOpacity;
      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float r = length(c) * 2.0;
        if (r > 1.0) discard;
        float ang = atan(c.y, c.x) + vSeed * 6.283185;
        float lobe = 0.82 + 0.18 * sin(ang * 3.0 + r * 4.5) * cos(ang * 2.0 - vSeed * 5.0);
        float falloff = exp(-r * r * 3.2) * lobe;
        float alpha = clamp(falloff * uOpacity, 0.0, 0.92);
        gl_FragColor = vec4(vColor * (0.95 + 0.35 * falloff), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

/**
 * Relativistic Gravitational Lensing & Curved Einstein Ring Halo for Black Holes.
 */
export function createBlackHoleLensingMaterial(
  photonHex = '#ffe7ba',
  edgeHex = '#ea580c'
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPhotonColor: { value: new THREE.Color(photonHex) },
      uEdgeColor: { value: new THREE.Color(edgeHex) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vLocalDir;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vLocalDir = normalize(position);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uPhotonColor;
      uniform vec3 uEdgeColor;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vLocalDir;
      void main() {
        float ndotv = abs(dot(normalize(vNormal), normalize(vViewPos)));
        float primaryRing = exp(-pow((ndotv - 0.16) * 10.5, 2.0));
        float secondaryPhotonRing = exp(-pow((ndotv - 0.075) * 28.0, 2.0)) * 0.9;
        float lensingHalo = pow(max(0.0, 1.0 - ndotv), 4.0) * 0.28;
        float azim = atan(vLocalDir.y, vLocalDir.x);
        float doppler = sin(azim + uTime * 0.42);
        vec3 shiftTint = mix(uEdgeColor, vec3(0.72, 0.86, 1.0), clamp(doppler * 0.5 + 0.35, 0.0, 1.0));
        vec3 col = mix(shiftTint, uPhotonColor, clamp(primaryRing + secondaryPhotonRing, 0.0, 1.0));
        col *= (0.76 + 0.54 * (doppler * 0.5 + 0.5));
        float alpha = clamp(primaryRing * 0.92 + secondaryPhotonRing * 0.8 + lensingHalo, 0.0, 0.96);
        gl_FragColor = vec4(col * 1.48, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
}

/**
 * Relativistic Black Hole Accretion Disk Shader with differential Keplerian shear
 * and Doppler-beamed approaching plasma side.
 */
export function createAccretionDiskMaterial(
  innerColor = '#fff2d6',
  midColor = '#f97316',
  outerColor = '#991b1b'
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uInnerColor: { value: new THREE.Color(innerColor) },
      uMidColor: { value: new THREE.Color(midColor) },
      uOuterColor: { value: new THREE.Color(outerColor) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vLocalPos;
      void main() {
        vUv = uv;
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uInnerColor;
      uniform vec3 uMidColor;
      uniform vec3 uOuterColor;
      varying vec2 vUv;
      varying vec3 vLocalPos;

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float r = length(vLocalPos.xy);
        float angle = atan(vLocalPos.y, vLocalPos.x);

        float normR = clamp((r - 1.25) / 2.25, 0.0, 1.0);
        float swirl = angle + uTime * (1.8 / (0.35 + normR * 1.4));
        float streaks = noise2(vec2(normR * 12.0, swirl * 2.5));
        float fine = noise2(vec2(normR * 28.0 - uTime * 0.4, swirl * 5.0));

        float density = smoothstep(0.0, 0.14, normR) * (1.0 - smoothstep(0.55, 1.0, normR));
        density *= (0.52 + streaks * 0.45 + fine * 0.28);

        float dopplerPhase = sin(angle + 0.52);
        float dopplerBeam = pow(0.75 + 0.45 * dopplerPhase, 1.8);
        float iscoGlow = exp(-pow(normR * 7.5, 2.0)) * 0.55;
        vec3 col = mix(uInnerColor, uMidColor, smoothstep(0.05, 0.4, normR));
        col = mix(col, uOuterColor, smoothstep(0.4, 0.92, normR));
        // Relativistic blue/white approaching shift vs warmer amber receding shift
        vec3 tempShift = mix(vec3(1.08, 0.78, 0.62), vec3(0.86, 0.94, 1.15), clamp(dopplerPhase * 0.5 + 0.5, 0.0, 1.0));
        col = (col * tempShift + vec3(0.95, 0.97, 1.0) * iscoGlow) * dopplerBeam * (1.35 - normR * 0.42);

        gl_FragColor = vec4(col, clamp(density * 1.18 + iscoGlow * 0.4, 0.0, 0.96));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Custom GLSL point-cloud shader for Galaxies, Globular Clusters, and Starfields
 * with Gaussian falloff and subtle 4-point optical diffraction spikes on bright stars.
 */
export function createDeepSkyPointShaderMaterial(opts: {
  baseSize?: number;
  opacity?: number;
  additive?: boolean;
  enableSpikes?: boolean;
}): THREE.ShaderMaterial {
  const additive = opts.additive ?? true;
  const spikes = opts.enableSpikes ? 1.0 : 0.0;
  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseSize: { value: opts.baseSize ?? 16.0 },
      uOpacity: { value: opts.opacity ?? 0.85 },
      uSpikes: { value: spikes },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vSize;
      uniform float uBaseSize;
      void main() {
        vColor = aColor;
        vSize = aSize;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp((uBaseSize * aSize) / max(1.0, -mvPos.z), 1.5, 48.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vSize;
      uniform float uOpacity;
      uniform float uSpikes;
      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float d = length(c) * 2.0;
        if (d > 1.0) discard;
        float core = exp(-d * d * 4.2);
        float halo = pow(max(0.0, 1.0 - d), 2.4) * 0.62;
        float spike = 0.0;
        if (uSpikes > 0.5 && vSize > 1.25) {
          float sx = exp(-abs(c.y) * 26.0) * (1.0 - abs(c.x) * 2.0);
          float sy = exp(-abs(c.x) * 26.0) * (1.0 - abs(c.y) * 2.0);
          spike = max(0.0, sx + sy) * 0.42;
        }
        float alpha = clamp((core + halo + spike) * uOpacity, 0.0, 1.0);
        gl_FragColor = vec4(vColor * (1.0 + core * 0.48), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

/**
 * Unified Phase 5 Cinematic Optical Grading ShaderPass:
 * combines micro-contrast, toggleable radial chromatic aberration, subtle screen-space
 * solar lens flare halo, and balanced optical vignette in a single GPU pass.
 */
export const CinematicGradingShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignetteStrength: { value: 0.22 },
    uChromaticAberration: { value: 0.0 },
    uLensFlareStrength: { value: 0.0 },
    uSunScreenPos: { value: new THREE.Vector2(0.5, 0.5) },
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
    uniform float uVignetteStrength;
    uniform float uChromaticAberration;
    uniform float uLensFlareStrength;
    uniform vec2 uSunScreenPos;
    varying vec2 vUv;
    void main() {
      vec2 centered = vUv - vec2(0.5);
      float dist = length(centered);

      vec3 col;
      float alpha = 1.0;
      if (uChromaticAberration > 0.0001) {
        vec2 offset = centered * uChromaticAberration * dist;
        float r = texture2D(tDiffuse, clamp(vUv - offset, 0.001, 0.999)).r;
        vec4 gSample = texture2D(tDiffuse, vUv);
        float b = texture2D(tDiffuse, clamp(vUv + offset, 0.001, 0.999)).b;
        col = vec3(r, gSample.g, b);
        alpha = gSample.a;
      } else {
        vec4 tex = texture2D(tDiffuse, vUv);
        col = tex.rgb;
        alpha = tex.a;
      }

      // Gentle filmic micro-contrast preserving deep space shadow detail
      col = mix(col, smoothstep(0.0, 1.0, col), 0.14);

      // Subtle screen-space solar lens halo & ghost when enabled and Sun is on-screen
      if (uLensFlareStrength > 0.001) {
        vec2 sunDelta = vUv - uSunScreenPos;
        float sunDist = length(sunDelta);
        float halo = exp(-sunDist * 7.5) * 0.28;
        vec2 ghostPos = vec2(1.0) - uSunScreenPos;
        float ghostDist = length(vUv - ghostPos);
        float ghost = exp(-ghostDist * 14.0) * 0.12;
        col += vec3(1.0, 0.88, 0.68) * halo * uLensFlareStrength;
        col += vec3(0.45, 0.72, 1.0) * ghost * uLensFlareStrength;
      }

      float vignette = 1.0 - smoothstep(0.38, 0.85, dist) * uVignetteStrength;
      col *= vignette;
      gl_FragColor = vec4(col, alpha);
    }
  `,
};

/**
 * Polar Aurorae Oval Shader for Earth, Jupiter, and Saturn magnetic poles:
 * renders shimmering multi-curtain oval ribbons around 65–78° geomagnetic latitude.
 */
export function createPolarAuroraMaterial(
  primaryHex = '#34d399',
  secondaryHex = '#a855f7',
  intensity = 0.88
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPrimaryColor: { value: new THREE.Color(primaryHex) },
      uSecondaryColor: { value: new THREE.Color(secondaryHex) },
      uIntensity: { value: intensity },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocalDir;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vLocalDir = normalize(position);
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uPrimaryColor;
      uniform vec3 uSecondaryColor;
      uniform float uIntensity;
      varying vec3 vLocalDir;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      ${GLSL_NOISE3_HELPERS}
      void main() {
        float absY = abs(vLocalDir.y);
        // Oval band concentrated around ~68° - 76° latitude (sin(lat) ~ 0.90 - 0.97)
        float oval = exp(-pow((absY - 0.93) * 26.0, 2.0));
        if (oval < 0.01) discard;
        float lon = atan(vLocalDir.z, vLocalDir.x);
        float curtain = 0.52 + 0.48 * sin(lon * 7.0 + uTime * 0.9 + noise3u(vLocalDir * 6.0) * 3.2);
        float shimmer = noise3u(vec3(cos(lon) * 4.0, absY * 12.0 - uTime * 0.35, sin(lon) * 4.0));
        float ndotv = abs(dot(normalize(vNormal), normalize(vViewPos)));
        float limbBoost = mix(0.65, 1.4, 1.0 - ndotv);
        vec3 col = mix(uPrimaryColor, uSecondaryColor, smoothstep(0.35, 0.85, shimmer));
        float alpha = clamp(oval * curtain * (0.45 + 0.55 * shimmer) * uIntensity * limbBoost, 0.0, 0.9);
        gl_FragColor = vec4(col * 1.35, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

