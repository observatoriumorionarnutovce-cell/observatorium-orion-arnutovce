import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  PLANETS_3D_CATALOG,
  PlanetBody3D,
  computeInitialMeanLongitudeRad,
  computeOrbitPoint3D,
  computeOverviewCameraPreset,
  computePlanetFocusPreset,
} from '../../utils/solarSystem3D';

const _scratchTarget = new THREE.Vector3();
const _scratchCamPos = new THREE.Vector3();
const _scratchMoonPt = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    );
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function createPlanetSurfaceTexture(
  planet: PlanetBody3D,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, planet.bandHex);
    grad.addColorStop(0.28, planet.colorHex);
    grad.addColorStop(0.5, planet.bandHex);
    grad.addColorStop(0.72, planet.colorHex);
    grad.addColorStop(1, planet.bandHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (planet.id === 'jupiter' || planet.id === 'saturn') {
      for (let y = 8; y < canvas.height; y += 12) {
        ctx.fillStyle = y % 24 === 8 ? 'rgba(255,255,255,0.22)' : 'rgba(60,30,10,0.2)';
        ctx.fillRect(0, y, canvas.width, 5);
      }
      if (planet.id === 'jupiter') {
        ctx.fillStyle = 'rgba(180, 62, 34, 0.72)';
        ctx.beginPath();
        ctx.ellipse(165, 82, 16, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (planet.id === 'zem') {
      ctx.fillStyle = 'rgba(22, 163, 74, 0.78)';
      ctx.beginPath();
      ctx.ellipse(65, 48, 28, 16, 0.3, 0, Math.PI * 2);
      ctx.ellipse(175, 68, 36, 20, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(248, 250, 252, 0.75)';
      ctx.fillRect(0, 0, canvas.width, 10);
      ctx.fillRect(0, canvas.height - 10, canvas.width, 10);
    } else if (planet.id === 'mars' || planet.id === 'merkur') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      for (let i = 0; i < 18; i++) {
        const cx = ((i * 53 + 21) % 220) + 18;
        const cy = ((i * 37 + 14) % 96) + 16;
        const r = (i % 4) * 3 + 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (planet.id === 'mars') {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
        ctx.fillRect(0, 0, canvas.width, 8);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  return texture;
}

function createSaturnRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0.0, 'rgba(212, 175, 55, 0.0)');
    grad.addColorStop(0.18, 'rgba(253, 224, 71, 0.65)');
    grad.addColorStop(0.44, 'rgba(245, 158, 11, 0.82)');
    grad.addColorStop(0.56, 'rgba(15, 23, 42, 0.15)'); // Cassini division
    grad.addColorStop(0.68, 'rgba(253, 230, 138, 0.72)');
    grad.addColorStop(0.92, 'rgba(212, 175, 55, 0.28)');
    grad.addColorStop(1.0, 'rgba(212, 175, 55, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  return texture;
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
    grad.addColorStop(0.28, 'rgba(245, 158, 11, 0.55)');
    grad.addColorStop(0.65, 'rgba(217, 119, 6, 0.16)');
    grad.addColorStop(1, 'rgba(6, 9, 19, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function OrionSolarSystem3D({ id = 'solar-system-3d' }: { id?: string }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetBody3D>(PLANETS_3D_CATALOG[2]);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [focusInnerOnly, setFocusInnerOnly] = useState<boolean>(false);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [cameraFocusVersion, setCameraFocusVersion] = useState<{
    mode: 'overview' | 'planet';
    nonce: number;
  }>({ mode: 'overview', nonce: 0 });

  // Synced refs so React state updates never recreate the WebGL scene
  const selectedIdRef = useRef<string>(selectedPlanet.id);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const speedRef = useRef<number>(speedMultiplier);
  const focusInnerRef = useRef<boolean>(focusInnerOnly);
  const onSelectPlanetRef = useRef<(p: PlanetBody3D) => void>((planet) => {
    setSelectedPlanet(planet);
  });
  const cameraCommandRef = useRef<((mode: 'overview' | 'planet', innerOnly: boolean) => void) | null>(
    null
  );

  selectedIdRef.current = selectedPlanet.id;
  isPlayingRef.current = isPlaying;
  speedRef.current = speedMultiplier;
  focusInnerRef.current = focusInnerOnly;

  useEffect(() => {
    cameraCommandRef.current?.(cameraFocusVersion.mode, focusInnerOnly);
  }, [cameraFocusVersion, focusInnerOnly]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
        preserveDrawingBuffer: true,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 460;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x04060e, 1);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.dataset.testid = 'solar-system-webgl-canvas';
    renderer.domElement.setAttribute(
      'aria-label',
      'Interaktívny 3D model slnečnej sústavy — otáčajte myšou alebo kliknite na planétu'
    );

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04060e);
    scene.fog = new THREE.FogExp2(0x04060e, 0.0042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 320);
    const initCam = computeOverviewCameraPreset(focusInnerRef.current);
    camera.position.set(initCam.position.x, initCam.position.y, initCam.position.z);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4;
    controls.maxDistance = 88;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = 0.08;
    controls.target.set(initCam.target.x, initCam.target.y, initCam.target.z);
    controls.update();

    // Lighting rig: Sun PointLight + cool Hemisphere fill + subtle sky rim
    const sunLight = new THREE.PointLight(0xfff3d1, 5.5, 0, 0.22);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 1.05);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-18, 24, -14);
    scene.add(rimLight);

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];
    const disposableTextures: THREE.Texture[] = [];

    // Background 3D starfield
    const starCount = 950;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 78 + ((i * 37) % 68);
      const theta = ((i * 137.508) % 360) * (Math.PI / 180);
      const phi = Math.acos(1 - 2 * ((i + 0.5) / starCount));
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tint = i % 9 === 0 ? [0.96, 0.62, 0.04] : i % 5 === 0 ? [0.58, 0.78, 0.98] : [0.95, 0.97, 1.0];
      starColors[i * 3] = tint[0];
      starColors[i * 3 + 1] = tint[1];
      starColors[i * 3 + 2] = tint[2];
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 1.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      sizeAttenuation: true,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);
    disposableGeometries.push(starGeo);
    disposableMaterials.push(starMat);

    // Sun Group (Core + Atmosphere Shell + Halo Sprite)
    const sunGroup = new THREE.Group();
    const sunGeo = new THREE.SphereGeometry(2.15, 28, 24);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    const sunCoronaGeo = new THREE.SphereGeometry(2.38, 24, 20);
    const sunCoronaMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const sunCoronaMesh = new THREE.Mesh(sunCoronaGeo, sunCoronaMat);
    const glowTex = createGlowSpriteTexture();
    const glowSpriteMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sunHalo = new THREE.Sprite(glowSpriteMat);
    sunHalo.scale.set(11.5, 11.5, 1);
    sunGroup.add(sunMesh, sunCoronaMesh, sunHalo);
    scene.add(sunGroup);
    disposableGeometries.push(sunGeo, sunCoronaGeo);
    disposableMaterials.push(sunMat, sunCoronaMat, glowSpriteMat);
    disposableTextures.push(glowTex);

    // Subtle Solar Ecliptic Reference Grid Ring
    const outerGridGeo = new THREE.RingGeometry(33.55, 33.72, 96);
    outerGridGeo.rotateX(-Math.PI / 2);
    const outerGridMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const outerGrid = new THREE.Mesh(outerGridGeo, outerGridMat);
    scene.add(outerGrid);
    disposableGeometries.push(outerGridGeo);
    disposableMaterials.push(outerGridMat);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const invisibleHitMat = new THREE.MeshBasicMaterial({ visible: false });
    disposableMaterials.push(invisibleHitMat);

    interface PlanetSceneHandle {
      data: PlanetBody3D;
      index: number;
      angleRad: number;
      orbitLine: THREE.LineLoop;
      orbitMat: THREE.LineBasicMaterial;
      planetGroup: THREE.Group;
      bodyMesh: THREE.Mesh;
      hitMesh: THREE.Mesh;
      selectionHalo: THREE.Mesh;
      moonPivot?: THREE.Group;
      moonMesh?: THREE.Mesh;
    }

    const hitTargets: THREE.Object3D[] = [];
    const planetHandles: PlanetSceneHandle[] = [];

    const saturnRingTex = createSaturnRingTexture(maxAnisotropy);
    disposableTextures.push(saturnRingTex);

    PLANETS_3D_CATALOG.forEach((planet, index) => {
      // Orbit Path
      const segments = 96;
      const orbitPts: THREE.Vector3[] = [];
      for (let s = 0; s < segments; s++) {
        const theta = (s / segments) * Math.PI * 2;
        const p = computeOrbitPoint3D(planet.orbitRadius3D, theta, planet.inclinationDeg);
        orbitPts.push(new THREE.Vector3(p.x, p.y, p.z));
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts);
      const orbitMat = new THREE.LineBasicMaterial({
        color: planet.id === selectedIdRef.current ? 0xf59e0b : 0x64748b,
        transparent: true,
        opacity: planet.id === selectedIdRef.current ? 0.95 : 0.55,
      });
      const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
      scene.add(orbitLine);
      disposableGeometries.push(orbitGeo);
      disposableMaterials.push(orbitMat);

      // Planet Group
      const planetGroup = new THREE.Group();
      const sphereGeo = new THREE.SphereGeometry(planet.visualRadius, 28, 22);
      const tex = createPlanetSurfaceTexture(planet, maxAnisotropy);
      const sphereMat = new THREE.MeshStandardMaterial({
        map: tex,
        color: 0xffffff,
        roughness: planet.id === 'zem' ? 0.45 : 0.72,
        metalness: 0.08,
      });
      const bodyMesh = new THREE.Mesh(sphereGeo, sphereMat);
      bodyMesh.rotation.z = THREE.MathUtils.degToRad(planet.axialTiltDeg);
      planetGroup.add(bodyMesh);
      disposableGeometries.push(sphereGeo);
      disposableMaterials.push(sphereMat);
      disposableTextures.push(tex);

      // Saturn & Uranus Ring Systems
      if (planet.hasRings) {
        const innerR = planet.visualRadius * (planet.id === 'saturn' ? 1.38 : 1.35);
        const outerR = planet.visualRadius * (planet.id === 'saturn' ? 2.45 : 1.75);
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 56);
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          const dist = Math.hypot(x, y);
          const u = (dist - innerR) / (outerR - innerR);
          uv.setXY(i, u, 0.5);
        }
        ringGeo.rotateX(Math.PI / 2);
        const ringMat = new THREE.MeshStandardMaterial({
          map: saturnRingTex,
          color: planet.id === 'saturn' ? 0xffffff : 0xa5f3fc,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: planet.id === 'saturn' ? 0.92 : 0.35,
          roughness: 0.65,
          metalness: 0.05,
          depthWrite: false,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.z = THREE.MathUtils.degToRad(planet.axialTiltDeg);
        planetGroup.add(ringMesh);
        disposableGeometries.push(ringGeo);
        disposableMaterials.push(ringMat);
      }

      // Earth's Moon
      let moonPivot: THREE.Group | undefined;
      let moonMesh: THREE.Mesh | undefined;
      if (planet.hasMoon) {
        moonPivot = new THREE.Group();
        const moonGeo = new THREE.SphereGeometry(0.18, 16, 14);
        const moonMat = new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          roughness: 0.85,
          metalness: 0.05,
        });
        moonMesh = new THREE.Mesh(moonGeo, moonMat);
        moonMesh.position.set(planet.visualRadius + 0.68, 0.08, 0);
        moonPivot.add(moonMesh);
        planetGroup.add(moonPivot);
        disposableGeometries.push(moonGeo);
        disposableMaterials.push(moonMat);
      }

      // Selection orbital halo
      const selGeo = new THREE.RingGeometry(
        planet.visualRadius * 1.48,
        planet.visualRadius * 1.66,
        36
      );
      selGeo.rotateX(-Math.PI / 2);
      const selMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const selectionHalo = new THREE.Mesh(selGeo, selMat);
      selectionHalo.visible = planet.id === selectedIdRef.current;
      planetGroup.add(selectionHalo);
      disposableGeometries.push(selGeo);
      disposableMaterials.push(selMat);

      // Generous invisible raycast proxy so small planets click reliably
      const hitRadius = Math.max(1.25, planet.visualRadius * 1.65);
      const hitGeo = new THREE.SphereGeometry(hitRadius, 12, 10);
      const hitMesh = new THREE.Mesh(hitGeo, invisibleHitMat);
      hitMesh.userData.planetId = planet.id;
      hitMesh.layers.set(1);
      planetGroup.add(hitMesh);
      hitTargets.push(hitMesh);
      disposableGeometries.push(hitGeo);

      const angleRad = computeInitialMeanLongitudeRad(
        planet.orbitalPeriodDays,
        planet.meanLongitudeJ2000Deg
      );
      const pos3D = computeOrbitPoint3D(planet.orbitRadius3D, angleRad, planet.inclinationDeg);
      planetGroup.position.set(pos3D.x, pos3D.y, pos3D.z);
      scene.add(planetGroup);

      planetHandles.push({
        data: planet,
        index,
        angleRad,
        orbitLine,
        orbitMat,
        planetGroup,
        bodyMesh,
        hitMesh,
        selectionHalo,
        moonPivot,
        moonMesh,
      });
    });

    // Camera transition state
    let transitionActive = false;
    const desiredCamPos = new THREE.Vector3(initCam.position.x, initCam.position.y, initCam.position.z);
    const desiredTarget = new THREE.Vector3(initCam.target.x, initCam.target.y, initCam.target.z);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let isDisposed = false;

    const afterDraw = (cb: () => void) => {
      if (isDisposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && !gl.isContextLost() && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        let polls = 0;
        const poll = () => {
          if (isDisposed) return;
          polls += 1;
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED && polls < 40) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const syncSelectionVisuals = () => {
      const innerOnly = focusInnerRef.current;
      const selId = selectedIdRef.current;
      planetHandles.forEach((h) => {
        const visible = !innerOnly || h.index <= 3;
        h.planetGroup.visible = visible;
        h.orbitLine.visible = visible;
        const isSel = h.data.id === selId;
        h.selectionHalo.visible = isSel;
        h.orbitMat.color.setHex(isSel ? 0xf59e0b : 0x64748b);
        h.orbitMat.opacity = isSel ? 0.95 : 0.55;
      });
    };

    const renderSingleFrame = () => {
      if (isDisposed) return;
      syncSelectionVisuals();
      if (transitionActive) {
        const dt = 0.04;
        const alpha = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(desiredCamPos, alpha);
        controls.target.lerp(desiredTarget, alpha);
        if (
          camera.position.distanceTo(desiredCamPos) < 0.06 &&
          controls.target.distanceTo(desiredTarget) < 0.04
        ) {
          camera.position.copy(desiredCamPos);
          controls.target.copy(desiredTarget);
          transitionActive = false;
        }
      }
      controls.update();
      renderer.render(scene, camera);
    };

    const requestDemandRender = () => {
      if (isDisposed || isPlayingRef.current) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (isDisposed) return;
        renderDirty = false;
        renderSingleFrame();
        const done = () => {
          renderBusy = false;
          if (renderDirty || transitionActive) {
            requestDemandRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    cameraCommandRef.current = (mode, innerOnly) => {
      syncSelectionVisuals();
      if (mode === 'planet') {
        const found = planetHandles.find((h) => h.data.id === selectedIdRef.current);
        if (found) {
          _scratchMoonPt.copy(found.planetGroup.position);
          const preset = computePlanetFocusPreset(
            { x: _scratchMoonPt.x, y: _scratchMoonPt.y, z: _scratchMoonPt.z },
            found.data.visualRadius
          );
          desiredCamPos.set(preset.position.x, preset.position.y, preset.position.z);
          desiredTarget.set(preset.target.x, preset.target.y, preset.target.z);
          transitionActive = true;
          if (!isPlayingRef.current) requestDemandRender();
          return;
        }
      }
      const preset = computeOverviewCameraPreset(innerOnly);
      desiredCamPos.set(preset.position.x, preset.position.y, preset.position.z);
      desiredTarget.set(preset.target.x, preset.target.y, preset.target.z);
      transitionActive = true;
      if (!isPlayingRef.current) requestDemandRender();
    };

    const onControlsStart = () => {
      transitionActive = false;
    };
    const onControlsChange = () => {
      if (!isPlayingRef.current) requestDemandRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Raycast click + hover
    _raycaster.layers.set(1);
    let pointerDownX = 0;
    let pointerDownY = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 6) return;
      updatePointer(e.clientX, e.clientY);
      _raycaster.setFromCamera(_pointerNdc, camera);
      const visibleTargets = hitTargets.filter((t) => !t.parent || t.parent.visible);
      const hits = _raycaster.intersectObjects(visibleTargets, false);
      if (hits.length > 0) {
        const hitPlanetId = hits[0].object.userData.planetId as string | undefined;
        const found = PLANETS_3D_CATALOG.find((p) => p.id === hitPlanetId);
        if (found) {
          selectedIdRef.current = found.id;
          onSelectPlanetRef.current(found);
          syncSelectionVisuals();
          if (!isPlayingRef.current) requestDemandRender();
        }
      }
    };

    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updatePointer(e.clientX, e.clientY);
      _raycaster.setFromCamera(_pointerNdc, camera);
      const visibleTargets = hitTargets.filter((t) => !t.parent || t.parent.visible);
      const hits = _raycaster.intersectObjects(visibleTargets, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
    };
    const onContextRestored = () => {
      if (!isPlayingRef.current) requestDemandRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (isDisposed || !container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 460;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderSingleFrame();
    };
    let resizeRafId = 0;
    const scheduleResize = () => {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(onResize);
    };
    window.addEventListener('resize', scheduleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => scheduleResize()) : null;
    resizeObserver?.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastTimeMs = performance.now();
    const tick = () => {
      if (isDisposed) return;
      const now = performance.now();
      const dt = Math.min(0.08, (now - lastTimeMs) / 1000);
      lastTimeMs = now;

      if (isPlayingRef.current) {
        const mult = speedRef.current;
        sunGroup.rotation.y += dt * 0.14;
        planetHandles.forEach((h) => {
          h.angleRad = (h.angleRad + h.data.angularSpeed * mult * dt) % (Math.PI * 2);
          const pt = computeOrbitPoint3D(
            h.data.orbitRadius3D,
            h.angleRad,
            h.data.inclinationDeg
          );
          h.planetGroup.position.set(pt.x, pt.y, pt.z);
          h.bodyMesh.rotation.y += dt * 0.65;
          if (h.moonPivot) {
            h.moonPivot.rotation.y += dt * 2.2 * mult;
          }
        });
      }

      if (transitionActive) {
        const alpha = 1 - Math.exp(-5.5 * dt);
        _scratchCamPos.copy(desiredCamPos);
        _scratchTarget.copy(desiredTarget);
        camera.position.lerp(_scratchCamPos, alpha);
        controls.target.lerp(_scratchTarget, alpha);
        if (
          camera.position.distanceTo(_scratchCamPos) < 0.06 &&
          controls.target.distanceTo(_scratchTarget) < 0.04
        ) {
          camera.position.copy(_scratchCamPos);
          controls.target.copy(_scratchTarget);
          transitionActive = false;
        }
      }

      syncSelectionVisuals();
      controls.update();
      renderer.render(scene, camera);

      if (isPlayingRef.current || transitionActive) {
        if (isSoftwareGl) afterDraw(tick);
        else frameId = window.requestAnimationFrame(tick);
      }
    };

    // Render frame 0 immediately so the WebGL buffer is populated before first paint
    renderSingleFrame();

    // Start loop when playing
    if (isPlayingRef.current) {
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    }

    // Watch play/pause transitions cleanly via custom event
    const onPlayStateEvent = () => {
      if (isPlayingRef.current) {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        lastTimeMs = performance.now();
        if (isSoftwareGl) afterDraw(tick);
        else frameId = window.requestAnimationFrame(tick);
      } else {
        requestDemandRender();
      }
    };
    window.addEventListener('orion-solar-3d-state', onPlayStateEvent);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(frameId);
      window.cancelAnimationFrame(resizeRafId);
      window.clearTimeout(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', scheduleResize);
      window.removeEventListener('orion-solar-3d-state', onPlayStateEvent);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, []);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      isPlayingRef.current = next;
      window.dispatchEvent(new CustomEvent('orion-solar-3d-state'));
      return next;
    });
  };

  const handleSelectPlanet = (planet: PlanetBody3D) => {
    setSelectedPlanet(planet);
    const idx = PLANETS_3D_CATALOG.findIndex((p) => p.id === planet.id);
    if (idx > 3 && focusInnerOnly) {
      setFocusInnerOnly(false);
    }
    if (!isPlayingRef.current) {
      window.dispatchEvent(new CustomEvent('orion-solar-3d-state'));
    }
  };

  return (
    <section
      id={id}
      data-selected-planet={selectedPlanet.id}
      data-orbit-playing={isPlaying ? 'true' : 'false'}
      className="w-full bg-surface-container rounded-2xl p-6 lg:p-8 shadow-xl border border-outline-variant/25 flex flex-col gap-space-lg"
    >
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs max-w-xl">
          <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
            Interaktívny 3D WebGL model · Všetkých 8 planét
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            3D obežné dráhy slnečnej sústavy
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Počiatočné polohy vychádzajú z aktuálnych heliocentrických dĺžok (epoch J2000).
            Otáčajte priestor myšou alebo dotykom, priblížte si vnútorné planéty a kliknite na ľubovoľné teleso.
          </p>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setFocusInnerOnly((prev) => {
                const next = !prev;
                setCameraFocusVersion((v) => ({ mode: 'overview', nonce: v.nonce + 1 }));
                return next;
              });
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              focusInnerOnly
                ? 'bg-primary/15 text-primary border-primary/45'
                : 'bg-surface-container-high text-on-surface-variant border-outline-variant/30 hover:text-on-surface'
            }`}
          >
            {focusInnerOnly ? 'Všetkých 8 planét' : 'Vnútorné (Merkúr–Mars)'}
          </button>

          <button
            type="button"
            onClick={() =>
              setCameraFocusVersion((v) => ({ mode: 'overview', nonce: v.nonce + 1 }))
            }
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-surface-container-high text-on-surface-variant hover:text-on-surface border border-outline-variant/30 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              center_focus_strong
            </span>
            <span>Reset kamery</span>
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-title-sm text-title-sm transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
            <span>{isPlaying ? 'Pauza' : 'Spustiť'}</span>
          </button>

          <select
            aria-label="Rýchlosť simulácie obežných dráh"
            value={speedMultiplier}
            onChange={(e) => setSpeedMultiplier(Number(e.target.value))}
            className="bg-surface-container-high border border-outline-variant/30 rounded-lg px-3 py-2 text-xs font-mono text-on-surface focus:outline-none cursor-pointer"
          >
            <option value={0.5}>0.5× Rýchlosť</option>
            <option value={1}>1× Normálna</option>
            <option value={2}>2× Rýchla</option>
            <option value={5}>5× Zrýchlená</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-stretch">
        {/* Three.js WebGL Viewport Container */}
        <div className="lg:col-span-8 bg-[#04060E] rounded-xl border border-outline-variant/30 flex flex-col relative overflow-hidden shadow-2xl min-h-[420px] lg:min-h-[490px]">
          {webglUnavailable ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-3">
              <span className="material-symbols-outlined text-4xl text-primary" aria-hidden="true">
                public
              </span>
              <h3 className="font-headline-sm text-on-surface">
                3D WebGL náhľad nie je v tomto prehliadači dostupný
              </h3>
              <p className="text-sm text-on-surface-variant max-w-md">
                Pomocou výberu planét vpravo si stále môžete prezrieť kompletné orbitálne parametre,
                mesiace a pozorovacie odporúčania všetkých 8 planét.
              </p>
            </div>
          ) : (
            <div
              ref={mountRef}
              data-testid="solar-system-webgl-mount"
              className="w-full flex-1 min-h-[380px] lg:min-h-[440px]"
            />
          )}

          {/* Clean bottom instruction bar OUTSIDE the WebGL mount div (solid opaque fill, zero backdrop-blur) */}
          <div className="px-4 py-2.5 bg-[#060913] border-t border-outline-variant/25 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-on-surface-variant">
            <span>Ľavé tlačidlo: rotácia 3D pohľadu · Koliesko: priblíženie · Pravé tlačidlo: posun</span>
            <button
              type="button"
              onClick={() =>
                setCameraFocusVersion((v) => ({ mode: 'planet', nonce: v.nonce + 1 }))
              }
              className="text-primary hover:underline cursor-pointer whitespace-nowrap font-semibold"
            >
              Priblížiť na {selectedPlanet.nameSk} →
            </button>
          </div>
        </div>

        {/* Planet Selector & Telemetry Detail Panel */}
        <div className="lg:col-span-4 flex flex-col gap-space-md justify-between">
          <div className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label-sm text-label-sm text-primary uppercase">
                Výber planéty (8)
              </span>
              <span className="font-mono text-[11px] text-on-surface-variant">Epoch J2000</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PLANETS_3D_CATALOG.map((p) => {
                const isActive = selectedPlanet.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectPlanet(p)}
                    className={`p-2.5 rounded-lg text-left transition-colors cursor-pointer flex items-center gap-2 border ${
                      isActive
                        ? 'bg-primary/15 border-primary text-on-surface'
                        : 'bg-surface-container-high/80 text-on-surface-variant hover:text-on-surface border-transparent hover:border-outline-variant/40'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.colorHex }}
                      aria-hidden="true"
                    />
                    <span className="font-title-sm text-title-sm truncate">{p.nameSk}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/25 flex flex-col gap-3 shadow-md flex-1 justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label-sm text-label-sm text-primary uppercase">
                  {selectedPlanet.categorySk}
                </span>
                <span className="font-mono text-xs text-electric tabular-nums">
                  {selectedPlanet.distanceAu} AU · {Math.round(selectedPlanet.orbitalPeriodDays)} d
                </span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                {selectedPlanet.nameSk}
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant text-sm leading-relaxed">
                {selectedPlanet.detailsSk}
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant/20 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-on-surface-variant">Sklon dráhy / osi:</span>
                <span className="font-mono text-on-surface tabular-nums">
                  {selectedPlanet.inclinationDeg}° / {selectedPlanet.axialTiltDeg}°
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-on-surface-variant">Mesiace:</span>
                <span className="font-medium text-on-surface">{selectedPlanet.moonsSummarySk}</span>
              </div>
              <p className="text-on-surface-variant/90 leading-relaxed pt-1">
                <strong className="text-primary">Tip pre ďalekohľad:</strong>{' '}
                {selectedPlanet.observationTipSk}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
