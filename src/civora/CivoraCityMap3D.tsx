import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Coins,
  Compass,
  Eye,
  EyeOff,
  GraduationCap,
  Handshake,
  Heart,
  Landmark,
  Leaf,
  Lock,
  LogIn,
  Map as MapIcon,
  Moon,
  RotateCcw,
  Shield,
  Sparkles,
  Sun,
  Sunset,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ACADEMY_SUMMIT,
  buildCivoraCityWorld,
  BuiltCityWorld,
  DISTRICT_COORDS,
  getTerrainHeight,
  PLAZA_CENTER,
} from './city3d/cityBuilders';
import { createCityTextures } from './city3d/cityMaterials';
import { DistrictVisualTheme, getDistrictTheme } from './city3d/districtThemes';
import {
  buildLivingWorldExtras,
  BuiltLivingWorldExtras,
  FireworkBurst,
  spawnFireworkBurst,
  updateStudentAnimation,
} from './city3d/livingEffects';
import { CIVORA_BADGES } from './seedData';
import { LessonContent, Question, Realm, StudentProgressState } from './types';

type TimeOfDayMode = 'day' | 'sunset' | 'evening';

interface CivoraCityMap3DProps {
  realms: Realm[];
  lessons: LessonContent[];
  questions: Question[];
  student: StudentProgressState;
  selectedRealmId: string | null;
  justUnlockedRealmId?: string | null;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onOpenTeacherPortal?: () => void;
  onOpenLoginPortal?: () => void;
  onSelectRealm: (realmId: string | null) => void;
  onMoveCharacter: (realmId: string) => void;
  onEnterRealm: (realmId: string) => void;
  onClearJustUnlocked?: () => void;
}

// Pre-allocated scratch vectors for zero-GC animation loop
const _projVec = new THREE.Vector3();
const _guideDir = new THREE.Vector3();
const _camOffset = new THREE.Vector3(6.5, 21.0, 27.5);
const _defaultTarget = new THREE.Vector3(0.0, 3.2, 4.0);
const _defaultCamPos = new THREE.Vector3(0.0, 48.0, 78.0);
const _tmpColor = new THREE.Color();

// Crisp high-contrast jewel tones for realm waypoint beacons
const BEACON_STYLES: { bg: string; ring: string; badge: string }[] = [
  { bg: 'from-[#22A853] to-[#12733A]', ring: '#34D399', badge: '#14532D' },
  { bg: 'from-[#EC4899] to-[#BE185D]', ring: '#F472B6', badge: '#831843' },
  { bg: 'from-[#DC3A3A] to-[#991B1B]', ring: '#F87171', badge: '#7F1D1D' },
  { bg: 'from-[#E89F24] to-[#B45309]', ring: '#FBBF24', badge: '#78350F' },
  { bg: 'from-[#178F75] to-[#0F5E4D]', ring: '#2DD4BF', badge: '#115E59' },
  { bg: 'from-[#C84332] to-[#8C2318]', ring: '#FB923C', badge: '#7C2D12' },
  { bg: 'from-[#1F9D55] to-[#116434]', ring: '#4ADE80', badge: '#14532D' },
];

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

function renderMarkerGlyph(icon: DistrictVisualTheme['markerIcon']) {
  const cls = 'h-4 w-4 text-white';
  switch (icon) {
    case 'users':
      return <Users className={cls} />;
    case 'heart':
      return <Heart className={`${cls} fill-white`} />;
    case 'shield':
      return <Shield className={cls} />;
    case 'handshake':
      return <Handshake className={cls} />;
    case 'building':
      return <Building2 className={cls} />;
    case 'landmark':
      return <Landmark className={cls} />;
    case 'leaf':
      return <Leaf className={cls} />;
  }
}

