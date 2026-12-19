export type ProceduralGeometryKind =
  | 'galaxy_spiral'
  | 'galaxy_dust'
  | 'galaxy_elliptical'
  | 'galaxy_lenticular'
  | 'galaxy_dust_lane'
  | 'galaxy_irregular'
  | 'galaxy_dwarf'
  | 'galaxy_agn'
  | 'cluster_globular'
  | 'cluster_open'
  | 'nebula_orion'
  | 'nebula_crab'
  | 'nebula_eagle'
  | 'nebula_planetary'
  | 'nebula_reflection'
  | 'nebula_dark'
  | 'nebula_dust'
  | 'asteroid_belt';

export interface ProceduralPointCloudSpec {
  kind: ProceduralGeometryKind;
  count: number;
  radius: number;
  seed: number;
  arms?: number;
  tiltAngleRad?: number;
  primaryColor?: [number, number, number];
  secondaryColor?: [number, number, number];
}

export interface ProceduralPointCloudResult {
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  count: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianPair(rng: () => number): [number, number] {
  const u1 = Math.max(1e-6, rng());
  const u2 = rng();
  const mag = Math.sqrt(-2.0 * Math.log(u1));
  return [mag * Math.cos(2 * Math.PI * u2), mag * Math.sin(2 * Math.PI * u2)];
}

/**
 * Generates realistic 3D spatial point distributions (positions, RGB colors, point scales)
 * including spiral galaxy dust lanes, volumetric 3D nebulae, and Plummer globular clusters.
 */
export function generateProceduralPointCloud(
  spec: ProceduralPointCloudSpec
): ProceduralPointCloudResult {
  const count = Math.max(12, Math.floor(spec.count));
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const rng = mulberry32(spec.seed || 42);
  const R = spec.radius;

  const pCol = spec.primaryColor ?? [0.68, 0.84, 1.0];
  const sCol = spec.secondaryColor ?? [1.0, 0.82, 0.56];

  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let z = 0;
    let rC = pCol[0];
    let gC = pCol[1];
    let bC = pCol[2];
    let size = 1.0;

    if (spec.kind === 'galaxy_spiral') {
      const arms = spec.arms ?? 4;
      const isBulge = i < count * 0.22;
      if (isBulge) {
        const [gx, gy] = gaussianPair(rng);
        const [gz] = gaussianPair(rng);
        const barStretch = arms >= 4 ? 1.55 : 1.08;
        x = gx * R * 0.125 * barStretch;
        y = gy * R * 0.068;
        z = gz * R * 0.095;
        rC = 1.0;
        gC = 0.88 + rng() * 0.08;
        bC = 0.62 + rng() * 0.12;
        size = 1.15 + rng() * 0.8;
      } else {
        const armIdx = i % arms;
        const frac = Math.pow(rng(), 0.72);
        const rad = R * (0.09 + frac * 0.91);
        const pitch = arms === 2 ? 3.85 : 4.75;
        const [spreadA, spreadB] = gaussianPair(rng);
        const angularScatter = spreadA * (0.12 + frac * 0.25);
        const angle = (armIdx * Math.PI * 2) / arms + frac * pitch + angularScatter;
        const diskThickness = R * (0.048 / (1 + frac * 2.4));
        x = Math.cos(angle) * rad + spreadB * R * 0.025;
        y = spreadB * diskThickness;
        z = Math.sin(angle) * rad + spreadA * R * 0.02;

        const roll = rng();
        if (roll > 0.9 && frac > 0.22) {
          // Ionized H-alpha pink star-forming nebular knots
          rC = 0.98;
          gC = 0.34;
          bC = 0.66;
          size = 1.75 + rng() * 1.1;
        } else if (roll < 0.14 && frac > 0.3) {
          // Bright young O/B supergiant associations
          rC = 0.56;
          gC = 0.78;
          bC = 1.0;
          size = 1.45 + rng() * 0.9;
        } else {
          const coreMix = Math.max(0, 1 - frac * 1.35);
          rC = pCol[0] * (1 - coreMix) + sCol[0] * coreMix;
          gC = pCol[1] * (1 - coreMix) + sCol[1] * coreMix;
          bC = pCol[2] * (1 - coreMix) + sCol[2] * coreMix;
          size = 0.72 + rng() * 1.05;
        }
      }
    } else if (spec.kind === 'galaxy_dust') {
      // Dark absorbing dust lanes hugging the trailing inner side of spiral arms
      const arms = spec.arms ?? 4;
      const armIdx = i % arms;
      const frac = 0.08 + Math.pow(rng(), 0.78) * 0.82;
      const rad = R * frac;
      const pitch = arms === 2 ? 3.85 : 4.75;
      const [spreadA, spreadB] = gaussianPair(rng);
      const angle = (armIdx * Math.PI * 2) / arms + frac * pitch - 0.16 + spreadA * 0.09;
      x = Math.cos(angle) * rad;
      y = spreadB * R * 0.022;
      z = Math.sin(angle) * rad;
      rC = 0.14 + rng() * 0.08;
      gC = 0.08 + rng() * 0.05;
      bC = 0.05 + rng() * 0.03;
      size = 2.6 + rng() * 2.1;
    } else if (spec.kind === 'galaxy_elliptical') {
      const [gx, gy] = gaussianPair(rng);
      const [gz] = gaussianPair(rng);
      const radialFalloff = Math.pow(rng(), 1.65) * 0.95 + 0.05;
      x = gx * R * 0.34 * radialFalloff * 1.28;
      y = gy * R * 0.28 * radialFalloff * 0.85;
      z = gz * R * 0.31 * radialFalloff;
      const coreGlow = Math.max(0.25, 1 - radialFalloff);
      rC = 1.0;
      gC = 0.8 + coreGlow * 0.14;
      bC = 0.56 + coreGlow * 0.2;
      size = 0.85 + coreGlow * 1.3;
    } else if (spec.kind === 'galaxy_lenticular') {
      // S0 Lenticular galaxy: prominent bright bulge + smooth aged stellar lens disk without spiral arms
      const isBulge = i < count * 0.42;
      if (isBulge) {
        const [gx, gy] = gaussianPair(rng);
        const [gz] = gaussianPair(rng);
        const falloff = Math.pow(rng(), 1.35) * 0.88 + 0.08;
        x = gx * R * 0.22 * falloff;
        y = gy * R * 0.14 * falloff;
        z = gz * R * 0.22 * falloff;
        rC = 1.0;
        gC = 0.9;
        bC = 0.72;
        size = 1.15 + (1 - falloff) * 0.85;
      } else {
        const angle = rng() * Math.PI * 2;
        const frac = Math.pow(rng(), 0.78);
        const rad = R * (0.14 + frac * 0.86);
        const [, spreadB] = gaussianPair(rng);
        x = Math.cos(angle) * rad;
        y = spreadB * R * (0.042 / (1 + frac * 1.8));
        z = Math.sin(angle) * rad;
        rC = 0.96 - frac * 0.12;
        gC = 0.84 - frac * 0.14;
        bC = 0.68 - frac * 0.06;
        size = 0.72 + (1 - frac) * 0.65;
      }
    } else if (spec.kind === 'galaxy_dust_lane') {
      // Prominent equatorial dark absorbing dust lane band (e.g. M104 Sombrero / Centaurus A / NGC 891)
      const angle = rng() * Math.PI * 2;
      const rad = R * (0.52 + Math.pow(rng(), 0.85) * 0.48);
      const [spreadA, spreadB] = gaussianPair(rng);
      x = Math.cos(angle) * rad + spreadA * R * 0.015;
      y = spreadB * R * 0.025;
      z = Math.sin(angle) * rad + spreadA * R * 0.015;
      rC = 0.1 + rng() * 0.06;
      gC = 0.06 + rng() * 0.04;
      bC = 0.045 + rng() * 0.03;
      size = 2.9 + rng() * 2.1;
    } else if (spec.kind === 'galaxy_irregular') {
      const clumpIdx = i % 6;
      const clumpCenters = [
        [0.15, 0.05, 0.1],
        [-0.35, -0.1, 0.22],
        [0.32, 0.14, -0.25],
        [-0.12, 0.22, -0.15],
        [0.02, -0.2, 0.35],
        [-0.22, 0.04, -0.32],
      ];
      const [cx, cy, cz] = clumpCenters[clumpIdx];
      const [gx, gy] = gaussianPair(rng);
      const [gz] = gaussianPair(rng);
      x = (cx + gx * 0.21) * R;
      y = (cy + gy * 0.15) * R;
      z = (cz + gz * 0.21) * R;
      const isPink = rng() > 0.76;
      rC = isPink ? 0.96 : 0.62;
      gC = isPink ? 0.42 : 0.82;
      bC = isPink ? 0.76 : 1.0;
      size = isPink ? 1.6 : 0.9 + rng() * 0.75;
    } else if (spec.kind === 'cluster_globular') {
      const u = Math.min(0.975, Math.max(0.01, rng()));
      const plummerR = Math.min(R * 1.15, (R * 0.26) / Math.sqrt(Math.pow(u, -2 / 3) - 1));
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      x = plummerR * Math.sin(phi) * Math.cos(theta);
      y = plummerR * Math.cos(phi);
      z = plummerR * Math.sin(phi) * Math.sin(theta);
      const tempPick = rng();
      if (tempPick > 0.85) {
        rC = 0.66;
        gC = 0.88;
        bC = 1.0;
      } else {
        rC = 1.0;
        gC = 0.83 + rng() * 0.12;
        bC = 0.56 + rng() * 0.18;
      }
      size = 0.85 + Math.max(0, 1 - plummerR / R) * 1.15;
    } else if (spec.kind === 'cluster_open') {
      const [gx, gy] = gaussianPair(rng);
      const [gz] = gaussianPair(rng);
      x = gx * R * 0.42;
      y = gy * R * 0.36;
      z = gz * R * 0.42;
      rC = 0.68 + rng() * 0.28;
      gC = 0.86 + rng() * 0.12;
      bC = 1.0;
      size = 1.1 + rng() * 1.3;
    } else if (spec.kind === 'nebula_orion') {
      // Multi-layered concave 3D ionized cavity + shock-front wings
      const angle = rng() * Math.PI * 2;
      const rad = Math.pow(rng(), 0.58) * R;
      const [gx, gy, gz] = [...gaussianPair(rng), gaussianPair(rng)[0]];
      const bowlDepth = -Math.pow(rad / R, 1.4) * R * 0.32;
      x = Math.cos(angle) * rad + gx * R * 0.14;
      y = Math.sin(angle * 2) * R * 0.2 + gy * R * 0.25 + bowlDepth * 0.4;
      z = Math.sin(angle) * rad + gz * R * 0.26 + bowlDepth;
      const distNorm = Math.min(1, Math.hypot(x, y, z) / R);
      if (distNorm < 0.36) {
        // O-III ionized teal-cyan heart illuminated by Trapezium
        rC = 0.32;
        gC = 0.92;
        bC = 0.98;
      } else if (distNorm < 0.7) {
        // Transition ionized violet-blue ionization front
        rC = 0.78;
        gC = 0.54;
        bC = 0.92;
      } else {
        // H-alpha crimson outer wings
        rC = 0.95;
        gC = 0.28;
        bC = 0.58;
      }
      size = 2.1 + rng() * 2.5;
    } else if (spec.kind === 'nebula_crab') {
      const filamentId = i % 16;
      const isCore = i < count * 0.26;
      if (isCore) {
        const [gx, gy] = gaussianPair(rng);
        const [gz] = gaussianPair(rng);
        x = gx * R * 0.28;
        y = gy * R * 0.24;
        z = gz * R * 0.28;
        rC = 0.44;
        gC = 0.86;
        bC = 1.0;
        size = 2.2 + rng() * 1.6;
      } else {
        const baseTheta = (filamentId / 16) * Math.PI * 2;
        const basePhi = (((filamentId * 5) % 13) / 13) * Math.PI;
        const t = rng() * Math.PI * 2;
        const wobble = Math.sin(t * 3 + filamentId) * 0.2;
        const rad = R * (0.58 + wobble + (rng() - 0.5) * 0.16);
        x = rad * Math.sin(basePhi + t * 0.35) * Math.cos(baseTheta + t);
        y = rad * Math.cos(basePhi + t * 0.45) * 0.8;
        z = rad * Math.sin(basePhi + t * 0.35) * Math.sin(baseTheta + t);
        rC = filamentId % 2 === 0 ? 0.98 : 0.94;
        gC = filamentId % 2 === 0 ? 0.42 : 0.68;
        bC = filamentId % 2 === 0 ? 0.22 : 0.32;
        size = 1.6 + rng() * 1.6;
      }
    } else if (spec.kind === 'nebula_eagle') {
      const pillar = i % 4;
      if (pillar < 3) {
        const hFrac = rng();
        const colHeights = [1.05, 0.82, 0.6];
        const colOffsets = [-0.28, 0.05, 0.32];
        const colZ = [0.08, -0.1, 0.14];
        const h = (-0.45 + hFrac * colHeights[pillar]) * R * 1.45;
        const width = R * (0.15 - hFrac * 0.055);
        const [gx, gz] = gaussianPair(rng);
        x = colOffsets[pillar] * R + gx * width;
        y = h;
        z = colZ[pillar] * R + gz * width;
        const rimGlow = Math.pow(hFrac, 2.0);
        rC = 0.28 + rimGlow * 0.72;
        gC = 0.2 + rimGlow * 0.62;
        bC = 0.14 + rimGlow * 0.36;
        size = 1.9 + rng() * 1.8;
      } else {
        const [gx, gy] = gaussianPair(rng);
        const [gz] = gaussianPair(rng);
        x = gx * R * 0.58;
        y = gy * R * 0.56 + R * 0.26;
        z = gz * R * 0.44 - R * 0.18;
        rC = 0.32;
        gC = 0.84;
        bC = 0.88;
        size = 2.6 + rng() * 2.2;
      }
    } else if (spec.kind === 'nebula_planetary') {
      const theta = rng() * Math.PI * 2;
      const phi = rng() * Math.PI;
      const sinP = Math.sin(phi);
      const lobeStretch = 1.0 + 0.52 * Math.pow(Math.cos(phi), 2);
      const shellThickness = R * (0.84 + (rng() - 0.5) * 0.2);
      x = shellThickness * sinP * Math.cos(theta);
      y = shellThickness * Math.cos(phi) * lobeStretch;
      z = shellThickness * sinP * Math.sin(theta);
      const outer = sinP > 0.72;
      rC = outer ? 0.96 : 0.26;
      gC = outer ? 0.3 : 0.92;
      bC = outer ? 0.44 : 0.96;
      size = 1.7 + rng() * 1.5;
    } else if (spec.kind === 'galaxy_dwarf') {
      // Compact spheroidal dwarf galaxy with scattered young blue star-forming pockets
      const [gx, gy] = gaussianPair(rng);
      const [gz] = gaussianPair(rng);
      const rScale = Math.pow(rng(), 1.35) * 0.85 + 0.08;
      x = gx * R * 0.28 * rScale * 1.15;
      y = gy * R * 0.22 * rScale;
      z = gz * R * 0.25 * rScale;
      const youngKnot = rng() > 0.78;
      rC = youngKnot ? 0.54 : 0.92;
      gC = youngKnot ? 0.8 : 0.84;
      bC = youngKnot ? 1.0 : 0.68;
      size = youngKnot ? 1.4 + rng() * 0.8 : 0.75 + rng() * 0.65;
    } else if (spec.kind === 'galaxy_agn') {
      // Active galactic nucleus: bright dusty torus + collimated bipolar synchrotron jet stream
      if (i < count * 0.28) {
        const sign = i % 2 === 0 ? 1 : -1;
        const t = Math.pow(rng(), 0.75);
        const jetSpread = R * (0.03 + t * 0.14);
        const [gx, gz] = gaussianPair(rng);
        x = gx * jetSpread;
        y = sign * (R * 0.08 + t * R * 1.25);
        z = gz * jetSpread;
        rC = 0.48 + t * 0.2;
        gC = 0.72 + t * 0.18;
        bC = 1.0;
        size = 1.15 + (1 - t) * 1.4;
      } else {
        const angle = rng() * Math.PI * 2;
        const frac = Math.pow(rng(), 0.68);
        const rad = R * (0.07 + frac * 0.88);
        const [spread] = gaussianPair(rng);
        x = Math.cos(angle) * rad;
        y = spread * R * (0.05 + frac * 0.04);
        z = Math.sin(angle) * rad;
        rC = frac < 0.28 ? 1.0 : 0.82;
        gC = frac < 0.28 ? 0.94 : 0.52;
        bC = frac < 0.28 ? 0.76 : 0.88;
        size = frac < 0.28 ? 2.1 + rng() * 1.2 : 1.05 + rng() * 0.9;
      }
    } else if (spec.kind === 'nebula_reflection') {
      // Silky blue dust-scattered reflection wisps around hot young B-type stars (e.g. Pleiades)
      const [gx, gy] = gaussianPair(rng);
      const [gz] = gaussianPair(rng);
      const streak = Math.sin(gx * 3.1 + gz * 2.2) * 0.25;
      x = (gx * 0.48 + streak) * R;
      y = gy * 0.34 * R;
      z = gz * 0.48 * R;
      rC = 0.34 + rng() * 0.18;
      gC = 0.66 + rng() * 0.2;
      bC = 0.96 + rng() * 0.04;
      size = 2.4 + rng() * 2.4;
    } else if (spec.kind === 'nebula_dark') {
      // Dense Bok globule / cold absorbing molecular core silhouetted against emission clouds
      const [gx, gy] = gaussianPair(rng);
      const [gz] = gaussianPair(rng);
      const lobe = i % 2 === 0 ? -0.18 : 0.16;
      x = (lobe + gx * 0.24) * R;
      y = (gy * 0.28 - 0.04) * R;
      z = gz * 0.26 * R;
      rC = 0.045 + rng() * 0.025;
      gC = 0.032 + rng() * 0.02;
      bC = 0.04 + rng() * 0.025;
      size = 3.1 + rng() * 2.6;
    } else if (spec.kind === 'nebula_dust') {
      // Dark volumetric molecular dust filaments giving 3D silhouette depth in front of nebulae
      const [gx, gy] = gaussianPair(rng);
      const [gz] = gaussianPair(rng);
      const clump = i % 3;
      const cx = clump === 0 ? -0.22 : clump === 1 ? 0.25 : 0.0;
      const cy = clump === 0 ? -0.1 : clump === 1 ? 0.12 : -0.24;
      x = (cx + gx * 0.32) * R;
      y = (cy + gy * 0.22) * R;
      z = gz * 0.35 * R;
      rC = 0.09 + rng() * 0.04;
      gC = 0.06 + rng() * 0.03;
      bC = 0.08 + rng() * 0.04;
      size = 2.8 + rng() * 2.4;
    } else {
      // Asteroid belt rocky ring
      const angle = rng() * Math.PI * 2;
      const rad = R + (rng() - 0.5) * 2.1;
      const yOff = (rng() - 0.5) * 0.75;
      x = Math.cos(angle) * rad;
      y = yOff;
      z = Math.sin(angle) * rad;
      const tint = 0.55 + rng() * 0.32;
      rC = tint;
      gC = tint * 0.96;
      bC = tint * 0.9;
      size = 0.65 + rng() * 0.75;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    colors[i * 3] = rC;
    colors[i * 3 + 1] = gC;
    colors[i * 3 + 2] = bC;
    sizes[i] = size;
  }

  return { positions, colors, sizes, count };
}

/**
 * Spatial Grid lookup structure to accelerate nearest-node queries across dense 3D starfields.
 */
export class SpatialCellIndex3D<T extends { position: [number, number, number] }> {
  private readonly cellSize: number;
  private readonly cells = new Map<string, T[]>();

