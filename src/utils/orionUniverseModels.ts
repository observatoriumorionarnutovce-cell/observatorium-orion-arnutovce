import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { UniverseNode3D } from './orionUniverseData';
import {
  GraphicsQualityConfig,
  LodLevelOverride,
  computeAdaptiveLodDistances,
} from './orionUniverseQuality';
import {
  createAccretionDiskMaterial,
  createAtmosphereRimMaterial,
  createBlackHoleLensingMaterial,
  createDeepSkyPointShaderMaterial,
  createEarthCloudMaterial,
  createEarthSurfaceMaterial,
  createGasAtmosphereSurfaceMaterial,
  createJupiterBandsShaderMaterial,
  createMarsSurfaceMaterial,
  createMoonPhaseEclipseMaterial,
  createPolarAuroraMaterial,
  createRockyMicroDetailMaterial,
  createSaturnRingShadowShader,
  createSaturnSurfaceShadowShader,
  createSolarChromosphereMaterial,
  createSolarPhotosphereMaterial,
  createSolarProminenceMaterial,
  createVolumetricNebulaCloudMaterial,
} from './orionUniverseShaders';
import { BodyTextureKind, OrionTextureManager } from './orionUniverseTextures';
import {
  ProceduralGeometryKind,
  generateProceduralPointCloud,
} from './orionUniverseWorker';
import {
  ScientificModelLoadProgress,
  disposeObject3D,
  getScientificModelSpec,
  scientificModelLoader,
} from './orionUniverseRealModels';
import { buildScientificReconstructionModel } from './orionUniverseReconstructions';

export interface BuiltNodeAsset {
  root: THREE.Object3D;
  pickTarget: THREE.Object3D;
  animatedMaterials: THREE.ShaderMaterial[];
  animatedStandardMaterials: THREE.MeshStandardMaterial[];
  earthDayNightMaterials: THREE.MeshStandardMaterial[];
  earthCloudMaterials: THREE.MeshStandardMaterial[];
  atmosphereSunMaterials: THREE.ShaderMaterial[];
  saturnShadowMaterials: THREE.MeshStandardMaterial[];
  moonEclipseMaterials: THREE.MeshStandardMaterial[];
  saturnRingNormal?: THREE.Vector3;
  disposableGeometries: THREE.BufferGeometry[];
  disposableMaterials: THREE.Material[];
}

export interface InstancedStarfieldBatch {
  group: THREE.Group;
  instancedCores: THREE.InstancedMesh;
  haloPoints: THREE.Points;
  nodes: UniverseNode3D[];
  pickNodeByInstanceId: (instanceId: number | undefined) => UniverseNode3D | undefined;
  disposableGeometries: THREE.BufferGeometry[];
  disposableMaterials: THREE.Material[];
}

export function isBatchablePointNode(node: UniverseNode3D, isSelected: boolean): boolean {
  if (isSelected || node.isPrimaryAnchor || getScientificModelSpec(node.id)) return false;
  return node.modelArchetype === 'star_spectral' || node.modelArchetype === 'deep_sky_point';
}

/**
 * Batches spectral stars & catalog points into 1 InstancedMesh + 1 Points halo layer
 * with 4-point diffraction spikes on luminous brightest stars (2 draw calls total).
 */
export function buildInstancedStarfieldBatch(nodes: UniverseNode3D[]): InstancedStarfieldBatch | null {
  if (nodes.length === 0) return null;

  const group = new THREE.Group();
  const sphereGeo = new THREE.SphereGeometry(1, 10, 8);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const instancedCores = new THREE.InstancedMesh(sphereGeo, coreMat, nodes.length);
  instancedCores.name = 'orion-instanced-stars';

  const positions = new Float32Array(nodes.length * 3);
  const colors = new Float32Array(nodes.length * 3);
  const sizes = new Float32Array(nodes.length);

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const [x, y, z] = n.position;
    const scaleR = Math.max(0.13, n.visualRadius * 1.05);

    dummy.position.set(x, y, z);
    dummy.scale.setScalar(scaleR);
    dummy.updateMatrix();
    instancedCores.setMatrixAt(i, dummy.matrix);

    tmpColor.set(n.colorHex);
    const boost = Math.min(1.42, 0.88 + n.luminosityScale * 0.28);
    tmpColor.multiplyScalar(boost);
    instancedCores.setColorAt(i, tmpColor);

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const baseCol = new THREE.Color(n.colorHex);
    colors[i * 3] = baseCol.r;
    colors[i * 3 + 1] = baseCol.g;
    colors[i * 3 + 2] = baseCol.b;
    sizes[i] = Math.max(0.75, Math.min(2.8, n.visualRadius * 2.45 * n.luminosityScale));
  }

  instancedCores.instanceMatrix.needsUpdate = true;
  if (instancedCores.instanceColor) {
    instancedCores.instanceColor.needsUpdate = true;
  }
  instancedCores.computeBoundingSphere();

  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  haloGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  haloGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  const haloMat = createDeepSkyPointShaderMaterial({
    baseSize: 36,
    opacity: 0.76,
    additive: true,
    enableSpikes: true,
  });
  const haloPoints = new THREE.Points(haloGeo, haloMat);

  group.add(instancedCores, haloPoints);

  return {
    group,
    instancedCores,
    haloPoints,
    nodes,
    pickNodeByInstanceId: (instanceId) =>
      typeof instanceId === 'number' && instanceId >= 0 && instanceId < nodes.length
        ? nodes[instanceId]
        : undefined,
    disposableGeometries: [sphereGeo, haloGeo],
    disposableMaterials: [coreMat, haloMat],
  };
}

function archetypeToTextureKind(arch: UniverseNode3D['modelArchetype']): BodyTextureKind | null {
  switch (arch) {
    case 'planet_earth':
      return 'earth';
    case 'planet_mars':
      return 'mars';
    case 'planet_jupiter':
      return 'jupiter';
    case 'planet_saturn':
      return 'saturn';
    case 'planet_uranus':
      return 'uranus';
    case 'planet_neptune':
      return 'neptune';
    case 'planet_mercury':
      return 'mercury';
    case 'planet_venus':
      return 'venus';
    case 'moon_luna':
      return 'moon';
    case 'moon_europa':
      return 'europa';
    case 'moon_enceladus':
      return 'enceladus';
    case 'moon_titan':
      return 'titan';
    case 'moon_io':
      return 'io';
    case 'moon_ganymede':
      return 'ganymede';
    case 'moon_callisto':
      return 'callisto';
    case 'moon_triton':
      return 'triton';
    case 'moon_phobos':
      return 'phobos';
    case 'moon_deimos':
      return 'deimos';
    case 'planet_dwarf':
      return 'callisto';
    default:
      return null;
  }
}

