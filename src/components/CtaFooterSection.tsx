import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowRight } from 'lucide-react';
import { NoventraCornerLogo } from './NoventraCornerLogo';

const CTA_HORIZON_BG_URL =
  '/src/assets/images/cta_neural_horizon_1796897860847.jpg';

export type FooterNavKey =
  | 'ecosystem'
  | 'solutions'
  | 'platforms'
  | 'insights'
  | 'company'
  | 'careers';

interface CtaFooterSectionProps {
  onDiscussProject: () => void;
  onSelectNav: (key: FooterNavKey) => void;
  onExploreEcosystem?: () => void;
}

const FOOTER_LINKS: { key: FooterNavKey; label: string }[] = [
  { key: 'ecosystem', label: 'Ecosystem' },
  { key: 'solutions', label: 'Solutions' },
  { key: 'platforms', label: 'Platforms' },
  { key: 'insights', label: 'Insights' },
  { key: 'company', label: 'Company' },
  { key: 'careers', label: 'Careers' },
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

export function CtaFooterSection({
  onDiscussProject,
  onSelectNav,
  onExploreEcosystem,
}: CtaFooterSectionProps) {
  const bannerRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bannerEl = bannerRef.current;
    const container = mountRef.current;
    if (!bannerEl || !container) return;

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
      container.clientHeight || 300,
    );
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 300;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.2);

    const hemiLight = new THREE.HemisphereLight(0x8be9ee, 0x031820, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xdaf7fa, 1.9);
    keyLight.position.set(4, 3.5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2cc4c4, 1.4);
    rimLight.position.set(-4.5, -1.5, -3);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [envTexture];

    // 1. Sweeping 3D Cyan-Teal Fiber-Optic Wave Ribbons
    const waveGroup = new THREE.Group();
    scene.add(waveGroup);

    const ribbonConfigs = [
      { yOffset: 0.55, zOffset: 0.45, amp: 0.36, freq: 1.1, radius: 0.012, color: 0x4cd7d0, opacity: 0.58 },
      { yOffset: 0.18, zOffset: 0.78, amp: 0.28, freq: 1.45, radius: 0.009, color: 0x68e3e8, opacity: 0.44 },
      { yOffset: 0.85, zOffset: 0.28, amp: 0.32, freq: 0.95, radius: 0.008, color: 0x8be9ee, opacity: 0.36 },
      { yOffset: -0.35, zOffset: 0.4, amp: 0.22, freq: 1.3, radius: 0.008, color: 0x2cc4c4, opacity: 0.34 },
    ];

    const ribbonEntries = ribbonConfigs.map((cfg, idx) => {
      const points: THREE.Vector3[] = [];
      for (let i = 0; i <= 30; i++) {
        const t = i / 30;
        const x = (t - 0.5) * 16.5;
        const y =
          cfg.yOffset +
          Math.sin(t * Math.PI * 2 * cfg.freq + idx * 0.8) * cfg.amp;
        const z = cfg.zOffset + Math.cos(t * Math.PI * 2 + idx * 0.7) * 0.34;
        points.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeo = new THREE.TubeGeometry(curve, 96, cfg.radius, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 1.4,
        roughness: 0.22,
        metalness: 0.65,
        transparent: true,
        opacity: cfg.opacity,
      });
      const mesh = new THREE.Mesh(tubeGeo, tubeMat);
      waveGroup.add(mesh);
      disposables.push(tubeGeo, tubeMat);
      return { mesh, speed: 0.46 + idx * 0.14, phase: idx * 1.15 };
    });

    // 2. Subtle Glowing 3D Orbital Halo Rings behind the right CTAs
    const ringGroup = new THREE.Group();
    ringGroup.position.set(2.4, 0.1, -0.6);
    scene.add(ringGroup);

    const ringSpecs = [
      { radius: 2.35, tube: 0.007, color: 0x4cd7d0, opacity: 0.32, tiltX: 1.12, tiltY: 0.35 },
      { radius: 3.15, tube: 0.006, color: 0x8be9ee, opacity: 0.22, tiltX: -1.04, tiltY: -0.4 },
    ];

    const ringMeshes = ringSpecs.map((spec) => {
      const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 10, 96);
      const mat = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = spec.tiltX;
      mesh.rotation.y = spec.tiltY;
      ringGroup.add(mesh);
      disposables.push(geo, mat);
      return mesh;
    });

    // 3. Instanced 3D Luminous Cyan Particles drifting along the wave horizon
    const particleCount = 90;
    const particleGeo = new THREE.OctahedronGeometry(0.02, 0);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x4cd7d0,
      emissiveIntensity: 1.4,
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
        y: (Math.random() - 0.5) * 3.4,
        z: (Math.random() - 0.5) * 3.2 + 0.4,
        speed: 0.26 + Math.random() * 0.58,
        phase: Math.random() * Math.PI * 2,
        scale: 0.5 + Math.random() * 1.05,
        amp: 0.1 + Math.random() * 0.2,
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
      const rect = bannerEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      pointerTarget.x = Math.max(-1, Math.min(1, nx));
      pointerTarget.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    bannerEl.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    bannerEl.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 300;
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

      const driftX = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.25) * 0.2;
      const driftY = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.22) * 0.1;
      const driftZ = prefersReducedMotion
        ? 8.2
        : 8.15 + Math.sin(elapsed * 0.28) * 0.18;

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        driftX + pointerSmoothed.x * 0.4,
        3.0,
        delta,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        driftY + pointerSmoothed.y * 0.22,
        3.0,
        delta,
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        driftZ,
        2.4,
        delta,
      );
      camera.lookAt(pointerSmoothed.x * 0.14, pointerSmoothed.y * 0.08, 0);

      if (bgLayerRef.current) {
        const rx = (
          -pointerSmoothed.y * 2.5 +
          (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.34) * 1.1)
        ).toFixed(2);
        const ry = (
          pointerSmoothed.x * 3.5 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.28) * 1.6)
        ).toFixed(2);
        const tx = (
          -pointerSmoothed.x * 12 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.26) * 7)
        ).toFixed(1);
        const ty = (
          pointerSmoothed.y * 8 +
          (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.22) * 4)
        ).toFixed(1);
        const scale = (
          1.06 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.3) * 0.016)
        ).toFixed(4);
        bgLayerRef.current.style.transform = `perspective(1100px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`;
      }

      for (let i = 0; i < ribbonEntries.length; i++) {
        const entry = ribbonEntries[i];
        if (!prefersReducedMotion) {
          entry.mesh.position.y =
            Math.sin(elapsed * entry.speed + entry.phase) * 0.12;
          entry.mesh.rotation.z =
            Math.sin(elapsed * 0.32 + entry.phase) * 0.025;
          entry.mesh.position.z =
            Math.cos(elapsed * 0.38 + entry.phase) * 0.14;
        }
      }

      if (!prefersReducedMotion) {
        ringMeshes[0].rotation.z = elapsed * 0.16;
        ringMeshes[1].rotation.z = -elapsed * 0.12;
        ringGroup.position.y = Math.sin(elapsed * 0.4) * 0.08;
      }

      for (let i = 0; i < particleCount; i++) {
        const seed = particleSeeds[i];
        const t = prefersReducedMotion ? 0 : elapsed * seed.speed + seed.phase;
        _dummy.position.set(
          seed.x + Math.sin(t * 0.65) * seed.amp,
          seed.y + Math.cos(t * 0.8) * seed.amp,
          seed.z + Math.sin(t * 0.5) * 0.22,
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
    observer.observe(bannerEl);

    tick();

    return () => {
      disposed = true;
      contextLostFlag = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      bannerEl.removeEventListener('pointermove', handlePointerMove);
      bannerEl.removeEventListener('pointerleave', handlePointerLeave);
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

  const handleExploreEcosystem = () => {
    if (onExploreEcosystem) {
      onExploreEcosystem();
      return;
    }
    const ecosystemEl = document.getElementById('ecosystem');
    if (ecosystemEl) {
      ecosystemEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    document
      .getElementById('capabilities')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Bottom Conversion Banner */}
      <section
        ref={bannerRef}
        id="contact-cta"
        aria-labelledby="cta-heading"
        className="relative z-10 flex min-h-[260px] lg:h-[296px] w-full items-center overflow-hidden border-t border-[#4CD7D0]/18 bg-[#031820] py-12 sm:py-14"
      >
        {/* 1. Moving 3D Perspective Silky Fiber-Optic Wave Graphic */}
        <div
          ref={bgLayerRef}
          className="pointer-events-none absolute inset-0 z-0 will-change-transform"
        >
          <img
            src={CTA_HORIZON_BG_URL}
            alt="Glowing translucent cyan-teal 3D fiber-optic waves sweeping across dark ocean space"
            className="h-full w-full object-cover object-center select-none pointer-events-none"
          />
        </div>

        {/* Edge Scrims keeping copy crisp while allowing luminous ribbons to shine */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-[#031820]/94 via-[#031820]/50 to-[#031820]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-12 bg-gradient-to-b from-[#031820]/75 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-14 bg-gradient-to-t from-[#021015]/85 to-transparent"
        />

        {/* 2. Live Transparent Three.js 3D Ribbons, Orbital Halos & Particles */}
        <div
          ref={mountRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />

        {/* 3. Foreground Split Row */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-[600px]">
              <h2
                id="cta-heading"
                className="font-display text-[clamp(1.75rem,2.7vw,2.45rem)] font-semibold leading-[1.12] tracking-[-0.015em] text-white [text-wrap:balance]"
              >
                Let’s build what comes next.
              </h2>
              <p className="mt-2.5 text-[14px] sm:text-[15px] leading-[1.58] text-[#D2EEF2]/88">
                Partner with Noventra to turn your technology ambitions into
                reality.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <button
                type="button"
                onClick={onDiscussProject}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#4CD7D0] px-6 py-3 text-[13.5px] font-semibold text-[#031820] shadow-[0_0_24px_rgba(76,215,208,0.34)] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#68E3E8] hover:shadow-[0_0_32px_rgba(104,227,232,0.5)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
              >
                <span
                  aria-hidden="true"
                  className="cap-shine-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />
                <span className="relative z-10">Discuss a Project</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={handleExploreEcosystem}
                className="inline-flex items-center gap-2 rounded-full border border-[#4CD7D0]/55 bg-[#05232D]/85 px-6 py-3 text-[13.5px] font-medium text-[#D2EEF2] shadow-[0_0_20px_rgba(76,215,208,0.16)] whitespace-nowrap shrink-0 transition-all duration-150 hover:border-[#68E3E8] hover:bg-[#083442] hover:text-white hover:shadow-[0_0_26px_rgba(104,227,232,0.32)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CD7D0]"
              >
                <span>Explore Our Ecosystem</span>
                <ArrowRight className="h-4 w-4 text-[#4CD7D0]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Site Footer */}
      <footer className="relative z-10 border-t border-[#4CD7D0]/15 bg-[#021015] py-7 sm:py-9">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          {/* Left: Brand Lockup + Divider + Tagline */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label="Back to top — Noventra Technologies"
              className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CD7D0]"
            >
              <NoventraCornerLogo className="!w-[132px] sm:!w-[148px]" />
            </a>

            <span
              aria-hidden="true"
              className="hidden sm:block h-7 w-px bg-[#4CD7D0]/25"
            />

            <p className="max-w-[235px] text-[12px] leading-[1.48] text-[#AFC8CE]">
              A global AI technology ecosystem for a smarter, more intelligent
              future.
            </p>
          </div>

          {/* Center: Navigation Links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5"
          >
            {FOOTER_LINKS.map((link) => (
              <button
                key={link.key}
                type="button"
                onClick={() => onSelectNav(link.key)}
                className="text-[13px] font-medium text-[#AFC8CE] transition-colors duration-150 hover:text-[#4CD7D0] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CD7D0]"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Right: Copyright */}
          <p className="text-[12px] text-[#79949B] whitespace-nowrap">
            © 2025 Noventra Technologies. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
