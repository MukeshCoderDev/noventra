import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowRight,
  Check,
  Code2,
  Network,
  Rocket,
  Search,
  X,
} from 'lucide-react';

const SUMMIT_BG_URL =
  '/src/assets/images/how_we_work_summit_1796897191467.jpg';

interface DeliveryStage {
  id: string;
  stepNumber: string;
  title: string;
  summary: string;
  outcomes: string[];
}

const DELIVERY_STAGES: DeliveryStage[] = [
  {
    id: 'discover',
    stepNumber: '01',
    title: 'Discover',
    summary:
      'Audit existing workflows, data maturity, infrastructure readiness, and high-value AI opportunities aligned to measurable ROI.',
    outcomes: [
      'Technical & data readiness baseline',
      'Prioritized AI opportunity matrix',
      'Security, compliance & risk boundary mapping',
    ],
  },
  {
    id: 'plan',
    stepNumber: '02',
    title: 'Plan',
    summary:
      'Architect the target system blueprint, model selection strategy, evaluation criteria, and phased delivery milestones.',
    outcomes: [
      'End-to-end reference system architecture',
      'Evaluation benchmarks & latency budgets',
      'Delivery roadmap with clear sprint milestones',
    ],
  },
  {
    id: 'build',
    stepNumber: '03',
    title: 'Build',
    summary:
      'Engineer production-grade pipelines, intelligent agents, APIs, and human-centered interfaces with automated test coverage.',
    outcomes: [
      'Modular model orchestration & data pipelines',
      'Enterprise API & identity integration',
      'Observability, logging & fallback safeguards',
    ],
  },
  {
    id: 'verify',
    stepNumber: '04',
    title: 'Verify',
    summary:
      'Validate accuracy, safety guardrails, load resilience, and real-world user acceptance prior to broad rollout.',
    outcomes: [
      'Automated quality & hallucination regression suites',
      'Load, security & compliance verification',
      'Pilot feedback calibration with domain teams',
    ],
  },
  {
    id: 'scale',
    stepNumber: '05',
    title: 'Scale',
    summary:
      'Operate seamlessly in production with continuous optimization, drift monitoring, and structured capability expansion.',
    outcomes: [
      '24/7 telemetry & cost-performance tuning',
      'Continuous model & knowledge updates',
      'Rollout across global teams & business units',
    ],
  },
];

// Pre-allocated math helpers at module scope (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

interface ParticleSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  phase: number;
  scale: number;
  amp: number;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createHorizonGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(76, 215, 208, 0.14)';
    ctx.lineWidth = 1.1;

    const divisions = 8;
    const step = size / divisions;
    for (let i = 0; i <= divisions; i++) {
      const pos = i * step;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 5);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function StageIcon({ id }: { id: string }) {
  switch (id) {
    case 'discover':
      return <Search className="h-6 w-6 text-[#B6F7FA]" strokeWidth={1.9} />;
    case 'plan':
      return <Network className="h-6 w-6 text-[#B6F7FA]" strokeWidth={1.9} />;
    case 'build':
      return <Code2 className="h-6 w-6 text-[#B6F7FA]" strokeWidth={1.9} />;
    case 'verify':
      return <Check className="h-6 w-6 text-[#B6F7FA]" strokeWidth={2.15} />;
    case 'scale':
      return <Rocket className="h-6 w-6 text-[#B6F7FA]" strokeWidth={1.9} />;
    default:
      return null;
  }
}

