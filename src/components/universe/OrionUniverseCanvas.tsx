import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';
import {
  UNIVERSE_TIER_MAP,
  UniverseLayerVisibility,
  UniverseNode3D,
  UniverseScaleTierId,
} from '../../utils/orionUniverseData';
import {
  InstancedStarfieldBatch,
  buildInstancedStarfieldBatch,
  buildRealisticNodeModel,
  isBatchablePointNode,
} from '../../utils/orionUniverseModels';
import {
  AdaptivePerformanceMonitor,
  GRAPHICS_QUALITY_PRESETS,
  GraphicsManualOverrides,
  GraphicsQualityConfig,
  GraphicsQualityPresetId,
  GraphicsQualitySelection,
  LodLevelOverride,
  UniversePerformanceTelemetry,
  computeEffectivePixelRatio,
  computeOpticalZoomDistance,
  computeRebasedOriginOffset,
  computeSolarSystemPhaseState,
  detectHardwareDefaultQuality,
  resolveEffectiveGraphicsConfig,
} from '../../utils/orionUniverseQuality';
import {
  CinematicGradingShader,
  createDeepSkyPointShaderMaterial,
  createVolumetricNebulaCloudMaterial,
} from '../../utils/orionUniverseShaders';
import { OrionTextureManager } from '../../utils/orionUniverseTextures';
import { generateProceduralPointCloudAsync } from '../../utils/orionUniverseWorker';
import { computeOrbitPoint3D } from '../../utils/solarSystem3D';
import {
  ScientificModelLoadProgress,
  disposeObject3D,
  getScientificModelSpec,
  scientificModelLoader,
} from '../../utils/orionUniverseRealModels';

export type CameraNavigationMode = 'orbit' | 'free-flight';

// Pre-allocated scratch vectors for zero-GC render ticks
const _tempVec = new THREE.Vector3();
const _forwardVec = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _upVec = new THREE.Vector3();
const _moveDelta = new THREE.Vector3();
const _deltaTrack = new THREE.Vector3();
const _tmpSunDir = new THREE.Vector3();
const _sunProjVec = new THREE.Vector3();
const _frustum = new THREE.Frustum();
const _projScreenMatrix = new THREE.Matrix4();

export interface AssignedLibraryModelEntry {
  recordId: string;
  version: number;
  name: string;
  buffer: ArrayBuffer;
}

interface OrionUniverseCanvasProps {
  tierId: UniverseScaleTierId;
  nodes: UniverseNode3D[];
  simTimeMs: number;
  selectedNodeId?: string;
  layers: UniverseLayerVisibility;
  qualitySelection: GraphicsQualitySelection;
  manualOverrides?: GraphicsManualOverrides;
  cameraMode: CameraNavigationMode;
  followSelected?: boolean;
  cameraRequestNonce: number;
  cameraTargetPosition?: [number, number, number];
  zoomDeltaSignal: { seq: number; factor: number };
  scaleMode?: 'visual' | 'scientific_relative';
  lodOverride?: LodLevelOverride;
  measurementPair?: [string, string] | null;
  assignedLibraryModels?: Record<string, AssignedLibraryModelEntry>;
  onSelectNode: (node: UniverseNode3D) => void;
  onCameraTelemetry?: (distanceUnits: number) => void;
  onPerformanceTelemetry?: (telemetry: UniversePerformanceTelemetry) => void;
  onModelLoadProgress?: (state: ScientificModelLoadProgress) => void;
  heavyModelRequest?: { modelId: string; seq: number };
}

interface ProjectedLabel {
  id: string;
  nameSk: string;
  x: number;
  y: number;
  isSelected: boolean;
  isAnchor: boolean;
  colorHex: string;
}

function detectWebGLProfile(gl: WebGLRenderingContext | WebGL2RenderingContext): {
  isSoftwareGl: boolean;
  rendererString: string;
} {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const rendererName = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
      const isSw = /swiftshader|llvmpipe|softpipe|software rasterizer|mesa offscreen/i.test(
        rendererName
      );
      return { isSoftwareGl: isSw, rendererString: rendererName };
    }
  } catch {
    // ignore restricted debug renderer extensions
  }
  return { isSoftwareGl: false, rendererString: '' };
}

function afterSoftwareGlDraw(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  cb: () => void,
  isDisposed: () => boolean
): void {
  if ('fenceSync' in gl && typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      window.setTimeout(() => {
        if (!isDisposed()) cb();
      }, 80);
      return;
    }
    gl.flush();
    let checks = 0;
    const poll = () => {
      if (isDisposed()) {
        gl.deleteSync(sync);
        return;
      }
      const status = gl.clientWaitSync(sync, 0, 0);
      checks++;
      if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED || checks > 12) {
        gl.deleteSync(sync);
        window.setTimeout(() => {
          if (!isDisposed()) cb();
        }, 80);
      } else {
        window.setTimeout(poll, 5);
      }
    };
    window.setTimeout(poll, 5);
  } else {
    gl.finish();
    window.setTimeout(() => {
      if (!isDisposed()) cb();
    }, 80);
  }
}

