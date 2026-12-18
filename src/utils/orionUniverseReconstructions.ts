import * as THREE from 'three';
import { AstronomicalModelSpec } from './orionUniverseRealModels';
import {
  createDeepSkyPointShaderMaterial,
  createVolumetricNebulaCloudMaterial,
} from './orionUniverseShaders';

export interface ScientificReconstructionResult {
  highGroup: THREE.Group;
  midGroup: THREE.Group;
  farGroup: THREE.Group;
  disposableGeometries: THREE.BufferGeometry[];
  disposableMaterials: THREE.Material[];
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function gaussian(rand: () => number): number {
  const u = Math.max(1e-6, rand());
  const v = rand();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function makePoints(
  positions: Float32Array,
  colors: Float32Array,
  sizes: Float32Array,
  opts: {
    baseSize: number;
    opacity: number;
    additive?: boolean;
    volumetric?: boolean;
    enableSpikes?: boolean;
  },
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[]
): THREE.Points {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geos.push(geo);

  const mat = opts.volumetric
    ? createVolumetricNebulaCloudMaterial({
        baseSize: opts.baseSize,
        opacity: opts.opacity,
        additive: opts.additive ?? true,
      })
    : createDeepSkyPointShaderMaterial({
        baseSize: opts.baseSize,
        opacity: opts.opacity,
        additive: opts.additive ?? true,
        enableSpikes: opts.enableSpikes ?? false,
      });
  mats.push(mat);
  return new THREE.Points(geo, mat);
}

function buildSpiralDisk(
  cfg: {
    radius: number;
    arms: number;
    twist: number;
    count: number;
    dustCount: number;
    bulgeRatio: number;
    barLength?: number;
    barAngleRad?: number;
    thickness: number;
    armSpread: number;
    coreHex: string;
    armHex: string;
    hiiHex?: string;
    dustHex?: string;
    seed: number;
    starScale?: number;
  },
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[]
): THREE.Group {
  const grp = new THREE.Group();
  const rand = seededRand(cfg.seed);
  const pos = new Float32Array(cfg.count * 3);
  const col = new Float32Array(cfg.count * 3);
  const sz = new Float32Array(cfg.count);
  const coreC = new THREE.Color(cfg.coreHex);
  const armC = new THREE.Color(cfg.armHex);
  const hiiC = new THREE.Color(cfg.hiiHex || '#f472b6');
  const tmp = new THREE.Color();
  const barLen = cfg.barLength ?? 0;
  const barAng = cfg.barAngleRad ?? 0;

  for (let i = 0; i < cfg.count; i++) {
    const rPick = rand();
    let x = 0;
    let y = 0;
    let z = 0;
    let isBulge = false;
    let isHii = false;

    if (rPick < cfg.bulgeRatio) {
      isBulge = true;
      const rr = Math.pow(rand(), 1.8) * cfg.radius * 0.28;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      x = rr * Math.sin(phi) * Math.cos(theta) * (barLen > 0 ? 1.4 : 1.0);
      y = rr * Math.cos(phi) * 0.58;
      z = rr * Math.sin(phi) * Math.sin(theta) * (barLen > 0 ? 0.78 : 1.0);
      if (barLen > 0) {
        const bx = x * Math.cos(barAng) - z * Math.sin(barAng);
        const bz = x * Math.sin(barAng) + z * Math.cos(barAng);
        x = bx;
        z = bz;
      }
    } else if (barLen > 0 && rPick < cfg.bulgeRatio + 0.1) {
      const t = (rand() * 2 - 1) * barLen * cfg.radius;
      const w = gaussian(rand) * cfg.radius * 0.065;
      x = t * Math.cos(barAng) - w * Math.sin(barAng);
      z = t * Math.sin(barAng) + w * Math.cos(barAng);
      y = gaussian(rand) * cfg.thickness * 0.55;
      isBulge = true;
    } else {
      const armIdx = i % cfg.arms;
      const radialT = Math.pow(rand(), 0.72);
      const rad = (0.14 + radialT * 0.86) * cfg.radius;
      const baseAngle =
        (armIdx / cfg.arms) * Math.PI * 2 +
        Math.log(1 + radialT * 6.0) * cfg.twist +
        barAng;
      const scatter = gaussian(rand) * cfg.armSpread * (0.35 + radialT * 0.85);
      const ang = baseAngle + scatter;
      x = Math.cos(ang) * rad;
      z = Math.sin(ang) * rad;
      y = gaussian(rand) * cfg.thickness * (1 - radialT * 0.55);
      isHii = cfg.hiiHex !== undefined && rand() > 0.91 && radialT > 0.2 && radialT < 0.9;
    }

    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;

    if (isHii) {
      tmp.copy(hiiC);
      sz[i] = 1.65 * (cfg.starScale ?? 1);
    } else if (isBulge) {
      tmp.copy(coreC).lerp(new THREE.Color('#fffbeb'), rand() * 0.35);
      sz[i] = (0.95 + rand() * 1.15) * (cfg.starScale ?? 1);
    } else {
      const distNorm = Math.min(1, Math.hypot(x, z) / cfg.radius);
      tmp.copy(coreC).lerp(armC, Math.pow(distNorm, 0.72));
      sz[i] = (0.7 + rand() * 0.9) * (cfg.starScale ?? 1);
    }
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
  }

  grp.add(
    makePoints(
      pos,
      col,
      sz,
      { baseSize: 22, opacity: 0.9, additive: true },
      geos,
      mats
    )
  );

  // Dark absorbing dust lanes tucked along inner rim of spiral arms
  if (cfg.dustCount > 0) {
    const dPos = new Float32Array(cfg.dustCount * 3);
    const dCol = new Float32Array(cfg.dustCount * 3);
    const dSz = new Float32Array(cfg.dustCount);
    const dColor = new THREE.Color(cfg.dustHex || '#451a03');
    for (let i = 0; i < cfg.dustCount; i++) {
      const armIdx = i % cfg.arms;
      const radialT = 0.16 + Math.pow(rand(), 0.85) * 0.78;
      const rad = radialT * cfg.radius;
      const ang =
        (armIdx / cfg.arms) * Math.PI * 2 +
        Math.log(1 + radialT * 6.0) * cfg.twist +
        barAng -
        0.13 +
        gaussian(rand) * cfg.armSpread * 0.45;
      dPos[i * 3] = Math.cos(ang) * rad;
      dPos[i * 3 + 1] = gaussian(rand) * cfg.thickness * 0.35;
      dPos[i * 3 + 2] = Math.sin(ang) * rad;
      dCol[i * 3] = dColor.r;
      dCol[i * 3 + 1] = dColor.g;
      dCol[i * 3 + 2] = dColor.b;
      dSz[i] = 1.4 + rand() * 1.4;
    }
    grp.add(
      makePoints(
        dPos,
        dCol,
        dSz,
        { baseSize: 34, opacity: 0.56, additive: false, volumetric: true },
        geos,
        mats
      )
    );
  }

  return grp;
}

function buildCoreMesh(
  radius: number,
  colorHex: string,
  scale: [number, number, number],
  opacity: number,
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[]
): THREE.Mesh {
  const geo = new THREE.SphereGeometry(radius, 22, 16);
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  geos.push(geo);
  mats.push(mat);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(...scale);
  return mesh;
}

function buildHomunculusNebula(
  r: number,
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[]
): THREE.Group {
  const grp = new THREE.Group();
  // Twin hourglass bipolar lobes using LatheGeometry (authentic Homunculus silhouette)
  const lobePts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24; // 0 = waist, 1 = pole
    const y = t * r * 1.38;
    const rad = Math.max(0.04, r * 0.82 * Math.sin(Math.pow(t, 0.7) * Math.PI) * (0.28 + 0.72 * t));
    lobePts.push(new THREE.Vector2(rad, y));
  }
  const upperGeo = new THREE.LatheGeometry(lobePts, 36);
  const lowerGeo = upperGeo.clone();
  lowerGeo.scale(1, -1, 1);
  geos.push(upperGeo, lowerGeo);

  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xe69f66,
    emissive: 0x9a4b1f,
    emissiveIntensity: 0.75,
    roughness: 0.68,
    metalness: 0.05,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  mats.push(shellMat);

  grp.add(new THREE.Mesh(upperGeo, shellMat), new THREE.Mesh(lowerGeo, shellMat));

  // Equatorial skirt disk (observed from 1843 Great Eruption)
  const skirtGeo = new THREE.RingGeometry(r * 0.16, r * 1.18, 48, 2);
  const skirtMat = new THREE.MeshBasicMaterial({
    color: 0xfdba74,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  geos.push(skirtGeo);
  mats.push(skirtMat);
  const skirt = new THREE.Mesh(skirtGeo, skirtMat);
  skirt.rotation.x = Math.PI / 2;
  grp.add(skirt);

  // Dusty mottled filament cloud hugging lobes
  const rand = seededRand(404);
  const cnt = 520;
  const pos = new Float32Array(cnt * 3);
  const col = new Float32Array(cnt * 3);
  const sz = new Float32Array(cnt);
  const c1 = new THREE.Color('#fdba74');
  const c2 = new THREE.Color('#7c2d12');
  const tmp = new THREE.Color();
  for (let i = 0; i < cnt; i++) {
    const sign = i % 2 === 0 ? 1 : -1;
    const t = 0.08 + rand() * 0.9;
    const ang = rand() * Math.PI * 2;
    const rr = r * 0.8 * Math.sin(Math.pow(t, 0.7) * Math.PI) * (0.28 + 0.72 * t) * (0.94 + rand() * 0.14);
    pos[i * 3] = Math.cos(ang) * rr;
    pos[i * 3 + 1] = sign * t * r * 1.38;
    pos[i * 3 + 2] = Math.sin(ang) * rr;
    tmp.copy(c1).lerp(c2, rand() * 0.75);
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
    sz[i] = 1.4 + rand() * 1.2;
  }
  grp.add(makePoints(pos, col, sz, { baseSize: 28, opacity: 0.48, volumetric: true }, geos, mats));

  // Central hypergiant binary core
  grp.add(buildCoreMesh(r * 0.12, '#e0f2fe', [1, 1, 1], 0.98, geos, mats));
  return grp;
}

function buildPillarsPreview(
  r: number,
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[]
): THREE.Group {
  const grp = new THREE.Group();
  // 3 distinct sculpted dust columns (Elephant trunks) leaning toward ionizing cluster
  const pillars = [
    { x: -r * 0.62, z: -r * 0.1, h: r * 2.15, w: r * 0.34, lean: 0.24 },
    { x: 0.05, z: r * 0.18, h: r * 1.62, w: r * 0.29, lean: 0.18 },
    { x: r * 0.64, z: -r * 0.08, h: r * 1.15, w: r * 0.25, lean: 0.2 },
  ];
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x6b3f23,
    emissive: 0x3b1f0e,
    emissiveIntensity: 0.55,
    roughness: 0.88,
    metalness: 0.02,
  });
  mats.push(baseMat);

  for (const p of pillars) {
    const geo = new THREE.CylinderGeometry(p.w * 0.42, p.w, p.h, 18, 12);
    const attr = geo.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      const vx = attr.getX(i);
      const vy = attr.getY(i);
      const vz = attr.getZ(i);
      const n = 1 + 0.16 * Math.sin(vy * 6.5 + vx * 4.2) * Math.cos(vz * 5.3);
      attr.setXYZ(i, vx * n + (vy / p.h) * p.lean * r, vy, vz * n);
    }
    geo.computeVertexNormals();
    geos.push(geo);
    const mesh = new THREE.Mesh(geo, baseMat);
    mesh.position.set(p.x, p.h * 0.32 - r * 0.55, p.z);
    grp.add(mesh);

    // Ionized cyan-blue photoevaporating cap at pillar tip
    grp.add(
      buildCoreMesh(p.w * 0.6, '#38bdf8', [1.1, 0.7, 1.0], 0.34, geos, mats).translateX(p.x + p.lean * r * 0.5).translateY(p.h * 0.82 - r * 0.55).translateZ(p.z)
    );
  }

