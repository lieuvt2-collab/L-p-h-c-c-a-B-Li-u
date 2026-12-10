import {
  ArrowUpCircle,
  ChevronDown,
  ChevronUp,
  Coins,
  Hammer,
  Moon,
  Palette,
  Pencil,
  RotateCcw,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Sun,
  Sunset,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createCityTextures } from './city3d/cityMaterials';
import { FireworkBurst, spawnFireworkBurst } from './city3d/livingEffects';
import {
  applyIslandThemeColors,
  buildPersonalIslandBase,
  buildPersonalStructure,
  ISLAND_PLOTS,
  StructureAnimHandles,
} from './city3d/personalIslandBuilders';
import { getIslandProsperityInfo, ISLAND_BUILDINGS } from './seedData';
import {
  IslandBuildingId,
  IslandPlacement,
  PersonalIslandState,
  StudentProgressState,
} from './types';

type TimeMode = 'day' | 'sunset' | 'evening';

interface MyPersonalIsland3DProps {
  student: StudentProgressState;
  onPlaceOrBuyBuilding: (plotId: string, buildingId: IslandBuildingId) => void;
  onUpgradeBuilding: (plotId: string) => void;
  onRotateBuilding: (plotId: string) => void;
  onRemoveBuilding: (plotId: string) => void;
  onRenameIsland: (nextName: string) => void;
  onChangeIslandTheme: (theme: PersonalIslandState['theme']) => void;
  onOpenShop: () => void;
}

