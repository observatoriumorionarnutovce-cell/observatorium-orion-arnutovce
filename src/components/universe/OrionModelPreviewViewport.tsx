import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { disposeObject3D } from '../../utils/orionUniverseRealModels';

export interface PreviewViewportStats {
  triangles: number;
  vertices: number;
  meshes: number;
  drawCalls: number;
  isSoftwareGl: boolean;
}

interface OrionModelPreviewViewportProps {
  glbBuffer?: ArrayBuffer | null;
  modelKey: string;
  quality?: 'low' | 'medium' | 'high';
  autoRotate?: boolean;
  wireframe?: boolean;
  showGrid?: boolean;
  warmLight?: boolean;
  resetNonce?: number;
  onStats?: (stats: PreviewViewportStats) => void;
  className?: string;
}

function detectPreviewSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const rendererName = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
      return /swiftshader|llvmpipe|softpipe|software rasterizer|mesa offscreen/i.test(
        rendererName
      );
    }
  } catch {
    // ignore
  }
  return false;
}

export function OrionModelPreviewViewport({
  glbBuffer,
  modelKey,
  quality = 'medium',
  autoRotate = true,
  wireframe = false,
  showGrid = true,
  warmLight = false,
  resetNonce = 0,
  onStats,
  className = '',
}: OrionModelPreviewViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const controlsStateRef = useRef({
    autoRotate,
    wireframe,
    showGrid,
    warmLight,
    quality,
  });
  controlsStateRef.current = { autoRotate, wireframe, showGrid, warmLight, quality };

  const sceneRefs = useRef<{
    renderer?: THREE.WebGLRenderer;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    contentGroup?: THREE.Group;
    grid?: THREE.GridHelper;
    axes?: THREE.AxesHelper;
    keyLight?: THREE.DirectionalLight;
    fillLight?: THREE.DirectionalLight;
    hemiLight?: THREE.HemisphereLight;
    isSoftwareGl: boolean;
    fitCamera: () => void;
    applyWireframe: (wf: boolean) => void;
  }>({
    isSoftwareGl: false,
    fitCamera: () => undefined,
    applyWireframe: () => undefined,
  });

  // Mount persistent WebGL context once per component instance
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(240, container.clientWidth || 480);
    const height = Math.max(220, container.clientHeight || 340);

    const renderer = new THREE.WebGLRenderer({
      antialias: quality !== 'low',
      alpha: false,
      powerPreference: 'high-performance',
    });
    const isSoftwareGl = detectPreviewSoftwareGl(renderer.getContext());
    const cap = isSoftwareGl ? 1 : quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-label', 'Samostatná 3D ukážka astronomického modelu');

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050811');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 120);
    camera.position.set(2.9, 1.8, 3.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.8;
    controls.maxDistance = 18;
    controls.autoRotate = !isSoftwareGl && controlsStateRef.current.autoRotate;
    controls.autoRotateSpeed = 1.3;

    const hemiLight = new THREE.HemisphereLight('#c7d2fe', '#0f172a', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff7ed', 2.4);
    keyLight.position.set(5, 4, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#38bdf8', 0.95);
    fillLight.position.set(-4, -2, -3);
    scene.add(fillLight);

    const grid = new THREE.GridHelper(6, 16, '#1e3a5f', '#111c33');
    grid.position.y = -1.65;
    grid.visible = controlsStateRef.current.showGrid;
    scene.add(grid);

    const axes = new THREE.AxesHelper(2.1);
    axes.visible = controlsStateRef.current.showGrid;
    scene.add(axes);

    const contentGroup = new THREE.Group();
    scene.add(contentGroup);

    const fitCamera = () => {
      camera.position.set(2.9, 1.8, 3.6);
      controls.target.set(0, 0, 0);
      controls.update();
    };

    const applyWireframe = (wf: boolean) => {
      contentGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mat = (obj as THREE.Mesh).material;
          if (Array.isArray(mat)) {
            mat.forEach((m) => {
              if ('wireframe' in m) (m as THREE.MeshStandardMaterial).wireframe = wf;
            });
          } else if (mat && 'wireframe' in mat) {
            (mat as THREE.MeshStandardMaterial).wireframe = wf;
          }
        }
      });
    };

    sceneRefs.current = {
      renderer,
      camera,
      controls,
      contentGroup,
      grid,
      axes,
      keyLight,
      fillLight,
      hemiLight,
      isSoftwareGl,
      fitCamera,
      applyWireframe,
    };

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(200, Math.floor(entry.contentRect.width));
      const h = Math.max(180, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    ro.observe(container);

    let rafId = 0;
    let swTimerId = 0;
    let disposed = false;

    const afterPreviewDraw = (cb: () => void) => {
      const gl = renderer.getContext();
      if ('fenceSync' in gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
          swTimerId = window.setTimeout(() => {
            if (!disposed) cb();
          }, 80);
          return;
        }
        gl.flush();
        let checks = 0;
        const poll = () => {
          if (disposed) {
            gl.deleteSync(sync);
            return;
          }
          const state = gl.clientWaitSync(sync, 0, 0);
          checks += 1;
          if (state === gl.ALREADY_SIGNALED || state === gl.CONDITION_SATISFIED || checks > 12) {
            gl.deleteSync(sync);
            swTimerId = window.setTimeout(() => {
              if (!disposed) cb();
            }, 80);
          } else {
            swTimerId = window.setTimeout(poll, 5);
          }
        };
        swTimerId = window.setTimeout(poll, 5);
      } else {
        gl.finish();
        swTimerId = window.setTimeout(() => {
          if (!disposed) cb();
        }, 80);
      }
    };

    const scheduleFrame = () => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(animate);
    };

    const animate = () => {
      if (disposed) return;
      controls.autoRotate = !isSoftwareGl && controlsStateRef.current.autoRotate;
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterPreviewDraw(scheduleFrame);
      } else {
        scheduleFrame();
      }
    };
    scheduleFrame();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(swTimerId);
      ro.disconnect();
      controls.dispose();
      disposeObject3D(contentGroup);
      grid.dispose();
      axes.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update visual toggles without remounting WebGL
  useEffect(() => {
    const refs = sceneRefs.current;
    if (refs.grid) refs.grid.visible = showGrid;
    if (refs.axes) refs.axes.visible = showGrid;
    if (refs.controls) {
      refs.controls.autoRotate = !refs.isSoftwareGl && autoRotate;
    }
    if (refs.keyLight && refs.fillLight) {
      refs.keyLight.color.set(warmLight ? '#fed7aa' : '#ffffff');
      refs.keyLight.intensity = warmLight ? 2.8 : 2.35;
      refs.fillLight.color.set(warmLight ? '#fb923c' : '#38bdf8');
    }
    if (refs.renderer) {
      const cap = refs.isSoftwareGl ? 1 : quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1;
      refs.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    }
    refs.applyWireframe(wireframe);
  }, [showGrid, warmLight, wireframe, quality, autoRotate]);

  // Reset camera when requested
  useEffect(() => {
    if (resetNonce > 0) {
      sceneRefs.current.fitCamera();
    }
  }, [resetNonce]);

  // Parse GLB ArrayBuffer via GLTFLoader.parse (CSP-safe: zero blob: URLs)
  useEffect(() => {
    const refs = sceneRefs.current;
    const contentGroup = refs.contentGroup;
    if (!contentGroup) return;

    disposeObject3D(contentGroup);
    contentGroup.clear();
    setLoadError(null);

    if (!glbBuffer || glbBuffer.byteLength < 20) {
      onStats?.({
        triangles: 0,
        vertices: 0,
        meshes: 0,
        drawCalls: 0,
        isSoftwareGl: refs.isSoftwareGl,
      });
      return;
    }

    let cancelled = false;
    const loader = new GLTFLoader();
    try {
      loader.parse(
        glbBuffer.slice(0),
        '',
        (gltf) => {
          if (cancelled) {
            disposeObject3D(gltf.scene);
            return;
          }

          const root = gltf.scene || new THREE.Group();
          const box = new THREE.Box3().setFromObject(root);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const normalizeScale = 2.6 / maxDim;

          root.position.sub(center);
          const wrapper = new THREE.Group();
          wrapper.add(root);
          wrapper.scale.setScalar(normalizeScale);
          contentGroup.add(wrapper);

          refs.applyWireframe(controlsStateRef.current.wireframe);
          refs.fitCamera();

          let triangles = 0;
          let vertices = 0;
          let meshes = 0;
          wrapper.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              meshes += 1;
              const geom = (obj as THREE.Mesh).geometry;
              if (geom) {
                const pos = geom.attributes.position;
                if (pos) vertices += pos.count;
                if (geom.index) triangles += Math.floor(geom.index.count / 3);
                else if (pos) triangles += Math.floor(pos.count / 3);
              }
            }
          });

          onStats?.({
            triangles,
            vertices,
            meshes,
            drawCalls: refs.renderer?.info.render.calls || meshes,
            isSoftwareGl: refs.isSoftwareGl,
          });
        },
        (err) => {
          if (!cancelled) {
            setLoadError(
              err instanceof Error ? err.message : 'Nepodarilo sa načítať binárnu geometriu GLB.'
            );
          }
        }
      );
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Chybný GLB formát.');
    }

    return () => {
      cancelled = true;
    };
  }, [glbBuffer, modelKey]);

  return (
    <div className={`relative w-full h-full bg-[#050811] overflow-hidden ${className}`}>
      <div ref={containerRef} className="w-full h-full" />
      {!glbBuffer && !loadError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 pointer-events-none">
          <span className="material-symbols-outlined text-3xl text-[#8995AA]" aria-hidden="true">
            deployed_code
          </span>
          <div className="text-xs font-mono text-[#8995AA] mt-2">
            Vyberte alebo vygenerujte 3D model na zobrazenie v náhľade
          </div>
        </div>
      )}
      {loadError && (
        <div className="absolute inset-0 bg-[#050811]/95 flex flex-col items-center justify-center text-center p-4">
          <span className="material-symbols-outlined text-3xl text-[#FCA5A5]" aria-hidden="true">
            error
          </span>
          <div className="text-xs font-mono text-[#FCA5A5] mt-2 max-w-sm">{loadError}</div>
        </div>
      )}
    </div>
  );
}
