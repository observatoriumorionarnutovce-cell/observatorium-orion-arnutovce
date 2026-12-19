import * as THREE from 'three';

export type TextureResolutionTier = 128 | 256 | 512 | 1024;

export type BodyTextureKind =
  | 'earth'
  | 'moon'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'mercury'
  | 'venus'
  | 'europa'
  | 'enceladus'
  | 'titan'
  | 'io'
  | 'ganymede'
  | 'callisto'
  | 'triton'
  | 'phobos'
  | 'deimos';

export interface PlanetaryTextureBundle {
  colorMap: THREE.Texture;
  normalMap?: THREE.Texture;
  bumpMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
  nightLightsMap?: THREE.Texture;
  cloudsMap?: THREE.Texture;
  ringMap?: THREE.Texture;
  creditSk: string;
}

export interface TextureSourceCredit {
  body: BodyTextureKind;
  sourceOrg: string;
  modelTypeSk: 'Procedurálna vedecká rekonštrukcia' | 'Vedecká vizualizácia modelu';
  referenceNotesSk: string;
  licenseSk: string;
}

export const PLANETARY_TEXTURE_CREDITS: Record<BodyTextureKind, TextureSourceCredit> = {
  earth: {
    body: 'earth',
    sourceOrg: 'NASA Blue Marble / Black Marble (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Kontinenty, oceánsky lesk, normálová mapa reliéfu, oblaky a nočné osvetlenie miest',
    licenseSk: 'NASA Open Data Policy (Public Domain) · Lokálna procedurálna generácia',
  },
  mars: {
    body: 'mars',
    sourceOrg: 'NASA MGS MOLA / Viking MDIM (referenčný reliéf)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Olympus Mons, Valles Marineris, čadičové pláne, krátery a polárne čiapočky CO₂',
    licenseSk: 'NASA/JPL Public Domain · Lokálna procedurálna generácia',
  },
  jupiter: {
    body: 'jupiter',
    sourceOrg: 'NASA Juno / Hubble OPAL (referenčný pásový model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Zonálne atmosférické prúdenia a Veľká červená škvrna',
    licenseSk: 'NASA/JPL Open Data · Lokálna procedurálna generácia',
  },
  saturn: {
    body: 'saturn',
    sourceOrg: 'NASA/ESA Cassini Imaging Team (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Zlatisté pásy a prstence C, B, Cassiniho medzera, A, Enckeho medzera a F',
    licenseSk: 'NASA/ESA Open Data · Lokálna procedurálna generácia',
  },
  uranus: {
    body: 'uranus',
    sourceOrg: 'NASA Voyager 2 / Hubble (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Metánová tyrkysová atmosféra a sklonený systém prstencov (97,8°)',
    licenseSk: 'NASA/JPL Open Data · Lokálna procedurálna generácia',
  },
  neptune: {
    body: 'neptune',
    sourceOrg: 'NASA Voyager 2 / Hubble OPAL (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Kobaltová atmosféra, metánové cirry a Veľká tmavá škvrna',
    licenseSk: 'NASA/JPL Open Data · Lokálna procedurálna generácia',
  },
  mercury: {
    body: 'mercury',
    sourceOrg: 'NASA MESSENGER MDIS (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Husto kráterovaný silikátový povrch a reliéfna normálová mapa',
    licenseSk: 'NASA/JHUAPL Open Data · Lokálna procedurálna generácia',
  },
  venus: {
    body: 'venus',
    sourceOrg: 'JAXA Akatsuki / NASA Mariner 10 (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Superrotujúce oblaky kyseliny sírovej v tvare písmena V',
    licenseSk: 'Public Domain Reference · Lokálna procedurálna generácia',
  },
  moon: {
    body: 'moon',
    sourceOrg: 'NASA LRO LROC / Kaguya (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Mesačné moria (maria), vysočiny, krátery s lúčmi a normálová mapa',
    licenseSk: 'NASA/GSFC Open Data · Lokálna procedurálna generácia',
  },
  europa: {
    body: 'europa',
    sourceOrg: 'NASA Galileo / Europa Clipper (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Vodná ľadová kôra pretkaná tektonickými trhlinami (lineae)',
    licenseSk: 'NASA/JPL Open Data · Lokálna procedurálna generácia',
  },
  enceladus: {
    body: 'enceladus',
    sourceOrg: 'NASA/ESA Cassini ISS (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Vysoko odrazivý ľad a južné polárne tigrie pruhy s kryovulkanizmom',
    licenseSk: 'NASA/JPL/SSI Open Data · Lokálna procedurálna generácia',
  },
  titan: {
    body: 'titan',
    sourceOrg: 'NASA/ESA Cassini Huygens (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Hustý oranžový dusíkovo-metánový závoj a polárna hmla',
    licenseSk: 'NASA/ESA Open Data · Lokálna procedurálna generácia',
  },
  io: {
    body: 'io',
    sourceOrg: 'NASA Galileo / Juno JIRAM (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Sírové lávové polia a vulkanické kaldery (Loki Patera, Pele)',
    licenseSk: 'NASA/JPL Open Data · Lokálna procedurálna generácia',
  },
  ganymede: {
    body: 'ganymede',
    sourceOrg: 'NASA Galileo / Juno (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Brázdený jasný ľadový terén a tmavé prastaré oblasti',
    licenseSk: 'NASA/JPL Open Data · Lokálna procedurálna generácia',
  },
  callisto: {
    body: 'callisto',
    sourceOrg: 'NASA Voyager / Galileo (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Prastará silne kráterovaná kôra s impaktnými bazénmi',
    licenseSk: 'NASA/JPL Open Data · Lokálna procedurálna generácia',
  },
  triton: {
    body: 'triton',
    sourceOrg: 'NASA Voyager 2 (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Dusíková ľadová kôra typu cantaloupe, polárna čiapočka a tmavé kryovulkanické šmuhy',
    licenseSk: 'NASA/JPL Open Data · Lokálna procedurálna generácia',
  },
  phobos: {
    body: 'phobos',
    sourceOrg: 'NASA MRO HiRISE / Viking (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Nepravidelné tmavé uhlíkaté teleso s kráterom Stickney a paralelnými brázdami',
    licenseSk: 'NASA/JPL/UA Open Data · Lokálna procedurálna generácia',
  },
  deimos: {
    body: 'deimos',
    sourceOrg: 'NASA MRO HiRISE / Viking (referenčný model)',
    modelTypeSk: 'Procedurálna vedecká rekonštrukcia',
    referenceNotesSk: 'Hladší prachom pokrytý regolit s jemne zaliatymi krátermi',
    licenseSk: 'NASA/JPL/UA Open Data · Lokálna procedurálna generácia',
  },
};

