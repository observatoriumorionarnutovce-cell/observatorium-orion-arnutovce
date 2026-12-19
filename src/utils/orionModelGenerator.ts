import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

export const MODEL_LIBRARY_CATEGORIES = [
  'Planéty',
  'Trpasličie planéty',
  'Prirodzené mesiace',
  'Hviezdy',
  'Exoplanéty',
  'Kométy',
  'Asteroidy',
  'Galaxie',
  'Hmloviny',
  'Hviezdokopy',
  'Čierne diery',
  'Zvyšky supernov',
  'Ostatné astronomické objekty',
] as const;

export type ModelLibraryCategory = (typeof MODEL_LIBRARY_CATEGORIES)[number];

export type ModelQualityClassification = 'A' | 'B' | 'C';

export interface ModelGeneratorParams {
  name: string;
  category: ModelLibraryCategory;
  subtype?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  detailLevel: 'low' | 'medium' | 'high';
  scaleFactor: number;
  roughness: number;
  metalness: number;
  emissiveStrength: number;
  oblateness: number; // 0..0.45 flattening along Y
  axialTiltDeg: number;
  hasRings: boolean;
  ringColor: string;
  seed: number;
  generateTextures?: boolean;
}

export interface ParsedGlbDiagnostics {
  valid: boolean;
  error?: string;
  magic?: string;
  gltfVersion?: number;
  declaredLength?: number;
  actualLength: number;
  meshCount: number;
  primitiveCount: number;
  vertexCount: number;
  triangleCount: number;
  materialCount: number;
  textureCount: number;
  nodeCount: number;
  hasBoundingBox: boolean;
  boundsMin?: [number, number, number];
  boundsMax?: [number, number, number];
  maxDimension?: number;
  textureNames: string[];
  estimatedVramBytes: number;
}

export interface GeneratedModelResult {
  glbBuffer: ArrayBuffer;
  stats: ParsedGlbDiagnostics;
  textureNames: string[];
}

function seededRandom(seed: number): () => number {
  let state = (Math.floor(Math.abs(seed)) || 1337) % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function hash3(x: number, y: number, z: number, seed: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed * 0.13) * 43758.5453;
  return n - Math.floor(n);
}

function smoothNoise3D(x: number, y: number, z: number, seed: number): number {
  return (
    0.55 * Math.sin(x * 2.7 + seed * 0.2) * Math.cos(y * 2.3 - seed * 0.1) +
    0.3 * Math.sin((x + z) * 5.3 + seed * 0.5) +
    0.15 * Math.cos((y - z) * 9.7 - seed * 0.3)
  );
}

function detailSegments(level: 'low' | 'medium' | 'high'): { sphereW: number; sphereH: number; ringSeg: number; radial: number } {
  switch (level) {
    case 'low':
      return { sphereW: 20, sphereH: 14, ringSeg: 32, radial: 12 };
    case 'high':
      return { sphereW: 48, sphereH: 32, ringSeg: 64, radial: 24 };
    case 'medium':
    default:
      return { sphereW: 32, sphereH: 22, ringSeg: 48, radial: 18 };
  }
}

