import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface SolarPlanetInfo {
  name: string;
  au: number;
  periodYr: number;
  radiusVis: number;
  orbitRadiusVis: number;
  speedScale: number;
  color: number;
  hasRing?: boolean;
  summarySk: string;
}

const PLANET_DATA: SolarPlanetInfo[] = [
  { name: 'Merkúr', au: 0.39, periodYr: 0.24, radiusVis: 0.32, orbitRadiusVis: 3.4, speedScale: 4.15, color: 0xa1a1aa, summarySk: 'Najbližšia kamenná planéta s extrémnymi rozdielmi teplôt (-180 °C až +430 °C).' },
  { name: 'Venuša', au: 0.72, periodYr: 0.62, radiusVis: 0.48, orbitRadiusVis: 4.9, speedScale: 1.62, color: 0xfbbf24, summarySk: 'Hustá atmosféra CO₂ s extrémnym skleníkovým efektom (+464 °C).' },
  { name: 'Zem', au: 1.0, periodYr: 1.0, radiusVis: 0.52, orbitRadiusVis: 6.8, speedScale: 1.0, color: 0x38bdf8, summarySk: 'Náš domov v obývateľnej zóne s kvapalným oceánom a ochrannou magnetosférou.' },
  { name: 'Mars', au: 1.52, periodYr: 1.88, radiusVis: 0.4, orbitRadiusVis: 8.8, speedScale: 0.53, color: 0xef4444, summarySk: 'Červená planéta so sopkou Olympus Mons a stopami dávnych riek.' },
  { name: 'Jupiter', au: 5.2, periodYr: 11.86, radiusVis: 1.25, orbitRadiusVis: 12.6, speedScale: 0.084, color: 0xfdba74, summarySk: 'Najväčší plynný obor so systémom galileovských mesiacov a Veľkou červenou škvrnou.' },
  { name: 'Saturn', au: 9.54, periodYr: 29.45, radiusVis: 1.05, orbitRadiusVis: 16.4, speedScale: 0.034, color: 0xfde68a, hasRing: true, summarySk: 'Planéta s ikonickými ľadovými prstencami viditeľnými už v malom ďalekohľade.' },
  { name: 'Urán', au: 19.2, periodYr: 84.0, radiusVis: 0.74, orbitRadiusVis: 20.0, speedScale: 0.012, color: 0x67e8f9, summarySk: 'Ľadový obor rotujúci na boku so sklonom osi takmer 98°.' },
  { name: 'Neptún', au: 30.06, periodYr: 164.8, radiusVis: 0.72, orbitRadiusVis: 23.4, speedScale: 0.006, color: 0x3b82f6, summarySk: 'Najvzdialenejšia planéta s najrýchlejšími vetrami v Slnečnej sústave (>2 000 km/h).' },
];