function createNormalMapFromHeightField(
  heights: Float32Array,
  w: number,
  h: number,
  strength: number,
  maxAniso: number
): THREE.DataTexture {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(h - 1, y + 1);
    for (let x = 0; x < w; x++) {
      const xm = (x - 1 + w) % w;
      const xp = (x + 1) % w;
      const dX = (heights[y * w + xp] - heights[y * w + xm]) * strength;
      const dY = (heights[yp * w + x] - heights[ym * w + x]) * strength;
      let nx = -dX;
      let ny = -dY;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;
      const idx = (y * w + x) * 4;
      data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(16, Math.max(1, maxAniso));
  tex.needsUpdate = true;
  return tex;
}

function hash2d(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2d(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2d(ix, iy, seed);
  const b = hash2d(ix + 1, iy, seed);
  const c = hash2d(ix, iy + 1, seed);
  const d = hash2d(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2d(x: number, y: number, seed: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2d(x * freq, y * freq, seed + i * 19);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function ridgeFbm2d(x: number, y: number, seed: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    const v = 1 - Math.abs(valueNoise2d(x * freq, y * freq, seed + i * 31) * 2 - 1);
    sum += amp * v * v;
    freq *= 2.07;
    amp *= 0.5;
  }
  return sum;
}

function configureTexture(tex: THREE.Texture, maxAniso: number, srgb = true): THREE.Texture {
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(16, Math.max(1, maxAniso));
  tex.needsUpdate = true;
  return tex;
}

function makeHeadlessDataTexture(srgb: boolean): THREE.DataTexture {
  const tex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D, ImageData] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  return [canvas, ctx, img];
}

function buildEarthBundle(res: TextureResolutionTier, maxAniso: number): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);
  const [rCan, rCtx, rImg] = makeCanvas(w, h);
  const [bCan, bCtx, bImg] = makeCanvas(w, h);
  const [nCan, nCtx, nImg] = makeCanvas(w, h);
  const [clCan, clCtx, clImg] = makeCanvas(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const nx = Math.cos(ang) * 1.95 + 2.5;
      const nz = Math.sin(ang) * 1.95 + 2.5;
      const ny = v * 3.85;
      const cont = fbm2d(nx + ny * 0.44, nz + ny * 0.86, 11, 5);
      const ridge = ridgeFbm2d(nx * 2.4, nz * 2.4 + ny, 29, 4);
      const microCoast = valueNoise2d(nx * 14, nz * 14 + ny * 22, 137) * 0.045;
      const effCont = cont + microCoast;
      const idx = (y * w + x) * 4;

      if (lat > 0.86 - cont * 0.08) {
        // Polar ice sheet
        cImg.data[idx] = 236;
        cImg.data[idx + 1] = 244;
        cImg.data[idx + 2] = 252;
        cImg.data[idx + 3] = 255;
        rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = 150;
        rImg.data[idx + 3] = 255;
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = 148;
        bImg.data[idx + 3] = 255;
        nImg.data[idx] = nImg.data[idx + 1] = nImg.data[idx + 2] = 0;
        nImg.data[idx + 3] = 255;
      } else if (effCont > 0.515) {
        const elev = (effCont - 0.515) / 0.485;
        const arid = fbm2d(nx * 2.1, nz * 2.1 + v * 4, 41, 4);
        let r = 42;
        let g = 108;
        let b = 60;
        if (elev + ridge * 0.22 > 0.6) {
          // Snow-dusted alpine peaks
          const snow = elev + ridge * 0.22 > 0.74 ? 1 : 0;
          r = snow ? 226 : 140;
          g = snow ? 232 : 128;
          b = snow ? 240 : 114;
        } else if (arid > 0.55 && lat < 0.48) {
          // Deserts & ochre plateaus
          r = Math.round(182 + arid * 34);
          g = Math.round(146 + arid * 22);
          b = Math.round(92 + arid * 18);
        } else {
          r = Math.round(28 + elev * 68);
          g = Math.round(86 + elev * 46);
          b = Math.round(44 + elev * 26);
        }
        cImg.data[idx] = r;
        cImg.data[idx + 1] = g;
        cImg.data[idx + 2] = b;
        cImg.data[idx + 3] = 255;
        rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = 220;
        rImg.data[idx + 3] = 255;
        const bLum = Math.min(255, Math.round(135 + elev * 85 + ridge * 35));
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bLum;
        bImg.data[idx + 3] = 255;

        // Coastal / temperate night city lights clusters
        const cityNoise = fbm2d(nx * 6.5, nz * 6.5 + v * 12, 193, 3);
        const coastalBoost = elev < 0.22 && lat < 0.68 ? 1 : 0.3;
        if (cityNoise * coastalBoost > 0.57) {
          const glow = Math.min(255, Math.round(((cityNoise - 0.54) / 0.3) * 255));
          nImg.data[idx] = glow;
          nImg.data[idx + 1] = Math.round(glow * 0.78);
          nImg.data[idx + 2] = Math.round(glow * 0.42);
          nImg.data[idx + 3] = 255;
        } else {
          nImg.data[idx + 3] = 255;
        }
      } else {
        // Oceans with continental shelf turquoise shallow rim
        const depth = Math.max(0, Math.min(1, cont / 0.515));
        const shelf = depth > 0.88 ? (depth - 0.88) / 0.12 : 0;
        cImg.data[idx] = Math.round(10 + depth * 18 + shelf * 28);
        cImg.data[idx + 1] = Math.round(32 + depth * 54 + shelf * 46);
        cImg.data[idx + 2] = Math.round(88 + depth * 72 + shelf * 30);
        cImg.data[idx + 3] = 255;
        rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = 62; // Specular ocean
        rImg.data[idx + 3] = 255;
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = 72;
        bImg.data[idx + 3] = 255;
        nImg.data[idx + 3] = 255;
      }

      // Multi-scale cyclone & trade-wind cloud formations
      const swirlOffset = Math.sin(v * 9.0) * 0.35;
      const cNoise = fbm2d(
        Math.cos(ang + swirlOffset) * 3.4 + 4,
        Math.sin(ang + swirlOffset) * 3.4 + v * 6.2,
        73,
        5
      );
      const wispy = ridgeFbm2d(nx * 4.5, nz * 4.5 + v * 7, 179, 3);
      const cloudAmt = cNoise * 0.78 + wispy * 0.22;
      const alpha = cloudAmt > 0.52 ? Math.min(235, Math.round(((cloudAmt - 0.52) / 0.32) * 235)) : 0;
      clImg.data[idx] = 246;
      clImg.data[idx + 1] = 250;
      clImg.data[idx + 2] = 255;
      clImg.data[idx + 3] = alpha;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);
  clCtx.putImageData(clImg, 0, 0);

  const heights = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    heights[i] = bImg.data[i * 4] / 255;
  }

  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    normalMap: createNormalMapFromHeightField(heights, w, h, 3.2, maxAniso),
    roughnessMap: configureTexture(new THREE.CanvasTexture(rCan), maxAniso, false),
    bumpMap: configureTexture(new THREE.CanvasTexture(bCan), maxAniso, false),
    nightLightsMap: configureTexture(new THREE.CanvasTexture(nCan), maxAniso, true),
    cloudsMap: configureTexture(new THREE.CanvasTexture(clCan), maxAniso, true),
    creditSk: PLANETARY_TEXTURE_CREDITS.earth.sourceOrg,
  };
}