const _defaultCamPos = new THREE.Vector3(0, 17.5, 24.5);
const _defaultTarget = new THREE.Vector3(0, 2.0, -0.5);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function MyPersonalIsland3D({
  student,
  onPlaceOrBuyBuilding,
  onUpgradeBuilding,
  onRotateBuilding,
  onRemoveBuilding,
  onRenameIsland,
  onChangeIslandTheme,
  onOpenShop,
}: MyPersonalIsland3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(null);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<'Tất cả' | 'Công trình' | 'Cảnh quan' | 'Biểu tượng'>('Tất cả');
  const [timeMode, setTimeMode] = useState<TimeMode>('day');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(student.personalIsland.islandName);
  const [webglError, setWebglError] = useState(false);

  const island = student.personalIsland;
  const prosperity = useMemo(() => getIslandProsperityInfo(island), [island]);

  const selectedPlot = useMemo(
    () => ISLAND_PLOTS.find((p) => p.id === selectedPlotId) || null,
    [selectedPlotId]
  );

  const selectedPlacement = useMemo<IslandPlacement | null>(
    () => island.placements.find((p) => p.plotId === selectedPlotId) || null,
    [island.placements, selectedPlotId]
  );

  const selectedBuildingDef = useMemo(
    () =>
      selectedPlacement
        ? ISLAND_BUILDINGS.find((b) => b.id === selectedPlacement.buildingId) || null
        : null,
    [selectedPlacement]
  );

  const filteredCatalog = useMemo(
    () =>
      ISLAND_BUILDINGS.filter(
        (b) => categoryFilter === 'Tất cả' || b.category === categoryFilter
      ),
    [categoryFilter]
  );

  // Refs synced with Three.js loop without tearing down WebGL
  const selectedPlotIdRef = useRef<string | null>(selectedPlotId);
  const timeModeRef = useRef<TimeMode>(timeMode);
  const placementsRef = useRef<IslandPlacement[]>(island.placements);
  const themeRef = useRef<PersonalIslandState['theme']>(island.theme);

  const sceneApiRef = useRef<{
    syncPlacements: (placements: IslandPlacement[], celebratePlotId?: string) => void;
    syncTheme: (theme: PersonalIslandState['theme']) => void;
    resetCamera: () => void;
    zoomBy: (factor: number) => void;
    celebrate: (pos?: THREE.Vector3) => void;
  } | null>(null);

  useEffect(() => {
    selectedPlotIdRef.current = selectedPlotId;
  }, [selectedPlotId]);

  useEffect(() => {
    timeModeRef.current = timeMode;
  }, [timeMode]);

  useEffect(() => {
    const prevCount = placementsRef.current.length;
    placementsRef.current = island.placements;
    const celebrateId =
      island.placements.length > prevCount
        ? island.placements[island.placements.length - 1]?.plotId
        : undefined;
    sceneApiRef.current?.syncPlacements(island.placements, celebrateId);
  }, [island.placements]);

  useEffect(() => {
    themeRef.current = island.theme;
    sceneApiRef.current?.syncTheme(island.theme);
  }, [island.theme]);

  useEffect(() => {
    setNameDraft(island.islandName);
  }, [island.islandName]);

  // MOUNT PERSONAL 3D ISLAND SCENE (Single stable WebGL lifecycle)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 740;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87d4f2);
    const fog = new THREE.FogExp2(0x9ee0f6, 0.0062);
    scene.fog = fog;

    // Mandatory RoomEnvironment PBR Reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 220);
    camera.position.copy(_defaultCamPos);

    // 3-Point Living Outdoor Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdff6ff, 0x3b8a5a, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4d6, 2.2);
    sunLight.position.set(22, 34, 18);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.left = -22;
      sunLight.shadow.camera.right = 22;
      sunLight.shadow.camera.top = 22;
      sunLight.shadow.camera.bottom = -22;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.025;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x8ce2ff, 0.65);
    rimLight.position.set(-22, 16, -20);
    scene.add(rimLight);

    const maxAniso = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
    const textures = createCityTextures(maxAniso);

    const islandBase = buildPersonalIslandBase(textures, themeRef.current);
    scene.add(islandBase.root);

    // Dynamic placed buildings container
    const buildingsGroup = new THREE.Group();
    scene.add(buildingsGroup);

    const animHandles: StructureAnimHandles = {
      windRotors: [],
      lighthouseBeams: [],
      fountainJets: [],
      swayGroups: [],
      bobbingBoats: [],
      glowMats: [],
    };

    const fireworks: FireworkBurst[] = [];
    const fireworkColors = [0xffd166, 0x34d399, 0xf472b6, 0x38bdf8];

    const triggerFireworks = (origin?: THREE.Vector3) => {
      const center = origin ?? new THREE.Vector3(0, 6.2, 0);
      for (let i = 0; i < 3; i += 1) {
        const off = new THREE.Vector3((i - 1) * 2.2, (i % 2) * 1.4, (i - 1) * 0.9);
        fireworks.push(
          spawnFireworkBurst(scene, center.clone().add(off), fireworkColors[i % fireworkColors.length])
        );
      }
    };

    const disposeGroupMeshes = (grp: THREE.Group) => {
      grp.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.isMesh) {
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
    };

    const rebuildPlacements = (placements: IslandPlacement[], celebratePlotId?: string) => {
      disposeGroupMeshes(buildingsGroup);
      buildingsGroup.clear();
      animHandles.windRotors.length = 0;
      animHandles.lighthouseBeams.length = 0;
      animHandles.fountainJets.length = 0;
      animHandles.swayGroups.length = 0;
      animHandles.bobbingBoats.length = 0;
      animHandles.glowMats.length = 0;

      placements.forEach((pl) => {
        const plot = ISLAND_PLOTS.find((p) => p.id === pl.plotId);
        if (!plot) return;
        const meshGroup = buildPersonalStructure(pl.buildingId, pl.level, animHandles);
        meshGroup.position.set(plot.x, plot.y, plot.z);
        meshGroup.rotation.y = (pl.rotationQuarter || 0) * (Math.PI / 2);
        buildingsGroup.add(meshGroup);

        if (celebratePlotId && celebratePlotId === pl.plotId) {
          triggerFireworks(new THREE.Vector3(plot.x, plot.y + 3.4, plot.z));
        }
      });
    };

    rebuildPlacements(placementsRef.current);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 360-Degree Orbit Controls for admiring & building the Personal Island
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(_defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;
    controls.minDistance = 12;
    controls.maxDistance = 42;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.update();

    let isResettingCam = false;
    const stopReset = () => {
      isResettingCam = false;
    };
    controls.addEventListener('start', stopReset);

    sceneApiRef.current = {
      syncPlacements: rebuildPlacements,
      syncTheme: (nextTheme) => applyIslandThemeColors(islandBase.grassMeshes, nextTheme),
      resetCamera: () => {
        isResettingCam = true;
      },
      zoomBy: (factor: number) => {
        isResettingCam = false;
        const offset = camera.position.clone().sub(controls.target);
        offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, 12, 42));
        camera.position.copy(controls.target).add(offset);
        controls.update();
      },
      celebrate: triggerFireworks,
    };

    // Fast Plot Raycasting
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDown = { x: 0, y: 0 };
    let hoveredPlotId: string | null = null;
    let lastHoverMs = 0;

    const updateNdc = (cx: number, cy: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((cx - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((cy - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverMs < 55) return;
      lastHoverMs = now;
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(islandBase.hitProxies, false);
      if (hits.length > 0) {
        hoveredPlotId = (hits[0].object.userData.plotId as string) || null;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoveredPlotId = null;
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) > 6) return;
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(islandBase.hitProxies, false);
      if (hits.length > 0) {
        const pid = hits[0].object.userData.plotId as string | undefined;
        if (pid) {
          setSelectedPlotId(pid);
          setDockExpanded(true);
        }
      } else {
        setSelectedPlotId(null);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 740;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const lightingPresets: Record<
      TimeMode,
      { sky: THREE.Color; fogCol: THREE.Color; sunCol: THREE.Color; sunInt: number; hemiInt: number; glowInt: number }
    > = {
      day: {
        sky: new THREE.Color(0x87d4f2),
        fogCol: new THREE.Color(0x9ee0f6),
        sunCol: new THREE.Color(0xfff4d6),
        sunInt: 2.2,
        hemiInt: 1.05,
        glowInt: 0.35,
      },
      sunset: {
        sky: new THREE.Color(0xf6aa7a),
        fogCol: new THREE.Color(0xf8be92),
        sunCol: new THREE.Color(0xff9d56),
        sunInt: 2.0,
        hemiInt: 0.84,
        glowInt: 1.25,
      },
      evening: {
        sky: new THREE.Color(0x16314c),
        fogCol: new THREE.Color(0x1f4162),
        sunCol: new THREE.Color(0x8cb8ff),
        sunInt: 0.9,
        hemiInt: 0.58,
        glowInt: 2.1,
      },
    };

    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    };

    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      const t = clock.getElapsedTime();

      // Smooth Day / Sunset / Evening transitions
      const preset = lightingPresets[timeModeRef.current];
      const damp = 1 - Math.exp(-3.4 * dt);
      (scene.background as THREE.Color).lerp(preset.sky, damp);
      fog.color.lerp(preset.fogCol, damp);
      sunLight.color.lerp(preset.sunCol, damp);
      sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, preset.sunInt, damp);
      hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, preset.hemiInt, damp);
      for (let i = 0; i < animHandles.glowMats.length; i += 1) {
        animHandles.glowMats[i].emissiveIntensity = THREE.MathUtils.lerp(
          animHandles.glowMats[i].emissiveIntensity,
          preset.glowInt,
          damp
        );
      }

      if (isResettingCam) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _defaultCamPos.x, 5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _defaultCamPos.y, 5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _defaultCamPos.z, 5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _defaultTarget.x, 5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _defaultTarget.y, 5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _defaultTarget.z, 5, dt);
        if (camera.position.distanceTo(_defaultCamPos) < 0.12) {
          isResettingCam = false;
        }
      }
      controls.update();

      // Living water, clouds, birds & walking citizen avatar
      textures.oceanWater.offset.x = (t * 0.02) % 1;
      textures.waterfallFlow.offset.y = (t * 1.15) % 1;

      for (let i = 0; i < islandBase.clouds.length; i += 1) {
        const c = islandBase.clouds[i];
        c.group.position.x = c.baseX + Math.sin(t * c.speed + c.phase) * c.drift;
        c.group.position.y = c.baseY + Math.cos(t * c.speed * 0.8 + c.phase) * 0.22;
      }

      for (let i = 0; i < islandBase.birds.length; i += 1) {
        const b = islandBase.birds[i];
        const a = t * b.speed + b.phase;
        b.group.position.set(
          Math.cos(a) * b.radius,
          b.height + Math.sin(t * 1.8 + b.phase) * 0.35,
          Math.sin(a) * b.radius
        );
        b.group.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
        const flap = Math.sin(t * 8.5 + b.phase) * 0.55;
        b.wingL.rotation.z = flap;
        b.wingR.rotation.z = -flap;
      }

      // Citizen avatar strolling cheerfully around central courtyard
      const walkAngle = t * 0.42;
      const wx = Math.cos(walkAngle) * 3.1;
      const wz = -0.6 + Math.sin(walkAngle) * 2.8;
      islandBase.heroGroup.position.set(wx, 2.25 + Math.abs(Math.sin(t * 6.5)) * 0.08, wz);
      islandBase.heroGroup.rotation.y = Math.atan2(-Math.sin(walkAngle), Math.cos(walkAngle));
      const stride = Math.sin(t * 6.5) * 0.48;
      islandBase.heroLegL.rotation.x = stride;
      islandBase.heroLegR.rotation.x = -stride;
      islandBase.heroArmL.rotation.x = -stride * 0.7;
      islandBase.heroArmR.rotation.x = stride * 0.7;

      // Placed structures live animations
      for (let i = 0; i < animHandles.windRotors.length; i += 1) {
        animHandles.windRotors[i].rotation.z -= dt * 2.8;
      }
      for (let i = 0; i < animHandles.lighthouseBeams.length; i += 1) {
        animHandles.lighthouseBeams[i].rotation.y += dt * 1.25;
      }
      for (let i = 0; i < animHandles.fountainJets.length; i += 1) {
        animHandles.fountainJets[i].scale.y = 0.85 + Math.sin(t * 5.2 + i) * 0.18;
      }
      for (let i = 0; i < animHandles.swayGroups.length; i += 1) {
        animHandles.swayGroups[i].rotation.z = Math.sin(t * 1.6 + i) * 0.04;
      }
      for (let i = 0; i < animHandles.bobbingBoats.length; i += 1) {
        animHandles.bobbingBoats[i].position.y = 0.34 + Math.sin(t * 2.4 + i) * 0.07;
        animHandles.bobbingBoats[i].rotation.z = Math.sin(t * 1.9 + i) * 0.06;
      }

      // Highlight selected / hovered build plots
      islandBase.plotMeshes.forEach(({ ring }, pid) => {
        const isSel = selectedPlotIdRef.current === pid;
        const isHov = hoveredPlotId === pid;
        const hasBuilding = placementsRef.current.some((p) => p.plotId === pid);
        const mat = ring.material as THREE.MeshBasicMaterial;
        if (isSel) {
          mat.color.setHex(0xffb703);
          mat.opacity = 0.92;
          ring.scale.setScalar(1.06 + Math.sin(t * 4.5) * 0.04);
        } else if (isHov) {
          mat.color.setHex(0x34d399);
          mat.opacity = 0.78;
          ring.scale.setScalar(1.03);
        } else {
          mat.color.setHex(hasBuilding ? 0xfbd26b : 0xffffff);
          mat.opacity = hasBuilding ? 0.22 : 0.42;
          ring.scale.setScalar(1.0);
        }
      });

      // Update 3D fireworks bursts
      for (let f = fireworks.length - 1; f >= 0; f -= 1) {
        const fw = fireworks[f];
        fw.age += dt;
        if (fw.age >= fw.maxAge) {
          scene.remove(fw.points);
          fw.points.geometry.dispose();
          (fw.points.material as THREE.Material).dispose();
          fireworks.splice(f, 1);
          continue;
        }
        const pAttr = fw.points.geometry.getAttribute('position') as THREE.BufferAttribute;
        const pArr = pAttr.array as Float32Array;
        for (let k = 0; k < pArr.length / 3; k += 1) {
          const k3 = k * 3;
          fw.velocities[k3 + 1] -= 5.8 * dt;
          pArr[k3] += fw.velocities[k3] * dt;
          pArr[k3 + 1] += fw.velocities[k3 + 1] * dt;
          pArr[k3 + 2] += fw.velocities[k3 + 2] * dt;
        }
        pAttr.needsUpdate = true;
        (fw.points.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - fw.age / fw.maxAge);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('start', stopReset);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      sceneApiRef.current = null;
      disposeGroupMeshes(buildingsGroup);
      fireworks.forEach((fw) => {
        scene.remove(fw.points);
        fw.points.geometry.dispose();
        (fw.points.material as THREE.Material).dispose();
      });
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, []);

  const cycleTime = () => {
    setTimeMode((m) => (m === 'day' ? 'sunset' : m === 'sunset' ? 'evening' : 'day'));
  };

  const upgradeCost = selectedPlacement ? selectedPlacement.level * 50 : 50;

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-[#87D4F2]">
      {/* ISOLATED 3D PERSONAL ISLAND WEBGL CANVAS */}
      <div ref={mountRef} className="h-full w-full" />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0E4B53] p-6 text-center text-white">
          <div className="max-w-md rounded-3xl border-2 border-[#FBD26B] bg-[#145B65] p-6 shadow-2xl">
            <p className="font-display text-lg font-black text-[#FBD26B]">
              Trình duyệt chưa hỗ trợ WebGL 3D
            </p>
            <p className="mt-2 text-sm text-[#D7F0EE]">
              Hãy bật tăng tốc phần cứng trong trình duyệt để xây dựng hòn đảo 3D của riêng em.
            </p>
          </div>
        </div>
      )}

      {/* TOP-LEFT MINIMAL ISLAND IDENTITY & PROSPERITY BADGE */}
      <div className="absolute left-4 top-4 z-30 max-w-[360px] rounded-2xl border-2 border-[#E7C278] bg-[#FFF9EC] px-4 py-3 text-[#3B2614] shadow-[0_8px_24px_rgba(14,75,83,0.24)]">
        <div className="flex items-center justify-between gap-2">
          {editingName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (nameDraft.trim()) onRenameIsland(nameDraft.trim());
                setEditingName(false);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                maxLength={40}
                autoFocus
                className="w-44 rounded-lg border border-[#D4B475] bg-white px-2 py-1 text-sm font-extrabold text-[#123F3A] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#0F766E] px-2.5 py-1 text-xs font-extrabold text-white"
              >
                Lưu
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="truncate font-display text-base font-black text-[#6E3410]">
                {island.islandName}
              </h1>
              <button
                type="button"
                onClick={() => setEditingName(true)}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#8B6842] hover:bg-[#F3E5C3]"
                title="Đổi tên hòn đảo của em"
                aria-label="Đổi tên đảo"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-extrabold text-[#B45309] tabular-nums">
            <Coins className="h-3.5 w-3.5 text-[#E59D1C]" />
            {student.coins} Xu
          </span>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-[#6E5945] tabular-nums">
          <span className="text-[#0F766E]">
            Cấp Đảo {prosperity.level}: {prosperity.title}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {island.placements.length}/{ISLAND_PLOTS.length} ô đất
          </span>
          <span aria-hidden="true">·</span>
          <span>{prosperity.totalProsperity} điểm thịnh vượng</span>
        </div>

        {/* Biome Theme Swatches */}
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#EADBB9] pt-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A634C]">
            <Palette className="h-3.5 w-3.5 text-[#0F766E]" />
            Cảnh sắc:
          </span>
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'emerald', label: 'Ngọc Lục Bảo' },
                { id: 'sakura', label: 'Anh Đào' },
                { id: 'coastal', label: 'Biển Xanh' },
              ] as const
            ).map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => onChangeIslandTheme(th.id)}
                className={`rounded-lg px-2 py-1 text-[11px] font-extrabold whitespace-nowrap transition-colors ${
                  island.theme === th.id
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F3E9D2] text-[#5C442B] hover:bg-[#EAD8B4]'
                }`}
              >
                {th.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TOP-RIGHT COMPACT CONTROLS */}
      <div className="absolute right-4 top-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={cycleTime}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFCE] bg-white text-[#1E293B] shadow-md transition hover:scale-105"
          title="Đổi ánh sáng Ban ngày / Hoàng hôn / Buổi tối"
          aria-label="Đổi ánh sáng"
        >
          {timeMode === 'day' ? (
            <Sun className="h-5 w-5 text-[#E68A12]" />
          ) : timeMode === 'sunset' ? (
            <Sunset className="h-5 w-5 text-[#EA580C]" />
          ) : (
            <Moon className="h-5 w-5 text-[#2563EB]" />
          )}
        </button>
        <button
          type="button"
          onClick={() => sceneApiRef.current?.zoomBy(0.84)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFCE] bg-white text-[#0E4B53] shadow-md transition hover:scale-105"
          title="Phóng to"
          aria-label="Phóng to"
        >
          <ZoomIn className="h-4.5 w-4.5" />
        </button>
        <button
          type="button"
          onClick={() => sceneApiRef.current?.zoomBy(1.2)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFCE] bg-white text-[#0E4B53] shadow-md transition hover:scale-105"
          title="Thu nhỏ"
          aria-label="Thu nhỏ"
        >
          <ZoomOut className="h-4.5 w-4.5" />
        </button>
        <button
          type="button"
          onClick={() => sceneApiRef.current?.celebrate()}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFCE] bg-white text-[#E66A0F] shadow-md transition hover:scale-105"
          title="Bắn pháo hoa trên đảo của em"
          aria-label="Bắn pháo hoa"
        >
          <Sparkles className="h-4.5 w-4.5" />
        </button>
        <button
          type="button"
          onClick={() => sceneApiRef.current?.resetCamera()}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFCE] bg-white text-[#0E4B53] shadow-md transition hover:scale-105"
          title="Đưa góc nhìn về toàn cảnh đảo"
          aria-label="Toàn cảnh"
        >
          <RotateCcw className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* COLLAPSIBLE BOTTOM BUILD DOCK (Zero Viewport Occlusion) */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex flex-col items-center">
        {/* Collapse / Expand Toggle Handle */}
        <button
          type="button"
          onClick={() => setDockExpanded((v) => !v)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-xl rounded-b-lg border-2 border-[#E7C278] bg-[#FFF9EC] px-4 py-1.5 text-xs font-extrabold text-[#5C3415] shadow-md transition hover:bg-[#FFF2D4]"
        >
          <Hammer className="h-3.5 w-3.5 text-[#0F766E]" />
          <span>
            {dockExpanded
              ? 'Thu gọn Xưởng xây Đảo 3D'
              : 'Mở Xưởng xây Đảo 3D (Nhấn vào ô đất trên đảo để xây)'}
          </span>
          {dockExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </button>

        {dockExpanded && (
          <div className="pointer-events-auto w-full max-w-[940px] rounded-2xl border-2 border-[#E7C278] bg-[#FFF9EC] p-3.5 text-[#3B2614] shadow-[0_14px_36px_rgba(14,75,83,0.3)]">
            {/* Top Context Strip: Selected Plot Info & Actions OR Quick Instructions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EADBB9] pb-2.5">
              {selectedPlot ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-black text-[#0F766E]">
                    Ô đất: {selectedPlot.label}
                  </span>
                  <span className="text-xs font-semibold text-[#7A634C]">
                    {selectedBuildingDef
                      ? `Đang có: ${selectedBuildingDef.name} (Cấp ${selectedPlacement?.level || 1})`
                      : 'Ô đất trống · Chọn công trình bên dưới để xây ngay!'}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-[#6E3410]">
                    Nhấn trực tiếp vào một vòng tròn ô đất trên hòn đảo 3D để xây dựng hoặc nâng cấp công trình!
                  </span>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                {selectedPlot && selectedPlacement && (
                  <>
                    {selectedPlacement.level < 3 && (
                      <button
                        type="button"
                        disabled={student.coins < upgradeCost}
                        onClick={() => onUpgradeBuilding(selectedPlot.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0F766E] px-2.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#0D625B] disabled:opacity-45 whitespace-nowrap"
                      >
                        <ArrowUpCircle className="h-3.5 w-3.5" />
                        <span>Nâng Cấp {selectedPlacement.level + 1} ({upgradeCost} Xu)</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRotateBuilding(selectedPlot.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D8C59E] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#5C3415] hover:bg-[#FFF2D4] whitespace-nowrap"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      <span>Xoay</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBuilding(selectedPlot.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Cất kho</span>
                    </button>
                  </>
                )}

                {selectedPlot && (
                  <button
                    type="button"
                    onClick={() => setSelectedPlotId(null)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFE4CC] text-[#6E3410] hover:bg-[#E7D5AE]"
                    aria-label="Bỏ chọn ô đất"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenShop}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#F59E0B] px-2.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#D97706] whitespace-nowrap"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Cửa hàng</span>
                </button>
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 rounded-xl bg-[#F3E9D2] p-1">
                {(['Tất cả', 'Công trình', 'Cảnh quan', 'Biểu tượng'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold whitespace-nowrap transition-colors ${
                      categoryFilter === cat
                        ? 'bg-white text-[#0F766E] shadow-2xs'
                        : 'text-[#6E5945] hover:text-[#3B2614]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-semibold text-[#7A634C]">
                Kéo chuột để xoay 360° · Cuộn để phóng to/thu nhỏ
              </span>
            </div>

            {/* Horizontal Scrollable 3D Structure Build Strip */}
            <div className="mt-2.5 flex gap-2.5 overflow-x-auto pb-1">
              {filteredCatalog.map((b) => {
                const owned = b.priceCoins === 0 || student.ownedItemIds.includes(b.id);
                const canAfford = owned || student.coins >= b.priceCoins;
                const targetPlot =
                  selectedPlotId ||
                  ISLAND_PLOTS.find((p) => !island.placements.some((pl) => pl.plotId === p.id))?.id ||
                  ISLAND_PLOTS[0].id;

                return (
                  <button
                    key={b.id}
                    type="button"
                    disabled={!canAfford}
                    onClick={() => {
                      setSelectedPlotId(targetPlot);
                      onPlaceOrBuyBuilding(targetPlot, b.id);
                    }}
                    className={`group flex w-[158px] shrink-0 flex-col justify-between rounded-xl border p-2.5 text-left transition ${
                      canAfford
                        ? 'border-[#E6D5B3] bg-white hover:border-[#0F766E] hover:bg-[#F4FBF8] cursor-pointer'
                        : 'border-[#EAE2D2] bg-[#F7F3EA] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white font-display text-xs font-black shadow-xs"
                        style={{ backgroundColor: b.accentColor }}
                      >
                        3D
                      </span>
                      <span className="font-mono text-[11px] font-extrabold tabular-nums text-[#B45309]">
                        {owned ? 'Đã sở hữu' : `${b.priceCoins} Xu`}
                      </span>
                    </div>
                    <div className="mt-2">
                      <p className="truncate text-xs font-extrabold text-[#123F3A]">{b.name}</p>
                      <p className="mt-0.5 text-[10px] font-semibold text-[#6E5945] tabular-nums">
                        +{b.prosperity} Thịnh vượng · {selectedPlotId ? 'Đặt vào ô chọn' : 'Đặt ô trống'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