export function HowWeWorkSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedStage, setSelectedStage] = useState<DeliveryStage | null>(null);
  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [pulseStepIndex, setPulseStepIndex] = useState(0);

  // Subtle ambient progression pulse cycling through Discover -> Plan -> Build -> Verify -> Scale
  useEffect(() => {
    if (hoveredId || selectedStage || showOverviewModal) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setPulseStepIndex((prev) => (prev + 1) % DELIVERY_STAGES.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [hoveredId, selectedStage, showOverviewModal]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const container = mountRef.current;
    if (!sectionEl || !container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || 440,
    );
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 440;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.6);

    const hemiLight = new THREE.HemisphereLight(0x8be9ee, 0x031820, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xdaf7fa, 1.85);
    keyLight.position.set(3.5, 4, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2cc4c4, 1.45);
    rimLight.position.set(-5, -1.5, -3);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [envTexture];

    // 1. Subtle 3D Tilted Atmospheric Sky Telemetry Plane
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const gridTexture = createHorizonGridTexture(maxAnisotropy);
    disposables.push(gridTexture);

    const gridGeo = new THREE.PlaneGeometry(34, 14);
    const gridMat = new THREE.MeshBasicMaterial({
      map: gridTexture,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const gridMesh = new THREE.Mesh(gridGeo, gridMat);
    gridMesh.position.set(0, 0.4, -2.8);
    gridMesh.rotation.x = -0.25;
    scene.add(gridMesh);
    disposables.push(gridGeo, gridMat);

    // 2. Flowing 3D Cyan-Teal Energy Ribbons drifting above the mountain valley
    const waveGroup = new THREE.Group();
    scene.add(waveGroup);

    const ribbonConfigs = [
      { yOffset: 0.45, zOffset: 0.55, amp: 0.28, freq: 1.2, radius: 0.011, color: 0x4cd7d0, opacity: 0.52 },
      { yOffset: 0.1, zOffset: 0.85, amp: 0.22, freq: 1.55, radius: 0.008, color: 0x68e3e8, opacity: 0.4 },
      { yOffset: -0.45, zOffset: 0.45, amp: 0.2, freq: 1.1, radius: 0.008, color: 0x2cc4c4, opacity: 0.34 },
      { yOffset: 0.8, zOffset: 0.3, amp: 0.24, freq: 1.4, radius: 0.009, color: 0x8be9ee, opacity: 0.36 },
    ];

    const ribbonEntries = ribbonConfigs.map((cfg, idx) => {
      const points: THREE.Vector3[] = [];
      for (let i = 0; i <= 28; i++) {
        const t = i / 28;
        const x = (t - 0.5) * 16;
        const y = cfg.yOffset + Math.sin(t * Math.PI * 2 * cfg.freq + idx) * cfg.amp;
        const z = cfg.zOffset + Math.cos(t * Math.PI * 2 + idx * 0.7) * 0.3;
        points.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeo = new THREE.TubeGeometry(curve, 96, cfg.radius, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 1.35,
        roughness: 0.25,
        metalness: 0.6,
        transparent: true,
        opacity: cfg.opacity,
      });
      const mesh = new THREE.Mesh(tubeGeo, tubeMat);
      waveGroup.add(mesh);
      disposables.push(tubeGeo, tubeMat);
      return { mesh, speed: 0.48 + idx * 0.14, phase: idx * 1.1 };
    });

    // 3. Instanced 3D Luminous Particles drifting upward over the ridge
    const particleCount = 100;
    const particleGeo = new THREE.OctahedronGeometry(0.021, 0);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x4cd7d0,
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.5,
    });
    const instancedParticles = new THREE.InstancedMesh(
      particleGeo,
      particleMat,
      particleCount,
    );
    instancedParticles.frustumCulled = false;
    scene.add(instancedParticles);
    disposables.push(particleGeo, particleMat);

    const palette = [
      new THREE.Color(0x4cd7d0),
      new THREE.Color(0x68e3e8),
      new THREE.Color(0x2cc4c4),
      new THREE.Color(0xb6f2f5),
    ];

    const particleSeeds: ParticleSeed[] = [];
    for (let i = 0; i < particleCount; i++) {
      const seed: ParticleSeed = {
        x: (Math.random() - 0.5) * 14.5,
        y: (Math.random() - 0.5) * 4.4,
        z: (Math.random() - 0.5) * 3.8 + 0.4,
        speed: 0.24 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        scale: 0.5 + Math.random() * 1.1,
        amp: 0.12 + Math.random() * 0.22,
      };
      particleSeeds.push(seed);
      _color.copy(palette[i % palette.length]);
      instancedParticles.setColorAt(i, _color);
    }
    if (instancedParticles.instanceColor) {
      instancedParticles.instanceColor.needsUpdate = true;
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointerTarget = { x: 0, y: 0 };
    const pointerSmoothed = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = sectionEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      pointerTarget.x = Math.max(-1, Math.min(1, nx));
      pointerTarget.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    sectionEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    sectionEl.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
      );
    };
    window.addEventListener('resize', handleResize);

    let disposed = false;
    let contextLostFlag = false;
    let isVisible = true;
    let frameId = 0;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLostFlag = true;
    };
    const handleContextRestored = () => {
      contextLostFlag = false;
      handleResize();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed || contextLostFlag || !isVisible) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const updateScene = (delta: number, elapsed: number) => {
      pointerSmoothed.x = THREE.MathUtils.damp(
        pointerSmoothed.x,
        pointerTarget.x,
        3.5,
        delta,
      );
      pointerSmoothed.y = THREE.MathUtils.damp(
        pointerSmoothed.y,
        pointerTarget.y,
        3.5,
        delta,
      );

      const driftX = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.25) * 0.22;
      const driftY = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.22) * 0.12;
      const driftZ = prefersReducedMotion ? 8.6 : 8.5 + Math.sin(elapsed * 0.28) * 0.22;

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        driftX + pointerSmoothed.x * 0.45,
        3.0,
        delta,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        driftY + pointerSmoothed.y * 0.24,
        3.0,
        delta,
      );
      camera.position.z = THREE.MathUtils.damp(camera.position.z, driftZ, 2.4, delta);
      camera.lookAt(pointerSmoothed.x * 0.14, pointerSmoothed.y * 0.08, 0);

      if (bgLayerRef.current) {
        const rx = (
          -pointerSmoothed.y * 2.8 +
          (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.34) * 1.2)
        ).toFixed(2);
        const ry = (
          pointerSmoothed.x * 3.8 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.28) * 1.8)
        ).toFixed(2);
        const tx = (
          -pointerSmoothed.x * 14 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.26) * 8)
        ).toFixed(1);
        const ty = (
          pointerSmoothed.y * 9 +
          (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.22) * 5)
        ).toFixed(1);
        const scale = (
          1.06 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.3) * 0.018)
        ).toFixed(4);
        bgLayerRef.current.style.transform = `perspective(1100px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`;
      }

      gridTexture.offset.x = (elapsed * 0.015) % 1;
      gridTexture.offset.y = Math.sin(elapsed * 0.1) * 0.03;

      for (let i = 0; i < ribbonEntries.length; i++) {
        const entry = ribbonEntries[i];
        if (!prefersReducedMotion) {
          entry.mesh.position.y =
            Math.sin(elapsed * entry.speed + entry.phase) * 0.12;
          entry.mesh.rotation.z =
            Math.sin(elapsed * 0.3 + entry.phase) * 0.022;
          entry.mesh.position.z =
            Math.cos(elapsed * 0.38 + entry.phase) * 0.14;
        }
      }

      for (let i = 0; i < particleCount; i++) {
        const seed = particleSeeds[i];
        const t = prefersReducedMotion ? 0 : elapsed * seed.speed + seed.phase;
        _dummy.position.set(
          seed.x + Math.sin(t * 0.6) * seed.amp,
          seed.y + Math.cos(t * 0.8) * seed.amp,
          seed.z + Math.sin(t * 0.5) * 0.24,
        );
        _dummy.rotation.set(t * 0.7, t * 0.9, 0);
        const pulseScale = seed.scale * (0.85 + Math.sin(t * 1.4) * 0.2);
        _dummy.scale.setScalar(pulseScale);
        _dummy.updateMatrix();
        instancedParticles.setMatrixAt(i, _dummy.matrix);
      }
      instancedParticles.instanceMatrix.needsUpdate = true;
    };

    const tick = () => {
      if (disposed || contextLostFlag || !isVisible) return;
      const delta = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      updateScene(delta, elapsed);
      renderer.render(scene, camera);

      if (prefersReducedMotion) {
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        if (visible && !isVisible) {
          isVisible = true;
          clock.getDelta();
          tick();
        } else {
          isVisible = visible;
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(sectionEl);

    tick();

    return () => {
      disposed = true;
      contextLostFlag = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      sectionEl.removeEventListener('pointermove', handlePointerMove);
      sectionEl.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-we-work"
      aria-labelledby="how-we-work-heading"
      className="relative z-10 flex min-h-[390px] lg:h-[440px] w-full items-center overflow-hidden border-t border-[#4CD7D0]/18 bg-[#031820] py-12 sm:py-14"
    >
      {/* 1. Moving 3D Perspective Dirty-Blue Summit Landscape Backdrop */}
      <div
        ref={bgLayerRef}
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <img
          src={SUMMIT_BG_URL}
          alt="Misty cyan-teal mountain valley with a lone figure standing on a summit ridge beneath subtle wave lines"
          className="h-full w-full object-cover object-[76%_58%] select-none pointer-events-none"
        />
      </div>

      {/* Dirty-blue contrast scrims preserving crisp legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-[#031820] via-[#031820]/62 to-[#031820]/18"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-14 bg-gradient-to-b from-[#031820]/75 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-14 bg-gradient-to-t from-[#031820]/85 to-transparent"
      />

      {/* 2. Live Transparent Three.js 3D Particles, Waves & Spatial Grid Overlay */}
      <div
        ref={mountRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      {/* 3. Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[340px_1fr] lg:gap-8">
          {/* Left Column */}
          <div className="max-w-[340px]">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-[#4CD7D0]" aria-hidden="true" />
              <p className="font-label text-[11px] font-semibold tracking-[0.22em] uppercase text-[#4CD7D0]">
                How We Work
              </p>
            </div>

            <h2
              id="how-we-work-heading"
              className="mt-3.5 font-display text-[clamp(1.75rem,2.5vw,2.3rem)] font-semibold leading-[1.12] tracking-[-0.015em] text-white [text-wrap:balance]"
            >
              A Proven Delivery Journey
            </h2>

            <p className="mt-3.5 text-[13.5px] leading-[1.58] text-[#D2EEF2]/88">
              A structured approach to turn AI potential into measurable
              impact.
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => setShowOverviewModal(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#4CD7D0] px-5 py-2.5 text-[13px] font-semibold text-[#031820] shadow-[0_0_22px_rgba(76,215,208,0.28)] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#68E3E8] hover:shadow-[0_0_30px_rgba(104,227,232,0.45)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
              >
                <span>Learn How We Work</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right Center: 5 Studio-Lit Floating 3D Medallion Nodes (Discover → Plan → Build → Verify → Scale) */}
          <div className="flex flex-wrap items-start justify-start gap-4 sm:gap-5 lg:justify-center lg:pr-24 xl:pr-32">
            {DELIVERY_STAGES.map((stage, idx) => {
              const isManuallyFocused =
                hoveredId === stage.id || selectedStage?.id === stage.id;
              const isTravelingPulse =
                !hoveredId &&
                !selectedStage &&
                !showOverviewModal &&
                pulseStepIndex === idx;
              const isHighlighted = isManuallyFocused || isTravelingPulse;

              return (
                <div key={stage.id} className="flex items-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredId(stage.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => setSelectedStage(stage)}
                    className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CD7D0]"
                  >
                    <div
                      className="cap-float-anim relative"
                      style={{ animationDelay: `${idx * 0.4}s` }}
                    >
                      {/* Outer studio glow aura */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -inset-2 rounded-full transition-all duration-500 ${
                          isHighlighted
                            ? 'bg-[radial-gradient(circle,rgba(104,227,232,0.42)_0%,rgba(76,215,208,0.12)_55%,transparent_72%)] scale-110 opacity-100'
                            : 'bg-[radial-gradient(circle,rgba(76,215,208,0.22)_0%,transparent_70%)] scale-100 opacity-75 group-hover:scale-110 group-hover:opacity-100'
                        }`}
                      />

                      {/* Glass 3D Medallion */}
                      <div
                        className={`relative flex h-[66px] w-[66px] sm:h-[72px] sm:w-[72px] items-center justify-center overflow-hidden rounded-full border transition-all duration-300 ${
                          isHighlighted
                            ? '-translate-y-1 border-[#B8FAFD] bg-[radial-gradient(circle_at_30%_25%,rgba(104,227,232,0.34),rgba(5,35,45,0.92)_72%)] shadow-[0_12px_28px_rgba(2,16,21,0.7),0_0_30px_rgba(104,227,232,0.45)]'
                            : 'border-[#4CD7D0]/65 bg-[radial-gradient(circle_at_30%_25%,rgba(76,215,208,0.2),rgba(5,35,45,0.85)_72%)] shadow-[0_8px_20px_rgba(2,16,21,0.55),0_0_18px_rgba(76,215,208,0.2)] group-hover:-translate-y-1 group-hover:border-[#B8FAFD]'
                        }`}
                      >
                        {/* Inner bevel highlight ring */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-1 rounded-full border border-[#A5F4F8]/25"
                        />

                        {/* Diagonal specular shine sweep */}
                        <span
                          aria-hidden="true"
                          className="cap-shine-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                          style={{ animationDelay: `${idx * 0.85}s` }}
                        />

                        <StageIcon id={stage.id} />
                      </div>
                    </div>

                    <span
                      className={`mt-3 font-display text-[13.5px] font-medium tracking-wide whitespace-nowrap drop-shadow-[0_2px_6px_rgba(3,24,32,0.95)] transition-colors duration-200 ${
                        isHighlighted
                          ? 'text-[#8BE9EE]'
                          : 'text-white group-hover:text-[#8BE9EE]'
                      }`}
                    >
                      {stage.title}
                    </span>
                  </button>

                  {idx < DELIVERY_STAGES.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className={`-mt-7 hidden sm:block h-4 w-4 shrink-0 transition-all duration-300 ${
                        pulseStepIndex === idx && !hoveredId && !selectedStage
                          ? 'translate-x-0.5 text-[#A5F4F8] drop-shadow-[0_0_8px_rgba(165,244,248,0.8)]'
                          : 'text-[#68E3E8]/65'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Individual Stage Detail Modal */}
      {selectedStage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#021015]/75 p-4"
          onClick={() => setSelectedStage(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#4CD7D0]/25 bg-[#05202A] p-6 text-[#D2EEF2] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#4CD7D0]/55 bg-[#031820]">
                  <StageIcon id={selectedStage.id} />
                </div>
                <div>
                  <p className="font-label text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4CD7D0]">
                    Stage {selectedStage.stepNumber} · How We Work
                  </p>
                  <h3 className="mt-0.5 font-display text-xl font-semibold text-white">
                    {selectedStage.title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStage(null)}
                aria-label="Close delivery stage details"
                className="rounded-lg border border-[#4CD7D0]/20 p-1.5 text-[#AFC8CE] transition-colors hover:border-[#4CD7D0]/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#AFC8CE]">
              {selectedStage.summary}
            </p>

            <ul className="mt-4 space-y-2 border-t border-[#4CD7D0]/15 pt-4">
              {selectedStage.outcomes.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-[#D2EEF2]"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4CD7D0]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedStage(null)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4CD7D0] px-5 py-2 text-xs font-semibold text-[#031820] hover:bg-[#68E3E8] cursor-pointer"
              >
                <span>Done</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Delivery Methodology Overview Modal */}
      {showOverviewModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#021015]/75 p-4"
          onClick={() => setShowOverviewModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#4CD7D0]/25 bg-[#05202A] p-6 text-[#D2EEF2] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-label text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4CD7D0]">
                  How We Work
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                  A Proven Delivery Journey
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOverviewModal(false)}
                aria-label="Close methodology overview"
                className="rounded-lg border border-[#4CD7D0]/20 p-1.5 text-[#AFC8CE] transition-colors hover:border-[#4CD7D0]/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#AFC8CE]">
              Every engagement follows a disciplined five-stage path engineered
              to move organizations safely from discovery to sustained AI scale.
            </p>

            <div className="mt-4 space-y-2 border-t border-[#4CD7D0]/15 pt-4">
              {DELIVERY_STAGES.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => {
                    setShowOverviewModal(false);
                    setSelectedStage(stage);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-[#4CD7D0]/15 bg-[#072833]/75 px-3.5 py-2.5 text-left transition-colors hover:border-[#4CD7D0]/55 hover:bg-[#093240] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#4CD7D0] tabular-nums">
                      {stage.stepNumber}.
                    </span>
                    <span className="font-display text-sm font-medium text-white">
                      {stage.title}
                    </span>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-[#4CD7D0]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