function buildMarsBundle(res: TextureResolutionTier, maxAniso: number): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);
  const [bCan, bCtx, bImg] = makeCanvas(w, h);
  const heights = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const nx = Math.cos(ang) * 2.2 + 1.5;
      const nz = Math.sin(ang) * 2.2 + 1.5;
      const albedo = fbm2d(nx + v * 2.4, nz + v * 3.1, 107, 5);
      const ridge = ridgeFbm2d(nx * 3.1, nz * 3.1 + v * 4.5, 211, 3);
      const idx = (y * w + x) * 4;

      // Sculpt Olympus Mons volcanic shield & summit caldera around u=0.22, v=0.41
      const oDist = Math.hypot((u - 0.22) * 14, (v - 0.41) * 18);
      const olympusHeight = oDist < 1.0 ? Math.pow(1 - oDist, 1.45) * 0.45 : 0;
      const caldera = oDist < 0.16 ? -0.14 : 0;

      // Sculpt Valles Marineris 4,000 km equatorial canyon trench (u=0.36..0.58, v~0.53)
      const inCanyonSpan = u >= 0.36 && u <= 0.58;
      const canyonCenterV = 0.53 + Math.sin(u * 26) * 0.015;
      const canyonDist = Math.abs(v - canyonCenterV) * 42;
      const canyonDrop =
        inCanyonSpan && canyonDist < 1.0
          ? -0.38 * (1 - canyonDist) * Math.sin(((u - 0.36) / 0.22) * Math.PI)
          : 0;

      if (lat > 0.89 - albedo * 0.05) {
        cImg.data[idx] = 244;
        cImg.data[idx + 1] = 238;
        cImg.data[idx + 2] = 232;
        cImg.data[idx + 3] = 255;
        heights[y * w + x] = 0.72;
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = 185;
        bImg.data[idx + 3] = 255;
      } else {
        const darkBasalt = albedo < 0.45 ? 0.58 : 1.0;
        const canyonShade = canyonDrop < -0.05 ? 0.65 : 1.0;
        const summitDust = olympusHeight > 0.2 ? 1.12 : 1.0;
        cImg.data[idx] = Math.min(255, Math.round((186 + albedo * 42) * darkBasalt * canyonShade * summitDust));
        cImg.data[idx + 1] = Math.min(255, Math.round((84 + albedo * 46) * darkBasalt * canyonShade));
        cImg.data[idx + 2] = Math.min(255, Math.round((46 + albedo * 26) * darkBasalt * canyonShade));
        cImg.data[idx + 3] = 255;

        const hNorm = Math.max(
          0,
          Math.min(1, 0.36 + albedo * 0.36 + ridge * 0.22 + olympusHeight + caldera + canyonDrop)
        );
        heights[y * w + x] = hNorm;
        const bVal = Math.round(hNorm * 255);
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bVal;
        bImg.data[idx + 3] = 255;
      }
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  for (let i = 0; i < 46; i++) {
    const cx = hash2d(i, 1, 77) * w;
    const cy = (0.14 + hash2d(i, 2, 77) * 0.72) * h;
    const cr = (res / 256) * (2 + hash2d(i, 3, 77) * 9);
    bCtx.strokeStyle = 'rgba(245, 245, 245, 0.45)';
    bCtx.lineWidth = 1.4;
    bCtx.beginPath();
    bCtx.arc(cx, cy, cr, 0, Math.PI * 2);
    bCtx.stroke();
    cCtx.fillStyle = 'rgba(84, 34, 20, 0.24)';
    cCtx.beginPath();
    cCtx.arc(cx, cy, cr * 0.85, 0, Math.PI * 2);
    cCtx.fill();
  }

  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    normalMap: createNormalMapFromHeightField(heights, w, h, 4.2, maxAniso),
    bumpMap: configureTexture(new THREE.CanvasTexture(bCan), maxAniso, false),
    creditSk: PLANETARY_TEXTURE_CREDITS.mars.sourceOrg,
  };
}

function buildJupiterBundle(res: TextureResolutionTier, maxAniso: number): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);

  // Great Red Spot centered around u=0.58, v=0.62
  const grsU = 0.58;
  const grsV = 0.62;

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const turb = fbm2d(Math.cos(ang) * 4 + 3, Math.sin(ang) * 4 + v * 12, 313, 4);
      const bandCoord = v * 16 + (turb - 0.5) * 1.45;
      const bandVal = Math.sin(bandCoord * Math.PI) * 0.5 + 0.5;
      const polarDarken = Math.max(0, Math.abs(v - 0.5) * 2 - 0.68) * 1.4;

      let r = 216 - bandVal * 52 - polarDarken * 70;
      let g = 178 - bandVal * 62 - polarDarken * 65;
      let b = 138 - bandVal * 58 - polarDarken * 55;

      // Great Red Spot oval swirl
      const du = (u - grsU) * 1.0;
      const dv = (v - grsV) * 2.1;
      const grsDist = Math.hypot(du * 7.5, dv * 7.5);
      if (grsDist < 1.0) {
        const core = 1 - grsDist;
        const swirl = Math.sin(grsDist * 14 + turb * 3) * 0.15;
        r = Math.min(255, r * (1 - core * 0.78) + (212 + swirl * 35) * (core * 0.78));
        g = Math.max(0, g * (1 - core * 0.78) + (82 + swirl * 25) * (core * 0.78));
        b = Math.max(0, b * (1 - core * 0.78) + (54 + swirl * 20) * (core * 0.78));
      }

      const idx = (y * w + x) * 4;
      cImg.data[idx] = Math.max(30, Math.min(250, Math.round(r)));
      cImg.data[idx + 1] = Math.max(25, Math.min(240, Math.round(g)));
      cImg.data[idx + 2] = Math.max(20, Math.min(220, Math.round(b)));
      cImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);

  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    creditSk: PLANETARY_TEXTURE_CREDITS.jupiter.sourceOrg,
  };
}