function createProceduralSurfaceCanvasTexture(
  primaryHex: string,
  secondaryHex: string,
  accentHex: string,
  seed: number,
  mode: 'surface' | 'bands' | 'nebula' | 'craters'
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const c1 = new THREE.Color(primaryHex);
  const c2 = new THREE.Color(secondaryHex);
  const c3 = new THREE.Color(accentHex);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, `#${c1.getHexString()}`);
  grad.addColorStop(0.5, `#${c2.getHexString()}`);
  grad.addColorStop(1, `#${c1.getHexString()}`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const rand = seededRandom(seed);
  if (mode === 'bands') {
    for (let y = 0; y < size; y += 6) {
      const alpha = 0.08 + rand() * 0.24;
      const col = y % 18 === 0 ? c3 : y % 12 === 0 ? c2 : c1;
      ctx.fillStyle = `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},${alpha.toFixed(2)})`;
      ctx.fillRect(0, y, size, 3 + Math.floor(rand() * 5));
    }
  } else if (mode === 'craters') {
    for (let i = 0; i < 48; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const r = 3 + rand() * 14;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(18, 24, 38, ${(0.12 + rand() * 0.25).toFixed(2)})`;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = `rgba(${Math.round(c3.r * 255)},${Math.round(c3.g * 255)},${Math.round(c3.b * 255)},0.25)`;
      ctx.stroke();
    }
  } else if (mode === 'nebula') {
    for (let i = 0; i < 36; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const r = 16 + rand() * 44;
      const rg = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
      const pick = i % 2 === 0 ? c2 : c3;
      rg.addColorStop(0, `rgba(${Math.round(pick.r * 255)},${Math.round(pick.g * 255)},${Math.round(pick.b * 255)},0.45)`);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 120; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const rx = 8 + rand() * 28;
      const ry = 4 + rand() * 14;
      ctx.fillStyle = `rgba(${Math.round(c3.r * 255)},${Math.round(c3.g * 255)},${Math.round(c3.b * 255)},${(0.06 + rand() * 0.16).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.name = `orion_proc_${mode}_${seed}`;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function applyVertexDisplaceAndColors(
  geometry: THREE.BufferGeometry,
  primaryHex: string,
  secondaryHex: string,
  accentHex: string,
  amplitude: number,
  seed: number,
  cratered = false
): void {
  const pos = geometry.attributes.position;
  if (!pos) return;
  const c1 = new THREE.Color(primaryHex);
  const c2 = new THREE.Color(secondaryHex);
  const c3 = new THREE.Color(accentHex);
  const colors = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const len = Math.hypot(vx, vy, vz) || 1;
    const nx = vx / len;
    const ny = vy / len;
    const nz = vz / len;

    let n = smoothNoise3D(nx * 2.2, ny * 2.2, nz * 2.2, seed);
    if (cratered) {
      const cell = hash3(Math.round(nx * 6), Math.round(ny * 6), Math.round(nz * 6), seed);
      if (cell > 0.72) n -= 0.35;
    }
    const radialScale = 1 + n * amplitude;
    pos.setXYZ(i, vx * radialScale, vy * radialScale, vz * radialScale);

    const latMix = Math.abs(ny);
    const hMix = THREE.MathUtils.clamp((n + 1) * 0.5, 0, 1);
    tmp.copy(c1).lerp(c2, hMix);
    if (latMix > 0.78) {
      tmp.lerp(c3, (latMix - 0.78) * 3.1);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
}

export function buildCategoryGroupForExport(
  params: ModelGeneratorParams
): { group: THREE.Group; disposables: Array<{ dispose: () => void }>; textureNames: string[] } {
  const group = new THREE.Group();
  group.name = params.name || `${params.category}_model`;
  const disposables: Array<{ dispose: () => void }> = [];
  const textureNames: string[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const seg = detailSegments(params.detailLevel || 'medium');
  const scale = THREE.MathUtils.clamp(params.scaleFactor || 1, 0.25, 4);
  const oblate = THREE.MathUtils.clamp(params.oblateness || 0, 0, 0.45);
  const wantTex = params.generateTextures !== false;
  const rand = seededRandom(params.seed || 42);

  const attachProceduralTexture = (
    mat: THREE.MeshStandardMaterial,
    mode: 'surface' | 'bands' | 'nebula' | 'craters'
  ) => {
    if (!wantTex) return;
    const tex = createProceduralSurfaceCanvasTexture(
      params.primaryColor,
      params.secondaryColor,
      params.accentColor,
      params.seed,
      mode
    );
    if (tex) {
      disposables.push(tex);
      textureNames.push(tex.name);
      mat.map = tex;
      mat.color.setHex(0xffffff);
    }
  };

  switch (params.category) {
    case 'Planéty':
    case 'Exoplanéty': {
      const isGas = /gas|plyn|jupiter|saturn|nept|uran|hot/i.test(params.subtype || params.name);
      const coreGeo = trackGeo(new THREE.SphereGeometry(scale, seg.sphereW, seg.sphereH));
      applyVertexDisplaceAndColors(
        coreGeo,
        params.primaryColor,
        params.secondaryColor,
        params.accentColor,
        isGas ? 0.012 : 0.042,
        params.seed,
        !isGas
      );
      const coreMat = trackMat(
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: params.roughness,
          metalness: Math.min(0.25, params.metalness),
          emissive: new THREE.Color(params.accentColor),
          emissiveIntensity: params.emissiveStrength * 0.35,
        })
      );
      attachProceduralTexture(coreMat, isGas ? 'bands' : 'surface');
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.name = 'planetary_core';
      core.scale.set(1, 1 - oblate, 1);
      group.add(core);

      // Atmospheric shell
      const atmoGeo = trackGeo(new THREE.SphereGeometry(scale * 1.045, seg.sphereW, seg.sphereH));
      const atmoMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.accentColor),
          roughness: 0.9,
          metalness: 0.0,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
        })
      );
      const atmo = new THREE.Mesh(atmoGeo, atmoMat);
      atmo.name = 'atmosphere_shell';
      atmo.scale.set(1, 1 - oblate, 1);
      group.add(atmo);

      // Polar cap / auroral ridge torus near north/south magnetic pole
      const auroraGeo = trackGeo(new THREE.TorusGeometry(scale * 0.34, scale * 0.018, 10, seg.ringSeg));
      const auroraMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.accentColor),
          emissive: new THREE.Color(params.accentColor),
          emissiveIntensity: Math.max(0.45, params.emissiveStrength),
          transparent: true,
          opacity: 0.65,
          roughness: 0.3,
        })
      );
      const northAurora = new THREE.Mesh(auroraGeo, auroraMat);
      northAurora.name = 'polar_aurora_north';
      northAurora.rotation.x = Math.PI / 2;
      northAurora.position.y = scale * (0.94 - oblate * 0.7);
      group.add(northAurora);

      if (params.hasRings || isGas) {
        const innerR = scale * 1.38;
        const outerR = scale * 2.25;
        const ringGeo = trackGeo(new THREE.RingGeometry(innerR, outerR, seg.ringSeg));
        const ringMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(params.ringColor || params.secondaryColor),
            roughness: 0.72,
            metalness: 0.08,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.78,
          })
        );
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.name = 'planetary_ring_system';
        ringMesh.rotation.x = Math.PI / 2;
        group.add(ringMesh);
      }
      break;
    }

    case 'Trpasličie planéty':
    case 'Prirodzené mesiace': {
      const coreGeo = trackGeo(new THREE.SphereGeometry(scale * 0.92, seg.sphereW, seg.sphereH));
      applyVertexDisplaceAndColors(
        coreGeo,
        params.primaryColor,
        params.secondaryColor,
        params.accentColor,
        0.068,
        params.seed,
        true
      );
      const coreMat = trackMat(
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: Math.max(0.7, params.roughness),
          metalness: Math.min(0.18, params.metalness),
        })
      );
      attachProceduralTexture(coreMat, 'craters');
      const body = new THREE.Mesh(coreGeo, coreMat);
      body.name = 'cratered_crust';
      body.scale.set(1.04, 0.94 - oblate * 0.4, 0.98);
      group.add(body);

      // Raised crater rims & cryovolcanic polar cap
      const capGeo = trackGeo(new THREE.SphereGeometry(scale * 0.36, 18, 12));
      const capMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.accentColor),
          roughness: 0.35,
          metalness: 0.05,
        })
      );
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.name = 'volatile_basin_deposit';
      cap.position.set(scale * 0.35, scale * 0.25, scale * 0.45);
      cap.scale.set(1.2, 0.45, 0.9);
      group.add(cap);

      const moonletGeo = trackGeo(new THREE.IcosahedronGeometry(scale * 0.16, 1));
      const moonletMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.secondaryColor),
          roughness: 0.88,
        })
      );
      const moonlet = new THREE.Mesh(moonletGeo, moonletMat);
      moonlet.name = 'satellite_anchor';
      moonlet.position.set(scale * 1.65, scale * 0.18, 0);
      group.add(moonlet);
      break;
    }

    case 'Hviezdy': {
      const photosphereGeo = trackGeo(new THREE.SphereGeometry(scale, seg.sphereW, seg.sphereH));
      applyVertexDisplaceAndColors(
        photosphereGeo,
        params.primaryColor,
        params.secondaryColor,
        params.accentColor,
        0.025,
        params.seed
      );
      const photosphereMat = trackMat(
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          emissive: new THREE.Color(params.primaryColor),
          emissiveIntensity: Math.max(0.85, params.emissiveStrength),
          roughness: 0.45,
        })
      );
      const photosphere = new THREE.Mesh(photosphereGeo, photosphereMat);
      photosphere.name = 'stellar_photosphere';
      group.add(photosphere);

      const chromoGeo = trackGeo(new THREE.SphereGeometry(scale * 1.12, seg.sphereW, seg.sphereH));
      const chromoMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.accentColor),
          emissive: new THREE.Color(params.accentColor),
          emissiveIntensity: 0.65,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
        })
      );
      const chromo = new THREE.Mesh(chromoGeo, chromoMat);
      chromo.name = 'chromosphere_corona';
      group.add(chromo);

      // Solar prominence / magnetic loop
      const loopGeo = trackGeo(new THREE.TorusGeometry(scale * 0.32, scale * 0.035, 10, 28, Math.PI));
      const loopMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.secondaryColor),
          emissive: new THREE.Color(params.secondaryColor),
          emissiveIntensity: 0.9,
        })
      );
      const loop = new THREE.Mesh(loopGeo, loopMat);
      loop.name = 'coronal_prominence_arc';
      loop.position.set(scale * 0.92, scale * 0.24, 0);
      loop.rotation.z = -Math.PI / 3;
      group.add(loop);
      break;
    }

    case 'Kométy': {
      // Bilobed nucleus
      const lobeAGeo = trackGeo(new THREE.IcosahedronGeometry(scale * 0.56, 2));
      applyVertexDisplaceAndColors(lobeAGeo, params.primaryColor, params.secondaryColor, params.accentColor, 0.22, params.seed, true);
      const nucMat = trackMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.05 }));
      const lobeA = new THREE.Mesh(lobeAGeo, nucMat);
      lobeA.name = 'comet_nucleus_primary_lobe';
      lobeA.position.set(-scale * 0.26, 0, 0);
      group.add(lobeA);

      const lobeBGeo = trackGeo(new THREE.IcosahedronGeometry(scale * 0.38, 2));
      applyVertexDisplaceAndColors(lobeBGeo, params.secondaryColor, params.primaryColor, params.accentColor, 0.24, params.seed + 7, true);
      const lobeB = new THREE.Mesh(lobeBGeo, nucMat);
      lobeB.name = 'comet_nucleus_secondary_lobe';
      lobeB.position.set(scale * 0.32, scale * 0.08, 0);
      group.add(lobeB);

      // Coma envelope + ion & dust tails
      const comaGeo = trackGeo(new THREE.SphereGeometry(scale * 0.95, 20, 14));
      const comaMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.accentColor),
          emissive: new THREE.Color(params.accentColor),
          emissiveIntensity: 0.55,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
        })
      );
      const coma = new THREE.Mesh(comaGeo, comaMat);
      coma.name = 'cometary_coma';
      group.add(coma);

      const ionTailGeo = trackGeo(new THREE.ConeGeometry(scale * 0.42, scale * 3.4, 18, 1, true));
      const ionMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.accentColor),
          emissive: new THREE.Color(params.accentColor),
          emissiveIntensity: 0.65,
          transparent: true,
          opacity: 0.32,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const ionTail = new THREE.Mesh(ionTailGeo, ionMat);
      ionTail.name = 'ion_plasma_tail';
      ionTail.rotation.z = -Math.PI / 2;
      ionTail.position.set(scale * 1.9, 0, 0);
      group.add(ionTail);

      const dustTailGeo = trackGeo(new THREE.ConeGeometry(scale * 0.58, scale * 2.8, 18, 1, true));
      const dustMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.secondaryColor),
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const dustTail = new THREE.Mesh(dustTailGeo, dustMat);
      dustTail.name = 'curved_dust_tail';
      dustTail.rotation.z = -Math.PI / 2.22;
      dustTail.position.set(scale * 1.65, scale * 0.28, 0);
      group.add(dustTail);
      break;
    }

    case 'Asteroidy': {
      const rockGeo = trackGeo(new THREE.IcosahedronGeometry(scale * 0.88, params.detailLevel === 'high' ? 3 : 2));
      applyVertexDisplaceAndColors(rockGeo, params.primaryColor, params.secondaryColor, params.accentColor, 0.28, params.seed, true);
      const rockMat = trackMat(
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.9,
          metalness: Math.min(0.25, params.metalness + 0.08),
        })
      );
      attachProceduralTexture(rockMat, 'craters');
      const asteroid = new THREE.Mesh(rockGeo, rockMat);
      asteroid.name = 'silicate_metallic_body';
      asteroid.scale.set(1.32, 0.86, 0.74);
      group.add(asteroid);

      // Orbiting rubble boulders
      for (let i = 0; i < 3; i++) {
        const bGeo = trackGeo(new THREE.DodecahedronGeometry(scale * (0.12 + rand() * 0.1), 0));
        const boulder = new THREE.Mesh(bGeo, rockMat);
        boulder.name = `regolith_fragment_${i + 1}`;
        const ang = (i / 3) * Math.PI * 2;
        boulder.position.set(Math.cos(ang) * scale * 1.4, (rand() - 0.5) * scale * 0.35, Math.sin(ang) * scale * 1.4);
        group.add(boulder);
      }
      break;
    }

    case 'Galaxie': {
      const sub = (params.subtype || params.name).toLowerCase();
      const isElliptical = /elipt|ellip|m87|e0|e[1-7]/.test(sub);
      const isLenticular = /lentik|šošov|s0|ngc\s*5866/.test(sub);
      const isDustLane = /sombrero|m104|centaurus|prach|dust|z boku/.test(sub);

      // Central galactic bulge
      const bulgeGeo = trackGeo(new THREE.SphereGeometry(scale * (isElliptical ? 0.95 : 0.42), seg.sphereW, seg.sphereH));
      const bulgeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.primaryColor),
          emissive: new THREE.Color(params.primaryColor),
          emissiveIntensity: Math.max(0.75, params.emissiveStrength),
          roughness: 0.45,
        })
      );
      const bulge = new THREE.Mesh(bulgeGeo, bulgeMat);
      bulge.name = 'galactic_bulge_core';
      bulge.scale.set(isElliptical ? 1.25 : 1.0, isElliptical ? 0.78 : 0.62, isElliptical ? 1.05 : 1.0);
      group.add(bulge);

      if (!isElliptical) {
        // Disk structure / arms rings
        const ringRadii = isLenticular ? [0.68, 1.05, 1.45] : [0.62, 0.98, 1.38, 1.82];
        ringRadii.forEach((rMul, idx) => {
          const diskRingGeo = trackGeo(
            new THREE.TorusGeometry(scale * rMul, scale * (0.065 - idx * 0.008), 10, seg.ringSeg)
          );
          const diskColor = idx % 2 === 0 ? params.secondaryColor : params.accentColor;
          const diskMat = trackMat(
            new THREE.MeshStandardMaterial({
              color: new THREE.Color(diskColor),
              emissive: new THREE.Color(diskColor),
              emissiveIntensity: 0.55 - idx * 0.08,
              transparent: true,
              opacity: isLenticular ? 0.45 : 0.75,
              roughness: 0.6,
            })
          );
          const armRing = new THREE.Mesh(diskRingGeo, diskMat);
          armRing.name = isLenticular ? `lenticular_lens_ring_${idx + 1}` : `spiral_arm_band_${idx + 1}`;
          armRing.rotation.x = Math.PI / 2;
          armRing.rotation.z = idx * 0.48;
          armRing.scale.set(1.06, 0.94, 0.45);
          group.add(armRing);
        });
      }

      if (isDustLane) {
        const dustGeo = trackGeo(new THREE.TorusGeometry(scale * 1.48, scale * 0.09, 12, seg.ringSeg));
        const dustMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color('#1f1512'),
            roughness: 0.95,
            metalness: 0.0,
          })
        );
        const dustLane = new THREE.Mesh(dustGeo, dustMat);
        dustLane.name = 'equatorial_dust_lane_torus';
        dustLane.rotation.x = Math.PI / 2;
        dustLane.scale.set(1, 1, 0.35);
        group.add(dustLane);
      }

      // Globular cluster halo ring
      const haloGeo = trackGeo(new THREE.SphereGeometry(scale * 1.65, 18, 12));
      const haloMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.accentColor),
          transparent: true,
          opacity: 0.12,
          depthWrite: false,
        })
      );
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.name = 'stellar_halo_envelope';
      halo.scale.set(1.15, 0.52, 1.15);
      group.add(halo);
      break;
    }

    case 'Hmloviny':
    case 'Zvyšky supernov': {
      const isSupernova = params.category === 'Zvyšky supernov' || /cas|krab|crab|závoj|veil|snr/i.test(params.name);
      // Central ionizing star / pulsar
      const coreStarGeo = trackGeo(new THREE.SphereGeometry(scale * 0.18, 16, 12));
      const coreStarMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color('#e0f2fe'),
          emissive: new THREE.Color('#bae6fd'),
          emissiveIntensity: 1.5,
        })
      );
      const coreStar = new THREE.Mesh(coreStarGeo, coreStarMat);
      coreStar.name = isSupernova ? 'central_pulsar_remnant' : 'ionizing_central_star';
      group.add(coreStar);

      // Multi-layered filamentary shells / hourglass lobes
      const torusCount = isSupernova ? 4 : 3;
      for (let i = 0; i < torusCount; i++) {
        const torusGeo = trackGeo(
          new THREE.TorusGeometry(scale * (0.68 + i * 0.24), scale * (0.14 - i * 0.02), 14, seg.ringSeg)
        );
        const col = i === 0 ? params.primaryColor : i === 1 ? params.secondaryColor : params.accentColor;
        const torusMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(col),
            emissive: new THREE.Color(col),
            emissiveIntensity: 0.45,
            transparent: true,
            opacity: 0.62 - i * 0.08,
            roughness: 0.7,
          })
        );
        attachProceduralTexture(torusMat, 'nebula');
        const shell = new THREE.Mesh(torusGeo, torusMat);
        shell.name = isSupernova ? `blast_filament_loop_${i + 1}` : `ionized_gas_torus_${i + 1}`;
        shell.rotation.set(i * 0.65, i * 0.9, i * 0.4);
        group.add(shell);
      }

      if (!isSupernova) {
        const lobeGeo = trackGeo(new THREE.SphereGeometry(scale * 0.65, 22, 16));
        const lobeMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(params.accentColor),
            emissive: new THREE.Color(params.accentColor),
            emissiveIntensity: 0.35,
            transparent: true,
            opacity: 0.26,
            depthWrite: false,
          })
        );
        const upperLobe = new THREE.Mesh(lobeGeo, lobeMat);
        upperLobe.name = 'bipolar_outflow_north';
        upperLobe.position.set(0, scale * 0.72, 0);
        upperLobe.scale.set(0.85, 1.25, 0.85);
        group.add(upperLobe);

        const lowerLobe = new THREE.Mesh(lobeGeo, lobeMat);
        lowerLobe.name = 'bipolar_outflow_south';
        lowerLobe.position.set(0, -scale * 0.72, 0);
        lowerLobe.scale.set(0.85, 1.25, 0.85);
        group.add(lowerLobe);
      }
      break;
    }

    case 'Hviezdokopy': {
      // Dense stellar cluster composed of discrete star meshes across core + shells
      const starPalette = [params.primaryColor, params.secondaryColor, params.accentColor, '#ffffff'];
      const mats = starPalette.map((hex) =>
        trackMat(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(hex),
            emissive: new THREE.Color(hex),
            emissiveIntensity: 0.9,
            roughness: 0.25,
          })
        )
      );
      const smallGeo = trackGeo(new THREE.SphereGeometry(scale * 0.065, 10, 8));
      const giantGeo = trackGeo(new THREE.SphereGeometry(scale * 0.11, 12, 10));
      const memberCount = params.detailLevel === 'high' ? 42 : params.detailLevel === 'low' ? 18 : 28;
      for (let i = 0; i < memberCount; i++) {
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const r = Math.pow(rand(), 0.75) * scale * 1.45;
        const star = new THREE.Mesh(i % 5 === 0 ? giantGeo : smallGeo, mats[i % mats.length]);
        star.name = `cluster_member_${i + 1}`;
        star.position.set(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi) * 0.92,
          r * Math.sin(phi) * Math.sin(theta)
        );
        group.add(star);
      }
      break;
    }

    case 'Čierne diery': {
      // Event horizon
      const ehGeo = trackGeo(new THREE.SphereGeometry(scale * 0.62, seg.sphereW, seg.sphereH));
      const ehMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x020308,
          roughness: 1.0,
          metalness: 0.0,
        })
      );
      const horizon = new THREE.Mesh(ehGeo, ehMat);
      horizon.name = 'event_horizon_shadow';
      group.add(horizon);

      // Photon sphere ring
      const photonGeo = trackGeo(new THREE.TorusGeometry(scale * 0.74, scale * 0.032, 12, seg.ringSeg));
      const photonMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color('#fef08a'),
          emissive: new THREE.Color('#f59e0b'),
          emissiveIntensity: 1.4,
        })
      );
      const photonRing = new THREE.Mesh(photonGeo, photonMat);
      photonRing.name = 'photon_sphere_ring';
      group.add(photonRing);

      // Accretion disk + gravitational warp halo
      const diskGeo = trackGeo(new THREE.RingGeometry(scale * 0.85, scale * 2.35, seg.ringSeg));
      const diskMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.primaryColor),
          emissive: new THREE.Color(params.secondaryColor),
          emissiveIntensity: 0.85,
          side: THREE.DoubleSide,
          roughness: 0.35,
        })
      );
      const disk = new THREE.Mesh(diskGeo, diskMat);
      disk.name = 'relativistic_accretion_disk';
      disk.rotation.x = Math.PI / 2;
      group.add(disk);

      const jetGeo = trackGeo(new THREE.ConeGeometry(scale * 0.22, scale * 2.6, 16, 1, true));
      const jetMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.accentColor),
          emissive: new THREE.Color(params.accentColor),
          emissiveIntensity: 0.9,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const northJet = new THREE.Mesh(jetGeo, jetMat);
      northJet.name = 'relativistic_jet_north';
      northJet.rotation.x = Math.PI;
      northJet.position.y = scale * 1.5;
      group.add(northJet);

      const southJet = new THREE.Mesh(jetGeo, jetMat);
      southJet.name = 'relativistic_jet_south';
      southJet.position.y = -scale * 1.5;
      group.add(southJet);
      break;
    }

    case 'Ostatné astronomické objekty':
    default: {
      const coreGeo = trackGeo(new THREE.OctahedronGeometry(scale * 0.72, 2));
      applyVertexDisplaceAndColors(coreGeo, params.primaryColor, params.secondaryColor, params.accentColor, 0.14, params.seed);
      const coreMat = trackMat(
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: params.roughness,
          metalness: Math.min(0.25, params.metalness),
          emissive: new THREE.Color(params.accentColor),
          emissiveIntensity: params.emissiveStrength * 0.45,
        })
      );
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.name = 'exotic_object_core';
      group.add(core);

      const ringGeo = trackGeo(new THREE.TorusGeometry(scale * 1.28, scale * 0.045, 12, seg.ringSeg));
      const ringMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(params.accentColor),
          emissive: new THREE.Color(params.accentColor),
          emissiveIntensity: 0.5,
        })
      );
      const ringA = new THREE.Mesh(ringGeo, ringMat);
      ringA.name = 'field_structure_torus';
      ringA.rotation.x = Math.PI / 2.4;
      group.add(ringA);

      const ringB = new THREE.Mesh(ringGeo, ringMat);
      ringB.name = 'orthogonal_structure_torus';
      ringB.rotation.y = Math.PI / 3;
      group.add(ringB);
      break;
    }
  }

  group.rotation.z = THREE.MathUtils.degToRad(params.axialTiltDeg || 0);
  group.updateMatrixWorld(true);

  return { group, disposables, textureNames };
}

