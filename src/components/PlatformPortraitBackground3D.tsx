import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const RAW_PLATFORM_HEAD_PATH = '/assets/aistudio/31_5be728de.PNG';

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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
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

/**
 * Processes /assets/aistudio/31_5be728de.PNG on an HTML5 canvas to:
 * 1) Strip corner badges and the iStock watermark box seamlessly with smooth feathering
 * 2) Remove dark navy backdrop pixels so the holographic particle head composites directly over #031820
 * 3) Color-grade royal-blue & pink tones cleanly into Noventra dirty-blue cyan-teal (#4CD7D0 / #68E3E8 / #D2EEF2)
 */
function extractDirtyBlueHologramHead(img: HTMLImageElement): string {
  const maxW = 1440;
  const scale = Math.min(1, maxW / Math.max(1, img.naturalWidth));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return RAW_PLATFORM_HEAD_PATH;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Sample deep dark navy backdrop from clean upper region
  const sampleX = Math.round(w * 0.22);
  const sampleY = Math.round(h * 0.14);
  const sampleIdx = (sampleY * w + sampleX) * 4;
  const bgR = data[sampleIdx];
  const bgG = data[sampleIdx + 1];
  const bgB = data[sampleIdx + 2];

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const idx = (y * w + x) * 4;

      // 1. Suppress corner UI icons / stock numeric watermark cleanly
      if ((nx < 0.075 && ny < 0.13) || (nx < 0.125 && ny > 0.89)) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }

      // 2. Smoothly mask & feather out the translucent iStock watermark region on lower-right
      let watermarkMask = 1.0;
      if (nx > 0.56 && ny > 0.53 && ny < 0.85) {
        const fx = smoothstep(0.56, 0.615, nx);
        const fyTop = smoothstep(0.53, 0.585, ny);
        const fyBottom = 1 - smoothstep(0.79, 0.85, ny);
        watermarkMask = 1 - fx * fyTop * fyBottom;
      }

      // Soft outer edge vignette so floating hologram blends effortlessly
      const edgeFadeX =
        smoothstep(0.02, 0.14, nx) * (1 - smoothstep(0.84, 0.98, nx));
      const edgeFadeY =
        smoothstep(0.02, 0.1, ny) * (1 - smoothstep(0.88, 0.985, ny));
      const spatialMask = watermarkMask * edgeFadeX * edgeFadeY;

      if (spatialMask <= 0.01) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const dr = Math.max(0, r - bgR);
      const dg = Math.max(0, g - bgG);
      const db = Math.max(0, b - bgB);
      const signal = Math.max(dr, dg, db);

      // Extract bright particle points & cyan circuit grid; drop dark backdrop
      const baseAlpha = smoothstep(14, 78, signal);
      const finalAlpha = Math.round(baseAlpha * spatialMask * 255);

      if (finalAlpha <= 2) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }

      // Remap royal blue / pinkish-magenta dots to crisp Noventra dirty-blue cyan-teal
      const intensity = Math.min(1, signal / 215);
      const isPeakWhite = r > 175 && g > 205 && b > 225;

      let outR: number;
      let outG: number;
      let outB: number;

      if (isPeakWhite) {
        outR = Math.min(255, Math.round(195 + intensity * 60));
        outG = Math.min(255, Math.round(242 + intensity * 13));
        outB = Math.min(255, Math.round(246 + intensity * 9));
      } else {
        // Blend smoothly between #2CC4C4 -> #4CD7D0 -> #68E3E8 -> #B8FAFD
        outR = Math.min(255, Math.round(22 + intensity * 118));
        outG = Math.min(255, Math.round(135 + intensity * 112));
        outB = Math.min(255, Math.round(145 + intensity * 105));
      }

      data[idx] = outR;
      data[idx + 1] = outG;
      data[idx + 2] = outB;
      data[idx + 3] = finalAlpha;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

function createGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(68, 198, 206, 0.14)';
    ctx.lineWidth = 1.25;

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

    ctx.fillStyle = 'rgba(104, 227, 232, 0.28)';
    for (let x = 0; x <= divisions; x++) {
      for (let y = 0; y <= divisions; y++) {
        ctx.beginPath();
        ctx.arc(x * step, y * step, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 5);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

let cachedHologramSrc: string | null = null;

export function PlatformPortraitBackground3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const portraitLayerRef = useRef<HTMLDivElement | null>(null);
  const [processedSrc, setProcessedSrc] = useState<string | null>(
    cachedHologramSrc,
  );

  useEffect(() => {
    if (cachedHologramSrc) {
      setProcessedSrc(cachedHologramSrc);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      try {
        const cleanUrl = extractDirtyBlueHologramHead(img);
        cachedHologramSrc = cleanUrl;
        setProcessedSrc(cleanUrl);
      } catch {
        setProcessedSrc(null);
      }
    };
    img.src = RAW_PLATFORM_HEAD_PATH;

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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
      container.clientHeight || window.innerHeight,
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
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    // Dirty-blue / cyan-teal three-point studio lighting matching homepage
    const hemiLight = new THREE.HemisphereLight(0x68e3e8, 0x031820, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xdaf7fa, 1.85);
    keyLight.position.set(4, 3.5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2cc4c4, 1.5);
    rimLight.position.set(-5, -1.5, -3);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [envTexture];

    // 1. Background 3D spatial telemetry grid plane
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const gridTexture = createGridTexture(maxAnisotropy);
    disposables.push(gridTexture);

    const gridGeo = new THREE.PlaneGeometry(36, 22);
    const gridMat = new THREE.MeshBasicMaterial({
      map: gridTexture,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const gridMesh = new THREE.Mesh(gridGeo, gridMat);
    gridMesh.position.set(0, 0, -2.6);
    scene.add(gridMesh);
    disposables.push(gridGeo, gridMat);

    // 2. Subtle 3D Orbital Telemetry Rings framing the holographic head on the right
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(1.65, 0.05, -0.5);
    scene.add(orbitGroup);

    const ringConfigs = [
      { radius: 2.35, tube: 0.008, color: 0x4cd7d0, opacity: 0.34, tiltX: 1.08, tiltY: 0.38 },
      { radius: 3.15, tube: 0.006, color: 0x68e3e8, opacity: 0.22, tiltX: -0.96, tiltY: -0.44 },
    ];

    const orbitMeshes = ringConfigs.map((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, 96);
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = cfg.tiltX;
      mesh.rotation.y = cfg.tiltY;
      orbitGroup.add(mesh);
      disposables.push(geo, mat);
      return mesh;
    });

    // 3. Composite 3D Glowing Neural Wave Ribbons in dirty-blue / cyan-teal
    const waveGroup = new THREE.Group();
    scene.add(waveGroup);

    const ribbonConfigs = [
      { yOffset: -0.95, zOffset: 0.65, amp: 0.42, freq: 1.3, radius: 0.015, color: 0x4cd7d0, opacity: 0.56 },
      { yOffset: -0.55, zOffset: 0.95, amp: 0.34, freq: 1.7, radius: 0.011, color: 0x68e3e8, opacity: 0.46 },
      { yOffset: 0.25, zOffset: 0.45, amp: 0.28, freq: 1.1, radius: 0.01, color: 0x2cc4c4, opacity: 0.38 },
      { yOffset: 0.85, zOffset: 1.15, amp: 0.22, freq: 1.9, radius: 0.008, color: 0x8be9ee, opacity: 0.34 },
      { yOffset: -1.35, zOffset: 0.35, amp: 0.38, freq: 1.5, radius: 0.012, color: 0x35b8c2, opacity: 0.44 },
    ];

    const ribbonEntries = ribbonConfigs.map((cfg, idx) => {
      const points: THREE.Vector3[] = [];
      for (let i = 0; i <= 28; i++) {
        const t = i / 28;
        const x = (t - 0.5) * 16;
        const y =
          cfg.yOffset + Math.sin(t * Math.PI * 2 * cfg.freq + idx) * cfg.amp;
        const z = cfg.zOffset + Math.cos(t * Math.PI * 2 + idx * 0.7) * 0.35;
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
      return { mesh, speed: 0.55 + idx * 0.14, phase: idx * 1.1 };
    });

    // 4. Instanced 3D Digital Point-Cloud Particles floating across depth layers
    const particleCount = 150;
    const particleGeo = new THREE.OctahedronGeometry(0.028, 0);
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
        y: (Math.random() - 0.5) * 7.8,
        z: (Math.random() - 0.5) * 4.5 + 0.4,
        speed: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        scale: 0.55 + Math.random() * 1.2,
        amp: 0.14 + Math.random() * 0.28,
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
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pointerTarget.x = nx;
      pointerTarget.y = ny;
    };

    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    window.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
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
          if (disposed || contextLostFlag) return;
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

      const driftX = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.28) * 0.28;
      const driftY = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.22) * 0.14;
      const driftZ = prefersReducedMotion
        ? 7.6
        : 7.5 + Math.sin(elapsed * 0.32) * 0.26;

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        driftX + pointerSmoothed.x * 0.52,
        3.0,
        delta,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        driftY + pointerSmoothed.y * 0.32,
        3.0,
        delta,
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        driftZ,
        2.4,
        delta,
      );
      camera.lookAt(pointerSmoothed.x * 0.15, pointerSmoothed.y * 0.1, 0);

      if (portraitLayerRef.current) {
        const rx = (
          -pointerSmoothed.y * 3.8 +
          (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.36) * 1.5)
        ).toFixed(2);
        const ry = (
          pointerSmoothed.x * 4.8 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.31) * 2.4)
        ).toFixed(2);
        const tx = (
          -pointerSmoothed.x * 16 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.28) * 10)
        ).toFixed(1);
        const ty = (
          pointerSmoothed.y * 10 +
          (prefersReducedMotion ? 0 : Math.cos(elapsed * 0.24) * 6)
        ).toFixed(1);
        const scale = (
          1.08 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.32) * 0.022)
        ).toFixed(4);
        portraitLayerRef.current.style.transform = `perspective(1100px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`;
      }

      gridTexture.offset.x = (elapsed * 0.018) % 1;
      gridTexture.offset.y = Math.sin(elapsed * 0.12) * 0.04;

      if (!prefersReducedMotion) {
        orbitMeshes[0].rotation.z = elapsed * 0.14;
        orbitMeshes[1].rotation.z = -elapsed * 0.11;
        orbitGroup.position.y = 0.05 + Math.sin(elapsed * 0.45) * 0.08;
      }

      for (let i = 0; i < ribbonEntries.length; i++) {
        const entry = ribbonEntries[i];
        if (!prefersReducedMotion) {
          entry.mesh.position.y =
            Math.sin(elapsed * entry.speed + entry.phase) * 0.12;
          entry.mesh.rotation.z =
            Math.sin(elapsed * 0.32 + entry.phase) * 0.025;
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
      if (disposed || contextLostFlag) return;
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

    tick();

    return () => {
      disposed = true;
      contextLostFlag = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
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
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#031820]">
      {/* Subtle radiant cyan-teal studio backlight halo behind the right holographic profile */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(76,215,208,0.18)_0%,rgba(44,196,196,0.06)_48%,transparent_72%)]"
      />

      {/* Moving 3D Perspective Holographic Head Layer shifted toward the right like the homepage neural woman */}
      <div className="pointer-events-none absolute inset-0 lg:translate-x-[14%]">
        <div
          ref={portraitLayerRef}
          className="flex h-full w-full items-center justify-center will-change-transform"
        >
          <img
            src={processedSrc ?? RAW_PLATFORM_HEAD_PATH}
            alt="Glowing cyan-teal 3D digital particle side-profile silhouette framed over circuit intelligence nodes"
            className={`h-full w-full object-cover object-center select-none pointer-events-none transition-opacity duration-300 drop-shadow-[0_0_28px_rgba(76,215,208,0.3)] ${
              processedSrc ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </div>

      {/* Transparent Live Three.js WebGL Ribbons, Orbit Rings, Grid & Particles */}
      <div
        ref={mountRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}