  // Ambient H II ionization cloud
  const rand = seededRand(1616);
  const cnt = 420;
  const pos = new Float32Array(cnt * 3);
  const col = new Float32Array(cnt * 3);
  const sz = new Float32Array(cnt);
  const c1 = new THREE.Color('#38bdf8');
  const c2 = new THREE.Color('#d97706');
  const tmp = new THREE.Color();
  for (let i = 0; i < cnt; i++) {
    pos[i * 3] = gaussian(rand) * r * 0.95;
    pos[i * 3 + 1] = (rand() - 0.35) * r * 2.0;
    pos[i * 3 + 2] = gaussian(rand) * r * 0.6;
    tmp.copy(c1).lerp(c2, rand());
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
    sz[i] = 1.6 + rand() * 1.5;
  }
  grp.add(makePoints(pos, col, sz, { baseSize: 34, opacity: 0.42, volumetric: true }, geos, mats));
  return grp;
}

function buildPlanetaryBarrel(
  cfg: {
    radius: number;
    barrelLen: number;
    waistRadius: number;
    lobeRadius: number;
    innerHex: string;
    ringHex: string;
    outerHex?: string;
    knots?: number;
    seed: number;
  },
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[]
): THREE.Group {
  const grp = new THREE.Group();
  // Inner [O III] / He II glowing ionized core shell
  grp.add(
    buildCoreMesh(
      cfg.waistRadius * 0.85,
      cfg.innerHex,
      [1, 1.15, 1],
      0.34,
      geos,
      mats
    )
  );

  // Equatorial dense torus ring
  const ringGeo = new THREE.TorusGeometry(cfg.waistRadius, cfg.radius * 0.22, 20, 48);
  const ringMat = new THREE.MeshBasicMaterial({
    color: cfg.ringHex,
    transparent: true,
    opacity: 0.36,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  geos.push(ringGeo);
  mats.push(ringMat);
  grp.add(new THREE.Mesh(ringGeo, ringMat));

  // Bipolar lobes (for M27 Dumbbell & M57 Barrel)
  if (cfg.barrelLen > 0.05) {
    const lobeGeo = new THREE.SphereGeometry(cfg.lobeRadius, 24, 18);
    const lobeMat = new THREE.MeshBasicMaterial({
      color: cfg.outerHex || cfg.innerHex,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    geos.push(lobeGeo);
    mats.push(lobeMat);
    const topLobe = new THREE.Mesh(lobeGeo, lobeMat);
    topLobe.position.z = cfg.barrelLen;
    topLobe.scale.set(0.95, 0.95, 1.2);
    const botLobe = topLobe.clone();
    botLobe.position.z = -cfg.barrelLen;
    grp.add(topLobe, botLobe);
  }

  // Cometary knots / outer filamentary veil
  const rand = seededRand(cfg.seed);
  const cnt = cfg.knots ?? 380;
  const pos = new Float32Array(cnt * 3);
  const col = new Float32Array(cnt * 3);
  const sz = new Float32Array(cnt);
  const innerC = new THREE.Color(cfg.innerHex);
  const ringC = new THREE.Color(cfg.ringHex);
  const tmp = new THREE.Color();
  for (let i = 0; i < cnt; i++) {
    const ang = rand() * Math.PI * 2;
    const isKnot = rand() > 0.35;
    const rr = isKnot
      ? cfg.waistRadius * (0.86 + rand() * 0.28)
      : cfg.lobeRadius * (0.65 + rand() * 0.55);
    pos[i * 3] = Math.cos(ang) * rr;
    pos[i * 3 + 1] = Math.sin(ang) * rr;
    pos[i * 3 + 2] = isKnot
      ? gaussian(rand) * cfg.radius * 0.24
      : (rand() * 2 - 1) * cfg.barrelLen * 1.15;
    tmp.copy(isKnot ? ringC : innerC);
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
    sz[i] = isKnot ? 1.1 + rand() * 0.9 : 1.7 + rand() * 1.2;
  }
  grp.add(makePoints(pos, col, sz, { baseSize: 28, opacity: 0.52, volumetric: true }, geos, mats));

  // Central hot white dwarf
  grp.add(buildCoreMesh(cfg.radius * 0.06, '#e0f2fe', [1, 1, 1], 0.98, geos, mats));
  return grp;
}

function buildGlobularCluster(
  r: number,
  count: number,
  oblateness: number,
  seed: number,
  multiPop: boolean,
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[]
): THREE.Group {
  const grp = new THREE.Group();
  const rand = seededRand(seed);
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sz = new Float32Array(count);
  const warmC = new THREE.Color('#fde68a');
  const giantC = new THREE.Color('#fb923c');
  const blueC = new THREE.Color('#93c5fd');
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    // King-like core-concentrated radial profile
    const u = rand();
    const rad = r * 1.45 * Math.pow(u, 2.35);
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    pos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = rad * Math.cos(phi) * (1 - oblateness);
    pos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);

    const p = rand();
    if (p > 0.9) tmp.copy(blueC);
    else if (p > 0.72) tmp.copy(giantC);
    else if (multiPop && p > 0.55) tmp.set('#e2e8f0');
    else tmp.copy(warmC);
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
    sz[i] = (0.75 + Math.pow(rand(), 2.2) * 1.85) * (rad < r * 0.35 ? 1.15 : 0.9);
  }
  grp.add(
    makePoints(
      pos,
      col,
      sz,
      { baseSize: 19, opacity: 0.95, additive: true, enableSpikes: true },
      geos,
      mats
    )
  );
  grp.add(buildCoreMesh(r * 0.42, '#fef3c7', [1, 1 - oblateness, 1], 0.25, geos, mats));
  return grp;
}

function buildPleiades(
  r: number,
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[]
): THREE.Group {
  const grp = new THREE.Group();
  // Named relative 3D positions of the brightest B-type Pleiades stars (scaled)
  const sisters: [number, number, number, number][] = [
    [0.0, 0.0, 0.0, 0.14], // Alcyone
    [-0.78, -0.35, -0.25, 0.11], // Merope
    [-1.08, 0.22, 0.38, 0.1], // Electra
    [-0.55, 0.58, -0.32, 0.1], // Maia
    [-0.86, 0.78, 0.15, 0.095], // Taygeta
    [0.82, -0.18, 0.22, 0.115], // Atlas
    [0.88, 0.15, 0.12, 0.09], // Pleione
    [-1.12, 0.46, -0.12, 0.08], // Celaeno
    [-0.65, 0.94, 0.28, 0.075], // Asterope
  ];
  const starMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  mats.push(starMat);
  for (const [sx, sy, sz, sr] of sisters) {
    const g = new THREE.SphereGeometry(r * sr, 14, 10);
    geos.push(g);
    const m = new THREE.Mesh(g, starMat);
    m.position.set(sx * r, sy * r, sz * r);
    grp.add(m);
  }

  // Surrounding faint open cluster members
  const rand = seededRand(4545);
  const sCnt = 240;
  const sPos = new Float32Array(sCnt * 3);
  const sCol = new Float32Array(sCnt * 3);
  const sSz = new Float32Array(sCnt);
  const bc = new THREE.Color('#93c5fd');
  const wc = new THREE.Color('#e0f2fe');
  const tmp = new THREE.Color();
  for (let i = 0; i < sCnt; i++) {
    sPos[i * 3] = gaussian(rand) * r * 0.95;
    sPos[i * 3 + 1] = gaussian(rand) * r * 0.72;
    sPos[i * 3 + 2] = gaussian(rand) * r * 0.85;
    tmp.copy(bc).lerp(wc, rand());
    sCol[i * 3] = tmp.r;
    sCol[i * 3 + 1] = tmp.g;
    sCol[i * 3 + 2] = tmp.b;
    sSz[i] = 0.85 + Math.pow(rand(), 2) * 1.6;
  }
  grp.add(
    makePoints(
      sPos,
      sCol,
      sSz,
      { baseSize: 22, opacity: 0.95, additive: true, enableSpikes: true },
      geos,
      mats
    )
  );

  // Blue reflection Merope dust wisps
  const wCnt = 260;
  const wPos = new Float32Array(wCnt * 3);
  const wCol = new Float32Array(wCnt * 3);
  const wSz = new Float32Array(wCnt);
  const nCol = new THREE.Color('#38bdf8');
  for (let i = 0; i < wCnt; i++) {
    const anchor = sisters[i % 5];
    wPos[i * 3] = (anchor[0] + gaussian(rand) * 0.42) * r;
    wPos[i * 3 + 1] = (anchor[1] + gaussian(rand) * 0.34) * r;
    wPos[i * 3 + 2] = (anchor[2] + gaussian(rand) * 0.38) * r;
    wCol[i * 3] = nCol.r;
    wCol[i * 3 + 1] = nCol.g;
    wCol[i * 3 + 2] = nCol.b;
    wSz[i] = 1.6 + rand() * 1.5;
  }
  grp.add(makePoints(wPos, wCol, wSz, { baseSize: 34, opacity: 0.3, volumetric: true }, geos, mats));
  return grp;
}

/**
 * Builds object-specific, scientifically informed 3D geometries for all 16 Tier-B reconstructions
 * and instant previews for Tier-A NASA GLB/STL objects (never generic spheres or identical disks).
 */
export function buildScientificReconstructionModel(
  spec: AstronomicalModelSpec,
  radius: number,
  particleScale = 1.0
): ScientificReconstructionResult {
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const highGroup = new THREE.Group();
  highGroup.name = `orion-sci-recon-${spec.id}`;
  const r = Math.max(0.8, radius * 1.9);
  const p = Math.max(0.35, Math.min(1.3, particleScale));

  switch (spec.id) {
    case 'milky-way': {
      const disk = buildSpiralDisk(
        {
          radius: r * 1.5,
          arms: 4,
          twist: 3.1,
          count: Math.round(1600 * p),
          dustCount: Math.round(420 * p),
          bulgeRatio: 0.16,
          barLength: 0.28,
          barAngleRad: THREE.MathUtils.degToRad(27),
          thickness: r * 0.08,
          armSpread: 0.28,
          coreHex: '#fde68a',
          armHex: '#60a5fa',
          hiiHex: '#fb7185',
          seed: 1001,
        },
        disposableGeometries,
        disposableMaterials
      );
      // Sun position marker at ~26.6 kly (0.51 radius along Orion spur)
      const sunMarker = buildCoreMesh(r * 0.045, '#fde047', [1, 1, 1], 0.95, disposableGeometries, disposableMaterials);
      sunMarker.position.set(r * 0.56, r * 0.02, r * 0.42);
      disk.add(sunMarker);
      highGroup.add(disk);
      break;
    }

    case 'm31-andromeda': {
      highGroup.add(
        buildSpiralDisk(
          {
            radius: r * 1.65,
            arms: 2,
            twist: 4.0,
            count: Math.round(1700 * p),
            dustCount: Math.round(460 * p),
            bulgeRatio: 0.24,
            thickness: r * 0.09,
            armSpread: 0.24,
            coreHex: '#fcd34d',
            armHex: '#93c5fd',
            hiiHex: '#f472b6',
            dustHex: '#422006',
            seed: 3101,
          },
          disposableGeometries,
          disposableMaterials
        )
      );
      highGroup.add(buildCoreMesh(r * 0.24, '#fef3c7', [1, 0.55, 1], 0.58, disposableGeometries, disposableMaterials));
      // Subtle satellite hint for M32
      const m32 = buildCoreMesh(r * 0.09, '#fde68a', [1.1, 0.9, 1], 0.55, disposableGeometries, disposableMaterials);
      m32.position.set(r * 0.65, r * 0.14, r * 0.48);
      highGroup.add(m32);
      break;
    }

    case 'm33': {
      highGroup.add(
        buildSpiralDisk(
          {
            radius: r * 1.4,
            arms: 3,
            twist: 2.35,
            count: Math.round(1150 * p),
            dustCount: Math.round(220 * p),
            bulgeRatio: 0.1,
            thickness: r * 0.09,
            armSpread: 0.4,
            coreHex: '#fff7ed',
            armHex: '#60a5fa',
            hiiHex: '#f472b6',
            seed: 3301,
          },
          disposableGeometries,
          disposableMaterials
        )
      );
      break;
    }

    case 'm51': {
      // Grand-design 2-arm NGC 5194
      highGroup.add(
        buildSpiralDisk(
          {
            radius: r * 1.38,
            arms: 2,
            twist: 3.4,
            count: Math.round(1450 * p),
            dustCount: Math.round(360 * p),
            bulgeRatio: 0.18,
            thickness: r * 0.075,
            armSpread: 0.22,
            coreHex: '#fde68a',
            armHex: '#7dd3fc',
            hiiHex: '#f472b6',
            seed: 5101,
          },
          disposableGeometries,
          disposableMaterials
        )
      );
      // Companion galaxy NGC 5195
      const comp = buildCoreMesh(r * 0.34, '#fcd34d', [1.15, 0.72, 1.0], 0.58, disposableGeometries, disposableMaterials);
      comp.position.set(r * 1.42, r * 0.16, -r * 0.48);
      highGroup.add(comp);
      // Tidal bridge filament
      const bPts = [
        new THREE.Vector3(r * 0.85, 0, -r * 0.2),
        new THREE.Vector3(r * 1.16, r * 0.08, -r * 0.36),
        new THREE.Vector3(r * 1.4, r * 0.14, -r * 0.46),
      ];
      const bGeo = new THREE.BufferGeometry().setFromPoints(bPts);
      const bMat = new THREE.LineBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.55 });
      disposableGeometries.push(bGeo);
      disposableMaterials.push(bMat);
      highGroup.add(new THREE.Line(bGeo, bMat));
      break;
    }

    case 'm104': {
      // Huge bright elliptical bulge + crisp equatorial dark dust ring (Sombrero!)
      highGroup.add(buildCoreMesh(r * 0.92, '#fde68a', [1.28, 0.68, 1.28], 0.44, disposableGeometries, disposableMaterials));
      highGroup.add(buildCoreMesh(r * 0.42, '#fffbeb', [1.18, 0.64, 1.18], 0.72, disposableGeometries, disposableMaterials));
      const rand = seededRand(1040);
      const cnt = Math.round(920 * p);
      const pos = new Float32Array(cnt * 3);
      const col = new Float32Array(cnt * 3);
      const sz = new Float32Array(cnt);
      const dCol = new THREE.Color('#451a03');
      for (let i = 0; i < cnt; i++) {
        const ang = rand() * Math.PI * 2;
        const rr = r * (0.9 + rand() * 0.56);
        pos[i * 3] = Math.cos(ang) * rr;
        pos[i * 3 + 1] = gaussian(rand) * r * 0.04;
        pos[i * 3 + 2] = Math.sin(ang) * rr;
        col[i * 3] = dCol.r;
        col[i * 3 + 1] = dCol.g;
        col[i * 3 + 2] = dCol.b;
        sz[i] = 1.6 + rand() * 1.1;
      }
      highGroup.add(
        makePoints(pos, col, sz, { baseSize: 28, opacity: 0.76, additive: false, volumetric: true }, disposableGeometries, disposableMaterials)
      );
      break;
    }

    case 'm82': {
      // Edge-on starburst cigar disk
      highGroup.add(buildCoreMesh(r * 0.34, '#fef3c7', [3.2, 0.52, 0.75], 0.68, disposableGeometries, disposableMaterials));
      // Bipolar red H-alpha superwind plumes
      const rand = seededRand(8201);
      const wCnt = Math.round(780 * p);
      const pos = new Float32Array(wCnt * 3);
      const col = new Float32Array(wCnt * 3);
      const sz = new Float32Array(wCnt);
      const redC = new THREE.Color('#fb7185');
      const deepC = new THREE.Color('#be123c');
      const tmp = new THREE.Color();
      for (let i = 0; i < wCnt; i++) {
        const sign = i % 2 === 0 ? 1 : -1;
        const h = Math.pow(rand(), 0.75) * r * 1.55;
        const coneR = r * (0.18 + (h / (r * 1.55)) * 0.62);
        const ang = rand() * Math.PI * 2;
        pos[i * 3] = Math.cos(ang) * coneR * (0.4 + rand() * 0.7);
        pos[i * 3 + 1] = sign * h;
        pos[i * 3 + 2] = Math.sin(ang) * coneR * 0.55;
        tmp.copy(redC).lerp(deepC, h / (r * 1.55));
        col[i * 3] = tmp.r;
        col[i * 3 + 1] = tmp.g;
        col[i * 3 + 2] = tmp.b;
        sz[i] = 1.6 + rand() * 1.3;
      }
      highGroup.add(
        makePoints(pos, col, sz, { baseSize: 30, opacity: 0.52, volumetric: true }, disposableGeometries, disposableMaterials)
      );
      break;
    }

    case 'lmc-large-magellanic-cloud': {
      // Offset stellar bar + irregular disk + Tarantula Nebula (30 Doradus) pink knot
      highGroup.add(buildCoreMesh(r * 0.36, '#e2e8f0', [2.1, 0.25, 0.55], 0.42, disposableGeometries, disposableMaterials));
      const rand = seededRand(5390);
      const cnt = Math.round(900 * p);
      const pos = new Float32Array(cnt * 3);
      const col = new Float32Array(cnt * 3);
      const sz = new Float32Array(cnt);
      const bc = new THREE.Color('#93c5fd');
      const pink = new THREE.Color('#fb7185');
      const tmp = new THREE.Color();
      for (let i = 0; i < cnt; i++) {
        const isTarantula = i < cnt * 0.14;
        if (isTarantula) {
          pos[i * 3] = r * 0.65 + gaussian(rand) * r * 0.14;
          pos[i * 3 + 1] = gaussian(rand) * r * 0.08;
          pos[i * 3 + 2] = -r * 0.22 + gaussian(rand) * r * 0.14;
          tmp.copy(pink);
          sz[i] = 1.8 + rand() * 1.2;
        } else {
          pos[i * 3] = gaussian(rand) * r * 0.85;
          pos[i * 3 + 1] = gaussian(rand) * r * 0.16;
          pos[i * 3 + 2] = gaussian(rand) * r * 0.68;
          tmp.copy(bc).lerp(new THREE.Color('#fff7ed'), rand() * 0.45);
          sz[i] = 0.8 + rand() * 0.9;
        }
        col[i * 3] = tmp.r;
        col[i * 3 + 1] = tmp.g;
        col[i * 3 + 2] = tmp.b;
      }
      highGroup.add(makePoints(pos, col, sz, { baseSize: 24, opacity: 0.86 }, disposableGeometries, disposableMaterials));
      break;
    }

    case 'ngc-292-smc': {
      const rand = seededRand(2920);
      const cnt = Math.round(620 * p);
      const pos = new Float32Array(cnt * 3);
      const col = new Float32Array(cnt * 3);
      const sz = new Float32Array(cnt);
      const c1 = new THREE.Color('#bfdbfe');
      const c2 = new THREE.Color('#f472b6');
      const tmp = new THREE.Color();
      for (let i = 0; i < cnt; i++) {
        pos[i * 3] = gaussian(rand) * r * 0.95;
        pos[i * 3 + 1] = gaussian(rand) * r * 0.34;
        pos[i * 3 + 2] = gaussian(rand) * r * 0.42;
        tmp.copy(rand() > 0.86 ? c2 : c1);
        col[i * 3] = tmp.r;
        col[i * 3 + 1] = tmp.g;
        col[i * 3 + 2] = tmp.b;
        sz[i] = 0.9 + rand() * 1.1;
      }
      highGroup.add(makePoints(pos, col, sz, { baseSize: 22, opacity: 0.85 }, disposableGeometries, disposableMaterials));
      break;
    }

    case 'eta-carinae': {
      highGroup.add(buildHomunculusNebula(r, disposableGeometries, disposableMaterials));
      break;
    }

    case 'm16': {
      highGroup.add(buildPillarsPreview(r, disposableGeometries, disposableMaterials));
      break;
    }

    case 'ngc-3372': {
      // Carina ionized cavity walls + dust pillar silhouettes + Trumpler OB stars
      const rand = seededRand(3372);
      const cnt = Math.round(920 * p);
      const pos = new Float32Array(cnt * 3);
      const col = new Float32Array(cnt * 3);
      const sz = new Float32Array(cnt);
      const gold = new THREE.Color('#f59e0b');
      const cyan = new THREE.Color('#38bdf8');
      const rose = new THREE.Color('#fb7185');
      const tmp = new THREE.Color();
      for (let i = 0; i < cnt; i++) {
        const ang = rand() * Math.PI * 2;
        const rr = r * (0.55 + rand() * 0.82);
        pos[i * 3] = Math.cos(ang) * rr;
        pos[i * 3 + 1] = (rand() - 0.5) * r * 1.45;
        pos[i * 3 + 2] = Math.sin(ang) * rr * 0.65;
        const pick = rand();
        tmp.copy(pick < 0.4 ? gold : pick < 0.72 ? cyan : rose);
        col[i * 3] = tmp.r;
        col[i * 3 + 1] = tmp.g;
        col[i * 3 + 2] = tmp.b;
        sz[i] = 1.6 + rand() * 1.7;
      }
      highGroup.add(makePoints(pos, col, sz, { baseSize: 34, opacity: 0.44, volumetric: true }, disposableGeometries, disposableMaterials));
      highGroup.add(buildCoreMesh(r * 0.14, '#e0f2fe', [1, 1, 1], 0.85, disposableGeometries, disposableMaterials));
      break;
    }

    case 'ngc-7293': {
      highGroup.add(
        buildPlanetaryBarrel(
          {
            radius: r,
            barrelLen: r * 0.34,
            waistRadius: r * 0.78,
            lobeRadius: r * 0.58,
            innerHex: '#38bdf8',
            ringHex: '#f97316',
            outerHex: '#f43f5e',
            knots: Math.round(460 * p),
            seed: 7293,
          },
          disposableGeometries,
          disposableMaterials
        )
      );
      break;
    }

    case 'm57': {
      highGroup.add(
        buildPlanetaryBarrel(
          {
            radius: r,
            barrelLen: r * 0.56,
            waistRadius: r * 0.68,
            lobeRadius: r * 0.54,
            innerHex: '#2dd4bf',
            ringHex: '#f97316',
            outerHex: '#60a5fa',
            knots: Math.round(400 * p),
            seed: 5700,
          },
          disposableGeometries,
          disposableMaterials
        )
      );
      break;
    }

    case 'm27': {
      highGroup.add(
        buildPlanetaryBarrel(
          {
            radius: r,
            barrelLen: r * 0.72,
            waistRadius: r * 0.48,
            lobeRadius: r * 0.64,
            innerHex: '#2dd4bf',
            ringHex: '#fb7185',
            outerHex: '#38bdf8',
            knots: Math.round(420 * p),
            seed: 2700,
          },
          disposableGeometries,
          disposableMaterials
        )
      );
      break;
    }

    case 'm13-hercules': {
      highGroup.add(
        buildGlobularCluster(r, Math.round(1150 * p), 0.04, 1300, false, disposableGeometries, disposableMaterials)
      );
      break;
    }

    case 'ngc-5139': {
      highGroup.add(
        buildGlobularCluster(r * 1.08, Math.round(1450 * p), 0.17, 5139, true, disposableGeometries, disposableMaterials)
      );
      break;
    }

    case 'pleiades-m45': {
      highGroup.add(buildPleiades(r, disposableGeometries, disposableMaterials));
      break;
    }

    default: {
      // Instant preview placeholder for auto-loading NASA GLBs (Cassiopeia A, M1, Cygnus Loop)
      const rand = seededRand(spec.id.length * 733);
      const cnt = Math.round(480 * p);
      const pos = new Float32Array(cnt * 3);
      const col = new Float32Array(cnt * 3);
      const sz = new Float32Array(cnt);
      const c1 = new THREE.Color(spec.colorHex);
      const c2 = new THREE.Color(spec.accentHex);
      const tmp = new THREE.Color();
      for (let i = 0; i < cnt; i++) {
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const rr = r * (0.72 + rand() * 0.36);
        pos[i * 3] = rr * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = rr * Math.cos(phi);
        pos[i * 3 + 2] = rr * Math.sin(phi) * Math.sin(theta);
        tmp.copy(c1).lerp(c2, rand());
        col[i * 3] = tmp.r;
        col[i * 3 + 1] = tmp.g;
        col[i * 3 + 2] = tmp.b;
        sz[i] = 1.3 + rand() * 1.1;
      }
      highGroup.add(makePoints(pos, col, sz, { baseSize: 24, opacity: 0.65, volumetric: true }, disposableGeometries, disposableMaterials));
      break;
    }
  }

  // Apply default scientific inclination tilt
  const [tx, ty, tz] = spec.defaultTiltDeg;
  highGroup.rotation.set(
    THREE.MathUtils.degToRad(tx),
    THREE.MathUtils.degToRad(ty),
    THREE.MathUtils.degToRad(tz)
  );

  // Mid LOD: simplified luminous envelope
  const midGroup = new THREE.Group();
  midGroup.add(buildCoreMesh(r * 0.72, spec.colorHex, [1.2, 0.85, 1.0], 0.42, disposableGeometries, disposableMaterials));

  // Far LOD: crisp point core
  const farGroup = new THREE.Group();
  farGroup.add(buildCoreMesh(r * 0.55, spec.colorHex, [1, 1, 1], 0.78, disposableGeometries, disposableMaterials));

  return {
    highGroup,
    midGroup,
    farGroup,
    disposableGeometries,
    disposableMaterials,
  };
}