export function parseGlbDiagnostics(buffer: ArrayBuffer): ParsedGlbDiagnostics {
  const actualLength = buffer.byteLength;
  if (actualLength < 20) {
    return {
      valid: false,
      error: 'Súbor je príliš malý pre binárnu hlavičku glTF 2.0 (.glb).',
      actualLength,
      meshCount: 0,
      primitiveCount: 0,
      vertexCount: 0,
      triangleCount: 0,
      materialCount: 0,
      textureCount: 0,
      nodeCount: 0,
      hasBoundingBox: false,
      textureNames: [],
      estimatedVramBytes: 0,
    };
  }

  const view = new DataView(buffer);
  const magic = view.getUint32(0, true);
  // 'glTF' little-endian = 0x46546C67
  if (magic !== 0x46546c67) {
    return {
      valid: false,
      error: 'Neplatná GLB hlavička (očakávané magic bytes glTF).',
      actualLength,
      meshCount: 0,
      primitiveCount: 0,
      vertexCount: 0,
      triangleCount: 0,
      materialCount: 0,
      textureCount: 0,
      nodeCount: 0,
      hasBoundingBox: false,
      textureNames: [],
      estimatedVramBytes: 0,
    };
  }

  const gltfVersion = view.getUint32(4, true);
  const declaredLength = view.getUint32(8, true);
  if (gltfVersion !== 2) {
    return {
      valid: false,
      error: `Nepodporovaná verzia glTF (${gltfVersion}), očakávaná verzia 2.`,
      magic: 'glTF',
      gltfVersion,
      declaredLength,
      actualLength,
      meshCount: 0,
      primitiveCount: 0,
      vertexCount: 0,
      triangleCount: 0,
      materialCount: 0,
      textureCount: 0,
      nodeCount: 0,
      hasBoundingBox: false,
      textureNames: [],
      estimatedVramBytes: 0,
    };
  }

  const jsonChunkLen = view.getUint32(12, true);
  const jsonChunkType = view.getUint32(16, true);
  if (jsonChunkType !== 0x4e4f534a || 20 + jsonChunkLen > actualLength) {
    return {
      valid: false,
      error: 'Chybný alebo poškodený JSON chunk v GLB kontajneri.',
      magic: 'glTF',
      gltfVersion,
      declaredLength,
      actualLength,
      meshCount: 0,
      primitiveCount: 0,
      vertexCount: 0,
      triangleCount: 0,
      materialCount: 0,
      textureCount: 0,
      nodeCount: 0,
      hasBoundingBox: false,
      textureNames: [],
      estimatedVramBytes: 0,
    };
  }

  try {
    const jsonBytes = new Uint8Array(buffer, 20, jsonChunkLen);
    const jsonStr = new TextDecoder().decode(jsonBytes).replace(/\0+$/, '').trim();
    const gltf = JSON.parse(jsonStr) as {
      meshes?: Array<{ primitives?: Array<{ attributes?: { POSITION?: number }; indices?: number }> }>;
      accessors?: Array<{ count?: number; min?: number[]; max?: number[] }>;
      materials?: Array<{ name?: string }>;
      textures?: Array<{ name?: string; source?: number }>;
      images?: Array<{ name?: string; uri?: string }>;
      nodes?: Array<unknown>;
    };

    const accessors = Array.isArray(gltf.accessors) ? gltf.accessors : [];
    const meshes = Array.isArray(gltf.meshes) ? gltf.meshes : [];
    let primitiveCount = 0;
    let vertexCount = 0;
    let triangleCount = 0;
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    let hasBounds = false;

    for (const mesh of meshes) {
      for (const prim of mesh.primitives || []) {
        primitiveCount += 1;
        const posIdx = prim.attributes?.POSITION;
        if (typeof posIdx === 'number' && accessors[posIdx]) {
          const acc = accessors[posIdx];
          vertexCount += acc.count || 0;
          if (Array.isArray(acc.min) && acc.min.length >= 3 && Array.isArray(acc.max) && acc.max.length >= 3) {
            hasBounds = true;
            for (let k = 0; k < 3; k++) {
              min[k] = Math.min(min[k], acc.min[k]);
              max[k] = Math.max(max[k], acc.max[k]);
            }
          }
          if (typeof prim.indices === 'number' && accessors[prim.indices]?.count) {
            triangleCount += Math.floor((accessors[prim.indices].count || 0) / 3);
          } else {
            triangleCount += Math.floor((acc.count || 0) / 3);
          }
        }
      }
    }

    const textureCount = Array.isArray(gltf.textures) ? gltf.textures.length : 0;
    const textureNames = (gltf.images || [])
      .map((img, i) => img.name || (img.uri ? `texture_${i + 1}` : `embedded_tex_${i + 1}`))
      .slice(0, 12);

    const maxDimension = hasBounds
      ? Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2])
      : undefined;

    const estimatedVramBytes = vertexCount * 36 + triangleCount * 12 + textureCount * 262144;

    return {
      valid: meshes.length > 0 && vertexCount > 0,
      error: meshes.length === 0 || vertexCount === 0 ? 'GLB súbor neobsahuje žiadnu 3D geometriu.' : undefined,
      magic: 'glTF',
      gltfVersion,
      declaredLength,
      actualLength,
      meshCount: meshes.length,
      primitiveCount,
      vertexCount,
      triangleCount,
      materialCount: Array.isArray(gltf.materials) ? gltf.materials.length : 0,
      textureCount,
      nodeCount: Array.isArray(gltf.nodes) ? gltf.nodes.length : 0,
      hasBoundingBox: hasBounds,
      boundsMin: hasBounds ? [Number(min[0].toFixed(3)), Number(min[1].toFixed(3)), Number(min[2].toFixed(3))] : undefined,
      boundsMax: hasBounds ? [Number(max[0].toFixed(3)), Number(max[1].toFixed(3)), Number(max[2].toFixed(3))] : undefined,
      maxDimension: typeof maxDimension === 'number' && Number.isFinite(maxDimension) ? Number(maxDimension.toFixed(3)) : undefined,
      textureNames,
      estimatedVramBytes,
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Nepodarilo sa analyzovať štruktúru GLB súboru.',
      magic: 'glTF',
      gltfVersion,
      declaredLength,
      actualLength,
      meshCount: 0,
      primitiveCount: 0,
      vertexCount: 0,
      triangleCount: 0,
      materialCount: 0,
      textureCount: 0,
      nodeCount: 0,
      hasBoundingBox: false,
      textureNames: [],
      estimatedVramBytes: 0,
    };
  }
}