function buildSaturnBundle(res: TextureResolutionTier, maxAniso: number): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const turb = fbm2d(Math.cos(ang) * 3, Math.sin(ang) * 3 + v * 9, 419, 3);
      const band = Math.sin((v * 14 + turb * 0.6) * Math.PI) * 0.5 + 0.5;
      const polar = Math.max(0, Math.abs(v - 0.5) * 2 - 0.75) * 1.6;
      const idx = (y * w + x) * 4;
      cImg.data[idx] = Math.round(234 - band * 34 - polar * 55);
      cImg.data[idx + 1] = Math.round(212 - band * 38 - polar * 48);
      cImg.data[idx + 2] = Math.round(160 - band * 40 - polar * 30);
      cImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);

  // Hyper-detailed multi-band Saturn ring texture (C, B, Cassini division, A, Encke, Keeler, F)
  const rw = Math.max(512, res);
  const rh = 32;
  const [rCan, rCtx] = makeCanvas(rw, rh);
  const grad = rCtx.createLinearGradient(0, 0, rw, 0);
  grad.addColorStop(0.0, 'rgba(218, 195, 145, 0.0)');
  grad.addColorStop(0.11, 'rgba(170, 150, 120, 0.24)'); // C ring
  grad.addColorStop(0.22, 'rgba(235, 214, 168, 0.72)');
  grad.addColorStop(0.32, 'rgba(248, 232, 188, 0.96)'); // B ring bright inner
  grad.addColorStop(0.36, 'rgba(222, 198, 154, 0.85)'); // ringlet modulation
  grad.addColorStop(0.46, 'rgba(248, 232, 188, 0.94)'); // B ring outer
  grad.addColorStop(0.512, 'rgba(8, 12, 24, 0.05)'); // Cassini Division gap
  grad.addColorStop(0.57, 'rgba(14, 18, 30, 0.08)');
  grad.addColorStop(0.61, 'rgba(234, 212, 168, 0.8)'); // A ring
  grad.addColorStop(0.77, 'rgba(220, 196, 150, 0.68)');
  grad.addColorStop(0.81, 'rgba(12, 16, 26, 0.14)'); // Encke gap
  grad.addColorStop(0.835, 'rgba(225, 200, 155, 0.7)');
  grad.addColorStop(0.89, 'rgba(18, 22, 34, 0.25)'); // Keeler gap
  grad.addColorStop(0.945, 'rgba(240, 224, 180, 0.44)'); // F ring
  grad.addColorStop(1.0, 'rgba(218, 195, 145, 0.0)');
  rCtx.fillStyle = grad;
  rCtx.fillRect(0, 0, rw, rh);

  // Superimpose fine concentric Cassini/A/B/C ringlet micro-structure
  const rImg = rCtx.getImageData(0, 0, rw, rh);
  for (let x = 0; x < rw; x++) {
    const t = x / rw;
    const mod =
      0.86 +
      0.1 * Math.sin(t * 175) +
      0.06 * Math.cos(t * 410 + 1.1) +
      0.04 * Math.sin(t * 890 + 0.4);
    const inGap = (t > 0.506 && t < 0.578) || (t > 0.805 && t < 0.818) || (t > 0.885 && t < 0.896);
    const gain = inGap ? 1.0 : Math.max(0.58, Math.min(1.12, mod));
    for (let y = 0; y < rh; y++) {
      const idx = (y * rw + x) * 4;
      rImg.data[idx] = Math.min(255, Math.round(rImg.data[idx] * gain));
      rImg.data[idx + 1] = Math.min(255, Math.round(rImg.data[idx + 1] * gain));
      rImg.data[idx + 2] = Math.min(255, Math.round(rImg.data[idx + 2] * gain));
      rImg.data[idx + 3] = Math.min(255, Math.round(rImg.data[idx + 3] * (inGap ? 1.0 : Math.max(0.7, gain))));
    }
  }
  rCtx.putImageData(rImg, 0, 0);

  const ringTex = new THREE.CanvasTexture(rCan);
  ringTex.colorSpace = THREE.SRGBColorSpace;
  ringTex.generateMipmaps = true;
  ringTex.minFilter = THREE.LinearMipmapLinearFilter;
  ringTex.magFilter = THREE.LinearFilter;
  ringTex.anisotropy = Math.min(16, Math.max(1, maxAniso));
  ringTex.needsUpdate = true;

  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    ringMap: ringTex,
    creditSk: PLANETARY_TEXTURE_CREDITS.saturn.sourceOrg,
  };
}

function buildIceGiantBundle(
  res: TextureResolutionTier,
  maxAniso: number,
  isNeptune: boolean
): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const streak = fbm2d(Math.cos(ang) * 3.5, Math.sin(ang) * 3.5 + v * 11, isNeptune ? 503 : 541, 3);
      const band = Math.sin((v * (isNeptune ? 10 : 6) + streak * 0.4) * Math.PI) * 0.5 + 0.5;
      const idx = (y * w + x) * 4;
      if (isNeptune) {
        const darkSpot = Math.hypot((u - 0.45) * 6.5, (v - 0.58) * 12.0) < 1.0 ? 0.62 : 1.0;
        const cirrus = streak > 0.69 && Math.abs(v - 0.42) < 0.14 ? 55 : 0;
        cImg.data[idx] = Math.min(255, Math.round((34 + band * 24 + cirrus) * darkSpot));
        cImg.data[idx + 1] = Math.min(255, Math.round((86 + band * 48 + cirrus) * darkSpot));
        cImg.data[idx + 2] = Math.min(255, Math.round((212 + band * 34 + cirrus * 0.4) * darkSpot));
      } else {
        cImg.data[idx] = Math.round(115 + band * 30);
        cImg.data[idx + 1] = Math.round(210 + band * 26);
        cImg.data[idx + 2] = Math.round(224 + band * 20);
      }
      cImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);

  const [rCan, rCtx] = makeCanvas(256, 16);
  const rg = rCtx.createLinearGradient(0, 0, 256, 0);
  if (!isNeptune) {
    rg.addColorStop(0, 'rgba(148, 226, 236, 0)');
    rg.addColorStop(0.45, 'rgba(165, 243, 252, 0.35)');
    rg.addColorStop(0.85, 'rgba(165, 243, 252, 0.48)');
    rg.addColorStop(1, 'rgba(148, 226, 236, 0)');
  } else {
    rg.addColorStop(0, 'rgba(147, 197, 253, 0)');
    rg.addColorStop(0.55, 'rgba(147, 197, 253, 0.18)');
    rg.addColorStop(0.88, 'rgba(191, 219, 254, 0.24)');
    rg.addColorStop(1, 'rgba(147, 197, 253, 0)');
  }
  rCtx.fillStyle = rg;
  rCtx.fillRect(0, 0, 256, 16);
  const ringMap = configureTexture(new THREE.CanvasTexture(rCan), maxAniso, true);

  const key = isNeptune ? 'neptune' : 'uranus';
  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    ringMap,
    creditSk: PLANETARY_TEXTURE_CREDITS[key].sourceOrg,
  };
}