export function CivoraCityMap3D({
  realms,
  lessons,
  questions,
  student,
  selectedRealmId,
  justUnlockedRealmId,
  soundEnabled = true,
  onToggleSound,
  onOpenTeacherPortal,
  onOpenLoginPortal,
  onSelectRealm,
  onMoveCharacter,
  onEnterRealm,
  onClearJustUnlocked,
}: CivoraCityMap3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const academyLabelRef = useRef<HTMLButtonElement | null>(null);

  const [hoveredRealmId, setHoveredRealmId] = useState<string | null>(null);
  const [hoveredAcademy, setHoveredAcademy] = useState(false);
  const [enteringRealmId, setEnteringRealmId] = useState<string | null>(null);
  const [showAcademyPopup, setShowAcademyPopup] = useState(false);
  const [showDirectory, setShowDirectory] = useState(false);
  const [showMarkers, setShowMarkers] = useState(true);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDayMode>('day');
  const [webglError, setWebglError] = useState(false);
  const enterTimerRef = useRef<number | null>(null);

  // Mutable refs read inside Three.js animation loop without rebuilding WebGL scene
  const selectedIdRef = useRef<string | null>(selectedRealmId);
  const hoveredIdRef = useRef<string | null>(hoveredRealmId);
  const unlockedIdsRef = useRef<Set<string>>(new Set(student.unlockedRealmIds));
  const conqueredIdsRef = useRef<Set<string>>(new Set(student.completedGateRealmIds));
  const currentRealmIdRef = useRef<string>(student.currentMapRealmId);
  const justUnlockedRef = useRef<string | null>(justUnlockedRealmId ?? null);
  const timeOfDayRef = useRef<TimeOfDayMode>(timeOfDay);

  const onSelectRef = useRef(onSelectRealm);
  const onMoveRef = useRef(onMoveCharacter);
  const onClearUnlockRef = useRef(onClearJustUnlocked);

  const cameraApiRef = useRef<{
    focusDistrict: (realmId: string) => void;
    zoomIntoDistrict: (realmId: string) => void;
    focusAcademy: () => void;
    resetOverview: () => void;
    zoomBy: (factor: number) => void;
    launchFireworks: (worldPos?: THREE.Vector3) => void;
  } | null>(null);

  const sortedRealms = useMemo(() => [...realms].sort((a, b) => a.order - b.order), [realms]);
  const realmKey = useMemo(() => sortedRealms.map((r) => `${r.id}:${r.order}`).join('|'), [sortedRealms]);

  useEffect(() => {
    selectedIdRef.current = selectedRealmId;
    if (selectedRealmId) {
      setShowAcademyPopup(false);
      cameraApiRef.current?.focusDistrict(selectedRealmId);
    }
  }, [selectedRealmId]);

  useEffect(() => {
    hoveredIdRef.current = hoveredRealmId;
  }, [hoveredRealmId]);

  useEffect(() => {
    unlockedIdsRef.current = new Set(student.unlockedRealmIds);
    conqueredIdsRef.current = new Set(student.completedGateRealmIds);
    currentRealmIdRef.current = student.currentMapRealmId;
  }, [student.unlockedRealmIds, student.completedGateRealmIds, student.currentMapRealmId]);

  useEffect(() => {
    timeOfDayRef.current = timeOfDay;
  }, [timeOfDay]);

  useEffect(() => {
    justUnlockedRef.current = justUnlockedRealmId ?? null;
    if (justUnlockedRealmId) {
      const idx = sortedRealms.findIndex((r) => r.id === justUnlockedRealmId);
      const targetPos =
        idx >= 0
          ? DISTRICT_COORDS[idx % DISTRICT_COORDS.length].position
              .clone()
              .add(new THREE.Vector3(0, 9.5, 0))
          : undefined;
      cameraApiRef.current?.focusDistrict(justUnlockedRealmId);
      cameraApiRef.current?.launchFireworks(targetPos);
      const timer = window.setTimeout(() => {
        onClearUnlockRef.current?.();
      }, 4500);
      return () => window.clearTimeout(timer);
    }
  }, [justUnlockedRealmId, sortedRealms]);

  useEffect(() => {
    onSelectRef.current = onSelectRealm;
    onMoveRef.current = onMoveCharacter;
    onClearUnlockRef.current = onClearJustUnlocked;
  }, [onSelectRealm, onMoveCharacter, onClearJustUnlocked]);

  // MOUNT REAL-TIME LIVING 3D FANTASY ADVENTURE WORLD (Three.js WebGL)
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
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color(0x63b8e8);
    scene.background = skyColor.clone();
    const fog = new THREE.FogExp2(0xb7e4f7, 0.0028);
    scene.fog = fog;

    // PBR Environment Reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Wide Cinematic Fantasy Adventure Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.8, 520);
    camera.position.copy(_defaultCamPos);

    // 3-Point Atmospheric Outdoor Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xe0f6ff, 0x2c6e49, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff2d2, 2.3);
    sunLight.position.set(48, 66, 38);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.left = -68;
      sunLight.shadow.camera.right = 68;
      sunLight.shadow.camera.top = 64;
      sunLight.shadow.camera.bottom = -64;
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 210;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.03;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x68c9f0, 0.68);
    rimLight.position.set(-54, 34, -46);
    scene.add(rimLight);

    const plazaWarmLight = new THREE.PointLight(0xffb84d, 0, 48, 1.4);
    plazaWarmLight.position.set(PLAZA_CENTER.x, PLAZA_CENTER.y + 7.5, PLAZA_CENTER.z);
    scene.add(plazaWarmLight);

    const maxAniso = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
    const textures = createCityTextures(maxAniso);

    // Build Complete Sculpted 3D Adventure Island + Living World Extras
    const world: BuiltCityWorld = buildCivoraCityWorld(
      sortedRealms.map((r) => ({ id: r.id, order: r.order })),
      textures,
      isSoftwareGl
    );
    scene.add(world.root);

    const living: BuiltLivingWorldExtras = buildLivingWorldExtras(
      sortedRealms.map((r) => ({ id: r.id, order: r.order })),
      DISTRICT_COORDS,
      PLAZA_CENTER
    );
    scene.add(living.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth Pan / Orbit / Zoom Controls tailored for the ~110x95 Island
    const controls = new MapControls(camera, renderer.domElement);
    controls.target.copy(_defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;
    controls.minDistance = 20;
    controls.maxDistance = 132;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.panSpeed = 0.95;
    controls.rotateSpeed = 0.62;
    controls.update();

    const desiredTarget = _defaultTarget.clone();
    const desiredCamPos = _defaultCamPos.clone();
    let isScriptedCamera = false;

    const cancelScriptedCamera = () => {
      isScriptedCamera = false;
    };
    controls.addEventListener('start', cancelScriptedCamera);

    // Hero Explorer terrain-hugging destination
    const guideTargetPos = living.heroExplorer.group.position.clone();
    let celebrationTimer = 0;

    const fireworks: FireworkBurst[] = [];
    const fireworkColors = [0xffd166, 0xef476f, 0x06d6a0, 0x38bdf8, 0xfb923c];

    const launchFireworksAt = (origin?: THREE.Vector3) => {
      const center =
        origin ?? new THREE.Vector3(PLAZA_CENTER.x, PLAZA_CENTER.y + 11.5, PLAZA_CENTER.z);
      for (let i = 0; i < 4; i += 1) {
        const offset = new THREE.Vector3(
          (i - 1.5) * 4.2,
          (i % 2) * 3.0,
          ((i % 3) - 1) * 3.2
        );
        fireworks.push(
          spawnFireworkBurst(
            scene,
            center.clone().add(offset),
            fireworkColors[i % fireworkColors.length]
          )
        );
      }
      celebrationTimer = 2.6;
    };

    const setGuideDestinationForRealm = (realmId: string) => {
      const dist = world.districts.find((d) => d.realmId === realmId);
      if (!dist) return;
      const toPlaza = new THREE.Vector3()
        .subVectors(PLAZA_CENTER, dist.position)
        .setY(0)
        .normalize();
      const gx = dist.position.x + toPlaza.x * 8.2;
      const gz = dist.position.z + toPlaza.z * 8.2;
      guideTargetPos.set(gx, Math.max(0.6, getTerrainHeight(gx, gz)) + 0.08, gz);
    };

    if (currentRealmIdRef.current) {
      setGuideDestinationForRealm(currentRealmIdRef.current);
      living.heroExplorer.group.position.copy(guideTargetPos);
    }

    cameraApiRef.current = {
      focusDistrict: (realmId: string) => {
        const dist = world.districts.find((d) => d.realmId === realmId);
        if (!dist) return;
        desiredTarget.set(dist.position.x, dist.position.y + 2.8, dist.position.z);
        desiredCamPos.copy(desiredTarget).add(_camOffset);
        isScriptedCamera = true;
        if (unlockedIdsRef.current.has(realmId)) {
          setGuideDestinationForRealm(realmId);
        }
      },
      zoomIntoDistrict: (realmId: string) => {
        const dist = world.districts.find((d) => d.realmId === realmId);
        if (!dist) return;
        desiredTarget.set(dist.position.x, dist.position.y + 3.2, dist.position.z);
        desiredCamPos.set(dist.position.x + 2.6, dist.position.y + 11.5, dist.position.z + 15.5);
        isScriptedCamera = true;
        if (unlockedIdsRef.current.has(realmId)) {
          setGuideDestinationForRealm(realmId);
        }
      },
      focusAcademy: () => {
        desiredTarget.set(ACADEMY_SUMMIT.x, ACADEMY_SUMMIT.y + 3.0, ACADEMY_SUMMIT.z);
        desiredCamPos.set(
          ACADEMY_SUMMIT.x + 5.5,
          ACADEMY_SUMMIT.y + 18.0,
          ACADEMY_SUMMIT.z + 28.0
        );
        isScriptedCamera = true;
      },
      resetOverview: () => {
        desiredTarget.copy(_defaultTarget);
        desiredCamPos.copy(_defaultCamPos);
        isScriptedCamera = true;
      },
      zoomBy: (factor: number) => {
        isScriptedCamera = false;
        const offset = camera.position.clone().sub(controls.target);
        const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 20, 132);
        offset.setLength(nextLen);
        camera.position.copy(controls.target).add(offset);
        controls.update();
      },
      launchFireworks: launchFireworksAt,
    };

    // Raycasting against the 7 monuments + Alpine Academy
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const allHitTargets: THREE.Object3D[] = [...world.hitProxies, world.academyHitProxy];
    let pointerDownPos = { x: 0, y: 0 };
    let lastRaycastMs = 0;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycastMs < 55) return;
      lastRaycastMs = now;
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(allHitTargets, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        if (hitObj === world.academyHitProxy) {
          renderer.domElement.style.cursor = 'pointer';
          setHoveredRealmId(null);
          setHoveredAcademy(true);
        } else {
          const rid = hitObj.userData.realmId as string | undefined;
          renderer.domElement.style.cursor = rid ? 'pointer' : 'grab';
          setHoveredRealmId(rid ?? null);
          setHoveredAcademy(false);
        }
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredRealmId(null);
        setHoveredAcademy(false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const distMoved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (distMoved > 6) return;

      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(allHitTargets, false);

      if (hits.length > 0) {
        const hitObj = hits[0].object;
        if (hitObj === world.academyHitProxy) {
          onSelectRef.current(null);
          setShowDirectory(false);
          setShowAcademyPopup(true);
          cameraApiRef.current?.focusAcademy();
          return;
        }
        const rid = hitObj.userData.realmId as string | undefined;
        if (rid) {
          setShowAcademyPopup(false);
          setShowDirectory(false);
          onSelectRef.current(rid);
          if (unlockedIdsRef.current.has(rid)) {
            onMoveRef.current(rid);
            setGuideDestinationForRealm(rid);
          }
          cameraApiRef.current?.focusDistrict(rid);
        }
      } else {
        setShowAcademyPopup(false);
        setShowDirectory(false);
        if (selectedIdRef.current) onSelectRef.current(null);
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
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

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

    // Rich Sky Dome + Atmospheric Lighting Palettes
    const lightingPresets: Record<
      TimeOfDayMode,
      {
        skyZenith: THREE.Color;
        skyMid: THREE.Color;
        skyHorizon: THREE.Color;
        sunDir: THREE.Vector3;
        fogCol: THREE.Color;
        sunCol: THREE.Color;
        sunInt: number;
        hemiSky: THREE.Color;
        hemiInt: number;
        lanternEmissive: number;
        haloOpacity: number;
        plazaLightInt: number;
        fireflyOpacity: number;
      }
    > = {
      day: {
        skyZenith: new THREE.Color(0x2171c2),
        skyMid: new THREE.Color(0x63b8e8),
        skyHorizon: new THREE.Color(0xdcf3fa),
        sunDir: new THREE.Vector3(0.45, 0.58, 0.35),
        fogCol: new THREE.Color(0xbce7f7),
        sunCol: new THREE.Color(0xfff2d2),
        sunInt: 2.3,
        hemiSky: new THREE.Color(0xe0f6ff),
        hemiInt: 1.05,
        lanternEmissive: 0.3,
        haloOpacity: 0.12,
        plazaLightInt: 0,
        fireflyOpacity: 0.48,
      },
      sunset: {
        skyZenith: new THREE.Color(0x3a4a8c),
        skyMid: new THREE.Color(0xd96b59),
        skyHorizon: new THREE.Color(0xffc77d),
        sunDir: new THREE.Vector3(0.82, 0.18, -0.3),
        fogCol: new THREE.Color(0xf2b184),
        sunCol: new THREE.Color(0xff964f),
        sunInt: 2.1,
        hemiSky: new THREE.Color(0xffcba0),
        hemiInt: 0.85,
        lanternEmissive: 1.65,
        haloOpacity: 0.38,
        plazaLightInt: 4.5,
        fireflyOpacity: 0.86,
      },
      evening: {
        skyZenith: new THREE.Color(0x091628),
        skyMid: new THREE.Color(0x132b47),
        skyHorizon: new THREE.Color(0x244666),
        sunDir: new THREE.Vector3(-0.35, 0.45, -0.7),
        fogCol: new THREE.Color(0x16314c),
        sunCol: new THREE.Color(0x8bb8ff),
        sunInt: 0.95,
        hemiSky: new THREE.Color(0x4a7bb0),
        hemiInt: 0.62,
        lanternEmissive: 2.6,
        haloOpacity: 0.58,
        plazaLightInt: 8.5,
        fireflyOpacity: 0.98,
      },
    };

    const clock = new THREE.Clock();
    const oceanPosAttr = world.terrain.oceanMesh.geometry.attributes.position as THREE.BufferAttribute;
    const oceanBaseY = world.terrain.oceanBaseY;
    const petalPosAttr = world.foliage.petalParticles.geometry.attributes
      .position as THREE.BufferAttribute;
    const petalBase = world.foliage.petalBase;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      const t = clock.getElapsedTime();

      // 1. Sky Dome + Atmospheric Lighting Transition
      const preset = lightingPresets[timeOfDayRef.current];
      const dampAmt = 1 - Math.exp(-3.2 * dt);
      world.terrain.skyDome.setPalette(
        preset.skyZenith,
        preset.skyMid,
        preset.skyHorizon,
        preset.sunDir
      );
      (scene.background as THREE.Color).lerp(preset.skyMid, dampAmt);
      fog.color.lerp(preset.fogCol, dampAmt);
      sunLight.color.lerp(preset.sunCol, dampAmt);
      sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, preset.sunInt, dampAmt);
      hemiLight.color.lerp(preset.hemiSky, dampAmt);
      hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, preset.hemiInt, dampAmt);
      plazaWarmLight.intensity = THREE.MathUtils.lerp(
        plazaWarmLight.intensity,
        preset.plazaLightInt,
        dampAmt
      );
      (living.fireflyPoints.material as THREE.PointsMaterial).opacity = THREE.MathUtils.lerp(
        (living.fireflyPoints.material as THREE.PointsMaterial).opacity,
        preset.fireflyOpacity,
        dampAmt
      );

      for (let i = 0; i < living.lanterns.length; i += 1) {
        const l = living.lanterns[i];
        const flicker = 1 + Math.sin(t * 4.5 + i * 1.7) * 0.08;
        l.bulbMat.emissiveIntensity = THREE.MathUtils.lerp(
          l.bulbMat.emissiveIntensity,
          preset.lanternEmissive * flicker,
          dampAmt
        );
        const hMat = l.haloMesh.material as THREE.MeshBasicMaterial;
        hMat.opacity = THREE.MathUtils.lerp(hMat.opacity, preset.haloOpacity * flicker, dampAmt);
      }

      // 2. Smooth Damped Camera Fly-To
      if (isScriptedCamera) {
        controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, 5.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, 5.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, 5.0, dt);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, 4.4, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, 4.4, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, 4.4, dt);

        if (
          controls.target.distanceTo(desiredTarget) < 0.12 &&
          camera.position.distanceTo(desiredCamPos) < 0.2
        ) {
          isScriptedCamera = false;
        }
      }
      controls.update();

      // 3. Ocean Waves + Cascading Waterfalls UV Scroll
      textures.oceanWater.offset.x = (t * 0.018) % 1;
      textures.oceanWater.offset.y = Math.sin(t * 0.35) * 0.014;
      textures.waterfallFlow.offset.y = (t * 1.15) % 1;

      if (!isSoftwareGl) {
        for (let i = 0; i < oceanPosAttr.count; i += 1) {
          const ox = oceanPosAttr.getX(i);
          const oz = oceanPosAttr.getZ(i);
          const wave =
            Math.sin(ox * 0.08 + t * 1.4) * 0.18 + Math.cos(oz * 0.09 + t * 1.1) * 0.14;
          oceanPosAttr.setY(i, oceanBaseY[i] + wave);
        }
        oceanPosAttr.needsUpdate = true;
      }

      // 4. Animated Monument Details (Globe, Fountain, Academy Crown, Clock, Crystals, Banners)
      world.plazaGlobe.rotation.y = t * 0.45;
      world.plazaGlobe.position.y = 3.25 + Math.sin(t * 2.0) * 0.18;
      world.fountainJet.scale.y = 0.88 + Math.sin(t * 5.6) * 0.18;
      world.academyCrown.rotation.y = -t * 0.55;
      world.academyCrown.position.y = 9.4 + Math.sin(t * 2.3) * 0.22;

      if (world.truthCrystal) {
        world.truthCrystal.rotation.y = t * 0.9;
        world.truthCrystal.position.y = 13.0 + Math.sin(t * 2.2) * 0.28;
      }
      if (world.mysteryCrystal) {
        world.mysteryCrystal.rotation.y = -t * 0.85;
        world.mysteryCrystal.position.y = 2.35 + Math.sin(t * 1.9) * 0.22;
      }
      for (let i = 0; i < world.clockHands.length; i += 1) {
        world.clockHands[i].rotation.z = -t * 0.45;
      }
      for (let i = 0; i < world.banners.length; i += 1) {
        world.banners[i].rotation.y = Math.sin(t * 3.4 + i * 1.1) * 0.18;
      }

      // 5. Wind Turbines & Lighthouse Rotating Beam
      for (let i = 0; i < world.windRotors.length; i += 1) {
        world.windRotors[i].rotation.z -= dt * (2.6 + i * 0.25);
      }
      world.lighthouseBeam.rotation.y += dt * 1.1;

      // 6. Hot Air Balloon Gentle Float & Sway
      world.hotAirBalloon.position.y = 22.5 + Math.sin(t * 0.65) * 1.1;
      world.hotAirBalloon.rotation.y = Math.sin(t * 0.32) * 0.22;
      world.hotAirBalloon.rotation.z = Math.sin(t * 0.5) * 0.04;

      // 7. Swaying Forest Canopies, Wildflowers & Drifting Sakura Petals
      world.treeCrownGroup.rotation.z = Math.sin(t * 1.1) * 0.008;
      world.treeCrownGroup.rotation.x = Math.cos(t * 0.85) * 0.006;

      const pArr = petalPosAttr.array as Float32Array;
      for (let i = 0; i < pArr.length / 3; i += 1) {
        const i3 = i * 3;
        const cycle = (t * 0.55 + i * 0.21) % 1;
        pArr[i3] = petalBase[i3] + Math.sin(t * 0.9 + i) * 1.8;
        pArr[i3 + 1] = petalBase[i3 + 1] - cycle * 4.5 + 2.2;
        pArr[i3 + 2] = petalBase[i3 + 2] + Math.cos(t * 0.75 + i) * 1.6;
      }
      petalPosAttr.needsUpdate = true;

      for (let i = 0; i < living.flowerClusters.length; i += 1) {
        const fc = living.flowerClusters[i];
        fc.group.rotation.z = Math.sin(t * 2.2 + fc.phase) * 0.09;
        fc.group.rotation.x = Math.cos(t * 1.8 + fc.phase) * 0.06;
      }

      // 8. Sailboats, Drifting Clouds, Soaring Birds & Butterflies
      for (let i = 0; i < world.boats.length; i += 1) {
        const b = world.boats[i];
        const a = t * b.speed + b.phase;
        const bx = b.centerX + Math.cos(a) * b.radiusX;
        const bz = b.centerZ + Math.sin(a) * b.radiusZ;
        const dx = -Math.sin(a) * b.radiusX * Math.sign(b.speed);
        const dz = Math.cos(a) * b.radiusZ * Math.sign(b.speed);
        b.group.position.set(bx, b.baseY + Math.sin(t * 2.0 + b.phase) * 0.12, bz);
        b.group.rotation.y = Math.atan2(dx, dz);
        b.group.rotation.z = Math.sin(t * 1.9 + b.phase) * 0.06;
      }

      for (let i = 0; i < world.clouds.length; i += 1) {
        const c = world.clouds[i];
        c.group.position.x = c.baseX + Math.sin(t * c.speed + c.phase) * c.driftRange;
        c.group.position.y = c.baseY + Math.cos(t * c.speed * 0.75 + c.phase) * 0.45;
      }

      for (let i = 0; i < world.birds.length; i += 1) {
        const bird = world.birds[i];
        const a = t * bird.speed + bird.phase;
        const nx = bird.centerX + Math.cos(a) * bird.radius;
        const nz = bird.centerZ + Math.sin(a) * bird.radius;
        bird.group.position.set(nx, bird.height + Math.sin(t * 1.4 + bird.phase) * 0.65, nz);
        bird.group.rotation.y = Math.atan2(
          -Math.sin(a) * Math.sign(bird.speed),
          Math.cos(a) * Math.sign(bird.speed)
        );
        const flap = Math.sin(t * 8.2 + bird.phase) * 0.55;
        bird.wingL.rotation.z = flap;
        bird.wingR.rotation.z = -flap;
      }

      for (let i = 0; i < living.butterflies.length; i += 1) {
        const bf = living.butterflies[i];
        const a = t * bf.speed + bf.phase;
        const nx = bf.center.x + Math.sin(a) * bf.radiusX;
        const nz = bf.center.z + Math.sin(a * 2) * bf.radiusZ * 0.65;
        const ny = bf.baseY + Math.sin(t * 3.1 + bf.phase) * 0.45;
        const dx = Math.cos(a) * bf.radiusX;
        const dz = Math.cos(a * 2) * 2 * bf.radiusZ * 0.65;
        bf.group.position.set(nx, ny, nz);
        bf.group.rotation.y = Math.atan2(dx, dz);
        const flap = Math.sin(t * 16 + bf.phase) * 0.72;
        bf.wingL.rotation.z = flap;
        bf.wingR.rotation.z = -flap;
      }

      // 9. Articulated 3D Students & Terrain-Conforming Hero Explorer
      for (let i = 0; i < living.students.length; i += 1) {
        updateStudentAnimation(living.students[i], t);
      }

      _guideDir.set(
        guideTargetPos.x - living.heroExplorer.group.position.x,
        0,
        guideTargetPos.z - living.heroExplorer.group.position.z
      );
      const distToTarget = _guideDir.length();
      if (distToTarget > 0.22) {
        const step = Math.min(distToTarget, dt * 13.5);
        _guideDir.normalize();
        const nx = living.heroExplorer.group.position.x + _guideDir.x * step;
        const nz = living.heroExplorer.group.position.z + _guideDir.z * step;
        const groundY = Math.max(0.55, getTerrainHeight(nx, nz));
        living.heroExplorer.group.position.set(
          nx,
          groundY + 0.08 + Math.abs(Math.sin(t * 13.0)) * 0.28,
          nz
        );
        living.heroExplorer.group.rotation.y = Math.atan2(_guideDir.x, _guideDir.z);
        const stride = Math.sin(t * 13.0) * 0.68;
        living.heroExplorer.legL.rotation.x = stride;
        living.heroExplorer.legR.rotation.x = -stride;
        living.heroExplorer.armL.rotation.x = -stride * 0.8;
        living.heroExplorer.armR.rotation.x = stride * 0.8;
        living.heroExplorer.armR.rotation.z = 0;
        living.heroExplorer.torso.rotation.x = 0.14;
      } else if (celebrationTimer > 0) {
        celebrationTimer = Math.max(0, celebrationTimer - dt);
        living.heroExplorer.basePos.copy(guideTargetPos);
        updateStudentAnimation(living.heroExplorer, t, 'celebrate');
      } else {
        living.heroExplorer.basePos.copy(guideTargetPos);
        updateStudentAnimation(living.heroExplorer, t, 'wave');
      }
      living.guideHalo.rotation.z = t * 1.4;

      // 10. Waterfall Mist & Floating Fireflies
      const mistAttr = living.mistSystem.points.geometry.getAttribute('position') as THREE.BufferAttribute;
      const mistArr = mistAttr.array as Float32Array;
      for (let i = 0; i < mistArr.length / 3; i += 1) {
        const i3 = i * 3;
        mistArr[i3] += living.mistSystem.velocities[i3] * dt;
        mistArr[i3 + 1] += living.mistSystem.velocities[i3 + 1] * dt;
        mistArr[i3 + 2] += living.mistSystem.velocities[i3 + 2] * dt;
        if (mistArr[i3 + 1] - living.mistSystem.origins[i3 + 1] > living.mistSystem.maxRise[i]) {
          mistArr[i3] = living.mistSystem.origins[i3];
          mistArr[i3 + 1] = living.mistSystem.origins[i3 + 1];
          mistArr[i3 + 2] = living.mistSystem.origins[i3 + 2];
        }
      }
      mistAttr.needsUpdate = true;

      const ffAttr = living.fireflyPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const ffArr = ffAttr.array as Float32Array;
      for (let i = 0; i < ffArr.length / 3; i += 1) {
        const i3 = i * 3;
        ffArr[i3] = living.fireflyBasePositions[i3] + Math.sin(t * 0.55 + i) * 1.2;
        ffArr[i3 + 1] = living.fireflyBasePositions[i3 + 1] + Math.cos(t * 0.85 + i * 1.3) * 0.75;
        ffArr[i3 + 2] = living.fireflyBasePositions[i3 + 2] + Math.sin(t * 0.65 + i * 0.8) * 1.2;
      }
      ffAttr.needsUpdate = true;

      // 11. 3D Fireworks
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
          fw.velocities[k3 + 1] -= 6.2 * dt;
          pArr[k3] += fw.velocities[k3] * dt;
          pArr[k3 + 1] += fw.velocities[k3 + 1] * dt;
          pArr[k3 + 2] += fw.velocities[k3 + 2] * dt;
        }
        pAttr.needsUpdate = true;
        (fw.points.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - fw.age / fw.maxAge);
      }

      // 12. Monument Highlighting, Unlock Gates & Minimal Projected Waypoint Positions
      const w = renderer.domElement.clientWidth;
      const h = renderer.domElement.clientHeight;

      for (let i = 0; i < world.districts.length; i += 1) {
        const dist = world.districts[i];
        const isSel = selectedIdRef.current === dist.realmId;
        const isHov = hoveredIdRef.current === dist.realmId;
        const isJustUnl = justUnlockedRef.current === dist.realmId;
        const isUnlocked = unlockedIdsRef.current.has(dist.realmId);
        const isConquered = conqueredIdsRef.current.has(dist.realmId);

        const targetScale = isSel ? 1.06 : isHov ? 1.035 : 1.0;
        const curSc = THREE.MathUtils.damp(dist.buildingGroup.scale.x, targetScale, 8, dt);
        dist.buildingGroup.scale.setScalar(curSc);

        const ringMat = dist.ringMesh.material as THREE.MeshBasicMaterial;
        ringMat.opacity = isSel || isJustUnl ? 0.92 : isHov ? 0.72 : isUnlocked ? 0.24 : 0.1;
        const ringPulse = isSel || isJustUnl ? 1.05 + Math.sin(t * 4.2) * 0.05 : 1.0;
        dist.ringMesh.scale.setScalar(ringPulse);
        _tmpColor.setHex(isConquered ? 0x22c55e : isSel || isJustUnl ? 0xfbd26b : dist.accentHex);
        ringMat.color.lerp(_tmpColor, 0.2);

        const gate = living.unlockGates[dist.realmId];
        if (gate) {
          const targetOpen = isUnlocked ? 1 : 0;
          gate.openProgress = THREE.MathUtils.damp(gate.openProgress, targetOpen, 3.5, dt);
          gate.leftDoor.rotation.y = -gate.openProgress * 1.45;
          gate.rightDoor.rotation.y = gate.openProgress * 1.45;
          const beamMat = gate.beamMesh.material as THREE.MeshBasicMaterial;
          const targetBeamOpacity = isJustUnl ? 0.36 + Math.sin(t * 6) * 0.12 : 0;
          beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, targetBeamOpacity, 4, dt);
          gate.beamMesh.rotation.y = t * 1.2;
        }

        dist.beaconGroup.rotation.y = t * 1.3 + i;
        dist.beaconGroup.position.y = dist.labelOffsetY - 1.4 + Math.sin(t * 2.4 + i) * 0.28;
        dist.beaconGroup.visible = isUnlocked;

        _projVec.set(dist.position.x, dist.position.y + dist.labelOffsetY, dist.position.z);
        _projVec.project(camera);
        const sx = (_projVec.x * 0.5 + 0.5) * w;
        const sy = (-_projVec.y * 0.5 + 0.5) * h;
        const inFront = _projVec.z < 1 && sx > -80 && sx < w + 80 && sy > -60 && sy < h + 60;

        const labelEl = labelRefs.current[dist.realmId];
        if (labelEl) {
          if (inFront) {
            labelEl.style.opacity = '1';
            labelEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
          } else {
            labelEl.style.opacity = '0';
          }
        }
      }

      if (academyLabelRef.current) {
        _projVec.set(ACADEMY_SUMMIT.x, ACADEMY_SUMMIT.y + 10.6, ACADEMY_SUMMIT.z);
        _projVec.project(camera);
        const ax = (_projVec.x * 0.5 + 0.5) * w;
        const ay = (-_projVec.y * 0.5 + 0.5) * h;
        academyLabelRef.current.style.opacity = _projVec.z < 1 ? '1' : '0';
        academyLabelRef.current.style.transform = `translate3d(${ax}px, ${ay}px, 0) translate(-50%, -100%)`;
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
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelScriptedCamera);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      cameraApiRef.current = null;
      fireworks.forEach((fw) => {
        scene.remove(fw.points);
        fw.points.geometry.dispose();
        (fw.points.material as THREE.Material).dispose();
      });
      living.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, [realmKey]);

  const selectedRealm = useMemo(
    () => sortedRealms.find((r) => r.id === selectedRealmId) || null,
    [sortedRealms, selectedRealmId]
  );

  const selectedRealmIdx = selectedRealm
    ? sortedRealms.findIndex((r) => r.id === selectedRealm.id)
    : -1;

  const selectedMetrics = useMemo(() => {
    if (!selectedRealm) return null;
    const realmLessons = lessons.filter((l) => l.realmId === selectedRealm.id);
    const realmQuestions = questions.filter((q) => q.realmId === selectedRealm.id);
    const completedLessonsCount = realmLessons.filter((l) =>
      student.completedLessonIds.includes(l.id)
    ).length;
    const unlocked = student.unlockedRealmIds.includes(selectedRealm.id);
    const conquered = student.completedGateRealmIds.includes(selectedRealm.id);
    const practicalDone = Boolean(student.completedPracticalRealmIds?.includes(selectedRealm.id));
    const badge = CIVORA_BADGES.find((b) => b.id === selectedRealm.badgeId);
    const prevRealm = selectedRealmIdx > 0 ? sortedRealms[selectedRealmIdx - 1] : null;
    return {
      realmLessons,
      realmQuestions,
      completedLessonsCount,
      unlocked,
      conquered,
      practicalDone,
      badge,
      prevRealm,
    };
  }, [selectedRealm, selectedRealmIdx, sortedRealms, lessons, questions, student]);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current) window.clearTimeout(enterTimerRef.current);
    };
  }, []);

  const handleZoomAndEnterRealm = (realmId: string) => {
    if (enteringRealmId) return;
    setEnteringRealmId(realmId);
    cameraApiRef.current?.zoomIntoDistrict(realmId);
    enterTimerRef.current = window.setTimeout(() => {
      setEnteringRealmId(null);
      onEnterRealm(realmId);
    }, 420);
  };

  const cycleTimeOfDay = () => {
    setTimeOfDay((prev) => (prev === 'day' ? 'sunset' : prev === 'sunset' ? 'evening' : 'day'));
  };

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-[#5BB1E3]">
      {/* FULL-BLEED THREE.JS 3D FANTASY ADVENTURE CANVAS */}
      <div ref={mountRef} className="h-full w-full" />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B3C42] p-6 text-center text-white">
          <div className="max-w-md rounded-2xl border border-[#E5B857] bg-[#114F57] p-6 shadow-2xl">
            <p className="font-display text-lg font-black text-[#FBD26B]">
              Trình duyệt chưa bật WebGL 3D
            </p>
            <p className="mt-2 text-sm text-[#D7F0EE]">
              Hãy bật tăng tốc phần cứng trong trình duyệt để khám phá hòn đảo CIVORA 3D.
            </p>
          </div>
        </div>
      )}

      {/* SUBTLE WAYPOINT BEACONS — LANDMARK NAMES APPEAR ONLY ON HOVER OR SELECTION! */}
      {showMarkers && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* HỌC VIỆN CÔNG DÂN (Icon-only until hovered or active) */}
          <button
            ref={academyLabelRef}
            type="button"
            onClick={() => {
              onSelectRealm(null);
              setShowDirectory(false);
              setShowAcademyPopup(true);
              cameraApiRef.current?.focusAcademy();
            }}
            onMouseEnter={() => setHoveredAcademy(true)}
            onMouseLeave={() => setHoveredAcademy(false)}
            className="pointer-events-auto absolute left-0 top-0 z-20 will-change-transform focus-visible:outline-none cursor-pointer"
            style={{ opacity: 0 }}
            aria-label="Học Viện Công Dân"
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-gradient-to-b from-[#F4BC41] to-[#C87B14] shadow-[0_4px_12px_rgba(0,0,0,0.34)] transition-transform duration-150 ${
                  hoveredAcademy || showAcademyPopup ? 'scale-110 ring-2 ring-[#FFE58F]' : 'hover:scale-105'
                }`}
              >
                <GraduationCap className="h-4 w-4 text-white" />
              </span>
              {(hoveredAcademy || showAcademyPopup) && (
                <span className="whitespace-nowrap rounded-lg border border-[#E5B857] bg-[#0C353C] px-2.5 py-1 font-display text-xs font-extrabold text-[#FFF6DC] shadow-lg">
                  Học Viện Công Dân
                </span>
              )}
            </span>
          </button>

          {/* 7 GDCD REALM WAYPOINTS — CLEAN COMPACT BEACONS, NAME ONLY ON HOVER/SELECT */}
          {sortedRealms.map((realm, idx) => {
            const theme = getDistrictTheme(realm.order - 1);
            const style = BEACON_STYLES[idx % BEACON_STYLES.length];
            const unlocked = student.unlockedRealmIds.includes(realm.id);
            const conquered = student.completedGateRealmIds.includes(realm.id);
            const isSelected = selectedRealmId === realm.id;
            const isHovered = hoveredRealmId === realm.id;
            const showTitle = isSelected || isHovered;

            return (
              <button
                key={realm.id}
                ref={(el) => {
                  labelRefs.current[realm.id] = el;
                }}
                type="button"
                onClick={() => {
                  setShowAcademyPopup(false);
                  setShowDirectory(false);
                  onSelectRealm(isSelected ? null : realm.id);
                  if (!isSelected && unlocked) {
                    onMoveCharacter(realm.id);
                  }
                }}
                onMouseEnter={() => setHoveredRealmId(realm.id)}
                onMouseLeave={() => setHoveredRealmId((curr) => (curr === realm.id ? null : curr))}
                className={`pointer-events-auto absolute left-0 top-0 will-change-transform focus-visible:outline-none cursor-pointer ${
                  showTitle ? 'z-30' : 'z-20'
                }`}
                style={{ opacity: 0 }}
                aria-label={`Khám phá ${realm.name}`}
              >
                <span className="relative inline-flex items-center">
                  {/* Sleek Minimal Circular Beacon */}
                  <span
                    className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white bg-gradient-to-b transition-transform duration-150 ${
                      unlocked ? style.bg : 'from-[#6C7A86] to-[#475569]'
                    } ${
                      isSelected
                        ? 'scale-115 shadow-[0_0_18px_rgba(251,210,107,0.95),0_4px_12px_rgba(0,0,0,0.4)] ring-2 ring-[#FDE68A]'
                        : isHovered
                          ? 'scale-110 shadow-[0_6px_14px_rgba(0,0,0,0.38)]'
                          : 'shadow-[0_4px_10px_rgba(0,0,0,0.32)]'
                    }`}
                  >
                    {unlocked ? (
                      renderMarkerGlyph(theme.markerIcon)
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-white/95" />
                    )}
                    {conquered && (
                      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-[#16A34A]">
                        <CheckCircle2 className="h-3 w-3 text-white" />
                      </span>
                    )}
                  </span>

                  {/* Hover / Selected Floating Realm Name Card (Hidden at rest!) */}
                  {showTitle && (
                    <span className="ml-2 whitespace-nowrap rounded-lg border border-[#E5B857] bg-[#0A3238] px-3 py-1.5 text-left shadow-[0_8px_20px_rgba(0,0,0,0.36)]">
                      <span className="block font-display text-xs font-extrabold leading-tight text-[#FFF8E6]">
                        {realm.name}
                      </span>
                      <span className="block text-[10px] font-semibold text-[#9CE3DB]">
                        {conquered
                          ? 'Đã chinh phục'
                          : unlocked
                            ? `Vùng ${realm.order}/7 · Nhấn để khám phá`
                            : 'Chưa mở khóa'}
                      </span>
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* MINIMAL TOP-RIGHT UTILITY STRIP (Solid opaque cards — zero backdrop-blur over WebGL) */}
      <div className="pointer-events-auto absolute right-4 top-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setShowAcademyPopup(false);
            setShowDirectory((v) => !v);
          }}
          className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold shadow-md transition cursor-pointer ${
            showDirectory
              ? 'border-[#F2BD4B] bg-[#0B3C42] text-[#FDE68A]'
              : 'border-[#DCEAE8] bg-[#FFFDF7] text-[#113D44] hover:border-[#F2BD4B]'
          }`}
          title="Danh mục 7 vùng kiến thức"
        >
          <MapIcon className="h-4 w-4" />
          <span className="hidden sm:inline">7 Vùng đất</span>
        </button>

        {onToggleSound && (
          <button
            type="button"
            onClick={onToggleSound}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCEAE8] bg-[#FFFDF7] text-[#113D44] shadow-md transition hover:border-[#F2BD4B] cursor-pointer"
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          </button>
        )}

        {onOpenLoginPortal && (
          <button
            type="button"
            onClick={onOpenLoginPortal}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCEAE8] bg-[#FFFDF7] text-[#113D44] shadow-md transition hover:border-[#F2BD4B] cursor-pointer"
            title="Tài khoản & Đồng bộ"
            aria-label="Tài khoản và đồng bộ"
          >
            <LogIn className="h-4 w-4" />
          </button>
        )}

        {onOpenTeacherPortal && (
          <button
            type="button"
            onClick={onOpenTeacherPortal}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5B857] bg-[#0B3C42] px-3 text-xs font-extrabold text-[#FFF4D6] shadow-md transition hover:bg-[#0F4D55] cursor-pointer"
            title="Cổng Giáo viên"
          >
            <GraduationCap className="h-4 w-4 text-[#FBD26B]" />
            <span className="hidden md:inline">Giáo viên</span>
          </button>
        )}
      </div>

      {/* COMPACT COLLAPSIBLE 7-REALM ATLAS DRAWER (Top-Right under button) */}
      {showDirectory && (
        <div className="pointer-events-auto absolute right-4 top-16 z-30 w-[290px] rounded-2xl border-2 border-[#E5B857] bg-[#FFFDF7] p-3.5 shadow-[0_18px_40px_rgba(9,35,40,0.34)]">
          <div className="mb-2.5 flex items-center justify-between border-b border-[#EFE3C8] pb-2">
            <div className="flex items-center gap-1.5">
              <Compass className="h-4 w-4 text-[#0E5E66]" />
              <h3 className="font-display text-sm font-black text-[#123B40]">Bản đồ 7 Vùng đất</h3>
            </div>
            <button
              type="button"
              onClick={() => setShowDirectory(false)}
              className="flex h-6 w-6 items-center justify-center rounded-full text-[#5A6D70] hover:bg-[#F2E9D5] cursor-pointer"
              aria-label="Đóng danh sách"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-1.5">
            {sortedRealms.map((r, idx) => {
              const unlocked = student.unlockedRealmIds.includes(r.id);
              const conquered = student.completedGateRealmIds.includes(r.id);
              const active = selectedRealmId === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setShowDirectory(false);
                    onSelectRealm(r.id);
                    if (unlocked) onMoveCharacter(r.id);
                    cameraApiRef.current?.focusDistrict(r.id);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition cursor-pointer ${
                    active
                      ? 'bg-[#0C3C42] text-[#FFF8E6]'
                      : 'bg-[#F8F3E6] text-[#1A3B40] hover:bg-[#EFE4CC]'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-display text-xs font-extrabold">
                      {idx + 1}. {r.name}
                    </p>
                    <p
                      className={`truncate text-[10px] font-semibold ${
                        active ? 'text-[#A7E6DF]' : 'text-[#5A7073]'
                      }`}
                    >
                      {r.topic}
                    </p>
                  </div>
                  {conquered ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
                  ) : unlocked ? (
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-75" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0 opacity-50" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* COMPACT BOTTOM-RIGHT LANDMARK INFO CARD (Does not obscure the central 3D island!) */}
      {selectedRealm && selectedMetrics && (
        <div className="pointer-events-auto absolute bottom-5 right-5 z-30 w-[312px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border-2 border-[#E5B857] bg-[#FFFDF7] shadow-[0_20px_46px_rgba(7,32,38,0.4)]">
          {/* Deep Emerald Header */}
          <div className="flex items-start justify-between gap-2 bg-[#0B3B42] px-4 py-3 text-white">
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FBD26B]">
                Vùng {selectedRealm.order}/7 · GDCD 7
              </p>
              <h3 className="truncate font-display text-base font-black leading-snug text-[#FFFDF5]">
                {selectedRealm.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectRealm(null)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/25 cursor-pointer"
              aria-label="Đóng thẻ khu vực"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Crisp Compact Body */}
          <div className="space-y-3 p-4">
            <div>
              <p className="font-display text-xs font-extrabold text-[#104147]">
                {selectedRealm.topic}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#485E61]">
                {selectedRealm.description}
              </p>
            </div>

            {/* 3-Step Compact Progress Strip */}
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div
                className={`rounded-lg border px-1.5 py-1.5 ${
                  selectedMetrics.completedLessonsCount > 0
                    ? 'border-[#86EFAC] bg-[#ECFDF5] text-[#15803D]'
                    : 'border-[#E7DEC8] bg-[#FAF6EC] text-[#5C6E70]'
                }`}
              >
                <BookOpen className="mx-auto h-3.5 w-3.5" />
                <p className="mt-0.5 text-[10px] font-extrabold">Kiến thức</p>
              </div>
              <div
                className={`rounded-lg border px-1.5 py-1.5 ${
                  selectedMetrics.practicalDone
                    ? 'border-[#86EFAC] bg-[#ECFDF5] text-[#15803D]'
                    : 'border-[#E7DEC8] bg-[#FAF6EC] text-[#5C6E70]'
                }`}
              >
                <Sparkles className="mx-auto h-3.5 w-3.5" />
                <p className="mt-0.5 text-[10px] font-extrabold">Tình huống</p>
              </div>
              <div
                className={`rounded-lg border px-1.5 py-1.5 ${
                  selectedMetrics.conquered
                    ? 'border-[#86EFAC] bg-[#ECFDF5] text-[#15803D]'
                    : 'border-[#E7DEC8] bg-[#FAF6EC] text-[#5C6E70]'
                }`}
              >
                <Trophy className="mx-auto h-3.5 w-3.5" />
                <p className="mt-0.5 text-[10px] font-extrabold">Chinh phục</p>
              </div>
            </div>

            {/* Compact Reward Line */}
            <div className="flex items-center justify-between rounded-xl bg-[#F7F0DF] px-3 py-2 text-xs font-extrabold text-[#4A2F0F]">
              <span className="inline-flex items-center gap-1">
                <Coins className="h-3.5 w-3.5 text-[#D97706]" />+{selectedRealm.rewardCoins} Xu
              </span>
              <span>+{selectedRealm.rewardXp} XP</span>
              <span className="inline-flex items-center gap-1 text-[#0E5E66]">
                <Award className="h-3.5 w-3.5" />
                {selectedMetrics.realmQuestions.length} câu
              </span>
            </div>

            {/* Action CTA */}
            {selectedMetrics.unlocked ? (
              <button
                type="button"
                disabled={enteringRealmId === selectedRealm.id}
                onClick={() => handleZoomAndEnterRealm(selectedRealm.id)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F08C2B] to-[#D95B26] px-4 py-2.5 font-display text-sm font-black text-white shadow-[0_6px_16px_rgba(217,91,38,0.34)] transition hover:brightness-105 cursor-pointer disabled:opacity-70"
              >
                <span>
                  {enteringRealmId === selectedRealm.id
                    ? 'Đang tiến vào vùng đất...'
                    : selectedMetrics.conquered
                      ? 'Ôn luyện & Khám phá lại'
                      : 'Khám phá ngay'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="rounded-xl border border-[#E5D7BC] bg-[#F6EFE0] px-3 py-2 text-center text-xs font-bold text-[#6B5B45]">
                <Lock className="mr-1 inline h-3.5 w-3.5" />
                Hoàn thành Cổng chinh phục tại{' '}
                <span className="font-extrabold text-[#124349]">
                  {selectedMetrics.prevRealm?.name ?? 'vùng trước'}
                </span>{' '}
                để mở khóa.
              </div>
            )}
          </div>
        </div>
      )}

      {/* COMPACT ACADEMY POPUP (Bottom-Right when clicking Alpine Academy) */}
      {showAcademyPopup && !selectedRealm && (
        <div className="pointer-events-auto absolute bottom-5 right-5 z-30 w-[300px] overflow-hidden rounded-2xl border-2 border-[#E5B857] bg-[#FFFDF7] shadow-2xl">
          <div className="flex items-center justify-between bg-[#0B3B42] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-[#FBD26B]" />
              <h3 className="font-display text-sm font-black">Học Viện Công Dân</h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAcademyPopup(false)}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              aria-label="Đóng"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2.5 p-4 text-xs text-[#3C5457]">
            <p className="leading-relaxed">
              Đỉnh vinh quang trên dãy núi Bắc của hòn đảo CIVORA — nơi tôn vinh những công dân nhí
              chinh phục đủ 7 vùng đất GDCD 7.
            </p>
            <div className="flex items-center justify-between rounded-xl bg-[#F7F0DF] px-3 py-2 font-extrabold text-[#123D42]">
              <span>Tiến độ chinh phục</span>
              <span className="text-[#C86D14]">
                {student.completedGateRealmIds.length} / {sortedRealms.length} vùng
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SLEEK MINIMAL BOTTOM-CENTER CAMERA & ATMOSPHERE UTILITY BAR */}
      <div className="pointer-events-auto absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-[#DCEAE8] bg-[#FFFDF7] p-1.5 shadow-[0_10px_28px_rgba(9,35,40,0.28)]">
        <button
          type="button"
          onClick={cycleTimeOfDay}
          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-[#F4EFE0] px-2.5 text-xs font-extrabold text-[#123F45] transition hover:bg-[#EAE0C8] cursor-pointer"
          title="Đổi thời gian ánh sáng (Ngày / Hoàng hôn / Đêm)"
        >
          {timeOfDay === 'day' && <Sun className="h-3.5 w-3.5 text-[#D97706]" />}
          {timeOfDay === 'sunset' && <Sunset className="h-3.5 w-3.5 text-[#EA580C]" />}
          {timeOfDay === 'evening' && <Moon className="h-3.5 w-3.5 text-[#3B82F6]" />}
          <span className="hidden sm:inline">
            {timeOfDay === 'day' ? 'Ban ngày' : timeOfDay === 'sunset' ? 'Hoàng hôn' : 'Đêm sao'}
          </span>
        </button>

        <div className="h-4 w-px bg-[#E3D9C4]" />

        <button
          type="button"
          onClick={() => cameraApiRef.current?.zoomBy(0.8)}
          className="flex h-8 w-8 items-center justify-center rounded-xl text-[#123F45] transition hover:bg-[#F4EFE0] cursor-pointer"
          title="Phóng to"
          aria-label="Phóng to"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => cameraApiRef.current?.zoomBy(1.25)}
          className="flex h-8 w-8 items-center justify-center rounded-xl text-[#123F45] transition hover:bg-[#F4EFE0] cursor-pointer"
          title="Thu nhỏ"
          aria-label="Thu nhỏ"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            onSelectRealm(null);
            setShowAcademyPopup(false);
            cameraApiRef.current?.resetOverview();
          }}
          className="flex h-8 w-8 items-center justify-center rounded-xl text-[#123F45] transition hover:bg-[#F4EFE0] cursor-pointer"
          title="Toàn cảnh hòn đảo"
          aria-label="Toàn cảnh hòn đảo"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <div className="h-4 w-px bg-[#E3D9C4]" />

        <button
          type="button"
          onClick={() => setShowMarkers((v) => !v)}
          className={`flex h-8 w-8 items-center justify-center rounded-xl transition cursor-pointer ${
            showMarkers ? 'text-[#123F45] hover:bg-[#F4EFE0]' : 'bg-[#0B3B42] text-[#FBD26B]'
          }`}
          title={showMarkers ? 'Ẩn điểm đánh dấu để ngắm cảnh' : 'Hiện điểm đánh dấu'}
          aria-label={showMarkers ? 'Ẩn điểm đánh dấu' : 'Hiện điểm đánh dấu'}
        >
          {showMarkers ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