export async function generateRealGlbFromParams(
  params: ModelGeneratorParams
): Promise<GeneratedModelResult> {
  // Three.js GLTFExporter relies on FileReader to turn internal Blob into ArrayBuffer; provide Node polyfill when absent.
  if (typeof globalThis.FileReader === 'undefined') {
    (globalThis as unknown as { FileReader: unknown }).FileReader = class NodeBlobFileReader {
      result: ArrayBuffer | null = null;
      onloadend: (() => void) | null = null;
      onload: (() => void) | null = null;
      onerror: ((err: unknown) => void) | null = null;
      readAsArrayBuffer(blob: Blob) {
        blob
          .arrayBuffer()
          .then((buf) => {
            this.result = buf;
            this.onload?.();
            this.onloadend?.();
          })
          .catch((err) => {
            this.onerror?.(err);
          });
      }
    };
  }

  const { group, disposables, textureNames } = buildCategoryGroupForExport(params);
  const exporter = new GLTFExporter();

  try {
    const glbBuffer = await exporter.parseAsync(group, {
      binary: true,
      onlyVisible: true,
    });
    if (!(glbBuffer instanceof ArrayBuffer)) {
      throw new Error('GLTFExporter nevrátil binárny GLB ArrayBuffer.');
    }
    const stats = parseGlbDiagnostics(glbBuffer);
    return {
      glbBuffer,
      stats,
      textureNames: textureNames.length > 0 ? textureNames : stats.textureNames,
    };
  } finally {
    for (const item of disposables) {
      item.dispose();
    }
  }
}

export async function exportGroupToGltfJson(group: THREE.Object3D): Promise<Record<string, unknown>> {
  const exporter = new GLTFExporter();
  const res = await exporter.parseAsync(group, { binary: false, onlyVisible: true });
  return res as Record<string, unknown>;
}