function buildVenusBundle(res: TextureResolutionTier, maxAniso: number): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const chev = fbm2d(Math.cos(ang) * 2.4, Math.sin(ang) * 2.4 + Math.abs(v - 0.5) * 6, 613, 4);
      const idx = (y * w + x) * 4;
      cImg.data[idx] = Math.round(215 + chev * 35);
      cImg.data[idx + 1] = Math.round(176 + chev * 38);
      cImg.data[idx + 2] = Math.round(108 + chev * 34);
      cImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    creditSk: PLANETARY_TEXTURE_CREDITS.venus.sourceOrg,
  };
}

function buildRockyMoonOrMercuryBundle(
  kind: 'moon' | 'mercury' | 'callisto' | 'ganymede',
  res: TextureResolutionTier,
  maxAniso: number
): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);
  const [bCan, bCtx, bImg] = makeCanvas(w, h);
  const heights = new Float32Array(w * h);
  const seed = kind === 'mercury' ? 701 : kind === 'callisto' ? 733 : kind === 'ganymede' ? 757 : 31;

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const mare = fbm2d(Math.cos(ang) * 1.5 + 2, Math.sin(ang) * 1.5 + v * 2.9, seed, 4);
      const detail = fbm2d(Math.cos(ang) * 7.5 + 10, Math.sin(ang) * 7.5 + v * 14, seed + 66, 3);
      const idx = (y * w + x) * 4;

      if (kind === 'ganymede') {
        const grooved = mare > 0.5 ? 178 + detail * 42 : 98 + detail * 35;
        cImg.data[idx] = Math.round(grooved * 0.96);
        cImg.data[idx + 1] = Math.round(grooved * 0.92);
        cImg.data[idx + 2] = Math.round(grooved * 0.86);
      } else if (kind === 'callisto') {
        const darkCrust = 74 + mare * 46 + detail * 28;
        cImg.data[idx] = Math.round(darkCrust * 1.05);
        cImg.data[idx + 1] = Math.round(darkCrust * 0.96);
        cImg.data[idx + 2] = Math.round(darkCrust * 0.84);
      } else if (kind === 'mercury') {
        const base = 112 + mare * 58 + detail * 36;
        cImg.data[idx] = Math.round(base * 1.02);
        cImg.data[idx + 1] = Math.round(base * 0.98);
        cImg.data[idx + 2] = Math.round(base * 0.92);
      } else {
        const base = mare < 0.48 ? 102 + detail * 40 : 172 + detail * 52;
        cImg.data[idx] = Math.round(base);
        cImg.data[idx + 1] = Math.round(base * 0.99);
        cImg.data[idx + 2] = Math.round(base * 0.96);
      }
      cImg.data[idx + 3] = 255;

      heights[y * w + x] = detail;
      const bVal = Math.max(0, Math.min(255, Math.round(detail * 255)));
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const craterCount = kind === 'callisto' ? 95 : 65;
  const scale = res / 512;
  for (let i = 0; i < craterCount; i++) {
    const cx = hash2d(i, 1, seed) * w;
    const cy = (0.1 + hash2d(i, 2, seed) * 0.8) * h;
    const cr = (3 + hash2d(i, 3, seed) * 15) * scale;
    cCtx.strokeStyle = kind === 'callisto' ? 'rgba(226, 232, 240, 0.46)' : 'rgba(226, 232, 240, 0.28)';
    cCtx.lineWidth = Math.max(1, 1.3 * scale);
    cCtx.beginPath();
    cCtx.arc(cx, cy, cr, 0, Math.PI * 2);
    cCtx.stroke();
    cCtx.fillStyle = 'rgba(45, 52, 65, 0.24)';
    cCtx.beginPath();
    cCtx.arc(cx, cy, cr * 0.78, 0, Math.PI * 2);
    cCtx.fill();

    // Bright Tycho/Copernicus ejecta rays on hero craters
    if (kind === 'moon' && i % 18 === 0) {
      cCtx.strokeStyle = 'rgba(241, 245, 249, 0.22)';
      cCtx.lineWidth = Math.max(1, 1.1 * scale);
      for (let ray = 0; ray < 7; ray++) {
        const ra = (ray / 7) * Math.PI * 2 + i;
        cCtx.beginPath();
        cCtx.moveTo(cx + Math.cos(ra) * cr, cy + Math.sin(ra) * cr);
        cCtx.lineTo(cx + Math.cos(ra) * cr * 3.6, cy + Math.sin(ra) * cr * 3.6);
        cCtx.stroke();
      }
    }

    bCtx.strokeStyle = 'rgba(245, 245, 245, 0.48)';
    bCtx.lineWidth = Math.max(1, 1.6 * scale);
    bCtx.beginPath();
    bCtx.arc(cx, cy, cr, 0, Math.PI * 2);
    bCtx.stroke();
  }

  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    normalMap: createNormalMapFromHeightField(heights, w, h, 3.6, maxAniso),
    bumpMap: configureTexture(new THREE.CanvasTexture(bCan), maxAniso, false),
    creditSk: PLANETARY_TEXTURE_CREDITS[kind].sourceOrg,
  };
}

function buildIcyMoonBundle(
  kind: 'europa' | 'enceladus',
  res: TextureResolutionTier,
  maxAniso: number
): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);
  const [bCan, bCtx, bImg] = makeCanvas(w, h);
  const heights = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const ice = fbm2d(Math.cos(ang) * 2.5, Math.sin(ang) * 2.5 + v * 5, kind === 'europa' ? 811 : 853, 4);
      const ridge = ridgeFbm2d(Math.cos(ang) * 4.8, Math.sin(ang) * 4.8 + v * 9, 881, 4);
      const idx = (y * w + x) * 4;
      if (kind === 'europa') {
        const crack = ridge > 0.74 ? (ridge - 0.74) / 0.26 : 0;
        cImg.data[idx] = Math.round(225 - crack * 62 + ice * 18);
        cImg.data[idx + 1] = Math.round(222 - crack * 118 + ice * 16);
        cImg.data[idx + 2] = Math.round(212 - crack * 135 + ice * 18);
        const hVal = Math.max(0, Math.min(1, 0.55 - crack * 0.42));
        heights[y * w + x] = hVal;
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = Math.round(hVal * 255);
      } else {
        const southStripe = v > 0.72 && ridge > 0.7 ? (ridge - 0.7) / 0.3 : 0;
        cImg.data[idx] = Math.round(244 - southStripe * 90);
        cImg.data[idx + 1] = Math.round(248 - southStripe * 22);
        cImg.data[idx + 2] = Math.round(252 - southStripe * 8);
        const hVal = Math.max(0, Math.min(1, 0.52 - southStripe * 0.35));
        heights[y * w + x] = hVal;
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = Math.round(hVal * 255);
      }
      cImg.data[idx + 3] = 255;
      bImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    normalMap: createNormalMapFromHeightField(heights, w, h, 3.0, maxAniso),
    bumpMap: configureTexture(new THREE.CanvasTexture(bCan), maxAniso, false),
    creditSk: PLANETARY_TEXTURE_CREDITS[kind].sourceOrg,
  };
}