  constructor(items: T[], cellSize = 6) {
    this.cellSize = Math.max(0.5, cellSize);
    for (const item of items) {
      const k = this.keyOf(item.position[0], item.position[1], item.position[2]);
      const bucket = this.cells.get(k);
      if (bucket) bucket.push(item);
      else this.cells.set(k, [item]);
    }
  }

  private keyOf(x: number, y: number, z: number): string {
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    const cz = Math.floor(z / this.cellSize);
    return `${cx}:${cy}:${cz}`;
  }

  public queryNear(pos: [number, number, number], maxResults = 16): T[] {
    const cx = Math.floor(pos[0] / this.cellSize);
    const cy = Math.floor(pos[1] / this.cellSize);
    const cz = Math.floor(pos[2] / this.cellSize);
    const out: T[] = [];
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const list = this.cells.get(`${cx + dx}:${cy + dy}:${cz + dz}`);
          if (list) {
            for (const item of list) {
              out.push(item);
              if (out.length >= maxResults) return out;
            }
          }
        }
      }
    }
    return out;
  }
}

/**
 * Optional inline Web Worker wrapper that offloads heavy point cloud generation off the main thread
 * while gracefully falling back to synchronous execution in headless/test/restricted environments.
 */
const WORKER_INLINED_KINDS = new Set<ProceduralGeometryKind>([
  'galaxy_spiral',
  'galaxy_dust',
  'galaxy_elliptical',
  'galaxy_dwarf',
  'galaxy_agn',
  'nebula_reflection',
  'nebula_dark',
  'asteroid_belt',
]);