export function AcademySolarSystem3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [speedMult, setSpeedMult] = useState(1.2);
  const [paused, setPaused] = useState(false);
  const [selectedPlanet, setSelectedPlanet] = useState<SolarPlanetInfo>(PLANET_DATA[2]);
  const [webglError, setWebglError] = useState(false);

  const speedRef = useRef(speedMult);
  const pausedRef = useRef(paused);

  useEffect(() => {
    speedRef.current = speedMult;
  }, [speedMult]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) {
        setWebglError(true);
        return;
      }

      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererName = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
      const isSoftwareGl =
        typeof rendererName === 'string' &&
        /SwiftShader|llvmpipe|Software Rasterizer|Apple Paravirtual/i.test(rendererName);

      const width = container.clientWidth || 720;
      const height = container.clientHeight || 420;

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x050814);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;

      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 300);
      camera.position.set(0, 16, 30);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.minDistance = 8;
      controls.maxDistance = 68;
      controls.maxPolarAngle = Math.PI * 0.48;

      // Starfield points
      const starsGeo = new THREE.BufferGeometry();
      const starPositions = new Float32Array(700 * 3);
      for (let i = 0; i < 700; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 75 + Math.random() * 45;
        starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        starPositions[i * 3 + 2] = r * Math.cos(phi);
      }
      starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      const starsMat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.25, sizeAttenuation: true });
      const starPoints = new THREE.Points(starsGeo, starsMat);
      scene.add(starPoints);

      // Sun & lighting
      const sunGeo = new THREE.SphereGeometry(1.85, 28, 28);
      const sunMat = new THREE.MeshBasicMaterial({ color: 0xffd165 });
      const sunMesh = new THREE.Mesh(sunGeo, sunMat);
      scene.add(sunMesh);

      const sunLight = new THREE.PointLight(0xfff1c9, 4.5, 160, 0.2);
      sunLight.position.set(0, 0, 0);
      scene.add(sunLight);
      scene.add(new THREE.AmbientLight(0x94a3b8, 0.45));

      const clickableMeshes: THREE.Mesh[] = [];
      const planetHandles: {
        info: SolarPlanetInfo;
        mesh: THREE.Mesh;
        ring?: THREE.Mesh;
        orbitLine: THREE.LineLoop;
        angle: number;
      }[] = [];

      const sphereGeoBase = new THREE.SphereGeometry(1, 24, 24);
      const ringGeoBase = new THREE.RingGeometry(1.35, 2.15, 36);

      PLANET_DATA.forEach((p, idx) => {
        // Orbit path loop
        const pts: THREE.Vector3[] = [];
        const segs = 64;
        for (let s = 0; s < segs; s++) {
          const ang = (s / segs) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(ang) * p.orbitRadiusVis, 0, Math.sin(ang) * p.orbitRadiusVis));
        }
        const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const orbitMat = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.7 });
        const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
        scene.add(orbitLine);

        const mat = new THREE.MeshStandardMaterial({
          color: p.color,
          roughness: 0.55,
          metalness: 0.1,
        });
        const mesh = new THREE.Mesh(sphereGeoBase, mat);
        mesh.scale.setScalar(p.radiusVis);
        mesh.userData.planetInfo = p;
        scene.add(mesh);
        clickableMeshes.push(mesh);

        let ring: THREE.Mesh | undefined;
        if (p.hasRing) {
          const rMat = new THREE.MeshStandardMaterial({
            color: 0xe7d29c,
            side: THREE.DoubleSide,
            roughness: 0.7,
            transparent: true,
            opacity: 0.8,
          });
          ring = new THREE.Mesh(ringGeoBase, rMat);
          ring.rotation.x = Math.PI / 2.4;
          mesh.add(ring);
        }

        const initialAngle = idx * 0.85;
        mesh.position.set(
          Math.cos(initialAngle) * p.orbitRadiusVis,
          0,
          Math.sin(initialAngle) * p.orbitRadiusVis
        );

        planetHandles.push({ info: p, mesh, ring, orbitLine, angle: initialAngle });
      });

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();

      const onPointerDown = (e: PointerEvent) => {
        if (!renderer) return;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0) {
          const info = hits[0].object.userData.planetInfo as SolarPlanetInfo | undefined;
          if (info) setSelectedPlanet(info);
        }
      };
      renderer.domElement.addEventListener('pointerdown', onPointerDown);

      const onResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      // Software WebGL throttle helper per threejs skill
      const glCtx = renderer.getContext();
      const afterDraw = () => {
        if (!isSoftwareGl) return Promise.resolve();
        return new Promise<void>((resolve) => {
          const wgl2 = glCtx as WebGL2RenderingContext;
          const sync = typeof wgl2.fenceSync === 'function' ? wgl2.fenceSync(wgl2.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
          if (!sync) {
            setTimeout(resolve, 60);
            return;
          }
          const check = () => {
            const st = wgl2.clientWaitSync(sync, 0, 0);
            if (st === wgl2.CONDITION_SATISFIED || st === wgl2.ALREADY_SIGNALED) {
              wgl2.deleteSync(sync);
              setTimeout(resolve, 80);
            } else {
              setTimeout(check, 20);
            }
          };
          check();
        });
      };

      let disposed = false;
      let lastTime = performance.now();

      const tick = async () => {
        if (disposed || !renderer) return;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (!pausedRef.current) {
          for (const ph of planetHandles) {
            ph.angle += dt * ph.info.speedScale * speedRef.current * 0.45;
            ph.mesh.position.set(
              Math.cos(ph.angle) * ph.info.orbitRadiusVis,
              0,
              Math.sin(ph.angle) * ph.info.orbitRadiusVis
            );
            ph.mesh.rotation.y += dt * 0.5;
          }
        }

        controls.update();
        renderer.render(scene, camera);
        await afterDraw();
        if (!disposed) {
          requestAnimationFrame(() => {
            void tick();
          });
        }
      };

      void tick();

      return () => {
        disposed = true;
        window.removeEventListener('resize', onResize);
        renderer?.domElement.removeEventListener('pointerdown', onPointerDown);
        controls.dispose();
        sphereGeoBase.dispose();
        ringGeoBase.dispose();
        starsGeo.dispose();
        starsMat.dispose();
        sunGeo.dispose();
        sunMat.dispose();
        envTex.dispose();
        pmrem.dispose();
        planetHandles.forEach((ph) => {
          ph.orbitLine.geometry.dispose();
          (ph.orbitLine.material as THREE.Material).dispose();
          (ph.mesh.material as THREE.Material).dispose();
          if (ph.ring) (ph.ring.material as THREE.Material).dispose();
        });
        renderer?.dispose();
      };
    } catch {
      setWebglError(true);
      renderer?.dispose();
    }
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container p-3.5 rounded-xl border border-outline-variant/25">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-mono text-on-surface-variant">
            <span>Rýchlosť obehu ({speedMult.toFixed(1)}×)</span>
            <input
              type="range"
              min="0.2"
              max="5"
              step="0.2"
              value={speedMult}
              onChange={(e) => setSpeedMult(Number(e.target.value))}
              className="accent-primary cursor-pointer"
            />
          </label>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
          >
            {paused ? 'Spustiť simuláciu' : 'Pozastaviť'}
          </button>
        </div>
        <span className="text-[11px] font-mono text-amber-300">
          Zjednodušený 3D model (mierka polomerov planét je zväčšená kvôli viditeľnosti)
        </span>
      </div>

      {webglError ? (
        <div className="h-[360px] rounded-2xl bg-[#050814] border border-outline-variant/30 flex items-center justify-center p-6 text-center text-sm text-on-surface-variant">
          WebGL 3D kontext nie je v tomto prostredí dostupný; nižšie použite interaktívny výber planét a Keplerovu fyziku.
        </div>
      ) : (
        <div
          ref={containerRef}
          aria-label="3D model Slnečnej sústavy Three.js"
          className="w-full h-[380px] sm:h-[430px] rounded-2xl border border-outline-variant/30 overflow-hidden bg-[#050814] cursor-grab active:cursor-grabbing"
        />
      )}

      {/* Quick Planet Selector & Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <div className="lg:col-span-2 flex flex-wrap gap-2">
          {PLANET_DATA.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setSelectedPlanet(p)}
              className={`px-3 py-2 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
                selectedPlanet.name === p.name
                  ? 'bg-primary text-on-primary border-primary font-semibold'
                  : 'bg-surface-container text-on-surface border-outline-variant/25 hover:border-primary/50'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/25 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-title-md text-sm text-primary font-semibold">{selectedPlanet.name}</span>
            <span className="text-xs font-mono tabular-nums text-electric">
              {selectedPlanet.au} AU · {selectedPlanet.periodYr} r.
            </span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">{selectedPlanet.summarySk}</p>
        </div>
      </div>
    </div>
  );
}