function buildIoBundle(res: TextureResolutionTier, maxAniso: number): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);
  const [bCan, bCtx, bImg] = makeCanvas(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const sulfur = fbm2d(Math.cos(ang) * 3.1, Math.sin(ang) * 3.1 + v * 6.2, 907, 4);
      const idx = (y * w + x) * 4;
      cImg.data[idx] = Math.round(212 + sulfur * 38);
      cImg.data[idx + 1] = Math.round(165 + sulfur * 58);
      cImg.data[idx + 2] = Math.round(45 + sulfur * 45);
      cImg.data[idx + 3] = 255;
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = Math.round(90 + sulfur * 130);
      bImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const scale = res / 512;
  for (let i = 0; i < 24; i++) {
    const cx = hash2d(i, 1, 907) * w;
    const cy = (0.14 + hash2d(i, 2, 907) * 0.72) * h;
    const cr = (4 + hash2d(i, 3, 907) * 14) * scale;
    cCtx.strokeStyle = 'rgba(214, 65, 28, 0.55)';
    cCtx.lineWidth = Math.max(1.5, 3 * scale);
    cCtx.beginPath();
    cCtx.arc(cx, cy, cr, 0, Math.PI * 2);
    cCtx.stroke();
    cCtx.fillStyle = 'rgba(24, 16, 12, 0.78)';
    cCtx.beginPath();
    cCtx.arc(cx, cy, cr * 0.45, 0, Math.PI * 2);
    cCtx.fill();
  }

  const heights = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    heights[i] = bImg.data[i * 4] / 255;
  }

  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    normalMap: createNormalMapFromHeightField(heights, w, h, 3.2, maxAniso),
    bumpMap: configureTexture(new THREE.CanvasTexture(bCan), maxAniso, false),
    creditSk: PLANETARY_TEXTURE_CREDITS.io.sourceOrg,
  };
}

function buildTitanBundle(res: TextureResolutionTier, maxAniso: number): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const haze = fbm2d(Math.cos(ang) * 2.1, Math.sin(ang) * 2.1 + v * 5.2, 941, 4);
      const polarHood = Math.abs(v - 0.5) * 2 > 0.76 ? 0.8 : 1.0;
      const idx = (y * w + x) * 4;
      cImg.data[idx] = Math.round((208 + haze * 34) * polarHood);
      cImg.data[idx + 1] = Math.round((138 + haze * 30) * polarHood);
      cImg.data[idx + 2] = Math.round((58 + haze * 20) * polarHood);
      cImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    creditSk: PLANETARY_TEXTURE_CREDITS.titan.sourceOrg,
  };
}

function buildTritonBundle(res: TextureResolutionTier, maxAniso: number): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);
  const [bCan, bCtx, bImg] = makeCanvas(w, h);
  const heights = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const cantaloupe = ridgeFbm2d(Math.cos(ang) * 4.2 + 2.1, Math.sin(ang) * 4.2 + v * 8.4, 967, 4);
      const nitrogen = fbm2d(Math.cos(ang) * 2.2, Math.sin(ang) * 2.2 + v * 4.8, 991, 4);
      const southCap = v > 0.62 - nitrogen * 0.1 ? 1.0 : 0.0;
      const idx = (y * w + x) * 4;

      if (southCap > 0.5) {
        cImg.data[idx] = Math.round(226 + nitrogen * 22);
        cImg.data[idx + 1] = Math.round(212 + nitrogen * 20);
        cImg.data[idx + 2] = Math.round(204 + nitrogen * 24);
      } else {
        cImg.data[idx] = Math.round(166 + cantaloupe * 44 + nitrogen * 24);
        cImg.data[idx + 1] = Math.round(148 + cantaloupe * 34 + nitrogen * 22);
        cImg.data[idx + 2] = Math.round(144 + cantaloupe * 28 + nitrogen * 26);
      }
      cImg.data[idx + 3] = 255;

      const hVal = Math.max(0, Math.min(1, 0.35 + cantaloupe * 0.52 + nitrogen * 0.12));
      heights[y * w + x] = hVal;
      const bv = Math.round(hVal * 255);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  // Dark cryovolcanic geyser streaks on Triton's southern nitrogen plains
  const scale = res / 512;
  for (let i = 0; i < 20; i++) {
    const sx = hash2d(i, 4, 967) * w;
    const sy = (0.64 + hash2d(i, 5, 967) * 0.24) * h;
    cCtx.strokeStyle = 'rgba(72, 56, 52, 0.42)';
    cCtx.lineWidth = Math.max(1.2, 2.2 * scale);
    cCtx.beginPath();
    cCtx.moveTo(sx, sy);
    cCtx.lineTo(sx + (18 + hash2d(i, 6, 967) * 32) * scale, sy - (6 + hash2d(i, 7, 967) * 14) * scale);
    cCtx.stroke();
  }

  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    normalMap: createNormalMapFromHeightField(heights, w, h, 3.3, maxAniso),
    bumpMap: configureTexture(new THREE.CanvasTexture(bCan), maxAniso, false),
    creditSk: PLANETARY_TEXTURE_CREDITS.triton.sourceOrg,
  };
}