export async function generateProceduralPointCloudAsync(
  spec: ProceduralPointCloudSpec
): Promise<ProceduralPointCloudResult> {
  if (
    !WORKER_INLINED_KINDS.has(spec.kind) ||
    typeof Worker === 'undefined' ||
    typeof Blob === 'undefined' ||
    typeof URL === 'undefined'
  ) {
    return generateProceduralPointCloud(spec);
  }
  try {
    const workerCode = `
      self.onmessage = function(e) {
        const spec = e.data;
        const count = Math.max(12, Math.floor(spec.count));
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        let a = (spec.seed || 42) >>> 0;
        const rng = () => {
          a |= 0; a = (a + 0x6d2b79f5) | 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
        const gp = () => {
          const u1 = Math.max(1e-6, rng()), u2 = rng(), m = Math.sqrt(-2 * Math.log(u1));
          return [m * Math.cos(6.2831853 * u2), m * Math.sin(6.2831853 * u2)];
        };
        const R = spec.radius;
        const pCol = spec.primaryColor || [0.68, 0.84, 1.0];
        const sCol = spec.secondaryColor || [1.0, 0.82, 0.56];
        for (let i = 0; i < count; i++) {
          let x = 0, y = 0, z = 0, rC = pCol[0], gC = pCol[1], bC = pCol[2], sz = 1.0;
          if (spec.kind === 'galaxy_spiral') {
            const arms = spec.arms || 4;
            if (i < count * 0.22) {
              const [gx, gy] = gp(), [gz] = gp();
              x = gx * R * 0.14; y = gy * R * 0.068; z = gz * R * 0.1;
              rC = 1; gC = 0.89; bC = 0.64; sz = 1.2 + rng() * 0.7;
            } else {
              const armIdx = i % arms;
              const frac = Math.pow(rng(), 0.72);
              const rad = R * (0.09 + frac * 0.91);
              const [sA, sB] = gp();
              const angle = (armIdx * 6.2831853) / arms + frac * (arms === 2 ? 3.85 : 4.75) + sA * (0.12 + frac * 0.25);
              x = Math.cos(angle) * rad + sB * R * 0.025;
              y = sB * R * (0.048 / (1 + frac * 2.4));
              z = Math.sin(angle) * rad + sA * R * 0.02;
              const roll = rng();
              if (roll > 0.9 && frac > 0.22) {
                rC = 0.98; gC = 0.34; bC = 0.66; sz = 1.8 + rng() * 1.0;
              } else if (roll < 0.14 && frac > 0.3) {
                rC = 0.56; gC = 0.78; bC = 1.0; sz = 1.45 + rng() * 0.9;
              } else {
                const cm = Math.max(0, 1 - frac * 1.35);
                rC = pCol[0] * (1 - cm) + sCol[0] * cm;
                gC = pCol[1] * (1 - cm) + sCol[1] * cm;
                bC = pCol[2] * (1 - cm) + sCol[2] * cm;
                sz = 0.72 + rng();
              }
            }
          } else if (spec.kind === 'galaxy_dust') {
            const arms = spec.arms || 4;
            const armIdx = i % arms;
            const frac = 0.08 + Math.pow(rng(), 0.78) * 0.82;
            const rad = R * frac;
            const [sA, sB] = gp();
            const angle = (armIdx * 6.2831853) / arms + frac * (arms === 2 ? 3.85 : 4.75) - 0.16 + sA * 0.09;
            x = Math.cos(angle) * rad;
            y = sB * R * 0.022;
            z = Math.sin(angle) * rad;
            rC = 0.14; gC = 0.08; bC = 0.05; sz = 2.6 + rng() * 2.1;
          } else if (spec.kind === 'galaxy_elliptical') {
            const [gx, gy] = gp(), [gz] = gp();
            const rf = Math.pow(rng(), 1.65) * 0.95 + 0.05;
            x = gx * R * 0.34 * rf * 1.28; y = gy * R * 0.28 * rf * 0.85; z = gz * R * 0.31 * rf;
            const cg = Math.max(0.25, 1 - rf);
            rC = 1.0; gC = 0.8 + cg * 0.14; bC = 0.56 + cg * 0.2; sz = 0.85 + cg * 1.3;
          } else if (spec.kind === 'galaxy_dwarf') {
            const [gx, gy] = gp(), [gz] = gp();
            const rs = Math.pow(rng(), 1.35) * 0.85 + 0.08;
            x = gx * R * 0.32 * rs; y = gy * R * 0.22 * rs; z = gz * R * 0.25 * rs;
            const yk = rng() > 0.78;
            rC = yk ? 0.54 : 0.92; gC = yk ? 0.8 : 0.84; bC = yk ? 1.0 : 0.68; sz = yk ? 1.5 : 0.9;
          } else if (spec.kind === 'galaxy_agn') {
            if (i < count * 0.28) {
              const sign = i % 2 === 0 ? 1 : -1;
              const t = Math.pow(rng(), 0.75);
              const [gx, gz] = gp();
              x = gx * R * (0.03 + t * 0.14); y = sign * (R * 0.08 + t * R * 1.25); z = gz * R * (0.03 + t * 0.14);
              rC = 0.48 + t * 0.2; gC = 0.72 + t * 0.18; bC = 1.0; sz = 1.15 + (1 - t) * 1.4;
            } else {
              const ang = rng() * 6.2831853, frac = Math.pow(rng(), 0.68), rad = R * (0.07 + frac * 0.88);
              const [sp] = gp();
              x = Math.cos(ang) * rad; y = sp * R * (0.05 + frac * 0.04); z = Math.sin(ang) * rad;
              rC = frac < 0.28 ? 1.0 : 0.82; gC = frac < 0.28 ? 0.94 : 0.52; bC = frac < 0.28 ? 0.76 : 0.88;
              sz = frac < 0.28 ? 2.1 : 1.05 + rng() * 0.9;
            }
          } else if (spec.kind === 'nebula_reflection') {
            const [gx, gy] = gp(), [gz] = gp();
            x = (gx * 0.48 + Math.sin(gx * 3.1 + gz * 2.2) * 0.25) * R;
            y = gy * 0.34 * R; z = gz * 0.48 * R;
            rC = 0.36; gC = 0.68; bC = 0.98; sz = 2.4 + rng() * 2.2;
          } else if (spec.kind === 'nebula_dark') {
            const [gx, gy] = gp(), [gz] = gp();
            x = ((i % 2 === 0 ? -0.18 : 0.16) + gx * 0.24) * R; y = (gy * 0.28 - 0.04) * R; z = gz * 0.26 * R;
            rC = 0.05; gC = 0.035; bC = 0.045; sz = 3.1 + rng() * 2.5;
          } else {
            const angle = rng() * 6.2831853;
            const rad = R + (rng() - 0.5) * 2.1;
            x = Math.cos(angle) * rad;
            y = (rng() - 0.5) * 0.75;
            z = Math.sin(angle) * rad;
            const tint = 0.55 + rng() * 0.32;
            rC = tint; gC = tint * 0.96; bC = tint * 0.9; sz = 0.65 + rng() * 0.75;
          }
          positions[i * 3] = x; positions[i * 3 + 1] = y; positions[i * 3 + 2] = z;
          colors[i * 3] = rC; colors[i * 3 + 1] = gC; colors[i * 3 + 2] = bC;
          sizes[i] = sz;
        }
        self.postMessage({ positions, colors, sizes, count }, [positions.buffer, colors.buffer, sizes.buffer]);
      };
    `;
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    return await new Promise<ProceduralPointCloudResult>((resolve) => {
      const worker = new Worker(url);
      const cleanup = () => {
        worker.terminate();
        URL.revokeObjectURL(url);
      };
      worker.onmessage = (ev) => {
        cleanup();
        resolve(ev.data as ProceduralPointCloudResult);
      };
      worker.onerror = () => {
        cleanup();
        resolve(generateProceduralPointCloud(spec));
      };
      worker.postMessage(spec);
    });
  } catch {
    return generateProceduralPointCloud(spec);
  }
}
