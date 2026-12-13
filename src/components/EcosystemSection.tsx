import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowRight, X } from 'lucide-react';

const ECOSYSTEM_STACK_IMAGE_URL =
  '/src/assets/images/ecosystem_connected_stack_1796895485506.jpg';

interface EcosystemPillar {
  id: string;
  label: string;
  summary: string;
  capabilities: string[];
}

const PILLARS: EcosystemPillar[] = [
  {
    id: 'platforms',
    label: 'Intelligent Platforms',
    summary:
      'Unified orchestration, agentic frameworks, and modular AI platforms built for reliable enterprise-wide deployment.',
    capabilities: [
      'Multi-model routing & evaluation gates',
      'Enterprise agent orchestration & guardrails',
      'Composable APIs for rapid product delivery',
    ],
  },
  {
    id: 'infrastructure',
    label: 'AI Infrastructure',
    summary:
      'High-throughput compute architecture, hybrid cloud foundations, and low-latency inference pipelines tuned for scale.',
    capabilities: [
      'Distributed GPU cluster & serving optimization',
      'Zero-trust security & compliance boundaries',
      'Automated CI/CD for continuous AI operations',
    ],
  },
  {
    id: 'data',
    label: 'Data Intelligence',
    summary:
      'Real-time streaming, governed lakehouses, and semantic knowledge graphs that turn raw data into actionable context.',
    capabilities: [
      'Unified vector & relational knowledge stores',
      'End-to-end lineage & data quality pipelines',
      'Real-time telemetry & analytical intelligence',
    ],
  },
  {
    id: 'engineering',
    label: 'Engineering Excellence',
    summary:
      'Disciplined software craftsmanship uniting full-stack systems engineering, automated testing, and resilient architectures.',
    capabilities: [
      'Production-grade microservices & event meshes',
      'Observability, SLA governance & fault tolerance',
      'Human-centered interfaces for complex workflows',
    ],
  },
  {
    id: 'talent',
    label: 'Global Talent',
    summary:
      'Multidisciplinary AI researchers, systems architects, and delivery specialists collaborating seamlessly across borders.',
    capabilities: [
      'Embedded AI & ML engineering squads',
      'Cross-functional architecture leadership',
      'Continuous capability transfer to internal teams',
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

export function EcosystemSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stackLayerRef = useRef<HTMLDivElement | null>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedPillar, setSelectedPillar] = useState<EcosystemPillar | null>(
    null,
  );
  const [showOverviewModal, setShowOverviewModal] = useState(false);

  const activeId = hoveredId ?? selectedPillar?.id ?? 'platforms';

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
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || 460,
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
    const height = container.clientHeight || 460;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.8);

    const hemiLight = new THREE.HemisphereLight(0x8be9ee, 0x031820, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xdaf7fa, 1.85);
    keyLight.position.set(3.5, 4, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2cc4c4, 1.5);
    rimLight.position.set(-5, -2, -3);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [envTexture];

    // 1. 3D Glowing Orbital Data Rings encircling the compact ecosystem core
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0.45, -0.05, 0.25);
    scene.add(orbitGroup);

    const ringConfigs = [
      { radius: 1.75, tube: 0.006, tiltX: 1.24, tiltY: 0.12, color: 0x4cd7d0, opacity: 0.34 },
      { radius: 2.15, tube: 0.005, tiltX: 1.18, tiltY: -0.18, color: 0x68e3e8, opacity: 0.24 },
    ];

    const ringEntries = ringConfigs.map((cfg, idx) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96);
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 1.4,
        roughness: 0.25,
        metalness: 0.65,
        transparent: true,
        opacity: cfg.opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.tiltX, cfg.tiltY, 0);
      orbitGroup.add(mesh);
      disposables.push(geo, mat);
      return { mesh, baseTiltX: cfg.tiltX, speed: 0.28 + idx * 0.15 };
    });

    // 2. Flowing 3D Neural Energy Ribbons across the stack depth
    const waveGroup = new THREE.Group();
    scene.add(waveGroup);

    const ribbonConfigs = [
      { yOffset: -0.85, zOffset: 0.5, amp: 0.28, freq: 1.25, radius: 0.011, color: 0x4cd7d0, opacity: 0.48 },
      { yOffset: -0.45, zOffset: 0.85, amp: 0.22, freq: 1.65, radius: 0.008, color: 0x68e3e8, opacity: 0.36 },
      { yOffset: 0.3, zOffset: 0.4, amp: 0.18, freq: 1.15, radius: 0.007, color: 0x2cc4c4, opacity: 0.28 },
      { yOffset: -1.15, zOffset: 0.25, amp: 0.24, freq: 1.45, radius: 0.009, color: 0x8be9ee, opacity: 0.34 },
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
      return { mesh, speed: 0.52 + idx * 0.14, phase: idx * 1.1 };
    });

    // 3. Instanced 3D Neural Data Particles floating around the stack
    const particleCount = 95;
    const particleGeo = new THREE.OctahedronGeometry(0.02, 0);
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
        x: (Math.random() - 0.5) * 14,
        y: (Math.random() - 0.5) * 4.5,
        z: (Math.random() - 0.5) * 3.8 + 0.4,
        speed: 0.26 + Math.random() * 0.62,
        phase: Math.random() * Math.PI * 2,
        scale: 0.5 + Math.random() * 1.05,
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

    const handlePointerMove = (event: PointerEvent) => {
      const rect = sectionEl.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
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
      const h = container.clientHeight || 460;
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

      const driftX = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.28) * 0.22;
      const driftY = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.24) * 0.12;
      const driftZ = prefersReducedMotion ? 8.8 : 8.7 + Math.sin(elapsed * 0.3) * 0.22;

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        driftX + pointerSmoothed.x * 0.45,
        3.0,
        delta,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        driftY + pointerSmoothed.y * 0.25,
        3.0,
        delta,
      );
      camera.position.z = THREE.MathUtils.damp(camera.position.z, driftZ, 2.4, delta);
      camera.lookAt(pointerSmoothed.x * 0.14, pointerSmoothed.y * 0.08, 0);

      if (stackLayerRef.current) {
        const rx = (
          -pointerSmoothed.y * 3.5 +
          (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.36) * 1.5)
        ).toFixed(2);
        const ry = (
          pointerSmoothed.x * 4.5 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.31) * 2.2)
        ).toFixed(2);
        const tx = (
          -pointerSmoothed.x * 12 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.28) * 7)
        ).toFixed(1);
        const ty = (
          pointerSmoothed.y * 8 +
          (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.26) * 5)
        ).toFixed(1);
        const scale = (
          1.0 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.32) * 0.015)
        ).toFixed(4);
        stackLayerRef.current.style.transform = `perspective(1100px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`;
      }

      for (let i = 0; i < ringEntries.length; i++) {
        const ring = ringEntries[i];
        if (!prefersReducedMotion) {
          ring.mesh.rotation.z = elapsed * ring.speed;
          ring.mesh.rotation.x =
            ring.baseTiltX + Math.sin(elapsed * 0.45 + i) * 0.04;
        }
      }

      for (let i = 0; i < ribbonEntries.length; i++) {
        const entry = ribbonEntries[i];
        if (!prefersReducedMotion) {
          entry.mesh.position.y =
            Math.sin(elapsed * entry.speed + entry.phase) * 0.12;
          entry.mesh.rotation.z =
            Math.sin(elapsed * 0.32 + entry.phase) * 0.024;
          entry.mesh.position.z =
            Math.cos(elapsed * 0.4 + entry.phase) * 0.14;
        }
      }

      for (let i = 0; i < particleCount; i++) {
        const seed = particleSeeds[i];
        const t = prefersReducedMotion ? 0 : elapsed * seed.speed + seed.phase;
        _dummy.position.set(
          seed.x + Math.sin(t * 0.6) * seed.amp,
          seed.y + Math.cos(t * 0.8) * seed.amp,
          seed.z + Math.sin(t * 0.5) * 0.25,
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
      id="ecosystem"
      aria-labelledby="ecosystem-heading"
      className="relative z-10 flex min-h-[420px] lg:h-[460px] w-full items-center overflow-hidden border-t border-[#4CD7D0]/18 bg-[#031820] py-10 sm:py-12"
    >
      {/* 1. Moving 3D Perspective Background Image Layer sized cleanly by height so all 5 tiers stay compact & uncropped */}
      <div
        ref={stackLayerRef}
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center lg:justify-end lg:pr-[16%] will-change-transform"
      >
        <img
          src={ECOSYSTEM_STACK_IMAGE_URL}
          alt="Five glowing translucent cyan-teal glass circuit platforms stacked in 3D beneath a radiant AI processor core"
          className="h-full max-h-[460px] w-auto max-w-none object-contain select-none pointer-events-none [mask-image:radial-gradient(ellipse_62%_88%_at_60%_50%,#000_52%,transparent_96%)]"
        />
      </div>

      {/* Edge scrims for clean copy contrast on the left & right labels without obscuring the 3D stack */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-[#031820]/95 via-transparent to-[#031820]/88"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-14 bg-gradient-to-b from-[#031820]/75 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-14 bg-gradient-to-t from-[#031820]/80 to-transparent"
      />

      {/* 2. Live Transparent Three.js 3D Particles, Waves & Orbital Rings Overlay */}
      <div
        ref={mountRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      {/* 3. Foreground Content + Aligned 5 Pillar Callouts */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(280px,390px)_1fr_auto] lg:gap-6">
          {/* Left Content Column */}
          <div className="max-w-[390px]">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-[#4CD7D0]" aria-hidden="true" />
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#4CD7D0]">
                Our Ecosystem
              </p>
            </div>

            <h2
              id="ecosystem-heading"
              className="mt-3.5 font-display text-[clamp(1.7rem,2.5vw,2.25rem)] font-semibold leading-[1.12] tracking-[-0.015em] text-white [text-wrap:balance]"
            >
              A Connected AI Technology Ecosystem
            </h2>

            <p className="mt-3.5 text-[13.5px] leading-[1.58] text-[#D2EEF2]/85">
              From intelligent infrastructure to business solutions, Noventra
              brings together the building blocks of an AI-powered future.
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => setShowOverviewModal(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#4CD7D0]/55 bg-[#05232D]/85 px-5 py-2.5 text-[13px] font-medium text-[#D2EEF2] shadow-[0_0_20px_rgba(76,215,208,0.2)] transition-all duration-150 hover:border-[#68E3E8] hover:bg-[#083442] hover:text-white hover:shadow-[0_0_26px_rgba(104,227,232,0.34)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
              >
                <span>Discover Our Ecosystem</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#4CD7D0]" />
              </button>
            </div>
          </div>

          {/* Center open frame so the photorealistic 3D stack moves cleanly in view */}
          <div className="hidden min-h-[220px] lg:block" aria-hidden="true" />

          {/* Right Callout Spine: compact height matching the 5 stacked plates */}
          <div className="relative flex flex-col justify-between gap-3 sm:gap-3.5 lg:min-h-[215px] lg:py-1">
            {/* Continuous subtle vertical spine line joining all 5 nodes on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute left-[70px] top-[10px] bottom-[10px] w-px bg-[#4CD7D0]/35"
            />

            {PILLARS.map((pillar) => {
              const isActive = activeId === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(pillar.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedPillar(pillar)}
                  className="group relative flex items-center gap-3.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CD7D0]"
                >
                  {/* Horizontal connector line from stack edge to spine dot */}
                  <span
                    aria-hidden="true"
                    className={`hidden lg:block h-px w-12 transition-all duration-150 ${
                      isActive
                        ? 'bg-[#8BE9EE] shadow-[0_0_8px_rgba(139,233,238,0.85)]'
                        : 'bg-[#4CD7D0]/45 group-hover:bg-[#8BE9EE]'
                    }`}
                  />

                  {/* Glowing Anchor Node */}
                  <span
                    aria-hidden="true"
                    className="relative flex h-4 w-4 shrink-0 items-center justify-center"
                  >
                    <span
                      className={`absolute inset-0 rounded-full transition-transform duration-150 ${
                        isActive
                          ? 'scale-125 bg-[#4CD7D0]/35'
                          : 'scale-100 bg-[#4CD7D0]/18 group-hover:scale-125'
                      }`}
                    />
                    <span
                      className={`h-2 w-2 rounded-full transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#A5F4F8] shadow-[0_0_10px_#68E3E8]'
                          : 'bg-[#4CD7D0] group-hover:bg-[#A5F4F8]'
                      }`}
                    />
                  </span>

                  {/* Callout Label */}
                  <span
                    className={`text-[13.5px] whitespace-nowrap transition-colors duration-150 ${
                      isActive
                        ? 'font-semibold text-white'
                        : 'font-medium text-[#D2EEF2]/90 group-hover:text-white'
                    }`}
                  >
                    {pillar.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Pillar Detail Modal */}
      {selectedPillar && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#021015]/75 p-4"
          onClick={() => setSelectedPillar(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#4CD7D0]/25 bg-[#05202A] p-6 text-[#D2EEF2] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4CD7D0]">
                  Our Ecosystem
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-white">
                  {selectedPillar.label}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPillar(null)}
                aria-label="Close ecosystem layer details"
                className="rounded-lg border border-[#4CD7D0]/20 p-1.5 text-[#AFC8CE] transition-colors hover:border-[#4CD7D0]/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#AFC8CE]">
              {selectedPillar.summary}
            </p>

            <ul className="mt-4 space-y-2 border-t border-[#4CD7D0]/15 pt-4">
              {selectedPillar.capabilities.map((item) => (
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
                onClick={() => setSelectedPillar(null)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4CD7D0] px-5 py-2 text-xs font-semibold text-[#031820] hover:bg-[#68E3E8] cursor-pointer"
              >
                <span>Done</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discover Our Ecosystem Overview Modal */}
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
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4CD7D0]">
                  Our Ecosystem
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                  A Connected AI Technology Ecosystem
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOverviewModal(false)}
                aria-label="Close ecosystem overview"
                className="rounded-lg border border-[#4CD7D0]/20 p-1.5 text-[#AFC8CE] transition-colors hover:border-[#4CD7D0]/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#AFC8CE]">
              Each architectural layer reinforces the next—uniting global talent,
              engineering excellence, governed data, resilient infrastructure,
              and intelligent platforms into one cohesive operating foundation.
            </p>

            <div className="mt-4 space-y-2 border-t border-[#4CD7D0]/15 pt-4">
              {PILLARS.map((pillar, idx) => (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => {
                    setShowOverviewModal(false);
                    setSelectedPillar(pillar);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-[#4CD7D0]/15 bg-[#072833]/75 px-3.5 py-2.5 text-left transition-colors hover:border-[#4CD7D0]/55 hover:bg-[#093240] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-[#4CD7D0] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="text-sm font-medium text-white">
                      {pillar.label}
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