function buildIrregularMoonBundle(
  kind: 'phobos' | 'deimos',
  res: TextureResolutionTier,
  maxAniso: number
): PlanetaryTextureBundle {
  const w = res;
  const h = Math.max(64, Math.floor(res / 2));
  const [cCan, cCtx, cImg] = makeCanvas(w, h);
  const [bCan, bCtx, bImg] = makeCanvas(w, h);
  const heights = new Float32Array(w * h);
  const seed = kind === 'phobos' ? 1013 : 1039;

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const ang = u * Math.PI * 2;
      const regolith = fbm2d(Math.cos(ang) * 3.1, Math.sin(ang) * 3.1 + v * 6.2, seed, 4);
      const grooves =
        kind === 'phobos' ? Math.abs(Math.sin((v * 24 + Math.cos(ang) * 2.5) * Math.PI)) : 0.5;
      const stickneyDist = kind === 'phobos' ? Math.hypot((u - 0.34) * 6.2, (v - 0.48) * 7.8) : 99;
      const stickneyDrop = stickneyDist < 1.0 ? -(1 - stickneyDist) * 0.32 : 0;
      const idx = (y * w + x) * 4;

      if (kind === 'phobos') {
        const base = 76 + regolith * 46 + (grooves < 0.14 ? -14 : 0) + (stickneyDrop < -0.1 ? 16 : 0);
        cImg.data[idx] = Math.min(255, Math.max(24, Math.round(base * 1.08)));
        cImg.data[idx + 1] = Math.min(255, Math.max(22, Math.round(base * 0.96)));
        cImg.data[idx + 2] = Math.min(255, Math.max(20, Math.round(base * 0.84)));
      } else {
        // Deimos smoother dusty tan-grey regolith blanket
        const base = 104 + regolith * 42;
        cImg.data[idx] = Math.round(base * 1.12);
        cImg.data[idx + 1] = Math.round(base * 1.0);
        cImg.data[idx + 2] = Math.round(base * 0.84);
      }
      cImg.data[idx + 3] = 255;

      const hVal = Math.max(
        0,
        Math.min(1, 0.48 + (regolith - 0.5) * 0.38 + (kind === 'phobos' ? (grooves - 0.5) * 0.22 : 0) + stickneyDrop)
      );
      heights[y * w + x] = hVal;
      const bv = Math.round(hVal * 255);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const craterCount = kind === 'phobos' ? 42 : 20;
  const scale = res / 512;
  for (let i = 0; i < craterCount; i++) {
    const cx = hash2d(i, 2, seed) * w;
    const cy = (0.12 + hash2d(i, 3, seed) * 0.76) * h;
    const cr = (2.5 + hash2d(i, 4, seed) * 11) * scale;
    cCtx.strokeStyle = kind === 'phobos' ? 'rgba(190, 178, 164, 0.34)' : 'rgba(214, 198, 176, 0.22)';
    cCtx.lineWidth = Math.max(1, 1.2 * scale);
    cCtx.beginPath();
    cCtx.arc(cx, cy, cr, 0, Math.PI * 2);
    cCtx.stroke();
    bCtx.strokeStyle = 'rgba(240, 240, 240, 0.42)';
    bCtx.beginPath();
    bCtx.arc(cx, cy, cr, 0, Math.PI * 2);
    bCtx.stroke();
  }

  return {
    colorMap: configureTexture(new THREE.CanvasTexture(cCan), maxAniso, true),
    normalMap: createNormalMapFromHeightField(heights, w, h, kind === 'phobos' ? 4.4 : 2.6, maxAniso),
    bumpMap: configureTexture(new THREE.CanvasTexture(bCan), maxAniso, false),
    creditSk: PLANETARY_TEXTURE_CREDITS[kind].sourceOrg,
  };
}

/**
 * Lazy, resolution-tiered, LRU-cached texture manager with explicit disposal
 * so memory remains bounded across tier transitions and quality downgrades.
 */
export class OrionTextureManager {
  private cache = new Map<string, PlanetaryTextureBundle>();
  private accessOrder: string[] = [];
  private glowTextures = new Map<string, THREE.Texture>();
  private readonly maxBundleEntries: number;
  private readonly maxVramBytes: number;
  private maxAniso: number;

  constructor(maxAniso = 4, maxBundleEntries = 18, maxVramMb = 96) {
    this.maxAniso = maxAniso;
    this.maxBundleEntries = maxBundleEntries;
    this.maxVramBytes = Math.max(24, maxVramMb) * 1024 * 1024;
  }

  public setMaxAnisotropy(maxAniso: number): void {
    this.maxAniso = maxAniso;
  }

  public getBundle(kind: BodyTextureKind, res: TextureResolutionTier): PlanetaryTextureBundle {
    const key = `${kind}@${res}`;
    const existing = this.cache.get(key);
    if (existing) {
      this.touchKey(key);
      return existing;
    }

    if (typeof document === 'undefined') {
      const bundle: PlanetaryTextureBundle = {
        colorMap: makeHeadlessDataTexture(true),
        normalMap: makeHeadlessDataTexture(false),
        bumpMap: makeHeadlessDataTexture(false),
        roughnessMap: makeHeadlessDataTexture(false),
        cloudsMap: kind === 'earth' ? makeHeadlessDataTexture(true) : undefined,
        ringMap: kind === 'saturn' ? makeHeadlessDataTexture(true) : undefined,
        creditSk: PLANETARY_TEXTURE_CREDITS[kind].sourceOrg,
      };
      this.cache.set(key, bundle);
      this.touchKey(key);
      return bundle;
    }

    let bundle: PlanetaryTextureBundle;
    switch (kind) {
      case 'earth':
        bundle = buildEarthBundle(res, this.maxAniso);
        break;
      case 'mars':
        bundle = buildMarsBundle(res, this.maxAniso);
        break;
      case 'jupiter':
        bundle = buildJupiterBundle(res, this.maxAniso);
        break;
      case 'saturn':
        bundle = buildSaturnBundle(res, this.maxAniso);
        break;
      case 'uranus':
        bundle = buildIceGiantBundle(res, this.maxAniso, false);
        break;
      case 'neptune':
        bundle = buildIceGiantBundle(res, this.maxAniso, true);
        break;
      case 'venus':
        bundle = buildVenusBundle(res, this.maxAniso);
        break;
      case 'mercury':
      case 'moon':
      case 'ganymede':
      case 'callisto':
        bundle = buildRockyMoonOrMercuryBundle(kind, res, this.maxAniso);
        break;
      case 'europa':
      case 'enceladus':
        bundle = buildIcyMoonBundle(kind, res, this.maxAniso);
        break;
      case 'io':
        bundle = buildIoBundle(res, this.maxAniso);
        break;
      case 'titan':
        bundle = buildTitanBundle(res, this.maxAniso);
        break;
      case 'triton':
        bundle = buildTritonBundle(res, this.maxAniso);
        break;
      case 'phobos':
      case 'deimos':
        bundle = buildIrregularMoonBundle(kind, res, this.maxAniso);
        break;
    }

    this.cache.set(key, bundle);
    this.touchKey(key);
    this.evictOldestIfNeeded();
    return bundle;
  }