function buildIrregularMoonGeometry(
  radius: number,
  segs: number,
  kind: 'phobos' | 'deimos'
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, Math.max(16, segs), Math.max(12, Math.floor(segs * 0.72)));
  const pos = geo.attributes.position;
  // Triaxial aspect ratios approximating real Phobos (27x22x18 km) & Deimos (15x12x11 km)
  const sx = kind === 'phobos' ? 1.24 : 1.18;
  const sy = kind === 'phobos' ? 0.86 : 0.88;
  const sz = kind === 'phobos' ? 1.02 : 0.96;
  const phase = kind === 'phobos' ? 1.7 : 4.2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const len = Math.hypot(x, y, z) || 1;
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;
    const ridge =
      0.08 * Math.sin(nx * 4.2 + phase) * Math.cos(ny * 3.8 - nz * 2.9) +
      0.045 * Math.sin(nz * 8.1 + nx * 5.4);
    const stickney =
      kind === 'phobos'
        ? -0.14 * Math.exp(-Math.pow(Math.hypot(nx - 0.72, ny - 0.14, nz - 0.66) * 2.4, 2))
        : 0;
    const radialScale = 1 + ridge + stickney;
    pos.setXYZ(i, x * sx * radialScale, y * sy * radialScale, z * sz * radialScale);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildPointCloudObject(
  kind: ProceduralGeometryKind,
  count: number,
  radius: number,
  seed: number,
  baseSize: number,
  opacity: number,
  disposableGeos: THREE.BufferGeometry[],
  disposableMats: THREE.Material[],
  arms?: number,
  additive = true,
  volumetricNebula = false
): THREE.Points {
  const cloud = generateProceduralPointCloud({
    kind,
    count,
    radius,
    seed,
    arms,
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(cloud.positions, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(cloud.colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(cloud.sizes, 1));
  disposableGeos.push(geo);

  const mat = volumetricNebula
    ? createVolumetricNebulaCloudMaterial({ baseSize, opacity, additive })
    : createDeepSkyPointShaderMaterial({ baseSize, opacity, additive });
  disposableMats.push(mat);
  return new THREE.Points(geo, mat);
}

/**
 * Builds SpaceEngine-grade multi-level LOD (`THREE.LOD`) 3D models:
 * photorealistic planets (dual Rayleigh/Mie scattering, terminator clouds,
 * micro-detail regolith/coastlines, ring/planet mutual shadows), multi-layer
 * Sun, volumetric 3D nebulae & dusty spiral galaxies, Einstein-lensed Black Holes.
 */
export function buildRealisticNodeModel(
  node: UniverseNode3D,
  opts: {
    tierId: string;
    isSelected: boolean;
    quality: GraphicsQualityConfig;
    dynamicScale: number;
    texManager: OrionTextureManager;
    sunDir: THREE.Vector3;
    earthWorldPos?: THREE.Vector3;
    sharedLowSphereGeo: THREE.BufferGeometry;
    sharedMidSphereGeo: THREE.BufferGeometry;
    pixelRatio?: number;
    geometryDetailScale?: number;
    lodOverride?: LodLevelOverride;
    scaleMode?: 'visual' | 'scientific_relative';
    customLibraryModel?: {
      recordId: string;
      version: number;
      name: string;
      buffer: ArrayBuffer;
    };
    isDisposed?: () => boolean;
    onModelLoadProgress?: (state: ScientificModelLoadProgress) => void;
    onExternalObjectLoaded?: (obj: THREE.Object3D) => void;
    forceLoadRealMesh?: boolean;
  }
): BuiltNodeAsset {
  const { quality, dynamicScale, texManager, sunDir, isSelected, isDisposed } = opts;
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const animatedMaterials: THREE.ShaderMaterial[] = [];
  const animatedStandardMaterials: THREE.MeshStandardMaterial[] = [];
  const earthDayNightMaterials: THREE.MeshStandardMaterial[] = [];
  const earthCloudMaterials: THREE.MeshStandardMaterial[] = [];
  const atmosphereSunMaterials: THREE.ShaderMaterial[] = [];
  const saturnShadowMaterials: THREE.MeshStandardMaterial[] = [];
  const moonEclipseMaterials: THREE.MeshStandardMaterial[] = [];
  let saturnRingNormal: THREE.Vector3 | undefined;

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMaterials.push(m);
    return m;
  };

  const lod = new THREE.LOD();
  lod.position.set(...node.position);
  lod.userData = { nodeId: node.id };

  const particleScale = Math.max(0.2, quality.particleBudgetMultiplier * dynamicScale);
  const segsHigh = Math.max(16, Math.round(quality.sphereSegments * (node.isPrimaryAnchor ? 1.0 : 0.85)));
  const scaleFactor =
    opts.scaleMode === 'scientific_relative'
      ? node.modelArchetype === 'star_sun'
        ? 1.45
        : node.modelArchetype === 'planet_jupiter' || node.modelArchetype === 'planet_saturn'
        ? 1.38
        : node.modelArchetype === 'planet_uranus' || node.modelArchetype === 'planet_neptune'
        ? 1.08
        : node.modelArchetype.startsWith('planet_')
        ? 0.72
        : node.modelArchetype.startsWith('moon_')
        ? 0.56
        : 1.0
      : 1.0;
  const r = Math.max(0.18, node.visualRadius * scaleFactor);

  // Transparent pick sphere for crisp raycasting across particle/mesh models
  const pickGeo = trackGeo(new THREE.SphereGeometry(Math.max(0.34, r * 1.15), 12, 8));
  const pickMat = trackMat(
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  const pickTarget = new THREE.Mesh(pickGeo, pickMat);
  pickTarget.userData = { nodeId: node.id };
  lod.add(pickTarget);

  const glowTex = texManager.getRadialGlowTexture('rgba(255,255,255,0.95)', node.colorHex);
  const sciSpec = getScientificModelSpec(node.id);
  const texKind = archetypeToTextureKind(node.modelArchetype);

  // -1. USER / STANDALONE MODEL LIBRARY BINARY (.GLB) OVERRIDE
  if (opts.customLibraryModel?.buffer) {
    const libSlot = new THREE.Group();
    libSlot.name = `orion-library-model-${opts.customLibraryModel.recordId}`;
    const placeholderGeo = trackGeo(new THREE.SphereGeometry(Math.max(0.28, r * 0.8), 16, 12));
    const placeholderMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(node.colorHex),
        roughness: 0.6,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      })
    );
    libSlot.add(new THREE.Mesh(placeholderGeo, placeholderMat));
    lod.addLevel(libSlot, 0);

    const lowLibMat = trackMat(new THREE.MeshStandardMaterial({ color: new THREE.Color(node.colorHex), roughness: 0.75 }));
    const lowLibMesh = new THREE.Mesh(opts.sharedLowSphereGeo, lowLibMat);
    lowLibMesh.scale.setScalar(r);
    lod.addLevel(lowLibMesh, Math.max(24, r * 30));

    try {
      const loader = new GLTFLoader();
      const bufferCopy = opts.customLibraryModel.buffer.slice(0);
      loader.parse(
        bufferCopy,
        '',
        (gltf) => {
          const loaded = gltf.scene || gltf.scenes?.[0];
          if (!loaded) return;
          if (isDisposed?.()) {
            disposeObject3D(loaded);
            return;
          }
          const box = new THREE.Box3().setFromObject(loaded);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const desired = Math.max(0.7, r * 2.2);
          const s = desired / maxDim;
          loaded.position.sub(center.multiplyScalar(s));
          loaded.scale.multiplyScalar(s);
          loaded.userData = {
            nodeId: node.id,
            libraryModelId: opts.customLibraryModel?.recordId,
            spinSpeed: texKind ? 0.001 : 0.0006,
          };
          libSlot.clear();
          libSlot.add(loaded);
          opts.onExternalObjectLoaded?.(loaded);
        },
        () => {
          // Leave clean wireframe fallback if GLB parse fails
        }
      );
    } catch {
      // Fallback already added
    }
  }
  // 0. PHASE 7: REAL NASA 3D MODELS (GLB/STL) & BESPOKE SCIENTIFIC 3D RECONSTRUCTIONS
  else if (sciSpec) {
    const recon = buildScientificReconstructionModel(
      sciSpec,
      Math.max(r, sciSpec.previewRadius * 0.72),
      particleScale
    );
    disposableGeometries.push(...recon.disposableGeometries);
    disposableMaterials.push(...recon.disposableMaterials);

    const highSlot = new THREE.Group();
    highSlot.name = `orion-phase7-slot-${sciSpec.id}`;
    highSlot.add(recon.highGroup);

    const { midDist, farDist } = computeAdaptiveLodDistances({
      radius: Math.max(r, sciSpec.previewRadius),
      qualityId: quality.id,
      pixelRatio: opts.pixelRatio,
      geometryDetailScale: opts.geometryDetailScale,
      lodOverride: opts.lodOverride,
    });
    lod.addLevel(highSlot, 0);
    lod.addLevel(recon.midGroup, Math.max(midDist * 1.4, 24));
    lod.addLevel(recon.farGroup, Math.max(farDist * 1.6, 56));

    // Progressive fetch for official NASA GLB/STL real 3D models (skipping heavy 31 MB STL until requested or cached)
    const shouldFetchReal =
      sciSpec.qualityTier === 'real_3d_model' &&
      Boolean(sciSpec.modelUrl) &&
      (sciSpec.autoLoad ||
        scientificModelLoader.hasCached(sciSpec.id) ||
        Boolean(opts.forceLoadRealMesh));

    if (shouldFetchReal) {
      const targetMeshRadius = Math.max(r * 1.55, sciSpec.previewRadius * 1.15);
      void scientificModelLoader
        .fetchNormalized(sciSpec, targetMeshRadius, {
          onProgress: (prog) => {
            if (!isDisposed?.()) {
              opts.onModelLoadProgress?.(prog);
            }
          },
        })
        .then(({ object }) => {
          if (isDisposed?.()) {
            disposeObject3D(object);
            return;
          }
          highSlot.clear();
          highSlot.add(object);
          opts.onExternalObjectLoaded?.(object);
        })
        .catch((err) => {
          if (isDisposed?.()) return;
          opts.onModelLoadProgress?.({
            modelId: sciSpec.id,
            status: 'error',
            progressPct: 0,
            errorMessageSk:
              err instanceof Error
                ? `Originálny 3D model sa nepodarilo načítať (${err.message}). Zobrazuje sa vedecká náhľadová rekonštrukcia.`
                : 'Originálny 3D model sa nepodarilo načítať. Zobrazuje sa vedecká náhľadová rekonštrukcia.',
          });
        });
    } else if (sciSpec.qualityTier === 'real_3d_model' && !sciSpec.autoLoad) {
      opts.onModelLoadProgress?.({
        modelId: sciSpec.id,
        status: 'idle',
        progressPct: 0,
        totalMb: sciSpec.fileSizeMb,
      });
    }
  }
  // 1. PLANETS & MOONS
  else if (texKind) {
    let surfaceMat: THREE.MeshStandardMaterial;
    let cloudsMat: THREE.MeshStandardMaterial | undefined;
    let ringMat: THREE.MeshStandardMaterial | undefined;
    let midMat: THREE.MeshStandardMaterial;

    const bundle = texManager.getBundleProgressive(
      texKind,
      quality.textureResolution,
      (upgraded) => {
        if (isDisposed?.()) return;
        surfaceMat.map = upgraded.colorMap;
        if (upgraded.normalMap && surfaceMat.normalMap) {
          surfaceMat.normalMap = upgraded.normalMap;
        }
        if (upgraded.bumpMap && surfaceMat.bumpMap) {
          surfaceMat.bumpMap = upgraded.bumpMap;
        }
        if (upgraded.roughnessMap && surfaceMat.roughnessMap) {
          surfaceMat.roughnessMap = upgraded.roughnessMap;
        }
        if (upgraded.nightLightsMap && surfaceMat.userData.nightMapUniform) {
          surfaceMat.userData.nightMapUniform.value = upgraded.nightLightsMap;
        }
        if (surfaceMat.userData.uBandsMap) {
          surfaceMat.userData.uBandsMap.value = upgraded.colorMap;
        }
        surfaceMat.needsUpdate = true;

        if (cloudsMat && upgraded.cloudsMap) {
          cloudsMat.map = upgraded.cloudsMap;
          cloudsMat.needsUpdate = true;
        }
        if (ringMat && upgraded.ringMap) {
          ringMat.map = upgraded.ringMap;
          ringMat.needsUpdate = true;
        }
        midMat.map = upgraded.colorMap;
        midMat.needsUpdate = true;
      },
      () => !isDisposed?.()
    );

    const highGroup = new THREE.Group();
    const tiltGroup = new THREE.Group();
    highGroup.add(tiltGroup);

    const highGeo = trackGeo(
      texKind === 'phobos' || texKind === 'deimos'
        ? buildIrregularMoonGeometry(r, Math.max(18, segsHigh - 8), texKind)
        : new THREE.SphereGeometry(r, segsHigh, Math.max(12, Math.floor(segsHigh * 0.68)))
    );

    const rawTiltDeg =
      node.planetMeta?.axialTiltDeg ??
      (texKind === 'earth'
        ? 23.4393
        : texKind === 'mars'
        ? 25.19
        : texKind === 'jupiter'
        ? 3.13
        : texKind === 'saturn'
        ? 26.73
        : texKind === 'uranus'
        ? 97.77
        : texKind === 'neptune'
        ? 28.32
        : texKind === 'venus'
        ? 177.36
        : 0);
    const tiltRad = (rawTiltDeg * Math.PI) / 180;
    tiltGroup.rotation.z = -tiltRad;
    const ringRotX = Math.PI / 2;
    if (texKind === 'saturn') {
      saturnRingNormal = new THREE.Vector3(0, 1, 0)
        .applyEuler(new THREE.Euler(0, 0, -tiltRad))
        .normalize();
    }

    if (texKind === 'earth') {
      surfaceMat = createEarthSurfaceMaterial({
        colorMap: bundle.colorMap,
        normalMap: bundle.normalMap,
        roughnessMap: bundle.roughnessMap,
        bumpMap: bundle.bumpMap,
        nightLightsMap: quality.enableNightLights ? bundle.nightLightsMap : undefined,
        sunDir,
        enableShadows: quality.enableShadows,
      });
      earthDayNightMaterials.push(surfaceMat);
      trackMat(surfaceMat);
    } else if (texKind === 'mars') {
      surfaceMat = createMarsSurfaceMaterial({
        colorMap: bundle.colorMap,
        normalMap: bundle.normalMap,
        bumpMap: bundle.bumpMap,
        enableDisplacement: segsHigh >= 44,
      });
      trackMat(surfaceMat);
    } else if (texKind === 'jupiter') {
      surfaceMat = createJupiterBandsShaderMaterial({
        colorMap: bundle.colorMap,
      });
      animatedStandardMaterials.push(surfaceMat);
      trackMat(surfaceMat);
    } else if (texKind === 'saturn') {
      surfaceMat = createSaturnSurfaceShadowShader({
        colorMap: bundle.colorMap,
        sunDir,
        saturnCenter: new THREE.Vector3(...node.position),
        ringNormal: saturnRingNormal || new THREE.Vector3(0, 1, 0),
        ringInnerR: r * 1.32,
        ringOuterR: r * 2.42,
        enableShadows: quality.enableShadows,
      });
      saturnShadowMaterials.push(surfaceMat);
      trackMat(surfaceMat);
    } else if (texKind === 'moon') {
      surfaceMat = createMoonPhaseEclipseMaterial({
        colorMap: bundle.colorMap,
        normalMap: bundle.normalMap,
        bumpMap: bundle.bumpMap,
        sunDir,
        earthWorldPos: opts.earthWorldPos ?? new THREE.Vector3(0, 0, 0),
        earthRadius: opts.tierId === 'mesiac' ? 0.55 : 2.15,
        enableShadows: quality.enableShadows,
      });
      moonEclipseMaterials.push(surfaceMat);
      trackMat(surfaceMat);
    } else if (
      texKind === 'mercury' ||
      texKind === 'europa' ||
      texKind === 'enceladus' ||
      texKind === 'ganymede' ||
      texKind === 'callisto' ||
      texKind === 'io' ||
      texKind === 'triton' ||
      texKind === 'phobos' ||
      texKind === 'deimos'
    ) {
      const moonSpec: Record<
        'mercury' | 'europa' | 'enceladus' | 'ganymede' | 'callisto' | 'io' | 'triton' | 'phobos' | 'deimos',
        { bumpScale: number; roughness: number; metalness: number; contrast: number; emissive?: string; emissiveInt?: number }
      > = {
        mercury: { bumpScale: 0.044, roughness: 0.88, metalness: 0.08, contrast: 0.2 },
        europa: { bumpScale: 0.026, roughness: 0.34, metalness: 0.06, contrast: 0.14 },
        enceladus: { bumpScale: 0.028, roughness: 0.24, metalness: 0.08, contrast: 0.12 },
        ganymede: { bumpScale: 0.034, roughness: 0.72, metalness: 0.05, contrast: 0.16 },
        callisto: { bumpScale: 0.048, roughness: 0.88, metalness: 0.04, contrast: 0.22 },
        io: { bumpScale: 0.036, roughness: 0.78, metalness: 0.05, contrast: 0.18, emissive: '#ff4500', emissiveInt: 0.15 },
        triton: { bumpScale: 0.032, roughness: 0.42, metalness: 0.05, contrast: 0.15 },
        phobos: { bumpScale: 0.052, roughness: 0.94, metalness: 0.03, contrast: 0.24 },
        deimos: { bumpScale: 0.03, roughness: 0.91, metalness: 0.03, contrast: 0.16 },
      };
      const ms = moonSpec[texKind];
      surfaceMat = trackMat(
        createRockyMicroDetailMaterial({
          colorMap: bundle.colorMap,
          normalMap: bundle.normalMap,
          bumpMap: bundle.bumpMap,
          bumpScale: ms.bumpScale,
          roughness: ms.roughness,
          metalness: ms.metalness,
          emissiveHex: ms.emissive,
          emissiveIntensity: ms.emissiveInt ?? 0,
          microContrast: ms.contrast,
        })
      );
    } else if (
      texKind === 'venus' ||
      texKind === 'uranus' ||
      texKind === 'neptune' ||
      texKind === 'titan'
    ) {
      surfaceMat = createGasAtmosphereSurfaceMaterial({
        colorMap: bundle.colorMap,
        roughness: texKind === 'titan' ? 0.84 : 0.68,
        driftSpeed:
          texKind === 'venus'
            ? -0.0028
            : texKind === 'neptune'
            ? 0.0032
            : texKind === 'titan'
            ? 0.0014
            : 0.0018,
        microContrast: texKind === 'venus' || texKind === 'neptune' ? 0.14 : 0.09,
      });
      animatedStandardMaterials.push(surfaceMat);
      trackMat(surfaceMat);
    } else {
      surfaceMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: bundle.colorMap,
          roughness: 0.78,
          metalness: 0.04,
        })
      );
    }

    const planetMesh = new THREE.Mesh(highGeo, surfaceMat);
    planetMesh.castShadow = quality.enableShadows;
    planetMesh.receiveShadow = quality.enableShadows;
    planetMesh.userData = {
      nodeId: node.id,
      spinSpeed:
        texKind === 'venus'
          ? -0.0004
          : texKind === 'jupiter' || texKind === 'saturn'
          ? 0.0024
          : 0.001,
    };
    tiltGroup.add(planetMesh);

    // Earth terminator-reactive moving cloud layer
    if (texKind === 'earth' && quality.enableCloudLayer && bundle.cloudsMap) {
      const cGeo = trackGeo(
        new THREE.SphereGeometry(
          r * 1.018,
          Math.max(22, segsHigh - 8),
          Math.max(14, Math.floor(segsHigh * 0.55))
        )
      );
      cloudsMat = createEarthCloudMaterial({
        cloudsMap: bundle.cloudsMap,
        sunDir,
      });
      earthCloudMaterials.push(cloudsMat);
      trackMat(cloudsMat);
      const clouds = new THREE.Mesh(cGeo, cloudsMat);
      clouds.userData = { spinSpeed: 0.00145 };
      tiltGroup.add(clouds);
    }

    // Venus super-rotating upper sulfur cloud haze layer
    if (texKind === 'venus' && quality.enableCloudLayer) {
      const vCloudGeo = trackGeo(
        new THREE.SphereGeometry(r * 1.022, Math.max(20, segsHigh - 10), Math.max(14, Math.floor(segsHigh * 0.5)))
      );
      const vCloudMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: bundle.colorMap,
          transparent: true,
          opacity: 0.36,
          depthWrite: false,
          roughness: 0.85,
        })
      );
      const vClouds = new THREE.Mesh(vCloudGeo, vCloudMat);
      vClouds.userData = { spinSpeed: -0.0022 };
      tiltGroup.add(vClouds);
    }

    // Dual Rayleigh + Mie directional atmospheric scattering shell
    if (quality.enableAtmosphericShaders) {
      const atmoConfigs: Partial<
        Record<BodyTextureKind, { color: number; mie: string; intensity: number; power: number; scale: number }>
      > = {
        earth: { color: 0x38bdf8, mie: '#fde68a', intensity: 1.08, power: 3.0, scale: 1.062 },
        mars: { color: 0xe67c49, mie: '#fed7aa', intensity: 0.56, power: 3.6, scale: 1.045 },
        venus: { color: 0xf6c86e, mie: '#fef08a', intensity: 0.92, power: 2.6, scale: 1.07 },
        titan: { color: 0xe88a35, mie: '#fdba74', intensity: 1.15, power: 2.4, scale: 1.09 },
        jupiter: { color: 0xf3d4a0, mie: '#fff7ed', intensity: 0.44, power: 3.4, scale: 1.045 },
        saturn: { color: 0xfde68a, mie: '#fef3c7', intensity: 0.38, power: 3.6, scale: 1.045 },
        uranus: { color: 0x67e8f9, mie: '#cffafe', intensity: 0.54, power: 3.2, scale: 1.05 },
        neptune: { color: 0x3b82f6, mie: '#bfdbfe', intensity: 0.72, power: 3.1, scale: 1.055 },
        triton: { color: 0x99d5f5, mie: '#e2e8f0', intensity: 0.34, power: 3.8, scale: 1.045 },
      };
      const cfg = atmoConfigs[texKind];
      if (cfg) {
        const atmoGeo = trackGeo(
          new THREE.SphereGeometry(
            r * cfg.scale,
            Math.max(22, segsHigh - 10),
            Math.max(14, Math.floor(segsHigh * 0.55))
          )
        );
        const atmoMat = trackMat(
          createAtmosphereRimMaterial(cfg.color, cfg.intensity, cfg.power, sunDir, cfg.mie)
        );
        atmosphereSunMaterials.push(atmoMat);
        highGroup.add(new THREE.Mesh(atmoGeo, atmoMat));
      }

      // Dynamic Polar Aurorae Ovals on Earth, Jupiter, and Saturn magnetic poles
      if (texKind === 'earth' || texKind === 'jupiter' || texKind === 'saturn') {
        const auroraGeo = trackGeo(
          new THREE.SphereGeometry(
            r * 1.028,
            Math.max(20, segsHigh - 12),
            Math.max(14, Math.floor(segsHigh * 0.5))
          )
        );
        const auroraMat =
          texKind === 'earth'
            ? createPolarAuroraMaterial('#34d399', '#a855f7', 0.92)
            : createPolarAuroraMaterial('#38bdf8', '#c084fc', 0.72);
        animatedMaterials.push(auroraMat);
        trackMat(auroraMat);
        const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
        auroraMesh.name = `polar-aurora-${texKind}`;
        tiltGroup.add(auroraMesh);
      }
    }

    // Enceladus south polar cryo-plume volumetric vapor
    if (texKind === 'enceladus' && quality.enableVolumetrics) {
      const plumePts = buildPointCloudObject(
        'cluster_open',
        Math.round(75 * particleScale),
        r * 0.48,
        88,
        14,
        0.52,
        disposableGeometries,
        disposableMaterials,
        undefined,
        true,
        true
      );
      plumePts.position.set(0, -r * 1.12, 0);
      highGroup.add(plumePts);
    }

    // Saturn, Uranus & Neptune Ring Systems
    if (bundle.ringMap && (texKind === 'saturn' || texKind === 'uranus' || texKind === 'neptune')) {
      const innerR =
        texKind === 'saturn' ? r * 1.32 : texKind === 'uranus' ? r * 1.48 : r * 1.56;
      const outerR =
        texKind === 'saturn' ? r * 2.42 : texKind === 'uranus' ? r * 2.02 : r * 2.12;
      const ringGeo = trackGeo(new THREE.RingGeometry(innerR, outerR, Math.max(48, segsHigh + 16)));
      const posAttr = ringGeo.attributes.position;
      const uvAttr = ringGeo.attributes.uv;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const dist = Math.hypot(x, y);
        const radialT = (dist - innerR) / Math.max(0.001, outerR - innerR);
        uvAttr.setXY(i, radialT, 0.5);
      }

      if (texKind === 'saturn') {
        ringMat = createSaturnRingShadowShader({
          ringMap: bundle.ringMap,
          sunDir,
          saturnCenter: new THREE.Vector3(...node.position),
          saturnRadius: r,
          enableShadows: quality.enableShadows,
          opacity: 0.94,
        });
        saturnShadowMaterials.push(ringMat);
        trackMat(ringMat);
      } else {
        ringMat = trackMat(
          new THREE.MeshStandardMaterial({
            map: bundle.ringMap,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: texKind === 'uranus' ? 0.44 : 0.28,
            roughness: 0.72,
            depthWrite: false,
          })
        );
      }

      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = ringRotX;
      tiltGroup.add(ringMesh);
    }

    // LOD 1 (Mid Distance — retains tilted equatorial ring silhouette for Saturn/Uranus/Neptune)
    midMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: bundle.colorMap,
        roughness: 0.84,
        metalness: 0.05,
      })
    );
    const midMesh = new THREE.Mesh(opts.sharedMidSphereGeo, midMat);
    midMesh.scale.setScalar(r);
    let midLevelObj: THREE.Object3D = midMesh;
    if (bundle.ringMap && (texKind === 'saturn' || texKind === 'uranus' || texKind === 'neptune')) {
      const midGroup = new THREE.Group();
      midGroup.rotation.z = -tiltRad;
      midGroup.add(midMesh);
      const innerR =
        texKind === 'saturn' ? r * 1.32 : texKind === 'uranus' ? r * 1.48 : r * 1.56;
      const outerR =
        texKind === 'saturn' ? r * 2.42 : texKind === 'uranus' ? r * 2.02 : r * 2.12;
      const midRingGeo = trackGeo(new THREE.RingGeometry(innerR, outerR, 40));
      const pAttr = midRingGeo.attributes.position;
      const uAttr = midRingGeo.attributes.uv;
      for (let i = 0; i < pAttr.count; i++) {
        const dist = Math.hypot(pAttr.getX(i), pAttr.getY(i));
        uAttr.setXY(i, (dist - innerR) / Math.max(0.001, outerR - innerR), 0.5);
      }
      const midRingMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: bundle.ringMap,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: texKind === 'saturn' ? 0.82 : texKind === 'uranus' ? 0.36 : 0.22,
          depthWrite: false,
        })
      );
      const midRing = new THREE.Mesh(midRingGeo, midRingMat);
      midRing.rotation.x = ringRotX;
      midGroup.add(midRing);
      midLevelObj = midGroup;
    }

    // LOD 2 (Far Distance)
    const lowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(node.colorHex),
        roughness: 0.8,
      })
    );
    const lowMesh = new THREE.Mesh(opts.sharedLowSphereGeo, lowMat);
    lowMesh.scale.setScalar(r);

    const { midDist, farDist } = computeAdaptiveLodDistances({
      radius: r,
      qualityId: quality.id,
      pixelRatio: opts.pixelRatio,
      geometryDetailScale: opts.geometryDetailScale,
      lodOverride: opts.lodOverride,
    });
    lod.addLevel(highGroup, 0);
    lod.addLevel(midLevelObj, midDist);
    lod.addLevel(lowMesh, farDist);
  }
  // 2. SUN (4-Layer Star: Photosphere + H-alpha Chromosphere + 5 Animated Prominence Loops + Balanced Flare)
  else if (node.modelArchetype === 'star_sun') {
    const sunGroup = new THREE.Group();
    const sunGeo = trackGeo(
      new THREE.SphereGeometry(r, segsHigh, Math.max(18, Math.floor(segsHigh * 0.72)))
    );
    const sunShader = createSolarPhotosphereMaterial('#f59e0b', '#fff7d6', '#6b2708');
    animatedMaterials.push(sunShader);
    trackMat(sunShader);
    sunGroup.add(new THREE.Mesh(sunGeo, sunShader));

    // Chromosphere rim shell
    if (quality.enableAtmosphericShaders) {
      const chromoGeo = trackGeo(new THREE.SphereGeometry(r * 1.032, Math.max(24, segsHigh - 8), 20));
      const chromoMat = createSolarChromosphereMaterial();
      animatedMaterials.push(chromoMat);
      trackMat(chromoMat);
      sunGroup.add(new THREE.Mesh(chromoGeo, chromoMat));
    }

    // 5 animated coronal prominence plasma loops
    if (quality.enableVolumetrics) {
      for (let i = 0; i < 5; i++) {
        const promGeo = trackGeo(new THREE.TorusGeometry(r * (0.2 + (i % 2) * 0.06), r * 0.026, 8, 28, Math.PI));
        const promMat = createSolarProminenceMaterial(i % 2 === 0 ? '#ff6b2b' : '#fb923c');
        animatedMaterials.push(promMat);
        trackMat(promMat);
        const loop = new THREE.Mesh(promGeo, promMat);
        const ang = i * 1.32;
        const lat = (i - 2) * 0.16;
        loop.position.set(
          Math.cos(ang) * Math.cos(lat) * r * 0.96,
          Math.sin(lat) * r * 0.96,
          Math.sin(ang) * Math.cos(lat) * r * 0.96
        );
        loop.lookAt(loop.position.clone().multiplyScalar(2));
        sunGroup.add(loop);
      }
    }

    // Balanced inner corona + soft anamorphic lens flare
    const innerCoronaMat = trackMat(
      new THREE.SpriteMaterial({
        map: texManager.getRadialGlowTexture('rgba(255,246,210,0.8)', '#f59e0b'),
        color: 0xffd27a,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const innerCorona = new THREE.Sprite(innerCoronaMat);
    innerCorona.scale.setScalar(r * 3.05);
    sunGroup.add(innerCorona);

    if (quality.enableVolumetrics) {
      const flareMat = trackMat(
        new THREE.SpriteMaterial({
          map: texManager.getSolarFlareTexture(),
          color: 0xffe8c2,
          transparent: true,
          opacity: 0.34,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const flare = new THREE.Sprite(flareMat);
      flare.scale.set(r * 5.2, r * 2.2, 1);
      sunGroup.add(flare);
    }

    lod.addLevel(sunGroup, 0);

    const farMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfdb813 }));
    const farMesh = new THREE.Mesh(opts.sharedLowSphereGeo, farMat);
    farMesh.scale.setScalar(r);
    lod.addLevel(farMesh, 45);
  }
  // 3. BLACK HOLES (Shadow + Curved Einstein Lensing Ring + Doppler Accretion Disk + Relativistic Jets)
  else if (node.modelArchetype === 'black_hole') {
    const bhGroup = new THREE.Group();
    const horizonGeo = trackGeo(new THREE.SphereGeometry(r * 0.72, Math.max(24, segsHigh - 12), 20));
    const horizonMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x000000 }));
    bhGroup.add(new THREE.Mesh(horizonGeo, horizonMat));

    const lensMat = createBlackHoleLensingMaterial('#ffe7ba', '#ea580c');
    animatedMaterials.push(lensMat);
    trackMat(lensMat);
    const lensGeo = trackGeo(new THREE.SphereGeometry(r * 0.96, 32, 24));
    bhGroup.add(new THREE.Mesh(lensGeo, lensMat));

    const diskGeo = trackGeo(new THREE.RingGeometry(r * 0.96, r * 3.25, 68, 4));
    const diskMat = createAccretionDiskMaterial('#fff2d6', '#f97316', '#9a3412');
    animatedMaterials.push(diskMat);
    trackMat(diskMat);
    const diskMesh = new THREE.Mesh(diskGeo, diskMat);
    diskMesh.rotation.x = Math.PI / 2 - 0.32;
    diskMesh.rotation.y = 0.25;
    bhGroup.add(diskMesh);

    const warpDiskGeo = trackGeo(new THREE.RingGeometry(r * 0.88, r * 1.48, 48));
    const warpMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfdba74,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    bhGroup.add(new THREE.Mesh(warpDiskGeo, warpMat));

    if (
      node.id === 'bh-m87-star' ||
      node.id === 'm87' ||
      node.id === 'bh-ton-618' ||
      node.id === 'cygnus-x1' ||
      node.id === 'bh-3c273'
    ) {
      const jetGeo = trackGeo(new THREE.ConeGeometry(r * 0.22, r * 4.6, 16, 1, true));
      const jetMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x60a5fa,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const topJet = new THREE.Mesh(jetGeo, jetMat);
      topJet.position.y = r * 2.45;
      topJet.rotation.x = Math.PI;
      const botJet = new THREE.Mesh(jetGeo, jetMat);
      botJet.position.y = -r * 2.45;
      bhGroup.add(topJet, botJet);
    }

    lod.addLevel(bhGroup, 0);
  }
  // 4. GALAXIES (Spiral Arms + Dust Lanes + Elliptical + Lenticular S0 + Dust-Lane Edge-On + Irregular)
  else if (
    node.modelArchetype === 'galaxy_spiral' ||
    node.modelArchetype === 'galaxy_elliptical' ||
    node.modelArchetype === 'galaxy_lenticular' ||
    node.modelArchetype === 'galaxy_dust_lane' ||
    node.modelArchetype === 'galaxy_irregular'
  ) {
    const galGroup = new THREE.Group();
    const galR = Math.max(1.5, r * 2.85);
    const seed = node.nameSk.length * 131 + (node.id === 'm31-andromeda' ? 19 : 7);

    if (node.modelArchetype === 'galaxy_spiral') {
      const arms = node.id === 'm31-andromeda' ? 2 : 4;
      const rot: [number, number, number] =
        node.id === 'm31-andromeda' ? [0.68, 0.2, -0.35] : [0.45, 0.12, 0.22];

      const pts = buildPointCloudObject(
        'galaxy_spiral',
        Math.round(580 * particleScale),
        galR,
        seed,
        22,
        0.92,
        disposableGeometries,
        disposableMaterials,
        arms
      );
      pts.rotation.set(...rot);
      galGroup.add(pts);

      if (quality.enableVolumetrics) {
        const dust = buildPointCloudObject(
          'galaxy_dust',
          Math.round(240 * particleScale),
          galR,
          seed + 13,
          28,
          0.46,
          disposableGeometries,
          disposableMaterials,
          arms,
          false,
          true
        );
        dust.rotation.set(...rot);
        galGroup.add(dust);
      }
    } else if (node.modelArchetype === 'galaxy_lenticular') {
      // Smooth gas-poor S0 lenticular lens disk + prominent golden bulge (no spiral arms)
      const lensPts = buildPointCloudObject(
        'galaxy_lenticular',
        Math.round(480 * particleScale),
        galR * 0.96,
        seed,
        20,
        0.88,
        disposableGeometries,
        disposableMaterials
      );
      lensPts.rotation.set(0.55, 0.15, -0.22);
      galGroup.add(lensPts);
    } else if (node.modelArchetype === 'galaxy_dust_lane') {
      // Edge-on galaxy with bright central bulge + dark bisecting equatorial dust belt (e.g. M104 / Cen A)
      const bulgePts = buildPointCloudObject(
        'galaxy_lenticular',
        Math.round(420 * particleScale),
        galR * 1.05,
        seed,
        21,
        0.9,
        disposableGeometries,
        disposableMaterials
      );
      bulgePts.rotation.set(1.38, 0.08, -0.18);
      galGroup.add(bulgePts);

      const dustRingPts = buildPointCloudObject(
        'galaxy_dust_lane',
        Math.round(280 * particleScale),
        galR * 1.08,
        seed + 29,
        30,
        0.65,
        disposableGeometries,
        disposableMaterials,
        undefined,
        false,
        true
      );
      dustRingPts.rotation.set(1.38, 0.08, -0.18);
      galGroup.add(dustRingPts);
    } else if (node.modelArchetype === 'galaxy_elliptical') {
      const isAgn = /m87|3c273|ton-618|agn|seyfert|quasar/i.test(node.id);
      const pts = buildPointCloudObject(
        isAgn ? 'galaxy_agn' : 'galaxy_elliptical',
        Math.round((isAgn ? 540 : 460) * particleScale),
        galR * 0.92,
        seed,
        isAgn ? 22 : 21,
        0.9,
        disposableGeometries,
        disposableMaterials
      );
      galGroup.add(pts);
    } else {
      const isDwarf = /dwarf|magellanic|lmc|smc|fornax|sculptor|trpasl/i.test(
        `${node.id} ${node.nameSk}`
      );
      const pts = buildPointCloudObject(
        isDwarf ? 'galaxy_dwarf' : 'galaxy_irregular',
        Math.round((isDwarf ? 320 : 380) * particleScale),
        galR * (isDwarf ? 0.72 : 0.85),
        seed,
        19,
        0.86,
        disposableGeometries,
        disposableMaterials
      );
      galGroup.add(pts);
    }

    const coreMat = trackMat(
      new THREE.SpriteMaterial({
        map: texManager.getRadialGlowTexture('rgba(255,244,214,0.96)', node.colorHex),
        color: node.modelArchetype === 'galaxy_elliptical' ? 0xfde68a : node.colorHex,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const coreSp = new THREE.Sprite(coreMat);
    coreSp.scale.setScalar(galR * 1.15);
    galGroup.add(coreSp);

    lod.addLevel(galGroup, 0);

    const farSp = new THREE.Sprite(coreMat);
    farSp.scale.setScalar(galR * 1.3);
    lod.addLevel(farSp, 48);
  }
  // 5. VOLUMETRIC 3D NEBULAE (Turbulent Gas Puffs + Interleaved Dark Dust + Central Ionizing Stars)
  else if (
    node.modelArchetype === 'nebula_orion' ||
    node.modelArchetype === 'nebula_crab' ||
    node.modelArchetype === 'nebula_eagle' ||
    node.modelArchetype === 'nebula_planetary'
  ) {
    const nebGroup = new THREE.Group();
    const nebR = Math.max(1.35, r * 2.5);
    const seed = node.id.length * 97 + node.nameSk.length * 17;

    if (node.modelArchetype === 'nebula_planetary') {
      const innerGeo = trackGeo(new THREE.SphereGeometry(nebR * 0.42, 24, 18));
      const innerMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      const outerGeo = trackGeo(new THREE.TorusGeometry(nebR * 0.56, nebR * 0.22, 16, 36));
      const outerMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const torus = new THREE.Mesh(outerGeo, outerMat);
      torus.rotation.x = 0.65;
      const wdGeo = trackGeo(new THREE.SphereGeometry(0.11, 12, 8));
      const wdMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      nebGroup.add(new THREE.Mesh(innerGeo, innerMat), torus, new THREE.Mesh(wdGeo, wdMat));
    }

    // Layer A: Luminous volumetric turbulent gas clouds
    const gasPts = buildPointCloudObject(
      node.modelArchetype,
      Math.round((node.modelArchetype === 'nebula_planetary' ? 280 : 520) * particleScale),
      nebR,
      seed,
      node.modelArchetype === 'nebula_crab' ? 26 : 36,
      0.58,
      disposableGeometries,
      disposableMaterials,
      undefined,
      true,
      true
    );
    nebGroup.add(gasPts);

    // Layer B: Dark absorbing molecular dust silhouettes + cold Bok globules for deep 3D parallax
    if (quality.enableVolumetrics && node.modelArchetype !== 'nebula_planetary') {
      const dustPts = buildPointCloudObject(
        node.modelArchetype === 'nebula_eagle' ? 'nebula_dark' : 'nebula_dust',
        Math.round(180 * particleScale),
        nebR * 0.9,
        seed + 55,
        node.modelArchetype === 'nebula_eagle' ? 36 : 34,
        node.modelArchetype === 'nebula_eagle' ? 0.5 : 0.44,
        disposableGeometries,
        disposableMaterials,
        undefined,
        false,
        true
      );
      nebGroup.add(dustPts);
    }

    // Layer C: Embedded ionizing hot stars / Crab pulsar
    if (node.modelArchetype === 'nebula_orion') {
      const trapOffsets: [number, number, number][] = [
        [0.12, 0.08, 0.05],
        [-0.14, 0.04, -0.06],
        [0.05, -0.11, 0.1],
        [-0.06, 0.14, -0.08],
      ];
      const trapGeo = trackGeo(new THREE.SphereGeometry(0.065, 10, 8));
      const trapMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xcfe8ff }));
      for (const off of trapOffsets) {
        const s = new THREE.Mesh(trapGeo, trapMat);
        s.position.set(...off);
        nebGroup.add(s);
      }
    } else if (node.modelArchetype === 'nebula_crab') {
      const pulsarGeo = trackGeo(new THREE.SphereGeometry(0.09, 12, 10));
      const pulsarMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      nebGroup.add(new THREE.Mesh(pulsarGeo, pulsarMat));
    }

    lod.addLevel(nebGroup, 0);
  }
  // 6. STAR CLUSTERS
  else if (node.modelArchetype === 'cluster_globular' || node.modelArchetype === 'cluster_open') {
    const clusGroup = new THREE.Group();
    const clusR = Math.max(1.25, r * 2.35);
    const pts = buildPointCloudObject(
      node.modelArchetype,
      Math.round((node.modelArchetype === 'cluster_globular' ? 580 : 240) * particleScale),
      clusR,
      node.nameSk.length * 41,
      node.modelArchetype === 'cluster_globular' ? 16 : 20,
      0.95,
      disposableGeometries,
      disposableMaterials
    );
    clusGroup.add(pts);
    // Subtle blue dusty reflection nebula veil around young open clusters (e.g. Pleiades M45)
    if (quality.enableVolumetrics && node.modelArchetype === 'cluster_open') {
      const refl = buildPointCloudObject(
        'nebula_reflection',
        Math.round(120 * particleScale),
        clusR * 0.85,
        node.nameSk.length * 61,
        32,
        0.34,
        disposableGeometries,
        disposableMaterials,
        undefined,
        true,
        true
      );
      clusGroup.add(refl);
    }
    lod.addLevel(clusGroup, 0);
  }
  // 7. SPACECRAFT & OBSERVATORY PROBES
  else if (node.modelArchetype === 'spacecraft_probe') {
    const craft = new THREE.Group();
    const bodyGeo = trackGeo(new THREE.BoxGeometry(r * 0.7, r * 0.7, r * 1.1));
    const bodyMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.28 })
    );
    const wingGeo = trackGeo(new THREE.BoxGeometry(r * 3.4, r * 0.08, r * 0.68));
    const wingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: node.id === 'jwst' ? 0xf59e0b : 0x1d4ed8,
        metalness: 0.55,
        roughness: 0.22,
      })
    );
    craft.add(new THREE.Mesh(bodyGeo, bodyMat), new THREE.Mesh(wingGeo, wingMat));
    craft.userData = { nodeId: node.id, spinSpeed: 0.002 };
    lod.addLevel(craft, 0);
  }
  // 8. INDIVIDUAL HERO SPECTRAL & VARIABLE STAR
  else {
    const starGroup = new THREE.Group();
    const starCol = new THREE.Color(node.colorHex);
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: starCol,
        emissive: isSelected ? new THREE.Color('#f59e0b') : starCol,
        emissiveIntensity: (isSelected ? 1.5 : 1.02) * node.luminosityScale,
        roughness: 0.25,
        metalness: 0.05,
      })
    );
    const core = new THREE.Mesh(opts.sharedMidSphereGeo, mat);
    core.scale.setScalar(r * (isSelected ? 1.32 : 1.0));
    if (node.variablePulsePeriodDays) {
      core.userData = {
        nodeId: node.id,
        variablePulsePeriodDays: node.variablePulsePeriodDays,
        variablePulseAmp: node.variablePulseAmp ?? 0.2,
        baseScale: r * (isSelected ? 1.32 : 1.0),
        baseEmissiveIntensity: (isSelected ? 1.5 : 1.02) * node.luminosityScale,
      };
    }
    starGroup.add(core);

    const spMat = trackMat(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: isSelected ? '#f59e0b' : node.colorHex,
        transparent: true,
        opacity: isSelected ? 0.85 : Math.min(0.75, 0.4 * node.luminosityScale),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const sp = new THREE.Sprite(spMat);
    sp.scale.setScalar(r * (isSelected ? 5.6 : 4.0 * node.luminosityScale));
    starGroup.add(sp);

    lod.addLevel(starGroup, 0);

    const farStar = new THREE.Sprite(spMat);
    farStar.scale.setScalar(r * 3.8);
    lod.addLevel(farStar, 38);
  }

  // Selection highlight ring around active object
  if (isSelected) {
    const selGeo = trackGeo(
      new THREE.RingGeometry(Math.max(0.55, r * 1.48), Math.max(0.65, r * 1.62), 36)
    );
    const selMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    const selRing = new THREE.Mesh(selGeo, selMat);
    selRing.rotation.x = Math.PI / 2;
    lod.add(selRing);
  }

  return {
    root: lod,
    pickTarget,
    animatedMaterials,
    animatedStandardMaterials,
    earthDayNightMaterials,
    earthCloudMaterials,
    atmosphereSunMaterials,
    saturnShadowMaterials,
    moonEclipseMaterials,
    saturnRingNormal,
    disposableGeometries,
    disposableMaterials,
  };
}