export function OrionUniverseCanvas({
  tierId,
  nodes,
  simTimeMs,
  selectedNodeId,
  layers,
  qualitySelection,
  manualOverrides,
  cameraMode,
  followSelected = false,
  cameraRequestNonce,
  cameraTargetPosition,
  zoomDeltaSignal,
  scaleMode = 'visual',
  lodOverride = 'auto',
  measurementPair = null,
  assignedLibraryModels,
  onSelectNode,
  onCameraTelemetry,
  onPerformanceTelemetry,
  onModelLoadProgress,
  heavyModelRequest,
}: OrionUniverseCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [effectiveQualityId, setEffectiveQualityId] = useState<GraphicsQualityPresetId>('stredna');
  const [dynamicScale, setDynamicScale] = useState<number>(1.0);

  const latestNodesRef = useRef<UniverseNode3D[]>(nodes);
  latestNodesRef.current = nodes;
  const selectedIdRef = useRef<string | undefined>(selectedNodeId);
  selectedIdRef.current = selectedNodeId;
  const simTimeRef = useRef<number>(simTimeMs);
  simTimeRef.current = simTimeMs;
  const followSelectedRef = useRef<boolean>(followSelected);
  followSelectedRef.current = followSelected;
  const onSelectRef = useRef(onSelectNode);
  onSelectRef.current = onSelectNode;
  const onTelemetryRef = useRef(onCameraTelemetry);
  onTelemetryRef.current = onCameraTelemetry;
  const onPerfTelemetryRef = useRef(onPerformanceTelemetry);
  onPerfTelemetryRef.current = onPerformanceTelemetry;
  const onModelLoadProgressRef = useRef(onModelLoadProgress);
  onModelLoadProgressRef.current = onModelLoadProgress;
  const layersRef = useRef(layers);
  layersRef.current = layers;
  const qualitySelRef = useRef<GraphicsQualitySelection>(qualitySelection);
  qualitySelRef.current = qualitySelection;
  const overridesRef = useRef<GraphicsManualOverrides>(manualOverrides ?? {});
  overridesRef.current = manualOverrides ?? {};
  const cameraModeRef = useRef<CameraNavigationMode>(cameraMode);
  cameraModeRef.current = cameraMode;

  const sceneStateRef = useRef<{
    renderer?: THREE.WebGLRenderer;
    scene?: THREE.Scene;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    composer?: EffectComposer;
    bloomPass?: UnrealBloomPass;
    gradingPass?: ShaderPass;
    fxaaPass?: ShaderPass;
    keyLight?: THREE.DirectionalLight;
    solarOriginLight?: THREE.PointLight;
    flyTargetPos?: THREE.Vector3;
    flyTargetLook?: THREE.Vector3;
    interactivePickTargets: THREE.Object3D[];
    lodObjects: THREE.LOD[];
    nodeRootsById: Map<string, THREE.Object3D>;
    spinObjects: THREE.Object3D[];
    variableStarCores: THREE.Mesh[];
    animatedShaders: THREE.ShaderMaterial[];
    animatedStandardMaterials: THREE.MeshStandardMaterial[];
    earthDayNightMaterials: THREE.MeshStandardMaterial[];
    earthCloudMaterials: THREE.MeshStandardMaterial[];
    atmosphereSunMaterials: THREE.ShaderMaterial[];
    saturnShadowMaterials: THREE.MeshStandardMaterial[];
    moonEclipseMaterials: THREE.MeshStandardMaterial[];
    instancedBatch: InstancedStarfieldBatch | null;
    sunDir: THREE.Vector3;
    earthWorldPos: THREE.Vector3;
    moonWorldPos: THREE.Vector3;
    saturnCenterPos: THREE.Vector3;
    nodesById: Map<string, UniverseNode3D>;
    prevSelectedWorldPos?: THREE.Vector3;
    worldRebaseOffset: THREE.Vector3;
    originRebased: boolean;
    dynamicGroup?: THREE.Group;
    orbitsGroup?: THREE.Group;
    gridGroup?: THREE.Group;
    schematicGroup?: THREE.Group;
    deepSkyGroup?: THREE.Group;
    measurementGroup?: THREE.Group;
    texManager?: OrionTextureManager;
    perfMonitor?: AdaptivePerformanceMonitor;
    sharedLowSphereGeo?: THREE.BufferGeometry;
    sharedMidSphereGeo?: THREE.BufferGeometry;
    texturesToDispose: THREE.Texture[];
    geometriesToDispose: THREE.BufferGeometry[];
    materialsToDispose: THREE.Material[];
    externalObjectsToDispose: THREE.Object3D[];
    isSoftwareGl: boolean;
    ktx2Supported: boolean;
    maxAniso: number;
    hardwareDefaultPreset: GraphicsQualityPresetId;
    resolvedConfig: GraphicsQualityConfig;
    isSceneDisposed: boolean;
  }>({
    interactivePickTargets: [],
    lodObjects: [],
    nodeRootsById: new Map(),
    spinObjects: [],
    variableStarCores: [],
    animatedShaders: [],
    animatedStandardMaterials: [],
    earthDayNightMaterials: [],
    earthCloudMaterials: [],
    atmosphereSunMaterials: [],
    saturnShadowMaterials: [],
    moonEclipseMaterials: [],
    instancedBatch: null,
    sunDir: new THREE.Vector3(22, 14, 24).normalize(),
    earthWorldPos: new THREE.Vector3(0, 0, 0),
    moonWorldPos: new THREE.Vector3(16.2, 0.2, 0),
    saturnCenterPos: new THREE.Vector3(0, 0, 0),
    nodesById: new Map(),
    worldRebaseOffset: new THREE.Vector3(0, 0, 0),
    originRebased: false,
    texturesToDispose: [],
    geometriesToDispose: [],
    materialsToDispose: [],
    externalObjectsToDispose: [],
    isSoftwareGl: false,
    ktx2Supported: false,
    maxAniso: 4,
    hardwareDefaultPreset: 'stredna',
    resolvedConfig: GRAPHICS_QUALITY_PRESETS.stredna,
    isSceneDisposed: false,
  });

  // WebGL Core Initialization
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    sceneStateRef.current.isSceneDisposed = false;

    let renderer: THREE.WebGLRenderer;
    let glContext: WebGLRenderingContext | WebGL2RenderingContext;
    try {
      const testCanvas = document.createElement('canvas');
      const wantAa = overridesRef.current.enableAntialias ?? true;
      const ctx =
        testCanvas.getContext('webgl2', { antialias: wantAa, powerPreference: 'high-performance' }) ||
        testCanvas.getContext('webgl', { antialias: wantAa });
      if (!ctx) {
        setWebglError(
          'Váš prehliadač momentálne neposkytuje WebGL kontext pre 3D zobrazenie. Nižšie je dostupný prehľad objektov v aktívnej mierke.'
        );
        return;
      }
      glContext = ctx;
      renderer = new THREE.WebGLRenderer({
        canvas: testCanvas,
        context: ctx,
        antialias: wantAa,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(
        'Nepodarilo sa spustiť WebGL 3D vykresľovanie. Prepíname do prehľadového zoznamu objektov.'
      );
      return;
    }

    setWebglError(null);
    const { isSoftwareGl, rendererString } = detectWebGLProfile(glContext);
    const ktx2Supported = OrionTextureManager.detectCompressedTextureSupport(glContext);
    const navAny = navigator as Navigator & { deviceMemory?: number };
    const hwDefault = detectHardwareDefaultQuality({
      isSoftwareGl,
      rendererString,
      deviceMemoryGb: navAny.deviceMemory,
      hardwareConcurrency: navigator.hardwareConcurrency,
      isMobileViewport: window.innerWidth < 768,
    });
    const basePresetId: GraphicsQualityPresetId =
      qualitySelRef.current === 'auto' ? hwDefault : qualitySelRef.current;
    const initQuality = resolveEffectiveGraphicsConfig(
      basePresetId,
      overridesRef.current,
      isSoftwareGl
    );

    const perfMonitor = new AdaptivePerformanceMonitor(basePresetId);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const texManager = new OrionTextureManager(maxAniso, 16);

    sceneStateRef.current.renderer = renderer;
    sceneStateRef.current.isSoftwareGl = isSoftwareGl;
    sceneStateRef.current.ktx2Supported = ktx2Supported;
    sceneStateRef.current.maxAniso = maxAniso;
    sceneStateRef.current.hardwareDefaultPreset = hwDefault;
    sceneStateRef.current.perfMonitor = perfMonitor;
    sceneStateRef.current.texManager = texManager;
    sceneStateRef.current.resolvedConfig = initQuality;
    setEffectiveQualityId(basePresetId);

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(340, container.clientHeight);

    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, initQuality.pixelRatioCap)
    );
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = !isSoftwareGl && initQuality.enableShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.tabIndex = 0;

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Grafický WebGL kontext bol pozastavený. Obnovte kartu alebo skúste reset kamery.');
    };
    const onContextRestored = () => setWebglError(null);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x03060f);
    sceneStateRef.current.scene = scene;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.22;

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.05, 950);
    const initialTier = UNIVERSE_TIER_MAP[tierId];
    camera.position.set(...initialTier.cameraDefaultPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minDistance = initialTier.minDistance;
    controls.maxDistance = initialTier.maxDistance;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.target.set(...initialTier.cameraDefaultTarget);
    controls.update();

    // Post-processing composer: Selective Bloom -> Unified Optical Grading (Flare/Chroma/Vignette) -> FXAA
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.21, 0.38, 0.92);
    const gradingPass = new ShaderPass(CinematicGradingShader);
    const fxaaPass = new ShaderPass(FXAAShader);
    const initPr = renderer.getPixelRatio();
    fxaaPass.material.uniforms['resolution'].value.set(1 / (width * initPr), 1 / (height * initPr));

    bloomPass.enabled = !isSoftwareGl && initQuality.enableBloom;
    gradingPass.enabled =
      !isSoftwareGl && (initQuality.id === 'ultra' || initQuality.id === 'vysoka' || initQuality.enableChromaticAberration || initQuality.enableLensFlare);
    fxaaPass.enabled = !isSoftwareGl && initQuality.enableFxaa;
    gradingPass.uniforms.uChromaticAberration.value = initQuality.enableChromaticAberration ? 0.0028 : 0.0;
    gradingPass.uniforms.uLensFlareStrength.value = initQuality.enableLensFlare ? 0.85 : 0.0;

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(gradingPass);
    composer.addPass(fxaaPass);
    sceneStateRef.current.composer = composer;
    sceneStateRef.current.bloomPass = bloomPass;
    sceneStateRef.current.gradingPass = gradingPass;
    sceneStateRef.current.fxaaPass = fxaaPass;

    // Unified Warm/Cool Astronomical Lighting Rig (Hemisphere fill + calibrated shadow bias + cool rim)
    const hemiFill = new THREE.HemisphereLight(0x8fa8d6, 0x1a1624, 0.54);
    const keyLight = new THREE.DirectionalLight(0xfff7e6, 2.55);
    keyLight.position.set(22, 14, 24);
    keyLight.castShadow = !isSoftwareGl && initQuality.enableShadows;
    keyLight.shadow.mapSize.set(initQuality.shadowMapSize, initQuality.shadowMapSize);
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.025;
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.52);
    rimLight.position.set(-20, -10, -18);
    const solarOriginLight = new THREE.PointLight(0xfff3d1, 2.3, 125, 0.4);
    solarOriginLight.position.set(0, 0, 0);
    solarOriginLight.visible = tierId === 'slnecna-sustava';
    scene.add(hemiFill, keyLight, rimLight, solarOriginLight);
    sceneStateRef.current.keyLight = keyLight;
    sceneStateRef.current.solarOriginLight = solarOriginLight;

    // Rich 3D Parallax Spectral Starfield Shell (O/B/A/F/G/K/M power-law magnitudes + subtle spikes)
    const bgCount = isSoftwareGl ? 680 : 2400;
    const bgPositions = new Float32Array(bgCount * 3);
    const bgColors = new Float32Array(bgCount * 3);
    const bgSizes = new Float32Array(bgCount);
    const spectralPalette: [number, number, number][] = [
      [0.6, 0.78, 1.0],
      [0.84, 0.91, 1.0],
      [1.0, 0.98, 0.92],
      [1.0, 0.93, 0.78],
      [1.0, 0.75, 0.5],
      [1.0, 0.52, 0.38],
    ];
    for (let i = 0; i < bgCount; i++) {
      const u = Math.sin(i * 12.9898) * 43758.5453;
      const v = Math.sin(i * 78.233) * 43758.5453;
      const theta = (u - Math.floor(u)) * Math.PI * 2;
      const phi = Math.acos(2 * (v - Math.floor(v)) - 1);
      const r = 160 + (i % 240);
      bgPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      bgPositions[i * 3 + 1] = r * Math.cos(phi);
      bgPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const tint = spectralPalette[i % spectralPalette.length];
      bgColors[i * 3] = tint[0];
      bgColors[i * 3 + 1] = tint[1];
      bgColors[i * 3 + 2] = tint[2];
      const mag = Math.pow(((i * 17) % 100) / 100, 3.2);
      bgSizes[i] = 0.52 + mag * 1.45;
    }
    const bgGeom = new THREE.BufferGeometry();
    bgGeom.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
    bgGeom.setAttribute('aColor', new THREE.BufferAttribute(bgColors, 3));
    bgGeom.setAttribute('aSize', new THREE.BufferAttribute(bgSizes, 1));
    const bgMat = createDeepSkyPointShaderMaterial({
      baseSize: 24,
      opacity: 0.85,
      additive: true,
      enableSpikes: true,
    });
    scene.add(new THREE.Points(bgGeom, bgMat));

    const sharedLowSphereGeo = new THREE.SphereGeometry(1, 14, 10);
    const sharedMidSphereGeo = new THREE.SphereGeometry(1, 28, 20);
    sceneStateRef.current.sharedLowSphereGeo = sharedLowSphereGeo;
    sceneStateRef.current.sharedMidSphereGeo = sharedMidSphereGeo;

    const dynamicGroup = new THREE.Group();
    const orbitsGroup = new THREE.Group();
    const gridGroup = new THREE.Group();
    const schematicGroup = new THREE.Group();
    const deepSkyGroup = new THREE.Group();
    const measurementGroup = new THREE.Group();
    dynamicGroup.add(gridGroup, schematicGroup, orbitsGroup, deepSkyGroup, measurementGroup);
    scene.add(dynamicGroup);

    sceneStateRef.current.camera = camera;
    sceneStateRef.current.controls = controls;
    sceneStateRef.current.dynamicGroup = dynamicGroup;
    sceneStateRef.current.orbitsGroup = orbitsGroup;
    sceneStateRef.current.gridGroup = gridGroup;
    sceneStateRef.current.schematicGroup = schematicGroup;
    sceneStateRef.current.deepSkyGroup = deepSkyGroup;
    sceneStateRef.current.measurementGroup = measurementGroup;

    // Free-flight keyboard tracking
    const pressedKeys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }
      pressedKeys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let lastInteractionMs = performance.now();
    let softwareIdleTimerId = 0;

    const markInteraction = () => {
      lastInteractionMs = performance.now();
    };
    const stopAutoFly = () => {
      sceneStateRef.current.flyTargetPos = undefined;
      sceneStateRef.current.flyTargetLook = undefined;
      markInteraction();
    };
    controls.addEventListener('start', stopAutoFly);
    controls.addEventListener('change', markInteraction);

    // Raycaster Selection (handles both individual LOD pickTargets and batched InstancedMesh stars)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos: { x: number; y: number } | null = null;

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownPos) return;
      const distMoved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (distMoved > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const st = sceneStateRef.current;
      const hits = raycaster.intersectObjects(st.interactivePickTargets, false);
      if (hits.length > 0) {
        const firstHit = hits[0];
        let found: UniverseNode3D | undefined;
        if (st.instancedBatch && firstHit.object === st.instancedBatch.instancedCores) {
          found = st.instancedBatch.pickNodeByInstanceId(firstHit.instanceId);
        } else {
          const hitNodeId = firstHit.object.userData?.nodeId as string | undefined;
          found = hitNodeId ? st.nodesById.get(hitNodeId) : undefined;
        }
        if (found) {
          onSelectRef.current(found);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let resizeRafId = 0;
    let lastObservedW = width;
    let lastObservedH = height;

    const resizeObserver = new ResizeObserver((entries) => {
      const latest = entries[entries.length - 1];
      if (!latest) return;
      const nextW = Math.max(320, Math.floor(latest.contentRect.width));
      const nextH = Math.max(340, Math.floor(latest.contentRect.height));
      if (nextW === lastObservedW && nextH === lastObservedH) return;

      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        if (disposed) return;
        lastObservedW = nextW;
        lastObservedH = nextH;
        const curPr = renderer.getPixelRatio();
        camera.aspect = nextW / nextH;
        camera.updateProjectionMatrix();
        renderer.setSize(nextW, nextH, false);
        composer.setSize(nextW, nextH);
        bloomPass.resolution.set(nextW, nextH);
        fxaaPass.material.uniforms['resolution'].value.set(1 / (nextW * curPr), 1 / (nextH * curPr));
      });
    });
    resizeObserver.observe(container);

    // Tab Visibility & Viewport Visibility Power-Save Pause
    let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;
    let isInViewport = true;
    let disposed = false;
    let rafId = 0;
    let frameCounter = 0;
    let lastFrameTime = performance.now();
    let lastLabelSig = '';
    let lastTelemetryDist = -1;
    const shaderStartTime = lastFrameTime;

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isInViewport && !disposed) {
        lastFrameTime = performance.now();
        scheduleNextFrame();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const intersectionObs = new IntersectionObserver(
      (entries) => {
        const vis = entries.some((entry) => entry.isIntersecting);
        isInViewport = vis;
        if (vis && isTabVisible && !disposed) {
          lastFrameTime = performance.now();
          scheduleNextFrame();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObs.observe(container);

    const updateProjectedLabels = () => {
      if (!layersRef.current.labels) {
        setLabels((prev) => (prev.length === 0 ? prev : []));
        return;
      }
      const domW = renderer.domElement.clientWidth;
      const domH = renderer.domElement.clientHeight;
      if (!domW || !domH) return;

      const nextLabels: ProjectedLabel[] = [];
      const curSelected = selectedIdRef.current;

      // Frustum culling check so off-screen nodes skip projection & React label diffing
      camera.updateMatrixWorld();
      _projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      _frustum.setFromProjectionMatrix(_projScreenMatrix);

      const candidates: Array<{
        node: UniverseNode3D;
        isSelected: boolean;
        priority: number;
        sx: number;
        sy: number;
      }> = [];
      const camDistFromOrigin = camera.position.length();

      for (const lod of sceneStateRef.current.lodObjects) {
        if (!lod.visible) continue;
        const nodeId = lod.userData?.nodeId as string | undefined;
        const node = nodeId ? sceneStateRef.current.nodesById.get(nodeId) : undefined;
        if (!node) continue;

        const isSelected = node.id === curSelected;
        const isCompanionSatellite =
          node.tierId === 'slnecna-sustava' &&
          (node.id.startsWith('moon-') || node.id === 'jwst' || node.id === 'voyager-1');

        // Hide crowded moons/spacecraft labels in Solar System overview unless zoomed in or selected
        if (
          isCompanionSatellite &&
          !isSelected &&
          camDistFromOrigin > 18 &&
          !curSelected?.startsWith('saturn') &&
          !curSelected?.startsWith('jupiter') &&
          !curSelected?.startsWith('mars')
        ) {
          continue;
        }

        const shouldLabel =
          isSelected ||
          node.isPrimaryAnchor ||
          node.tierId === 'slnecna-sustava' ||
          node.tierId === 'zem' ||
          node.tierId === 'mesiac' ||
          node.tierId === 'okolie-slnka' ||
          node.tierId === 'miestna-skupina' ||
          candidates.length < 22;

        if (!shouldLabel) continue;

        lod.getWorldPosition(_tempVec);
        if (!_frustum.containsPoint(_tempVec)) continue;
        _tempVec.y += node.visualRadius * 1.2;
        _tempVec.project(camera);
        if (_tempVec.z < -1 || _tempVec.z > 1) continue;

        const sx = (_tempVec.x * 0.5 + 0.5) * domW;
        const sy = (-_tempVec.y * 0.5 + 0.5) * domH;
        if (sx < 24 || sx > domW - 24 || sy < 24 || sy > domH - 24) continue;

        const priority = isSelected
          ? 0
          : node.isPrimaryAnchor
            ? 1
            : !isCompanionSatellite
              ? 2
              : 3;
        candidates.push({ node, isSelected, priority, sx, sy });
      }

      candidates.sort((a, b) => a.priority - b.priority);

      const placedBoxes: Array<{ cx: number; cy: number; halfW: number; halfH: number }> = [];
      for (const c of candidates) {
        if (nextLabels.length >= 22) break;
        const halfW = Math.min(115, Math.max(36, c.node.nameSk.length * 3.8 + 18));
        const halfH = 15;
        const collides =
          !c.isSelected &&
          placedBoxes.some(
            (b) => Math.abs(c.sx - b.cx) < halfW + b.halfW + 6 && Math.abs(c.sy - b.cy) < halfH + b.halfH + 4
          );
        if (collides) continue;

        placedBoxes.push({ cx: c.sx, cy: c.sy, halfW, halfH });
        nextLabels.push({
          id: c.node.id,
          nameSk: c.node.nameSk,
          x: Math.round(c.sx),
          y: Math.round(c.sy),
          isSelected: c.isSelected,
          isAnchor: Boolean(c.node.isPrimaryAnchor),
          colorHex: c.node.colorHex,
        });
      }

      const sig = nextLabels
        .map((l) => `${l.id}:${l.x >> 1}:${l.y >> 1}:${l.isSelected ? 1 : 0}`)
        .join('|');
      if (sig !== lastLabelSig) {
        lastLabelSig = sig;
        setLabels(nextLabels);
      }
    };

    const scheduleNextFrame = () => {
      if (disposed || !isTabVisible || !isInViewport) return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    };

    const tick = (nowMs: number) => {
      if (disposed || !isTabVisible || !isInViewport) return;

      const deltaMs = Math.max(1, Math.min(200, nowMs - lastFrameTime));
      lastFrameTime = nowMs;
      const dtSec = deltaMs / 1000;
      frameCounter++;

      const st = sceneStateRef.current;

      // Adaptive FPS telemetry & automatic scaling (respecting manual overrides)
      const perfRes = perfMonitor.recordFrame(deltaMs, nowMs, qualitySelRef.current, isSoftwareGl);
      if (perfRes.changedQuality) {
        const nextPresetId = perfMonitor.getEffectiveQualityId();
        setEffectiveQualityId(nextPresetId);
        const resolved = resolveEffectiveGraphicsConfig(
          nextPresetId,
          overridesRef.current,
          isSoftwareGl
        );
        st.resolvedConfig = resolved;
        const nextPr = computeEffectivePixelRatio({
          baseCap: resolved.pixelRatioCap,
          devicePixelRatio: window.devicePixelRatio || 1,
          dynamicScaleFactor: perfMonitor.getDynamicScaleFactor(),
          isSoftwareGl,
        });
        renderer.setPixelRatio(nextPr);
        renderer.shadowMap.enabled = !isSoftwareGl && resolved.enableShadows;
        bloomPass.enabled = !isSoftwareGl && resolved.enableBloom;
        gradingPass.enabled =
          !isSoftwareGl &&
          (resolved.id === 'ultra' ||
            resolved.id === 'vysoka' ||
            resolved.enableChromaticAberration ||
            resolved.enableLensFlare);
        fxaaPass.enabled = !isSoftwareGl && resolved.enableFxaa;
        gradingPass.uniforms.uChromaticAberration.value = resolved.enableChromaticAberration ? 0.0028 : 0.0;
        gradingPass.uniforms.uLensFlareStrength.value = resolved.enableLensFlare ? 0.85 : 0.0;
        fxaaPass.material.uniforms['resolution'].value.set(1 / (lastObservedW * nextPr), 1 / (lastObservedH * nextPr));
        texManager.evictResolutionsOtherThan(resolved.textureResolution);
      }
      if (perfRes.changedScale) {
        const nextDynScale = perfMonitor.getDynamicScaleFactor();
        setDynamicScale(nextDynScale);
        const scaledPr = computeEffectivePixelRatio({
          baseCap: st.resolvedConfig.pixelRatioCap,
          devicePixelRatio: window.devicePixelRatio || 1,
          dynamicScaleFactor: nextDynScale,
          isSoftwareGl,
        });
        renderer.setPixelRatio(scaledPr);
        fxaaPass.material.uniforms['resolution'].value.set(1 / (lastObservedW * scaledPr), 1 / (lastObservedH * scaledPr));
      }

      // Frame-rate-independent exponential Fly-To camera damping + subtle optical FOV glide
      if (st.flyTargetPos && st.flyTargetLook) {
        const flyAlpha = 1 - Math.exp(-5.8 * dtSec);
        const lookAlpha = 1 - Math.exp(-6.4 * dtSec);
        const distRemain = camera.position.distanceTo(st.flyTargetPos);
        camera.position.lerp(st.flyTargetPos, flyAlpha);
        controls.target.lerp(st.flyTargetLook, lookAlpha);
        const targetFov = distRemain > 12 ? 51.5 : 48;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5.2, dtSec);
          camera.updateProjectionMatrix();
        }
        if (
          distRemain < 0.05 &&
          controls.target.distanceTo(st.flyTargetLook) < 0.05
        ) {
          st.flyTargetPos = undefined;
          st.flyTargetLook = undefined;
          if (Math.abs(camera.fov - 48) > 0.05) {
            camera.fov = 48;
            camera.updateProjectionMatrix();
          }
        }
      } else if (Math.abs(camera.fov - 48) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, 48, 6.0, dtSec);
        camera.updateProjectionMatrix();
      }

      // Free-Flight WASD + Arrow keys movement (zero allocations)
      if (cameraModeRef.current === 'free-flight' && pressedKeys.size > 0) {
        const speed = (pressedKeys.has('ShiftLeft') || pressedKeys.has('ShiftRight') ? 26 : 10) * dtSec;
        camera.getWorldDirection(_forwardVec);
        _rightVec.crossVectors(_forwardVec, camera.up).normalize();
        _upVec.copy(camera.up).normalize();
        _moveDelta.set(0, 0, 0);

        if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) _moveDelta.addScaledVector(_forwardVec, speed);
        if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) _moveDelta.addScaledVector(_forwardVec, -speed);
        if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) _moveDelta.addScaledVector(_rightVec, speed);
        if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) _moveDelta.addScaledVector(_rightVec, -speed);
        if (pressedKeys.has('KeyE') || pressedKeys.has('Space')) _moveDelta.addScaledVector(_upVec, speed);
        if (pressedKeys.has('KeyQ') || pressedKeys.has('ControlLeft')) _moveDelta.addScaledVector(_upVec, -speed);

        if (_moveDelta.lengthSq() > 0) {
          camera.position.add(_moveDelta);
          controls.target.add(_moveDelta);
          st.flyTargetPos = undefined;
          st.flyTargetLook = undefined;
        }
      }

      // Origin Rebasing check for distant coordinate numerical stability
      const [rx, ry, rz] = computeRebasedOriginOffset(
        [controls.target.x, controls.target.y, controls.target.z],
        48
      );
      if ((rx !== 0 || ry !== 0 || rz !== 0) && st.dynamicGroup) {
        camera.position.x += rx;
        camera.position.y += ry;
        camera.position.z += rz;
        controls.target.x += rx;
        controls.target.y += ry;
        controls.target.z += rz;
        st.dynamicGroup.position.x += rx;
        st.dynamicGroup.position.y += ry;
        st.dynamicGroup.position.z += rz;
        st.worldRebaseOffset.set(
          st.dynamicGroup.position.x,
          st.dynamicGroup.position.y,
          st.dynamicGroup.position.z
        );
        if (st.flyTargetPos) st.flyTargetPos.add(_tempVec.set(rx, ry, rz));
        if (st.flyTargetLook) st.flyTargetLook.add(_tempVec.set(rx, ry, rz));
        st.originRebased = true;
      }

      // Axial planet/moon/cloud rotation
      for (let i = 0; i < st.spinObjects.length; i++) {
        const obj = st.spinObjects[i];
        if (obj.userData?.spinSpeed) {
          obj.rotation.y += (obj.userData.spinSpeed as number) * (deltaMs / 16.6);
        }
      }

      // Advance animated GLSL shaders (Solar Photosphere, Polar Aurorae, Accretion Disk & Jupiter Zonal Bands)
      const elapsedSec = (nowMs - shaderStartTime) * 0.001;
      for (let i = 0; i < st.animatedShaders.length; i++) {
        const mat = st.animatedShaders[i];
        if (mat.uniforms.uTime) {
          mat.uniforms.uTime.value = elapsedSec;
        }
      }
      for (let i = 0; i < st.animatedStandardMaterials.length; i++) {
        const stdMat = st.animatedStandardMaterials[i];
        if (stdMat.userData.uTime) {
          stdMat.userData.uTime.value = elapsedSec;
        }
      }
      // Subtle scientifically illustrative brightness pulsation on variable stars (e.g., Betelgeuse, Polaris, Mira)
      for (let i = 0; i < st.variableStarCores.length; i++) {
        const starCore = st.variableStarCores[i];
        const amp = (starCore.userData.variablePulseAmp as number) || 0.2;
        const baseScale = (starCore.userData.baseScale as number) || 0.4;
        const baseEmissive = (starCore.userData.baseEmissiveIntensity as number) || 1.0;
        const wave = Math.sin(elapsedSec * 2.1 + i * 0.85);
        starCore.scale.setScalar(baseScale * (1 + wave * amp * 0.22));
        const mat = starCore.material as THREE.MeshStandardMaterial;
        if (mat && 'emissiveIntensity' in mat) {
          mat.emissiveIntensity = Math.max(0.45, baseEmissive * (1 + wave * amp));
        }
      }

      // Update LOD levels by camera distance + altitude-aware atmospheric optical thickness
      for (let i = 0; i < st.lodObjects.length; i++) {
        st.lodObjects[i].update(camera);
      }
      if (st.atmosphereSunMaterials.length > 0 && st.resolvedConfig.enableAtmosphericShaders) {
        for (let i = 0; i < st.atmosphereSunMaterials.length; i++) {
          const aMat = st.atmosphereSunMaterials[i];
          if (aMat.uniforms?.uCamAltitude) {
            const pId = aMat.userData?.planetNodeId as string | undefined;
            const pRoot = pId ? st.nodeRootsById.get(pId) : undefined;
            if (pRoot) {
              pRoot.getWorldPosition(_tempVec);
              const d = camera.position.distanceTo(_tempVec);
              aMat.uniforms.uCamAltitude.value = Math.max(0, Math.min(1, (d - 2.2) / 14.0));
            }
          }
        }
      }

      controls.update();

      // Smooth eye-adaptation exposure when looking toward the Sun (prevents white blowout)
      camera.getWorldDirection(_forwardVec);
      const sunLookAlign = Math.max(0, _forwardVec.dot(st.sunDir));
      const targetExposure = 1.06 - Math.pow(sunLookAlign, 3.0) * 0.2;
      if (Math.abs(renderer.toneMappingExposure - targetExposure) > 0.004) {
        renderer.toneMappingExposure = THREE.MathUtils.damp(
          renderer.toneMappingExposure,
          targetExposure,
          3.8,
          dtSec
        );
      }

      // Update screen-space solar lens flare anchor (zero allocations)
      const activeCfg = st.resolvedConfig;
      if (gradingPass.enabled && activeCfg.enableLensFlare && !isSoftwareGl) {
        _sunProjVec.copy(st.sunDir).multiplyScalar(220).add(camera.position).project(camera);
        if (_sunProjVec.z > -1 && _sunProjVec.z < 1) {
          gradingPass.uniforms.uSunScreenPos.value.set(
            _sunProjVec.x * 0.5 + 0.5,
            _sunProjVec.y * 0.5 + 0.5
          );
          gradingPass.uniforms.uLensFlareStrength.value = 0.68;
        } else {
          gradingPass.uniforms.uLensFlareStrength.value = 0.0;
        }
      } else {
        gradingPass.uniforms.uLensFlareStrength.value = 0.0;
      }

      if (
        !isSoftwareGl &&
        (activeCfg.enableBloom || gradingPass.enabled || fxaaPass.enabled) &&
        composer
      ) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (frameCounter % 3 === 0) {
        updateProjectedLabels();
      }
      if (frameCounter % 18 === 0) {
        const camDist = camera.position.distanceTo(controls.target);
        if (onTelemetryRef.current && Math.abs(camDist - lastTelemetryDist) > 0.02) {
          lastTelemetryDist = camDist;
          onTelemetryRef.current(camDist);
        }
        if (onPerfTelemetryRef.current && (!isSoftwareGl || frameCounter % 36 === 18)) {
          const { fps, frameTimeMs } = perfMonitor.getAverageFps();
          onPerfTelemetryRef.current({
            fps,
            frameTimeMs,
            drawCalls: renderer.info.render.calls,
            triangles: renderer.info.render.triangles,
            activeGeometries: renderer.info.memory.geometries,
            activeTextures: renderer.info.memory.textures,
            configuredSelection: qualitySelRef.current,
            effectiveQualityId: perfMonitor.getEffectiveQualityId(),
            dynamicScaleFactor: perfMonitor.getDynamicScaleFactor(),
            pixelRatio: renderer.getPixelRatio(),
            textureResolution: activeCfg.textureResolution,
            ktx2Supported,
            originRebased: st.originRebased,
            isPaused: false,
            isSoftwareGl,
            estimatedVramMb: Number((texManager.estimateVramBytes() / (1024 * 1024)).toFixed(1)),
            maxAnisotropy: st.maxAniso,
            adaptiveNoticeSk: perfMonitor.getAdaptiveNotice(),
          });
        }
      }

      if (isSoftwareGl) {
        const isActivelyAnimating = Boolean(
          st.flyTargetPos ||
            st.flyTargetLook ||
            pressedKeys.size > 0 ||
            nowMs - lastInteractionMs < 600
        );
        afterSoftwareGlDraw(
          glContext,
          () => {
            if (disposed) return;
            if (isActivelyAnimating) {
              scheduleNextFrame();
            } else {
              window.clearTimeout(softwareIdleTimerId);
              softwareIdleTimerId = window.setTimeout(scheduleNextFrame, 320);
            }
          },
          () => disposed
        );
      } else {
        scheduleNextFrame();
      }
    };

    scheduleNextFrame();

    return () => {
      disposed = true;
      sceneStateRef.current.isSceneDisposed = true;
      window.clearTimeout(rafId);
      window.clearTimeout(softwareIdleTimerId);
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      intersectionObs.disconnect();
      resizeObserver.disconnect();
      controls.removeEventListener('start', stopAutoFly);
      controls.removeEventListener('change', markInteraction);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      bgGeom.dispose();
      bgMat.dispose();
      sharedLowSphereGeo.dispose();
      sharedMidSphereGeo.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      composer.dispose();

      for (const g of sceneStateRef.current.geometriesToDispose) g.dispose();
      for (const m of sceneStateRef.current.materialsToDispose) m.dispose();
      for (const t of sceneStateRef.current.texturesToDispose) t.dispose();
      for (const ext of sceneStateRef.current.externalObjectsToDispose) disposeObject3D(ext);
      texManager.disposeAll();

      sceneStateRef.current.geometriesToDispose = [];
      sceneStateRef.current.materialsToDispose = [];
      sceneStateRef.current.texturesToDispose = [];
      sceneStateRef.current.externalObjectsToDispose = [];
      sceneStateRef.current.interactivePickTargets = [];
      sceneStateRef.current.lodObjects = [];
      sceneStateRef.current.nodeRootsById.clear();
      sceneStateRef.current.spinObjects = [];
      sceneStateRef.current.animatedShaders = [];
      sceneStateRef.current.animatedStandardMaterials = [];
      sceneStateRef.current.earthDayNightMaterials = [];
      sceneStateRef.current.earthCloudMaterials = [];
      sceneStateRef.current.atmosphereSunMaterials = [];
      sceneStateRef.current.saturnShadowMaterials = [];
      sceneStateRef.current.moonEclipseMaterials = [];
      sceneStateRef.current.instancedBatch = null;

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const overridesKey = useMemo(() => JSON.stringify(manualOverrides || {}), [manualOverrides]);

  // Apply explicit manual preset, auto quality selection, and 9 granular overrides cleanly
  useEffect(() => {
    const st = sceneStateRef.current;
    if (!st.renderer || !st.perfMonitor) return;
    const targetPreset: GraphicsQualityPresetId =
      qualitySelection === 'auto' ? st.hardwareDefaultPreset : qualitySelection;
    st.perfMonitor.setPreset(targetPreset);
    setEffectiveQualityId(targetPreset);
    setDynamicScale(1.0);

    const resolved = resolveEffectiveGraphicsConfig(
      targetPreset,
      manualOverrides || {},
      st.isSoftwareGl
    );
    st.resolvedConfig = resolved;
    const pr = st.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, resolved.pixelRatioCap);
    st.renderer.setPixelRatio(pr);
    st.renderer.shadowMap.enabled = !st.isSoftwareGl && resolved.enableShadows;
    if (st.bloomPass) {
      st.bloomPass.enabled = !st.isSoftwareGl && resolved.enableBloom;
    }
    if (st.gradingPass) {
      st.gradingPass.enabled =
        !st.isSoftwareGl &&
        (resolved.id === 'ultra' ||
          resolved.id === 'vysoka' ||
          resolved.enableChromaticAberration ||
          resolved.enableLensFlare);
      st.gradingPass.uniforms.uChromaticAberration.value = resolved.enableChromaticAberration
        ? 0.0028
        : 0.0;
      st.gradingPass.uniforms.uLensFlareStrength.value = resolved.enableLensFlare ? 0.72 : 0.0;
    }
    if (st.fxaaPass) {
      st.fxaaPass.enabled = !st.isSoftwareGl && resolved.enableFxaa;
      const cw = Math.max(320, st.renderer.domElement.clientWidth || 1280);
      const ch = Math.max(340, st.renderer.domElement.clientHeight || 720);
      st.fxaaPass.material.uniforms['resolution'].value.set(1 / (cw * pr), 1 / (ch * pr));
    }
    if (st.keyLight) {
      st.keyLight.castShadow = !st.isSoftwareGl && resolved.enableShadows;
      if (st.keyLight.shadow.mapSize.x !== resolved.shadowMapSize) {
        st.keyLight.shadow.map?.dispose();
        st.keyLight.shadow.map = null;
        st.keyLight.shadow.mapSize.set(resolved.shadowMapSize, resolved.shadowMapSize);
      }
    }
    st.texManager?.evictResolutionsOtherThan(resolved.textureResolution);
  }, [qualitySelection, overridesKey, manualOverrides]);

  // Adjust OrbitControls behavior when switching between Orbit and Free Flight
  useEffect(() => {
    const controls = sceneStateRef.current.controls;
    if (!controls) return;
    if (cameraMode === 'free-flight') {
      controls.minDistance = 0.4;
      controls.maxDistance = 420;
    } else {
      const tier = UNIVERSE_TIER_MAP[tierId];
      controls.minDistance = tier.minDistance;
      controls.maxDistance = tier.maxDistance;
    }
  }, [cameraMode, tierId]);

  // Sync Layer Visibility
  useEffect(() => {
    const st = sceneStateRef.current;
    if (st.orbitsGroup) st.orbitsGroup.visible = layers.orbits;
    if (st.gridGroup) st.gridGroup.visible = layers.grid;
    if (st.schematicGroup) st.schematicGroup.visible = layers.schematicStructures;
    if (st.deepSkyGroup) st.deepSkyGroup.visible = layers.deepSkyObjects;
  }, [layers]);

  const assignedLibKey = useMemo(() => {
    if (!assignedLibraryModels) return '';
    return Object.entries(assignedLibraryModels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([objId, m]) => `${objId}:${m.recordId}:v${m.version}`)
      .join('|');
  }, [assignedLibraryModels]);

  // Structural identity key: time playback changes node positions, NOT topology, so WebGL never rebuilds on clock ticks!
  const nodesStructuralKey = useMemo(
    () => nodes.map((n) => n.id).join('|'),
    [nodes]
  );

  // Structural Scene Graph Rebuild (runs ONLY on tier change, selection change, quality change, scale/LOD toggle, or library GLB change)
  useEffect(() => {
    const st = sceneStateRef.current;
    if (
      !st.orbitsGroup ||
      !st.gridGroup ||
      !st.schematicGroup ||
      !st.deepSkyGroup ||
      !st.texManager ||
      !st.sharedLowSphereGeo ||
      !st.sharedMidSphereGeo
    ) {
      return;
    }

    let cancelled = false;
    const currentNodes = latestNodesRef.current;

    const clearGroup = (group: THREE.Group) => {
      while (group.children.length > 0) {
        group.remove(group.children[0]);
      }
    };

    clearGroup(st.orbitsGroup);
    clearGroup(st.gridGroup);
    clearGroup(st.schematicGroup);
    clearGroup(st.deepSkyGroup);

    if (st.dynamicGroup) {
      st.dynamicGroup.position.set(0, 0, 0);
      st.worldRebaseOffset.set(0, 0, 0);
      st.originRebased = false;
      const persistent = new Set(
        [st.gridGroup, st.schematicGroup, st.orbitsGroup, st.deepSkyGroup, st.measurementGroup].filter(Boolean) as THREE.Group[]
      );
      for (const child of [...st.dynamicGroup.children]) {
        if (!persistent.has(child as THREE.Group)) {
          st.dynamicGroup.remove(child);
        }
      }
    }

    for (const g of st.geometriesToDispose) g.dispose();
    for (const m of st.materialsToDispose) m.dispose();
    for (const t of st.texturesToDispose) t.dispose();
    for (const ext of st.externalObjectsToDispose) disposeObject3D(ext);
    st.geometriesToDispose = [];
    st.materialsToDispose = [];
    st.texturesToDispose = [];
    st.externalObjectsToDispose = [];
    st.interactivePickTargets = [];
    st.lodObjects = [];
    st.nodeRootsById.clear();
    st.spinObjects = [];
    st.variableStarCores = [];
    st.animatedShaders = [];
    st.animatedStandardMaterials = [];
    st.earthDayNightMaterials = [];
    st.earthCloudMaterials = [];
    st.atmosphereSunMaterials = [];
    st.saturnShadowMaterials = [];
    st.moonEclipseMaterials = [];
    st.instancedBatch = null;
    st.prevSelectedWorldPos = undefined;
    st.nodesById = new Map(currentNodes.map((n) => [n.id, n]));

    if (st.solarOriginLight) {
      st.solarOriginLight.visible = tierId === 'slnecna-sustava';
    }

    const track = <T,>(arr: T[], item: T): T => {
      arr.push(item);
      return item;
    };

    const qualityCfg = resolveEffectiveGraphicsConfig(
      effectiveQualityId,
      manualOverrides || {},
      st.isSoftwareGl
    );
    st.resolvedConfig = qualityCfg;
    if (st.bloomPass) {
      st.bloomPass.enabled = !st.isSoftwareGl && qualityCfg.enableBloom;
    }
    if (st.gradingPass) {
      st.gradingPass.enabled =
        !st.isSoftwareGl &&
        (qualityCfg.id === 'ultra' ||
          qualityCfg.id === 'vysoka' ||
          qualityCfg.enableChromaticAberration ||
          qualityCfg.enableLensFlare);
      st.gradingPass.uniforms.uChromaticAberration.value = qualityCfg.enableChromaticAberration
        ? 0.0028
        : 0.0;
      st.gradingPass.uniforms.uLensFlareStrength.value = qualityCfg.enableLensFlare ? 0.68 : 0.0;
    }

    // 1. Astronomical Polar Coordinate Grid
    const polarGrid = new THREE.PolarGridHelper(38, 12, 6, 72, 0x1e293b, 0x131b31);
    (polarGrid.material as THREE.Material).transparent = true;
    (polarGrid.material as THREE.Material).opacity = 0.44;
    st.gridGroup.add(polarGrid);
    track(st.geometriesToDispose, polarGrid.geometry);
    track(st.materialsToDispose, polarGrid.material as THREE.Material);

    // 2. Tier-specific Orbital & Schematic Architecture
    if (tierId === 'zem') {
      const issPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        issPts.push(new THREE.Vector3(Math.cos(a) * 3.25, Math.sin(a) * 0.85, Math.sin(a) * 3.1));
      }
      const issGeo = track(st.geometriesToDispose, new THREE.BufferGeometry().setFromPoints(issPts));
      const issMat = track(
        st.materialsToDispose,
        new THREE.LineBasicMaterial({ color: 0x49e6da, transparent: true, opacity: 0.65 })
      );
      st.orbitsGroup.add(new THREE.LineLoop(issGeo, issMat));

      const moonPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        moonPts.push(new THREE.Vector3(Math.cos(a) * 16.2, Math.sin(a) * 1.4, Math.sin(a) * 16.2));
      }
      const moonOrbGeo = track(st.geometriesToDispose, new THREE.BufferGeometry().setFromPoints(moonPts));
      const moonOrbMat = track(
        st.materialsToDispose,
        new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.35 })
      );
      st.orbitsGroup.add(new THREE.LineLoop(moonOrbGeo, moonOrbMat));
    }

    if (tierId === 'slnecna-sustava') {
      for (const n of currentNodes) {
        const orb = n.orbitMeta ?? (n.planetMeta ? {
          orbitRadius3D: n.planetMeta.orbitRadius3D,
          inclinationDeg: n.planetMeta.inclinationDeg,
          eccentricity: n.planetMeta.eccentricity,
          argumentPerihelionDeg: n.planetMeta.argumentPerihelionDeg,
          longitudeAscendingNodeDeg: n.planetMeta.longitudeAscendingNodeDeg,
        } : undefined);
        if (!orb) continue;
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 128; i++) {
          const a = (i / 128) * Math.PI * 2;
          const p = computeOrbitPoint3D(
            orb.orbitRadius3D,
            a,
            orb.inclinationDeg,
            orb.eccentricity,
            orb.argumentPerihelionDeg,
            orb.longitudeAscendingNodeDeg
          );
          pts.push(new THREE.Vector3(p.x, p.y, p.z));
        }
        const isDwarfOrComet = !n.planetMeta;
        const oGeo = track(st.geometriesToDispose, new THREE.BufferGeometry().setFromPoints(pts));
        const oMat = track(
          st.materialsToDispose,
          new THREE.LineBasicMaterial({
            color: n.id === selectedNodeId ? 0xf59e0b : isDwarfOrComet ? 0x1e3a5f : 0x334155,
            transparent: true,
            opacity: n.id === selectedNodeId ? 0.9 : isDwarfOrComet ? 0.34 : 0.45,
          })
        );
        st.orbitsGroup.add(new THREE.LineLoop(oGeo, oMat));
      }

      const beltCount = Math.round(950 * qualityCfg.particleBudgetMultiplier * dynamicScale);
      void generateProceduralPointCloudAsync({
        kind: 'asteroid_belt',
        count: beltCount,
        radius: 15.8,
        seed: 404,
      }).then((cloud) => {
        if (cancelled || st.isSceneDisposed || !st.orbitsGroup) return;
        const beltGeo = track(st.geometriesToDispose, new THREE.BufferGeometry());
        beltGeo.setAttribute('position', new THREE.BufferAttribute(cloud.positions, 3));
        beltGeo.setAttribute('aColor', new THREE.BufferAttribute(cloud.colors, 3));
        beltGeo.setAttribute('aSize', new THREE.BufferAttribute(cloud.sizes, 1));
        const beltMat = track(
          st.materialsToDispose,
          createDeepSkyPointShaderMaterial({ baseSize: 12, opacity: 0.7, additive: false })
        );
        st.orbitsGroup.add(new THREE.Points(beltGeo, beltMat));
      });
    }

    if (tierId === 'mliecna-cesta') {
      const armParticles = Math.round(3600 * qualityCfg.particleBudgetMultiplier * dynamicScale);
      void generateProceduralPointCloudAsync({
        kind: 'galaxy_spiral',
        count: armParticles,
        radius: 27.5,
        arms: 4,
        seed: 777,
      }).then((cloud) => {
        if (cancelled || st.isSceneDisposed || !st.schematicGroup) return;
        const mwGeo = track(st.geometriesToDispose, new THREE.BufferGeometry());
        mwGeo.setAttribute('position', new THREE.BufferAttribute(cloud.positions, 3));
        mwGeo.setAttribute('aColor', new THREE.BufferAttribute(cloud.colors, 3));
        mwGeo.setAttribute('aSize', new THREE.BufferAttribute(cloud.sizes, 1));
        const mwMat = track(
          st.materialsToDispose,
          createDeepSkyPointShaderMaterial({ baseSize: 20, opacity: 0.78, additive: true })
        );
        st.schematicGroup.add(new THREE.Points(mwGeo, mwMat));
      });

      if (qualityCfg.enableVolumetrics) {
        const dustCount = Math.round(920 * qualityCfg.particleBudgetMultiplier * dynamicScale);
        void generateProceduralPointCloudAsync({
          kind: 'galaxy_dust',
          count: dustCount,
          radius: 26.5,
          arms: 4,
          seed: 790,
        }).then((dustCloud) => {
          if (cancelled || st.isSceneDisposed || !st.schematicGroup) return;
          const dustGeo = track(st.geometriesToDispose, new THREE.BufferGeometry());
          dustGeo.setAttribute('position', new THREE.BufferAttribute(dustCloud.positions, 3));
          dustGeo.setAttribute('aColor', new THREE.BufferAttribute(dustCloud.colors, 3));
          dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustCloud.sizes, 1));
          const dustMat = track(
            st.materialsToDispose,
            createVolumetricNebulaCloudMaterial({ baseSize: 32, opacity: 0.45, additive: false })
          );
          st.schematicGroup.add(new THREE.Points(dustGeo, dustMat));
        });
      }
    }

    if (tierId === 'velkorozmerna-struktura') {
      const hubs: [number, number, number][] = [];
      for (let i = 0; i < 26; i++) {
        const theta = (i * 2.39996) % (Math.PI * 2);
        const y = -14 + (i / 25) * 28;
        const rad = 10 + ((i * 7) % 19);
        hubs.push([Math.cos(theta) * rad, y, Math.sin(theta) * rad]);
      }
      const segPts: THREE.Vector3[] = [];
      for (let i = 0; i < hubs.length; i++) {
        for (let j = i + 1; j < hubs.length; j++) {
          const d = Math.hypot(
            hubs[i][0] - hubs[j][0],
            hubs[i][1] - hubs[j][1],
            hubs[i][2] - hubs[j][2]
          );
          if (d < 19.5) {
            segPts.push(new THREE.Vector3(...hubs[i]), new THREE.Vector3(...hubs[j]));
          }
        }
      }
      const webGeo = track(st.geometriesToDispose, new THREE.BufferGeometry().setFromPoints(segPts));
      const webMat = track(
        st.materialsToDispose,
        new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.44 })
      );
      st.schematicGroup.add(new THREE.LineSegments(webGeo, webMat));
    }

    if (tierId === 'pozorovatelny-vesmir') {
      const horizonGeo = track(st.geometriesToDispose, new THREE.SphereGeometry(35, 36, 24));
      const horizonMat = track(
        st.materialsToDispose,
        new THREE.MeshBasicMaterial({
          color: 0x4969e6,
          wireframe: true,
          transparent: true,
          opacity: 0.14,
        })
      );
      st.schematicGroup.add(new THREE.Mesh(horizonGeo, horizonMat));

      const cmbGeo = track(st.geometriesToDispose, new THREE.SphereGeometry(36.2, 40, 28));
      const cmbMat = track(
        st.materialsToDispose,
        new THREE.MeshBasicMaterial({
          color: 0xa855f7,
          transparent: true,
          opacity: 0.06,
          side: THREE.BackSide,
        })
      );
      st.schematicGroup.add(new THREE.Mesh(cmbGeo, cmbMat));
    }

    // 3. Separate batchable spectral stars/catalog points (InstancedMesh) from Hero 3D Models (LOD)
    const batchableNodes: UniverseNode3D[] = [];
    const heroNodes: UniverseNode3D[] = [];

    for (const node of currentNodes) {
      if (isBatchablePointNode(node, node.id === selectedNodeId)) {
        batchableNodes.push(node);
      } else {
        heroNodes.push(node);
      }
    }

    const batch = buildInstancedStarfieldBatch(batchableNodes);
    if (batch) {
      st.instancedBatch = batch;
      st.geometriesToDispose.push(...batch.disposableGeometries);
      st.materialsToDispose.push(...batch.disposableMaterials);
      st.interactivePickTargets.push(batch.instancedCores);
      st.deepSkyGroup.add(batch.group);
    }

    const earthNode = currentNodes.find((n) => n.id === 'earth');
    if (earthNode) {
      st.earthWorldPos.set(...earthNode.position);
    }

    for (const node of heroNodes) {
      const built = buildRealisticNodeModel(node, {
        tierId,
        isSelected: node.id === selectedNodeId,
        quality: qualityCfg,
        dynamicScale,
        texManager: st.texManager,
        sunDir: st.sunDir,
        earthWorldPos: st.earthWorldPos,
        sharedLowSphereGeo: st.sharedLowSphereGeo,
        sharedMidSphereGeo: st.sharedMidSphereGeo,
        pixelRatio: st.renderer?.getPixelRatio() ?? 1,
        geometryDetailScale: manualOverrides?.geometryDetailScale ?? 1,
        lodOverride,
        scaleMode,
        customLibraryModel: assignedLibraryModels?.[node.id],
        isDisposed: () => cancelled || st.isSceneDisposed,
        onModelLoadProgress: (prog) => {
          onModelLoadProgressRef.current?.(prog);
        },
        onExternalObjectLoaded: (extObj) => {
          st.externalObjectsToDispose.push(extObj);
        },
      });

      st.geometriesToDispose.push(...built.disposableGeometries);
      st.materialsToDispose.push(...built.disposableMaterials);
      st.animatedShaders.push(...built.animatedMaterials);
      st.animatedStandardMaterials.push(...built.animatedStandardMaterials);
      st.earthDayNightMaterials.push(...built.earthDayNightMaterials);
      st.earthCloudMaterials.push(...built.earthCloudMaterials);
      for (const aMat of built.atmosphereSunMaterials) {
        aMat.userData.planetNodeId = node.id;
        st.atmosphereSunMaterials.push(aMat);
      }
      st.saturnShadowMaterials.push(...built.saturnShadowMaterials);
      st.moonEclipseMaterials.push(...built.moonEclipseMaterials);
      st.interactivePickTargets.push(built.pickTarget);
      st.nodeRootsById.set(node.id, built.root);

      if (built.root instanceof THREE.LOD) {
        st.lodObjects.push(built.root);
      }

      built.root.traverse((child) => {
        if (child.userData?.spinSpeed) {
          st.spinObjects.push(child);
        }
        if (child instanceof THREE.Mesh && child.userData?.variablePulsePeriodDays) {
          st.variableStarCores.push(child);
        }
      });

      if (
        node.isPrimaryAnchor ||
        node.tierId === 'zem' ||
        node.tierId === 'mesiac' ||
        node.tierId === 'slnecna-sustava'
      ) {
        st.dynamicGroup?.add(built.root);
      } else {
        st.deepSkyGroup.add(built.root);
      }
    }

    // Pre-warm WebGL shader programs on real GPUs to prevent first-frame stutter
    if (!st.isSoftwareGl && st.renderer && st.scene && st.camera) {
      st.renderer.compile(st.scene, st.camera);
    }

    return () => {
      cancelled = true;
    };
  }, [
    tierId,
    nodesStructuralKey,
    selectedNodeId,
    effectiveQualityId,
    dynamicScale,
    overridesKey,
    scaleMode,
    lodOverride,
    assignedLibKey,
  ]);

  // High-Frequency In-Place Orbital & Solar Phase Sync (0 geometry/material teardown on time ticks!)
  useEffect(() => {
    const st = sceneStateRef.current;
    if (!st.scene) return;

    st.nodesById = new Map(nodes.map((n) => [n.id, n]));

    // Update orbital positions in-place without destroying geometries
    for (const n of nodes) {
      const root = st.nodeRootsById.get(n.id);
      if (root) {
        root.position.set(n.position[0], n.position[1], n.position[2]);
      }
    }

    // Track Earth, Moon, and Saturn positions & compute Solar Direction / Eclipse alignment
    const earthNode = st.nodesById.get('earth');
    const moonNode = st.nodesById.get('moon-luna');
    const saturnNode = st.nodesById.get('saturn');
    const phaseState = computeSolarSystemPhaseState(simTimeMs);

    if (earthNode) {
      st.earthWorldPos.set(...earthNode.position).add(st.worldRebaseOffset);
    }
    if (moonNode) {
      st.moonWorldPos.set(...moonNode.position).add(st.worldRebaseOffset);
    }
    if (saturnNode) {
      st.saturnCenterPos.set(...saturnNode.position).add(st.worldRebaseOffset);
    }

    if (tierId === 'slnecna-sustava') {
      // Sun resides at origin [0,0,0] inside Solar System tier
      if (earthNode) {
        _tmpSunDir.set(-earthNode.position[0], -earthNode.position[1], -earthNode.position[2]).normalize();
      } else {
        _tmpSunDir.set(1, 0.2, 0).normalize();
      }
    } else {
      _tmpSunDir.set(...phaseState.sunDirectionUnit).normalize();
      if (st.keyLight) {
        st.keyLight.position.copy(_tmpSunDir).multiplyScalar(36);
      }
    }

    st.sunDir.copy(_tmpSunDir);

    // Push updated Sun & eclipse positions into Earth shaders + terminator clouds
    for (const mat of st.earthDayNightMaterials) {
      if (mat.userData.sunDirUniform) {
        if (tierId === 'slnecna-sustava' && earthNode) {
          mat.userData.sunDirUniform.value
            .set(-earthNode.position[0], -earthNode.position[1], -earthNode.position[2])
            .normalize();
        } else {
          mat.userData.sunDirUniform.value.copy(st.sunDir);
        }
      }
      if (mat.userData.moonWorldPosUniform) {
        mat.userData.moonWorldPosUniform.value.copy(st.moonWorldPos);
      }
    }

    for (const cMat of st.earthCloudMaterials) {
      if (cMat.userData.uSunDir) {
        if (tierId === 'slnecna-sustava' && earthNode) {
          cMat.userData.uSunDir.value
            .set(-earthNode.position[0], -earthNode.position[1], -earthNode.position[2])
            .normalize();
        } else {
          cMat.userData.uSunDir.value.copy(st.sunDir);
        }
      }
    }

    // Push updated Sun phase direction into Rayleigh/Mie planetary atmospheres
    for (const aMat of st.atmosphereSunMaterials) {
      if (aMat.uniforms?.uSunDir) {
        const pId = aMat.userData?.planetNodeId as string | undefined;
        const pNode = pId ? st.nodesById.get(pId) : undefined;
        if (tierId === 'slnecna-sustava' && pNode) {
          aMat.uniforms.uSunDir.value
            .set(-pNode.position[0], -pNode.position[1], -pNode.position[2])
            .normalize();
        } else {
          aMat.uniforms.uSunDir.value.copy(st.sunDir);
        }
      }
    }

    // Push updated Sun, Saturn center & Titan moon shadow into Saturn ring/sphere mutual shadow shaders
    const titanNode = st.nodesById.get('titan');
    for (const mat of st.saturnShadowMaterials) {
      if (mat.userData.uSunDir) {
        if (tierId === 'slnecna-sustava' && saturnNode) {
          mat.userData.uSunDir.value
            .set(-saturnNode.position[0], -saturnNode.position[1], -saturnNode.position[2])
            .normalize();
        } else {
          mat.userData.uSunDir.value.copy(st.sunDir);
        }
      }
      if (mat.userData.uSaturnCenter) {
        mat.userData.uSaturnCenter.value.copy(st.saturnCenterPos);
      }
      if (mat.userData.uMoonWorldPos && titanNode) {
        mat.userData.uMoonWorldPos.value
          .set(titanNode.position[0], titanNode.position[1], titanNode.position[2])
          .add(st.worldRebaseOffset);
      }
    }

    // Push updated Sun & Earth positions into Lunar eclipse/phase shaders
    for (const mat of st.moonEclipseMaterials) {
      if (mat.userData.uSunDir) {
        mat.userData.uSunDir.value.copy(st.sunDir);
      }
      if (mat.userData.uEarthWorldPos) {
        mat.userData.uEarthWorldPos.value.copy(st.earthWorldPos);
      }
    }

    // Follow Selected Object camera lock (moves camera + target by exact orbital delta)
    if (followSelected && selectedNodeId && st.camera && st.controls) {
      const targetNode = st.nodesById.get(selectedNodeId);
      if (targetNode) {
        _tempVec
          .set(targetNode.position[0], targetNode.position[1], targetNode.position[2])
          .add(st.worldRebaseOffset);
        if (st.prevSelectedWorldPos) {
          _deltaTrack.copy(_tempVec).sub(st.prevSelectedWorldPos);
          if (_deltaTrack.lengthSq() > 1e-8 && _deltaTrack.lengthSq() < 100) {
            st.camera.position.add(_deltaTrack);
            st.controls.target.add(_deltaTrack);
            if (st.flyTargetPos) st.flyTargetPos.add(_deltaTrack);
            if (st.flyTargetLook) st.flyTargetLook.add(_deltaTrack);
          }
        }
        if (!st.prevSelectedWorldPos) {
          st.prevSelectedWorldPos = _tempVec.clone();
        } else {
          st.prevSelectedWorldPos.copy(_tempVec);
        }
      }
    } else {
      st.prevSelectedWorldPos = undefined;
    }
  }, [nodes, simTimeMs, tierId, followSelected, selectedNodeId]);

  // Phase 7: Distance Measurement Overlay Line (connects A <-> B directly in 3D space)
  useEffect(() => {
    const st = sceneStateRef.current;
    const mGroup = st.measurementGroup;
    if (!mGroup) return;

    while (mGroup.children.length > 0) {
      const ch = mGroup.children[0];
      mGroup.remove(ch);
      if (ch instanceof THREE.Line || ch instanceof THREE.Mesh) {
        ch.geometry?.dispose();
        if (Array.isArray(ch.material)) ch.material.forEach((m) => m.dispose());
        else ch.material?.dispose();
      }
    }

    if (!measurementPair) return;
    const nodeA = nodes.find((n) => n.id === measurementPair[0]);
    const nodeB = nodes.find((n) => n.id === measurementPair[1]);
    if (!nodeA || !nodeB) return;

    const pA = new THREE.Vector3(...nodeA.position);
    const pB = new THREE.Vector3(...nodeB.position);
    const geo = new THREE.BufferGeometry().setFromPoints([pA, pB]);
    const mat = new THREE.LineDashedMaterial({
      color: 0x49e6da,
      dashSize: 0.45,
      gapSize: 0.25,
      transparent: true,
      opacity: 0.92,
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    mGroup.add(line);

    const endGeo = new THREE.SphereGeometry(0.18, 10, 8);
    const endMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const dotA = new THREE.Mesh(endGeo, endMat);
    dotA.position.copy(pA);
    const dotB = new THREE.Mesh(endGeo, endMat);
    dotB.position.copy(pB);
    mGroup.add(dotA, dotB);
  }, [measurementPair, nodes, tierId]);

  // Smooth camera transition when Scale Tier changes OR user triggers Reset/Fly-To
  useEffect(() => {
    const st = sceneStateRef.current;
    if (!st.camera || !st.controls) return;
    const tier = UNIVERSE_TIER_MAP[tierId];
    if (cameraModeRef.current === 'orbit') {
      st.controls.minDistance = tier.minDistance;
      st.controls.maxDistance = tier.maxDistance;
    }

    if (cameraTargetPosition) {
      const targetVec = new THREE.Vector3(...cameraTargetPosition).add(st.worldRebaseOffset);
      const dir =
        targetVec.lengthSq() > 0.01
          ? targetVec.clone().normalize()
          : new THREE.Vector3(0.4, 0.35, 1).normalize();
      const sciSpec = getScientificModelSpec(selectedIdRef.current);
      const offset = sciSpec
        ? Math.max(tier.minDistance * 0.9, sciSpec.defaultFocusDistance)
        : Math.max(tier.minDistance * 1.15, 4.2);
      st.flyTargetLook = targetVec;
      st.flyTargetPos = targetVec
        .clone()
        .add(new THREE.Vector3(dir.x * offset * 0.72 + offset * 0.35, offset * 0.38, dir.z * offset * 0.72 + offset * 0.45));
    } else {
      st.flyTargetPos = new THREE.Vector3(...tier.cameraDefaultPos).add(st.worldRebaseOffset);
      st.flyTargetLook = new THREE.Vector3(...tier.cameraDefaultTarget).add(st.worldRebaseOffset);
    }
  }, [tierId, cameraRequestNonce, cameraTargetPosition]);

  // On-demand progressive loader for heavy official NASA STL models (e.g. Pillars of Creation 31.4 MB)
  useEffect(() => {
    if (!heavyModelRequest?.seq || !heavyModelRequest.modelId) return;
    const spec = getScientificModelSpec(heavyModelRequest.modelId);
    if (!spec || !spec.modelUrl) return;
    const st = sceneStateRef.current;
    const nodeRoot = st.nodeRootsById.get(spec.id);
    if (!nodeRoot) return;
    const slot = nodeRoot.getObjectByName(`orion-phase7-slot-${spec.id}`);
    if (!slot) return;
    const node = st.nodesById.get(spec.id);
    const targetR = Math.max((node?.visualRadius ?? 1.0) * 1.55, spec.previewRadius * 1.25);

    const abort = new AbortController();
    void scientificModelLoader
      .fetchNormalized(spec, targetR, {
        signal: abort.signal,
        onProgress: (prog) => {
          if (!abort.signal.aborted && !st.isSceneDisposed) {
            onModelLoadProgressRef.current?.(prog);
          }
        },
      })
      .then(({ object }) => {
        if (abort.signal.aborted || st.isSceneDisposed) {
          disposeObject3D(object);
          return;
        }
        slot.clear();
        slot.add(object);
        st.externalObjectsToDispose.push(object);
      })
      .catch((err) => {
        if (abort.signal.aborted || st.isSceneDisposed) return;
        onModelLoadProgressRef.current?.({
          modelId: spec.id,
          status: 'error',
          progressPct: 0,
          errorMessageSk:
            err instanceof Error
              ? `Originálny súbor sa nepodarilo načítať (${err.message}).`
              : 'Originálny súbor sa nepodarilo načítať.',
        });
      });

    return () => {
      abort.abort();
    };
  }, [heavyModelRequest]);

  // Bottom bar Zoom In / Zoom Out signal with Phase 5 logarithmic zoom stabilization
  useEffect(() => {
    if (!zoomDeltaSignal.seq) return;
    const st = sceneStateRef.current;
    if (!st.camera || !st.controls) return;
    const dir = st.camera.position.clone().sub(st.controls.target);
    const nextDist = computeOpticalZoomDistance({
      currentDistance: dir.length(),
      requestedFactor: zoomDeltaSignal.factor,
      minDistance: st.controls.minDistance,
      maxDistance: st.controls.maxDistance,
    });
    dir.normalize().multiplyScalar(nextDist);
    st.flyTargetLook = st.controls.target.clone();
    st.flyTargetPos = st.controls.target.clone().add(dir);
  }, [zoomDeltaSignal]);

  const fallbackList = useMemo(() => nodes.slice(0, 18), [nodes]);

  if (webglError) {
    return (
      <div className="w-full h-full min-h-[420px] bg-[#060913] border border-[#18243A] rounded-2xl p-6 flex flex-col justify-between gap-4 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[#F59E0B] text-sm font-semibold">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              warning
            </span>
            <span>WebGL 3D režim nie je momentálne aktívny</span>
          </div>
          <p className="text-sm text-[#8995AA]">{webglError}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {fallbackList.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onSelectNode(n)}
              className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                n.id === selectedNodeId
                  ? 'bg-[#F59E0B]/15 border-[#F59E0B] text-[#F4F6FC]'
                  : 'bg-[#0D1323] border-[#18243A] text-[#F4F6FC] hover:border-[#F59E0B]/50'
              }`}
            >
              <div className="text-sm font-semibold truncate">{n.nameSk}</div>
              <div className="text-[11px] font-mono text-[#8995AA] truncate mt-0.5">
                {n.scientificDesignation} · {n.distanceLabelSk}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[420px] bg-[#03060f] overflow-hidden select-none">
      {/* Projected clickable 2D labels layer — zero backdrop-blur over WebGL canvas */}
      {layers.labels && labels.length > 0 && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {labels.map((lbl) => (
            <button
              key={lbl.id}
              type="button"
              onClick={() => {
                const targetNode = sceneStateRef.current.nodesById.get(lbl.id);
                if (targetNode) onSelectNode(targetNode);
              }}
              style={{
                left: `${lbl.x}px`,
                top: `${lbl.y}px`,
                transform: 'translate(-50%, -120%)',
              }}
              className={`pointer-events-auto absolute px-2 py-0.5 rounded text-[11px] font-mono whitespace-nowrap transition-colors cursor-pointer ${
                lbl.isSelected
                  ? 'bg-[#F59E0B] text-[#060913] font-semibold shadow-md'
                  : lbl.isAnchor
                  ? 'bg-[#0D1323]/90 text-[#F4F6FC] border border-[#F59E0B]/50 hover:border-[#F59E0B]'
                  : 'bg-[#060913]/85 text-[#CBD5E1] border border-[#18243A] hover:text-[#F4F6FC] hover:border-[#49E6DA]/60'
              }`}
            >
              {lbl.nameSk}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