  public getRadialGlowTexture(innerHex: string, outerHex: string): THREE.Texture {
    const key = `${innerHex}|${outerHex}`;
    const existing = this.glowTextures.get(key);
    if (existing) return existing;

    if (typeof document === 'undefined') {
      const tex = makeHeadlessDataTexture(true);
      this.glowTextures.set(key, tex);
      return tex;
    }

    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
    g.addColorStop(0, innerHex);
    g.addColorStop(0.24, outerHex);
    g.addColorStop(1, 'rgba(6, 9, 19, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.glowTextures.set(key, tex);
    return tex;
  }

  public getSolarFlareTexture(): THREE.Texture {
    const key = '__solar_flare_anamorphic__';
    const existing = this.glowTextures.get(key);
    if (existing) return existing;

    if (typeof document === 'undefined') {
      const tex = makeHeadlessDataTexture(true);
      this.glowTextures.set(key, tex);
      return tex;
    }

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const cx = size / 2;

    const g = ctx.createRadialGradient(cx, cx, 2, cx, cx, cx);
    g.addColorStop(0, 'rgba(255, 250, 235, 0.85)');
    g.addColorStop(0.18, 'rgba(253, 186, 116, 0.38)');
    g.addColorStop(0.55, 'rgba(56, 189, 248, 0.08)');
    g.addColorStop(1, 'rgba(6, 9, 19, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Subtle horizontal optical diffraction streak
    const streak = ctx.createLinearGradient(0, cx, size, cx);
    streak.addColorStop(0, 'rgba(253, 224, 170, 0)');
    streak.addColorStop(0.5, 'rgba(255, 247, 230, 0.42)');
    streak.addColorStop(1, 'rgba(253, 224, 170, 0)');
    ctx.fillStyle = streak;
    ctx.fillRect(0, cx - 3, size, 6);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.glowTextures.set(key, tex);
    return tex;
  }

  public getCachedCount(): number {
    return this.cache.size + this.glowTextures.size;
  }

  private touchKey(key: string): void {
    this.accessOrder = this.accessOrder.filter((k) => k !== key);
    this.accessOrder.push(key);
  }

  private disposeBundle(bundle: PlanetaryTextureBundle): void {
    bundle.colorMap.dispose();
    bundle.normalMap?.dispose();
    bundle.bumpMap?.dispose();
    bundle.roughnessMap?.dispose();
    bundle.nightLightsMap?.dispose();
    bundle.cloudsMap?.dispose();
    bundle.ringMap?.dispose();
  }

  /**
   * Detects hardware support for KTX2/ETC2/S3TC/ASTC compressed texture pipelines.
   */
  public static detectCompressedTextureSupport(gl?: WebGLRenderingContext | WebGL2RenderingContext): boolean {
    if (!gl) return false;
    return Boolean(
      gl.getExtension('WEBGL_compressed_texture_s3tc') ||
        gl.getExtension('WEBGL_compressed_texture_etc') ||
        gl.getExtension('WEBGL_compressed_texture_astc') ||
        gl.getExtension('EXT_texture_compression_bptc')
    );
  }

  private estimateTextureBytes(tex?: THREE.Texture): number {
    if (!tex) return 0;
    const img = tex.image as { width?: number; height?: number } | undefined;
    const w = img?.width ?? 0;
    const h = img?.height ?? 0;
    // RGBA8 * mipmap pyramid overhead (~4/3)
    return Math.round(w * h * 4 * 1.334);
  }

  public estimateVramBytes(): number {
    let total = 0;
    for (const b of this.cache.values()) {
      total +=
        this.estimateTextureBytes(b.colorMap) +
        this.estimateTextureBytes(b.normalMap) +
        this.estimateTextureBytes(b.bumpMap) +
        this.estimateTextureBytes(b.roughnessMap) +
        this.estimateTextureBytes(b.nightLightsMap) +
        this.estimateTextureBytes(b.cloudsMap) +
        this.estimateTextureBytes(b.ringMap);
    }
    for (const t of this.glowTextures.values()) {
      total += this.estimateTextureBytes(t);
    }
    return total;
  }

  /**
   * Progressive loader: returns immediate 128px preview bundle if high-res isn't cached yet,
   * and triggers deferred non-blocking upgrade when resolution >= 512 (skipped if cancelled).
   */
  public getBundleProgressive(
    kind: BodyTextureKind,
    targetRes: TextureResolutionTier,
    onHighResReady?: (upgraded: PlanetaryTextureBundle) => void,
    shouldUpgrade?: () => boolean
  ): PlanetaryTextureBundle {
    const exactKey = `${kind}@${targetRes}`;
    const cachedExact = this.cache.get(exactKey);
    if (cachedExact) {
      this.touchKey(exactKey);
      return cachedExact;
    }

    if (targetRes >= 512 && onHighResReady && typeof window !== 'undefined') {
      const preview = this.getBundle(kind, 128);
      window.setTimeout(() => {
        if (shouldUpgrade && !shouldUpgrade()) return;
        const high = this.getBundle(kind, targetRes);
        if (shouldUpgrade && !shouldUpgrade()) return;
        onHighResReady(high);
      }, 16);
      return preview;
    }

    return this.getBundle(kind, targetRes);
  }

  private evictOldestIfNeeded(): void {
    while (
      this.accessOrder.length > 1 &&
      (this.accessOrder.length > this.maxBundleEntries ||
        this.estimateVramBytes() > this.maxVramBytes)
    ) {
      const oldest = this.accessOrder.shift();
      if (!oldest) break;
      const b = this.cache.get(oldest);
      if (b) {
        this.disposeBundle(b);
        this.cache.delete(oldest);
      }
    }
  }

  public evictResolutionsOtherThan(activeRes: TextureResolutionTier): number {
    let evicted = 0;
    for (const [key, bundle] of [...this.cache.entries()]) {
      if (!key.endsWith(`@${activeRes}`)) {
        this.disposeBundle(bundle);
        this.cache.delete(key);
        this.accessOrder = this.accessOrder.filter((k) => k !== key);
        evicted++;
      }
    }
    return evicted;
  }

  public disposeAll(): void {
    for (const bundle of this.cache.values()) {
      this.disposeBundle(bundle);
    }
    this.cache.clear();
    this.accessOrder = [];
    for (const t of this.glowTextures.values()) {
      t.dispose();
    }
    this.glowTextures.clear();
  }
}

/**
 * Legacy helper exports retained so external imports never break cleanly.
 */
export function createRadialGlowTexture(innerHex: string, outerHex: string): THREE.Texture {
  if (typeof document === 'undefined') {
    return makeHeadlessDataTexture(true);
  }
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerHex);
  g.addColorStop(0.28, outerHex);
  g.addColorStop(1, 'rgba(6, 9, 19, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
