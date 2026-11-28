import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Eye, Layers, Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';
import { heroSubsystemNodes } from '../../data/portfolioData';

export type AssemblySubsystemId =
  | 'mcu'
  | 'vision'
  | 'display'
  | 'wireless'
  | 'edge-compute'
  | 'robotics'
  | 'power'
  | 'memory';

export interface ExtraSubsystemDetail {
  id: AssemblySubsystemId;
  label: string;
  domain: string;
  summary: string;
  protocols: string;
  associatedProjectId: string;
  associatedProjectName: string;
}

export const EXTRA_SUBSYSTEM_DETAILS: Record<'power' | 'memory', ExtraSubsystemDetail> = {
  power: {
    id: 'power',
    label: 'Power Conditioning & LDO Stage',
    domain: 'Power & PCB',
    summary:
      '3.3V regulated rail, decoupling network, and USB-C input protection modeled on custom 2-layer Altium PCB design discipline.',
    protocols: '5V → 3.3V Buck/LDO · Decoupling · DRC',
    associatedProjectId: 'smart-fruit-bowl',
    associatedProjectName: 'Smart Fruit Bowl PCB',
  },
  memory: {
    id: 'memory',
    label: 'Flash Storage & Local Buffer',
    domain: 'Firmware Memory',
    summary:
      'Non-volatile flash storage and structured SRAM buffers holding segmented binary routes (62B MotoNav payload) and sensor calibration tables.',
    protocols: 'QSPI Flash · NVS · Static SRAM',
    associatedProjectId: 'motonav',
    associatedProjectName: 'MotoNav Display',
  },
};

interface HardwareAssembly3DProps {
  selectedId: string;
  onSelectSubsystem: (id: string) => void;
  compact?: boolean;
}

function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') {
    return true;
  }
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) {
      return true;
    }
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));
    const isSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
    return isSoftware;
  } catch {
    return true;
  }
}

function createPcbSilkscreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B2420';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle PCB drafting grid
    ctx.strokeStyle = 'rgba(0, 209, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    // Silkscreen perimeter & fiduciary ticks
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 476, 476);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('SPW-LAB-REV2  2-LAYER FR4', 32, 46);
    ctx.fillText('ESP32-S3 // BLE // I2C // SPI // GNSS', 32, 480);

    // Copper ground stitching vias
    ctx.fillStyle = '#D4AF37';
    for (let x = 44; x <= 468; x += 48) {
      for (const y of [68, 444]) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createChipSilkscreenTexture(line1: string, line2: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#181E27';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(0, 209, 255, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 228, 228);
    // Pin-1 dot
    ctx.fillStyle = '#00D1FF';
    ctx.beginPath();
    ctx.arc(36, 36, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(line1, 128, 124);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '18px monospace';
    ctx.fillText(line2, 128, 158);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOledTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#040911';
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = '#00D1FF';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, 240, 144);
    // Turn arrow
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(56, 118);
    ctx.lineTo(56, 54);
    ctx.lineTo(96, 54);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(82, 38);
    ctx.lineTo(100, 54);
    ctx.lineTo(82, 70);
    ctx.stroke();

    ctx.fillStyle = '#F1F5F9';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('180m', 124, 68);
    ctx.fillStyle = '#00D1FF';
    ctx.font = '14px monospace';
    ctx.fillText('GNSS LOCK', 124, 98);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px monospace';
    ctx.fillText('BLE: LOCAL 62B', 124, 124);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Interactive 2D Blueprint Schematic fallback (used automatically if WebGL is unavailable,
 * loses context, or when the user switches to Schematic Mode).
 */
function SchematicFallback({
  selectedId,
  onSelectSubsystem,
  exploded,
}: {
  selectedId: string;
  onSelectSubsystem: (id: string) => void;
  exploded: boolean;
}) {
  const nodes: {
    id: string;
    label: string;
    sub: string;
    x: number;
    y: number;
    w: number;
    h: number;
    color: string;
  }[] = [
    { id: 'mcu', label: 'ESP32-S3 MCU', sub: 'C · ESP-IDF', x: 185, y: 112, w: 130, h: 72, color: '#00D1FF' },
    { id: 'vision', label: 'BME680 / mmWave', sub: 'I2C · 60 GHz', x: 26, y: 36, w: 120, h: 52, color: '#34D399' },
    { id: 'display', label: 'OLED Nav HMI', sub: 'SPI · GNSS', x: 26, y: 196, w: 120, h: 52, color: '#00D1FF' },
    { id: 'wireless', label: 'BLE/GATT RF', sub: 'NimBLE 2.4G', x: 354, y: 36, w: 120, h: 52, color: '#627BFF' },
    { id: 'edge-compute', label: 'Edge AI / Vision', sub: 'ONNX · CNN', x: 354, y: 122, w: 120, h: 52, color: '#F59E0B' },
    { id: 'robotics', label: 'LiDAR-IMU / Act', sub: 'FAST-LIO2', x: 354, y: 204, w: 120, h: 52, color: '#34D399' },
    { id: 'power', label: '3.3V LDO / USB-C', sub: 'Power Rail', x: 196, y: 24, w: 108, h: 42, color: '#F59E0B' },
    { id: 'memory', label: 'QSPI Flash', sub: '62B Route NVS', x: 196, y: 222, w: 108, h: 42, color: '#627BFF' },
  ];

  const traces = [
    'M 146 62 L 185 130',
    'M 146 222 L 185 166',
    'M 315 130 L 354 62',
    'M 315 148 L 354 148',
    'M 315 168 L 354 226',
    'M 250 66 L 250 112',
    'M 250 184 L 250 222',
  ];

  return (
    <svg
      viewBox="0 0 500 290"
      className="h-full w-full select-none"
      role="img"
      aria-label="Interactive Embedded Hardware Architecture Schematic"
    >
      <defs>
        <pattern id="pcb-grid-fb" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0,209,255,0.08)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="500" height="290" fill="#060D16" />
      <rect width="500" height="290" fill="url(#pcb-grid-fb)" />
      {/* PCB outline */}
      <rect
        x="14"
        y="14"
        width="472"
        height="262"
        rx="10"
        fill="none"
        stroke="rgba(0,209,255,0.28)"
        strokeDasharray={exploded ? '6 4' : undefined}
        strokeWidth="1.5"
      />
      {traces.map((d, idx) => (
        <path
          key={idx}
          d={d}
          fill="none"
          stroke="#00D1FF"
          strokeOpacity="0.48"
          strokeWidth="2"
          className="animate-signal-flow"
        />
      ))}
      {nodes.map((node) => {
        const active = selectedId === node.id;
        return (
          <g
            key={node.id}
            role="button"
            tabIndex={0}
            aria-label={`Inspect ${node.label}`}
            onClick={() => onSelectSubsystem(node.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectSubsystem(node.id);
              }
            }}
            className="cursor-pointer"
          >
            <rect
              x={node.x}
              y={node.y}
              width={node.w}
              height={node.h}
              rx="6"
              fill={active ? '#122638' : '#0E1722'}
              stroke={active ? node.color : '#2B3E52'}
              strokeWidth={active ? 2 : 1.2}
            />
            <text
              x={node.x + node.w / 2}
              y={node.y + node.h / 2 - 3}
              textAnchor="middle"
              fill={active ? '#F8FAFC' : '#CBD5E1'}
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="600"
            >
              {node.label}
            </text>
            <text
              x={node.x + node.w / 2}
              y={node.y + node.h / 2 + 13}
              textAnchor="middle"
              fill={node.color}
              fontSize="9.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {node.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function HardwareAssembly3D({
  selectedId,
  onSelectSubsystem,
  compact = false,
}: HardwareAssembly3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [exploded, setExploded] = useState(false);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [renderMode, setRenderMode] = useState<'3d' | 'schematic'>('3d');
  const [webglFailed, setWebglFailed] = useState(false);

  // Store reactive values in refs so Three.js scene is NEVER rebuilt on UI state changes
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;
  const explodedRef = useRef(exploded);
  explodedRef.current = exploded;
  const isolateRef = useRef(isolateSelected);
  isolateRef.current = isolateSelected;
  const onSelectRef = useRef(onSelectSubsystem);
  onSelectRef.current = onSelectSubsystem;

  const cameraActionsRef = useRef<{
    zoomIn: () => void;
    zoomOut: () => void;
    reset: () => void;
    requestRender: () => void;
  } | null>(null);

  // Trigger a redraw when React controls change
  useEffect(() => {
    cameraActionsRef.current?.requestRender();
  }, [selectedId, exploded, isolateSelected]);

  useEffect(() => {
    if (renderMode !== '3d' || webglFailed) {
      return;
    }
    const container = mountRef.current;
    if (!container) {
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: isSoftwareGl ? 'default' : 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 220);

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = false; // Crisp studio lighting without shadow overhead

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    canvas.setAttribute('aria-label', 'Interactive 3D Embedded Hardware Assembly');
    container.innerHTML = '';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    // Scene & Studio IBL (RoomEnvironment for realistic metallic pins/RF cans)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060C14');

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Camera & OrbitControls
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(6.4, 5.1, 6.8);
    const defaultTarget = new THREE.Vector3(0, 0.35, 0);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 13.5;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.update();

    // Crisp 3-point studio lighting
    const hemiLight = new THREE.HemisphereLight('#B8E7FF', '#0C1624', 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.0);
    keyLight.position.set(6, 10, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#00D1FF', 1.25);
    rimLight.position.set(-7, 5, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#627BFF', 0.65);
    fillLight.position.set(0, 3, -8);
    scene.add(fillLight);

    // Subtle precision reference grid floor
    const gridHelper = new THREE.GridHelper(14, 24, '#1B3A52', '#102130');
    gridHelper.position.y = -0.68;
    scene.add(gridHelper);

    // Reusable procedural textures
    const pcbTex = createPcbSilkscreenTexture();
    const mcuTex = createChipSilkscreenTexture('ESP32-S3', 'REV2 · IDF');
    const oledTex = createOledTexture();

    // Root assembly group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Track subsystem groups for exploded animation, highlighting & raycasting
    interface SubsystemPart {
      id: AssemblySubsystemId;
      group: THREE.Group;
      baseY: number;
      explodedY: number;
      highlightMeshes: THREE.Mesh[];
      materials: THREE.MeshStandardMaterial[];
    }
    const subsystems: SubsystemPart[] = [];
    const pickables: THREE.Object3D[] = [];

    const registerSubsystem = (
      id: AssemblySubsystemId,
      group: THREE.Group,
      baseY: number,
      explodedY: number
    ) => {
      group.position.y = baseY;
      group.userData.subsystemId = id;
      const highlightMeshes: THREE.Mesh[] = [];
      const materials: THREE.MeshStandardMaterial[] = [];
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.userData.subsystemId = id;
          pickables.push(mesh);
          highlightMeshes.push(mesh);
          if (mesh.material instanceof THREE.MeshStandardMaterial) {
            materials.push(mesh.material);
          }
        }
      });
      rootGroup.add(group);
      subsystems.push({ id, group, baseY, explodedY, highlightMeshes, materials });
    };

    // --- Layer 0: Bottom Aluminum Enclosure Baseplate ---
    const baseGroup = new THREE.Group();
    const basePlate = new THREE.Mesh(
      new THREE.BoxGeometry(6.3, 0.14, 4.7),
      new THREE.MeshStandardMaterial({
        color: '#101822',
        metalness: 0.72,
        roughness: 0.36,
      })
    );
    baseGroup.add(basePlate);
    // 4 Brass standoffs
    const standoffGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.24, 16);
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#D4AF37',
      metalness: 0.88,
      roughness: 0.24,
    });
    for (const [sx, sz] of [
      [-2.75, -1.95],
      [2.75, -1.95],
      [-2.75, 1.95],
      [2.75, 1.95],
    ]) {
      const s = new THREE.Mesh(standoffGeo, brassMat);
      s.position.set(sx, 0.18, sz);
      baseGroup.add(s);
    }
    baseGroup.position.y = -0.34;
    rootGroup.add(baseGroup);

    // --- Layer 1: Main 2-Layer Custom PCB Substrate ---
    const pcbGroup = new THREE.Group();
    const pcbBoard = new THREE.Mesh(
      new THREE.BoxGeometry(5.9, 0.12, 4.3),
      new THREE.MeshStandardMaterial({
        map: pcbTex,
        color: '#16453E',
        metalness: 0.22,
        roughness: 0.55,
      })
    );
    pcbGroup.add(pcbBoard);
    // Gold ENIG corner mounting rings
    const ringGeo = new THREE.TorusGeometry(0.14, 0.035, 10, 20);
    for (const [sx, sz] of [
      [-2.62, -1.84],
      [2.62, -1.84],
      [-2.62, 1.84],
      [2.62, 1.84],
    ]) {
      const ring = new THREE.Mesh(ringGeo, brassMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(sx, 0.065, sz);
      pcbGroup.add(ring);
    }

    // Elevated Copper Bus Traces on PCB
    const traceMat = new THREE.MeshStandardMaterial({
      color: '#00D1FF',
      emissive: '#007A99',
      emissiveIntensity: 0.65,
      metalness: 0.7,
      roughness: 0.25,
    });
    const traceSegments: [number, number, number, number][] = [
      // [x, z, widthX, depthZ]
      [-1.05, -0.75, 1.5, 0.06], // MCU -> Sensor
      [-1.05, 0.95, 1.5, 0.06],  // MCU -> OLED HMI
      [1.15, -0.85, 1.6, 0.06],  // MCU -> Wireless RF
      [1.15, 0.1, 1.7, 0.06],    // MCU -> Edge AI
      [1.15, 1.12, 1.5, 0.06],   // MCU -> Robotics
      [0, -1.05, 0.06, 1.05],    // MCU -> Power
      [0, 1.05, 0.06, 1.05],     // MCU -> Flash Memory
    ];
    for (const [tx, tz, wx, dz] of traceSegments) {
      const trace = new THREE.Mesh(new THREE.BoxGeometry(wx, 0.025, dz), traceMat);
      trace.position.set(tx, 0.072, tz);
      pcbGroup.add(trace);
    }
    pcbGroup.position.y = 0;
    rootGroup.add(pcbGroup);

    // --- Subsystem 1: ESP32-S3 MCU Core (Center) ---
    const mcuGroup = new THREE.Group();
    const mcuBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.18, 1.36),
      new THREE.MeshStandardMaterial({
        map: mcuTex,
        color: '#202833',
        metalness: 0.25,
        roughness: 0.45,
      })
    );
    mcuBody.position.set(0, 0.15, 0);
    mcuGroup.add(mcuBody);

    // Metallic pins around QFN perimeter
    const pinMat = new THREE.MeshStandardMaterial({
      color: '#E2E8F0',
      metalness: 0.9,
      roughness: 0.2,
    });
    const pinGeo = new THREE.BoxGeometry(0.05, 0.05, 0.14);
    for (let i = -4; i <= 4; i++) {
      const pTop = new THREE.Mesh(pinGeo, pinMat);
      pTop.position.set(i * 0.13, 0.09, -0.72);
      mcuGroup.add(pTop);
      const pBot = new THREE.Mesh(pinGeo, pinMat);
      pBot.position.set(i * 0.13, 0.09, 0.72);
      mcuGroup.add(pBot);
      const pLeft = new THREE.Mesh(pinGeo, pinMat);
      pLeft.rotation.y = Math.PI / 2;
      pLeft.position.set(-0.72, 0.09, i * 0.13);
      mcuGroup.add(pLeft);
      const pRight = new THREE.Mesh(pinGeo, pinMat);
      pRight.rotation.y = Math.PI / 2;
      pRight.position.set(0.72, 0.09, i * 0.13);
      mcuGroup.add(pRight);
    }
    // Crystal oscillator next to MCU
    const xtal = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.08, 0.18),
      new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.92, roughness: 0.18 })
    );
    xtal.position.set(-0.92, 0.1, 0.15);
    mcuGroup.add(xtal);
    registerSubsystem('mcu', mcuGroup, 0, 0.65);

    // --- Subsystem 2: Power Management & USB-C (Top Center) ---
    const powerGroup = new THREE.Group();
    const usbC = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.22, 0.44),
      new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.9, roughness: 0.22 })
    );
    usbC.position.set(0, 0.17, -1.94);
    powerGroup.add(usbC);
    const inductor = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.24, 0.36),
      new THREE.MeshStandardMaterial({ color: '#2D3748', metalness: 0.45, roughness: 0.5 })
    );
    inductor.position.set(-0.58, 0.18, -1.55);
    powerGroup.add(inductor);
    const capMat = new THREE.MeshStandardMaterial({
      color: '#D97706',
      metalness: 0.4,
      roughness: 0.35,
    });
    for (let i = 0; i < 3; i++) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.24), capMat);
      cap.position.set(0.5 + i * 0.22, 0.12, -1.55);
      powerGroup.add(cap);
    }
    registerSubsystem('power', powerGroup, 0, 0.5);

    // --- Subsystem 3: QSPI Flash & SRAM Buffer (Bottom Center) ---
    const memGroup = new THREE.Group();
    const flashIc = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.14, 0.5),
      new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.3, roughness: 0.45 })
    );
    flashIc.position.set(0, 0.13, 1.56);
    memGroup.add(flashIc);
    for (let i = -1.5; i <= 1.5; i += 1) {
      const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.12), pinMat);
      leg1.position.set(i * 0.18, 0.08, 1.84);
      memGroup.add(leg1);
      const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.12), pinMat);
      leg2.position.set(i * 0.18, 0.08, 1.28);
      memGroup.add(leg2);
    }
    registerSubsystem('memory', memGroup, 0, 0.42);

    // --- Subsystem 4: BME680 + 60 GHz mmWave Sensor Array (Top Left) ---
    const sensorGroup = new THREE.Group();
    const sensorCarrier = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.08, 1.04),
      new THREE.MeshStandardMaterial({ color: '#103547', metalness: 0.25, roughness: 0.5 })
    );
    sensorCarrier.position.set(-2.0, 0.22, -1.1);
    sensorGroup.add(sensorCarrier);
    // BME680 metallic LGA package
    const bme = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.12, 0.36),
      new THREE.MeshStandardMaterial({ color: '#D1D5DB', metalness: 0.92, roughness: 0.2 })
    );
    bme.position.set(-2.32, 0.32, -1.1);
    sensorGroup.add(bme);
    // 60 GHz patch antenna array (4 gold patches)
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const patch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.22), brassMat);
        patch.position.set(-1.76 + c * 0.26, 0.28, -1.26 + r * 0.32);
        sensorGroup.add(patch);
      }
    }
    registerSubsystem('vision', sensorGroup, 0, 1.15);

    // --- Subsystem 5: Standalone OLED Navigation HMI (Bottom Left) ---
    const hmiGroup = new THREE.Group();
    const hmiBezel = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.16, 1.12),
      new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.45, roughness: 0.35 })
    );
    hmiBezel.position.set(-1.92, 0.36, 1.08);
    hmiGroup.add(hmiBezel);
    const oledScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.44, 0.92),
      new THREE.MeshStandardMaterial({
        map: oledTex,
        emissive: '#0C4A6E',
        emissiveMap: oledTex,
        emissiveIntensity: 0.85,
        roughness: 0.18,
        metalness: 0.1,
      })
    );
    oledScreen.rotation.x = -Math.PI / 2;
    oledScreen.position.set(-1.92, 0.445, 1.08);
    hmiGroup.add(oledScreen);
    // Stand pillars
    for (const [px, pz] of [
      [-2.52, 0.68],
      [-1.32, 0.68],
      [-2.52, 1.48],
      [-1.32, 1.48],
    ]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.24, 10), pinMat);
      pillar.position.set(px, 0.18, pz);
      hmiGroup.add(pillar);
    }
    registerSubsystem('display', hmiGroup, 0, 1.42);

    // --- Subsystem 6: BLE/GATT RF Module & Antenna (Top Right) ---
    const rfGroup = new THREE.Group();
    const rfCan = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.22, 0.92),
      new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.92, roughness: 0.22 })
    );
    rfCan.position.set(1.94, 0.17, -1.16);
    rfGroup.add(rfCan);
    // PCB meander antenna trace + SMA/U.FL brass mast
    const antPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.62, 14), brassMat);
    antPost.position.set(2.58, 0.37, -1.45);
    rfGroup.add(antPost);
    const antTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.45, 14),
      new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.4, roughness: 0.5 })
    );
    antTip.position.set(2.58, 0.85, -1.45);
    rfGroup.add(antTip);
    registerSubsystem('wireless', rfGroup, 0, 0.95);

    // --- Subsystem 7: Edge AI Compute & Vision Heatsink (Mid Right) ---
    const edgeGroup = new THREE.Group();
    const edgeBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.14, 0.96),
      new THREE.MeshStandardMaterial({ color: '#172536', metalness: 0.65, roughness: 0.32 })
    );
    edgeBase.position.set(2.05, 0.14, 0.05);
    edgeGroup.add(edgeBase);
    // Anodized heatsink fins
    const finMat = new THREE.MeshStandardMaterial({
      color: '#3B526B',
      metalness: 0.84,
      roughness: 0.26,
    });
    for (let f = -2; f <= 2; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 0.07), finMat);
      fin.position.set(2.05, 0.32, 0.05 + f * 0.18);
      edgeGroup.add(fin);
    }
    registerSubsystem('edge-compute', edgeGroup, 0, 1.25);

    // --- Subsystem 8: Robotics LiDAR/IMU & Actuator Header (Bottom Right) ---
    const robGroup = new THREE.Group();
    const motorHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.44, 24),
      new THREE.MeshStandardMaterial({ color: '#1F2937', metalness: 0.78, roughness: 0.3 })
    );
    motorHousing.position.set(2.08, 0.28, 1.32);
    robGroup.add(motorHousing);
    // Optical LiDAR visor ring
    const lidarBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.47, 0.47, 0.14, 24),
      new THREE.MeshStandardMaterial({
        color: '#00D1FF',
        emissive: '#007799',
        emissiveIntensity: 0.7,
        metalness: 0.5,
        roughness: 0.15,
      })
    );
    lidarBand.position.set(2.08, 0.32, 1.32);
    robGroup.add(lidarBand);
    // IMU chip beside LiDAR cylinder
    const imuBreakout = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.1, 0.44),
      new THREE.MeshStandardMaterial({ color: '#065F46', metalness: 0.25, roughness: 0.45 })
    );
    imuBreakout.position.set(1.36, 0.11, 1.32);
    robGroup.add(imuBreakout);
    registerSubsystem('robotics', robGroup, 0, 1.05);

    // Vertical Exploded-View Alignment Guide Rails
    const guidePoints: number[] = [];
    const guideCorners: [number, number][] = [
      [-2.62, -1.84],
      [2.62, -1.84],
      [-2.62, 1.84],
      [2.62, 1.84],
    ];
    for (const [gx, gz] of guideCorners) {
      guidePoints.push(gx, -0.5, gz, gx, 1.6, gz);
    }
    const guideGeo = new THREE.BufferGeometry();
    guideGeo.setAttribute('position', new THREE.Float32BufferAttribute(guidePoints, 3));
    const guideMat = new THREE.LineBasicMaterial({
      color: '#00D1FF',
      transparent: true,
      opacity: 0,
    });
    const guideLines = new THREE.LineSegments(guideGeo, guideMat);
    rootGroup.add(guideLines);

    // Animated Signal Packets along PCB Copper Traces (InstancedMesh)
    interface SignalRoute {
      from: THREE.Vector3;
      to: THREE.Vector3;
      color: THREE.Color;
    }
    const signalRoutes: SignalRoute[] = [
      { from: new THREE.Vector3(0, 0.11, -0.7), to: new THREE.Vector3(-1.9, 0.11, -1.05), color: new THREE.Color('#34D399') },
      { from: new THREE.Vector3(0, 0.11, 0.7), to: new THREE.Vector3(-1.8, 0.11, 1.05), color: new THREE.Color('#00D1FF') },
      { from: new THREE.Vector3(0.7, 0.11, -0.6), to: new THREE.Vector3(1.9, 0.11, -1.1), color: new THREE.Color('#627BFF') },
      { from: new THREE.Vector3(0.7, 0.11, 0.05), to: new THREE.Vector3(2.0, 0.11, 0.05), color: new THREE.Color('#F59E0B') },
      { from: new THREE.Vector3(0.7, 0.11, 0.7), to: new THREE.Vector3(1.9, 0.11, 1.25), color: new THREE.Color('#34D399') },
    ];
    const pulseGeo = new THREE.SphereGeometry(0.065, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const pulseMesh = new THREE.InstancedMesh(pulseGeo, pulseMat, signalRoutes.length);
    signalRoutes.forEach((route, i) => pulseMesh.setColorAt(i, route.color));
    if (pulseMesh.instanceColor) {
      pulseMesh.instanceColor.needsUpdate = true;
    }
    rootGroup.add(pulseMesh);

    const dummy = new THREE.Object3D();
    const tmpPos = new THREE.Vector3();

    // Update subsystem visuals (selection highlight, isolation, exploded offsets, pulses)
    const updateAssemblyState = (dt: number, elapsed: number) => {
      const targetExploded = explodedRef.current;
      const activeId = selectedIdRef.current;
      const isolate = isolateRef.current;
      let stillMoving = false;

      // Baseplate shifts down gently in exploded view
      const targetBaseY = targetExploded ? -0.72 : -0.34;
      baseGroup.position.y = isSoftwareGl
        ? targetBaseY
        : THREE.MathUtils.damp(baseGroup.position.y, targetBaseY, 7, dt);
      if (Math.abs(baseGroup.position.y - targetBaseY) > 0.004) {
        stillMoving = true;
      }

      guideMat.opacity = isSoftwareGl
        ? targetExploded ? 0.35 : 0
        : THREE.MathUtils.damp(guideMat.opacity, targetExploded ? 0.38 : 0, 7, dt);

      for (const part of subsystems) {
        const targetY = targetExploded ? part.explodedY : part.baseY;
        part.group.position.y = isSoftwareGl
          ? targetY
          : THREE.MathUtils.damp(part.group.position.y, targetY, 7, dt);
        if (Math.abs(part.group.position.y - targetY) > 0.004) {
          stillMoving = true;
        }

        const isSelected = part.id === activeId;
        for (const mat of part.materials) {
          // Preserve OLED screen texture emissive
          if (mat.emissiveMap) {
            mat.emissiveIntensity = isSelected ? 1.15 : isolate ? 0.25 : 0.78;
            continue;
          }
          if (isSelected) {
            mat.emissive.set('#007EA7');
            mat.emissiveIntensity = 0.55;
            mat.opacity = 1;
            mat.transparent = false;
          } else if (isolate) {
            mat.emissive.set('#000000');
            mat.emissiveIntensity = 0;
            mat.transparent = true;
            mat.opacity = 0.24;
          } else {
            mat.emissive.set('#000000');
            mat.emissiveIntensity = 0;
            mat.opacity = 1;
            mat.transparent = false;
          }
        }
      }

      // Position signal packets along PCB traces
      for (let i = 0; i < signalRoutes.length; i++) {
        const route = signalRoutes[i];
        const phase = isSoftwareGl || prefersReducedMotion
          ? (0.25 + i * 0.16) % 1
          : (elapsed * 0.45 + i * 0.21) % 1;
        tmpPos.lerpVectors(route.from, route.to, phase);
        dummy.position.copy(tmpPos);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        pulseMesh.setMatrixAt(i, dummy.matrix);
      }
      pulseMesh.instanceMatrix.needsUpdate = true;

      return stillMoving;
    };

    // Fence-synced on-demand draw for software WebGL; smooth throttled animation for GPU
    let rafId = 0;
    let renderQueued = false;
    let isVisible = true;
    let disposed = false;
    let lastTime = performance.now();

    const afterDraw = () => {
      if (isSoftwareGl) {
        renderer.getContext().finish();
      }
    };

    const renderOnce = () => {
      if (disposed) {
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      controls.update();
      updateAssemblyState(dt, now * 0.001);
      renderer.render(scene, camera);
      afterDraw();
    };

    const requestRender = () => {
      if (disposed || renderQueued) {
        return;
      }
      renderQueued = true;
      rafId = window.requestAnimationFrame(() => {
        renderQueued = false;
        renderOnce();
        if (!isSoftwareGl && !prefersReducedMotion && isVisible) {
          requestRender();
        }
      });
    };

    // Controls change triggers redraw on demand
    controls.addEventListener('change', requestRender);

    // Raycaster click selection (distinguish clicks from orbit drags)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.subsystemId as string | undefined;
        if (hitId) {
          onSelectRef.current(hitId);
          requestRender();
        }
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointerup', handlePointerUp);

    // Camera zoom/reset actions exposed to UI toolbar
    cameraActionsRef.current = {
      zoomIn: () => {
        const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
        const len = Math.max(4.4, dir.length() * 0.84);
        dir.setLength(len);
        camera.position.copy(controls.target).add(dir);
        controls.update();
        requestRender();
      },
      zoomOut: () => {
        const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
        const len = Math.min(13.0, dir.length() * 1.18);
        dir.setLength(len);
        camera.position.copy(controls.target).add(dir);
        controls.update();
        requestRender();
      },
      reset: () => {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        controls.update();
        requestRender();
      },
      requestRender,
    };

    // Pause animation when scrolled out of viewport
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          requestRender();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) {
        return;
      }
      const nextW = Math.max(260, Math.round(entry.contentRect.width));
      const nextH = Math.max(200, Math.round(entry.contentRect.height));
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
      requestRender();
    });
    resizeObserver.observe(container);

    // Initial draw
    renderOnce();
    if (!isSoftwareGl && !prefersReducedMotion) {
      requestRender();
    }

    return () => {
      disposed = true;
      cameraActionsRef.current = null;
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      pcbTex.dispose();
      mcuTex.dispose();
      oledTex.dispose();
      envTarget.dispose();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [renderMode, webglFailed]);

  const show3D = renderMode === '3d' && !webglFailed;

  return (
    <div
      data-instrument-dark="true"
      className="relative flex flex-col overflow-hidden rounded-xl border border-[#263544] bg-[#070D15]"
    >
      {/* Top Instrument Bar (solid dark bezel — never backdrop-blur over WebGL) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263544] bg-[#0E1621] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-[#00D1FF]" aria-hidden="true" />
          <span className="font-mono text-[11px] font-medium text-[#E2E8F0]">
            3D Embedded Hardware Assembly
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setExploded((prev) => !prev)}
            aria-pressed={exploded}
            className={`inline-flex h-7 items-center gap-1 rounded border px-2 font-mono text-[11px] transition-colors cursor-pointer ${
              exploded
                ? 'border-[#00D1FF]/60 bg-[#00D1FF]/15 text-[#00D1FF]'
                : 'border-[#263544] bg-[#0A111A] text-[#94A3B8] hover:text-[#F1F5F9]'
            }`}
          >
            <Layers className="h-3 w-3" aria-hidden="true" />
            <span>{exploded ? 'Exploded' : 'Assembled'}</span>
          </button>

          {show3D && (
            <button
              type="button"
              onClick={() => setIsolateSelected((prev) => !prev)}
              aria-pressed={isolateSelected}
              className={`inline-flex h-7 items-center gap-1 rounded border px-2 font-mono text-[11px] transition-colors cursor-pointer ${
                isolateSelected
                  ? 'border-[#34D399]/60 bg-[#34D399]/15 text-[#34D399]'
                  : 'border-[#263544] bg-[#0A111A] text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              <span>Isolate</span>
            </button>
          )}

          {!webglFailed && (
            <button
              type="button"
              onClick={() => setRenderMode((m) => (m === '3d' ? 'schematic' : '3d'))}
              className="inline-flex h-7 items-center rounded border border-[#263544] bg-[#0A111A] px-2 font-mono text-[11px] text-[#94A3B8] transition-colors hover:text-[#F1F5F9] cursor-pointer"
            >
              {show3D ? '2D Schematic' : '3D Model'}
            </button>
          )}
        </div>
      </div>

      {/* Interactive 3D Viewport / Fallback Stage */}
      <div
        className={`relative w-full bg-[#060C14] ${
          compact ? 'h-[235px] sm:h-[290px]' : 'h-[270px] sm:h-[325px] lg:h-[340px]'
        }`}
      >
        {show3D ? (
          <div ref={mountRef} className="h-full w-full" />
        ) : (
          <SchematicFallback
            selectedId={selectedId}
            onSelectSubsystem={onSelectSubsystem}
            exploded={exploded}
          />
        )}

        {/* Solid-background camera zoom/reset controls (no backdrop-blur over WebGL) */}
        {show3D && (
          <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-md border border-[#263544] bg-[#0C141E] p-1">
            <button
              type="button"
              onClick={() => cameraActionsRef.current?.zoomIn()}
              aria-label="Zoom in 3D hardware view"
              className="inline-flex h-7 w-7 items-center justify-center rounded text-[#CBD5E1] hover:bg-[#182534] hover:text-[#00D1FF] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => cameraActionsRef.current?.zoomOut()}
              aria-label="Zoom out 3D hardware view"
              className="inline-flex h-7 w-7 items-center justify-center rounded text-[#CBD5E1] hover:bg-[#182534] hover:text-[#00D1FF] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setExploded(false);
                setIsolateSelected(false);
                cameraActionsRef.current?.reset();
              }}
              aria-label="Reset 3D camera view"
              className="inline-flex h-7 w-7 items-center justify-center rounded text-[#CBD5E1] hover:bg-[#182534] hover:text-[#00D1FF] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Honest Conceptual Model Label */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded border border-[#263544] bg-[#0C141E] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8]">
          {show3D ? 'Drag to rotate · Click module · Illustrative 3D model' : 'Illustrative 2D schematic'}
        </div>
      </div>

      {/* Quick Keyboard-Accessible Subsystem Strip */}
      <div className="flex flex-wrap items-center gap-1 border-t border-[#263544] bg-[#0E1621] px-3 py-2">
        {[
          ...heroSubsystemNodes.map((n) => ({ id: n.id, label: n.domain })),
          { id: 'power', label: 'Power' },
          { id: 'memory', label: 'Flash' },
        ].map((item) => {
          const isSelected = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSubsystem(item.id)}
              aria-pressed={isSelected}
              className={`rounded px-2 py-1 font-mono text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#00D1FF]/18 text-[#00D1FF]'
                  : 'text-[#94A3B8] hover:bg-white/[0.05] hover:text-[#F1F5F9]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default HardwareAssembly3D;
