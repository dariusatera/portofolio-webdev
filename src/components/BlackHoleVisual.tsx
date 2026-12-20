import { useEffect, useRef, type RefObject } from 'react';

interface BlackHoleVisualProps {
  pointerRef: RefObject<{ x: number; y: number }>;
  scrollProgressRef: RefObject<number>;
  observeTargetRef?: RefObject<HTMLElement | null>;
}

interface PlasmaArc {
  radiusNorm: number;
  angle: number;
  speed: number;
  span: number;
  width: number;
  alpha: number;
  infallRate: number;
  coolTone: boolean;
}

interface DustSpeck {
  x: number; // normalized in horizonR units
  y: number;
  size: number;
  alpha: number;
  phase: number;
  drift: number;
}

interface InfallGlint {
  angle: number;
  age: number;
  duration: number;
  size: number;
  intensity: number;
}

interface OffscreenAssets {
  diskInner: HTMLCanvasElement;
  diskOuter: HTMLCanvasElement;
  lensArcs: HTMLCanvasElement;
  ambient: CanvasGradient;
  shadow: CanvasGradient;
  photonPrimary: CanvasGradient;
  photonEcho: CanvasGradient;
  dopplerLeft: CanvasGradient;
}

const PLASMA_ARC_COUNT = 82;
const DUST_COUNT = 30;
const GLINT_COUNT = 5;
const DISK_TEX_SIZE = 512;
const DISK_TILT_ANGLE = -0.22; // ~ -12.6 deg cinematic tilt
const DISK_FLATTEN = 0.255; // equatorial 3D perspective flattening
const DISK_OUTER_RADIUS_NORM = 2.16;

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createPlasmaArc(randomRadius = true): PlasmaArc {
  const radiusNorm = randomRadius
    ? 1.04 + Math.pow(Math.random(), 1.55) * 1.1
    : 1.92 + Math.random() * 0.28;
  return {
    radiusNorm,
    angle: Math.random() * Math.PI * 2,
    speed: 0.4 + Math.random() * 0.26,
    span: 0.14 + Math.random() * 0.38,
    width: 0.55 + Math.random() * 1.15,
    alpha: 0.16 + Math.random() * 0.48,
    infallRate: 0.01 + Math.random() * 0.018,
    coolTone: Math.random() > 0.32,
  };
}

function createDustSpeck(): DustSpeck {
  const angle = Math.random() * Math.PI * 2;
  const dist = 1.65 + Math.random() * 1.25;
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist * 0.62,
    size: 0.55 + Math.random() * 0.95,
    alpha: 0.14 + Math.random() * 0.42,
    phase: Math.random() * Math.PI * 2,
    drift: 0.012 + Math.random() * 0.02,
  };
}

function createGlint(initialDelay = false): InfallGlint {
  // Bias toward the left approaching limb (around PI)
  const angle = Math.PI + (Math.random() - 0.5) * 1.65;
  return {
    angle,
    age: initialDelay ? -Math.random() * 2.8 : -0.8 - Math.random() * 3.2,
    duration: 0.9 + Math.random() * 0.85,
    size: 4.5 + Math.random() * 6.5,
    intensity: 0.45 + Math.random() * 0.45,
  };
}

/**
 * Pre-renders a flat polar accretion plasma disk texture once on an offscreen canvas.
 * Keeps runtime blits ultra-cheap on Android while giving organic Gargantua striations.
 */
function buildDiskTexture(
  variant: 'inner' | 'outer',
  seed: number
): HTMLCanvasElement {
  const size = DISK_TEX_SIZE;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) {
    return off;
  }

  const rand = mulberry32(seed);
  const c = size * 0.5;
  const unitR = size / (DISK_OUTER_RADIUS_NORM * 2);

  // 1. Soft radial plasma base band
  const baseGrad = octx.createRadialGradient(c, c, unitR * 0.96, c, c, unitR * DISK_OUTER_RADIUS_NORM);
  if (variant === 'inner') {
    baseGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    baseGrad.addColorStop(0.055, 'rgba(255, 255, 255, 0.72)');
    baseGrad.addColorStop(0.14, 'rgba(236, 240, 248, 0.42)');
    baseGrad.addColorStop(0.32, 'rgba(202, 210, 226, 0.2)');
    baseGrad.addColorStop(0.6, 'rgba(165, 174, 192, 0.08)');
    baseGrad.addColorStop(0.88, 'rgba(140, 148, 166, 0.015)');
    baseGrad.addColorStop(1, 'rgba(120, 128, 146, 0)');
  } else {
    baseGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    baseGrad.addColorStop(0.18, 'rgba(230, 236, 248, 0.14)');
    baseGrad.addColorStop(0.45, 'rgba(195, 204, 222, 0.1)');
    baseGrad.addColorStop(0.76, 'rgba(155, 164, 184, 0.04)');
    baseGrad.addColorStop(1, 'rgba(130, 140, 160, 0)');
  }
  octx.fillStyle = baseGrad;
  octx.beginPath();
  octx.arc(c, c, unitR * DISK_OUTER_RADIUS_NORM, 0, Math.PI * 2);
  octx.fill();

  // 2. Organic striated gas filaments (subtle tapered arcs)
  const filamentCount = variant === 'inner' ? 140 : 88;
  octx.lineCap = 'round';
  for (let i = 0; i < filamentCount; i += 1) {
    const t = Math.pow(rand(), variant === 'inner' ? 1.65 : 1.05);
    const r =
      variant === 'inner'
        ? unitR * (1.02 + t * 1.08)
        : unitR * (1.22 + t * 1.02);
    const startAngle = rand() * Math.PI * 2;
    const sweep = (variant === 'inner' ? 0.55 : 0.9) + rand() * 2.1;
    const falloff = Math.pow(1 - t, 1.35);
    const alpha =
      (variant === 'inner' ? 0.07 + rand() * 0.24 : 0.04 + rand() * 0.12) *
      falloff;
    const lum = Math.round(218 + rand() * 37);
    const blueBoost = Math.min(255, lum + Math.round(rand() * 14));

    octx.strokeStyle = `rgba(${lum}, ${lum + Math.round((blueBoost - lum) * 0.45)}, ${blueBoost}, ${alpha.toFixed(3)})`;
    octx.lineWidth =
      (variant === 'inner' ? 0.7 + rand() * 2.8 : 1.4 + rand() * 4.4) *
      (0.55 + falloff * 0.7);
    octx.beginPath();
    octx.arc(c, c, r, startAngle, startAngle + sweep);
    octx.stroke();
  }

  // 3. Hot spiral wisps near inner orbit (inner layer only)
  if (variant === 'inner') {
    for (let s = 0; s < 14; s += 1) {
      const baseAngle = rand() * Math.PI * 2;
      const steps = 26;
      const startR = unitR * (1.03 + rand() * 0.14);
      const driftR = unitR * (0.34 + rand() * 0.48);
      const sweep = 0.8 + rand() * 1.1;
      octx.beginPath();
      for (let k = 0; k <= steps; k += 1) {
        const u = k / steps;
        const r = startR + u * driftR;
        const a = baseAngle + u * sweep;
        const x = c + Math.cos(a) * r;
        const y = c + Math.sin(a) * r;
        if (k === 0) {
          octx.moveTo(x, y);
        } else {
          octx.lineTo(x, y);
        }
      }
      octx.strokeStyle = `rgba(255, 255, 255, ${(0.08 + rand() * 0.16).toFixed(3)})`;
      octx.lineWidth = 0.8 + rand() * 1.6;
      octx.stroke();
    }
  }

  // 4. Carve subtle dark dust lanes for high-contrast volumetric depth
  octx.save();
  octx.globalCompositeOperation = 'destination-out';
  const laneCount = variant === 'inner' ? 10 : 6;
  for (let l = 0; l < laneCount; l += 1) {
    const r = unitR * (1.12 + rand() * 0.96);
    const startAngle = rand() * Math.PI * 2;
    const sweep = 0.8 + rand() * 2.8;
    octx.strokeStyle = `rgba(0, 0, 0, ${(0.18 + rand() * 0.28).toFixed(3)})`;
    octx.lineWidth = 1.6 + rand() * 4.8;
    octx.beginPath();
    octx.arc(c, c, r, startAngle, startAngle + sweep);
    octx.stroke();
  }

  // Smoothly clear inside the event horizon so textures never bleed into the shadow
  const holeCut = octx.createRadialGradient(c, c, unitR * 0.94, c, c, unitR * 1.025);
  holeCut.addColorStop(0, 'rgba(0, 0, 0, 1)');
  holeCut.addColorStop(1, 'rgba(0, 0, 0, 0)');
  octx.fillStyle = holeCut;
  octx.beginPath();
  octx.arc(c, c, unitR * 1.03, 0, Math.PI * 2);
  octx.fill();
  octx.restore();

  return off;
}

/**
 * Pre-renders seamless gravitationally lensed upper & lower Einstein arcs
 * wrapping smoothly from the rear disk over the top and beneath the horizon.
 */
function buildLensArcsTexture(horizonR: number): HTMLCanvasElement {
  const size = Math.ceil(horizonR * 3.4);
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) {
    return off;
  }

  const rand = mulberry32(4207);
  const c = size * 0.5;
  octx.translate(c, c);

  // Soft volumetric glow crescent behind upper lensed filaments
  const upperHalo = octx.createRadialGradient(
    -horizonR * 0.22,
    -horizonR * 0.14,
    horizonR * 0.99,
    0,
    -horizonR * 0.04,
    horizonR * 1.46
  );
  upperHalo.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
  upperHalo.addColorStop(0.24, 'rgba(232, 238, 250, 0.18)');
  upperHalo.addColorStop(0.56, 'rgba(198, 206, 224, 0.055)');
  upperHalo.addColorStop(1, 'rgba(180, 190, 210, 0)');
  octx.fillStyle = upperHalo;
  octx.beginPath();
  octx.arc(0, -horizonR * 0.02, horizonR * 1.46, Math.PI, Math.PI * 2);
  octx.arc(0, 0, horizonR * 0.985, Math.PI * 2, Math.PI, true);
  octx.closePath();
  octx.fill();

  // Subtle lower secondary lensed halo
  const lowerHalo = octx.createRadialGradient(
    -horizonR * 0.14,
    horizonR * 0.1,
    horizonR * 0.99,
    0,
    horizonR * 0.02,
    horizonR * 1.26
  );
  lowerHalo.addColorStop(0, 'rgba(240, 244, 255, 0.2)');
  lowerHalo.addColorStop(0.35, 'rgba(205, 214, 232, 0.08)');
  lowerHalo.addColorStop(1, 'rgba(180, 190, 210, 0)');
  octx.fillStyle = lowerHalo;
  octx.beginPath();
  octx.arc(0, horizonR * 0.02, horizonR * 1.26, 0, Math.PI);
  octx.arc(0, 0, horizonR * 0.985, Math.PI, 0, true);
  octx.closePath();
  octx.fill();

  // Fine striated lensed light arcs wrapping cleanly over top & beneath bottom
  const drawStriations = (isUpper: boolean, count: number, maxStretch: number) => {
    for (let i = 0; i < count; i += 1) {
      const t = Math.pow(rand(), 1.55);
      const rx = horizonR * (1.005 + t * maxStretch * 0.58);
      const ry = horizonR * (1.015 + t * maxStretch * (isUpper ? 1.06 : 0.7));
      const baseAlpha =
        Math.pow(1 - t, 1.45) * (isUpper ? 0.36 : 0.21) * (0.55 + rand() * 0.65);

      const grad = octx.createLinearGradient(-rx, 0, rx, 0);
      grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.88, baseAlpha * 1.55).toFixed(3)})`);
      grad.addColorStop(0.34, `rgba(240, 244, 255, ${(baseAlpha * 1.1).toFixed(3)})`);
      grad.addColorStop(0.68, `rgba(204, 212, 228, ${(baseAlpha * 0.5).toFixed(3)})`);
      grad.addColorStop(1, `rgba(176, 184, 204, ${(baseAlpha * 0.16).toFixed(3)})`);

      octx.strokeStyle = grad;
      octx.lineWidth = (isUpper ? 0.8 + rand() * 1.7 : 0.6 + rand() * 1.2) * (1 - t * 0.5);
      octx.beginPath();
      if (isUpper) {
        octx.ellipse(0, -horizonR * 0.014, rx, ry, 0, Math.PI, Math.PI * 2);
      } else {
        octx.ellipse(0, horizonR * 0.014, rx, ry, 0, 0, Math.PI);
      }
      octx.stroke();
    }
  };

  drawStriations(true, 42, 0.34);
  drawStriations(false, 26, 0.22);

  // Soft outer fade so arcs melt smoothly into the dark void with zero hard boundary
  octx.save();
  octx.globalCompositeOperation = 'destination-in';
  const fadeMask = octx.createRadialGradient(0, 0, horizonR * 0.99, 0, 0, horizonR * 1.52);
  fadeMask.addColorStop(0, 'rgba(0, 0, 0, 1)');
  fadeMask.addColorStop(0.66, 'rgba(0, 0, 0, 0.9)');
  fadeMask.addColorStop(1, 'rgba(0, 0, 0, 0)');
  octx.fillStyle = fadeMask;
  octx.fillRect(-c, -c, size, size);
  octx.restore();

  return off;
}

function buildOffscreenAssets(
  ctx: CanvasRenderingContext2D,
  horizonR: number,
  sharedDisks: { inner: HTMLCanvasElement; outer: HTMLCanvasElement }
): OffscreenAssets {
  const ambient = ctx.createRadialGradient(
    -horizonR * 0.34,
    0,
    horizonR * 0.82,
    0,
    0,
    horizonR * 2.18
  );
  ambient.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  ambient.addColorStop(0.28, 'rgba(222, 230, 248, 0.075)');
  ambient.addColorStop(0.6, 'rgba(182, 192, 214, 0.025)');
  ambient.addColorStop(1, 'rgba(5, 5, 5, 0)');

  // Pitch-black #000000 event horizon core for high contrast against the void
  const shadow = ctx.createRadialGradient(0, 0, horizonR * 0.78, 0, 0, horizonR * 1.015);
  shadow.addColorStop(0, '#000000');
  shadow.addColorStop(0.9, '#000000');
  shadow.addColorStop(0.975, 'rgba(4, 4, 6, 0.98)');
  shadow.addColorStop(1, 'rgba(5, 5, 7, 0.65)');

  // Double photon ring: razor-sharp primary + faint secondary echo
  const photonPrimary = ctx.createLinearGradient(
    -horizonR,
    -horizonR * 0.28,
    horizonR,
    horizonR * 0.28
  );
  photonPrimary.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  photonPrimary.addColorStop(0.32, 'rgba(244, 247, 255, 0.78)');
  photonPrimary.addColorStop(0.62, 'rgba(216, 224, 240, 0.42)');
  photonPrimary.addColorStop(1, 'rgba(192, 200, 220, 0.2)');

  const photonEcho = ctx.createLinearGradient(-horizonR, 0, horizonR, 0);
  photonEcho.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
  photonEcho.addColorStop(0.45, 'rgba(228, 236, 252, 0.26)');
  photonEcho.addColorStop(1, 'rgba(190, 200, 220, 0.08)');

  // Relativistic Doppler beaming: hotter/brighter left (approaching) limb
  const dopplerLeft = ctx.createRadialGradient(
    -horizonR * 1.26,
    0,
    horizonR * 0.04,
    -horizonR * 1.22,
    0,
    horizonR * 0.86
  );
  dopplerLeft.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  dopplerLeft.addColorStop(0.36, 'rgba(238, 244, 255, 0.16)');
  dopplerLeft.addColorStop(0.72, 'rgba(210, 220, 240, 0.04)');
  dopplerLeft.addColorStop(1, 'rgba(255, 255, 255, 0)');

  return {
    diskInner: sharedDisks.inner,
    diskOuter: sharedDisks.outer,
    lensArcs: buildLensArcsTexture(horizonR),
    ambient,
    shadow,
    photonPrimary,
    photonEcho,
    dopplerLeft,
  };
}

export function BlackHoleVisual({
  pointerRef,
  scrollProgressRef,
  observeTargetRef,
}: BlackHoleVisualProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const maxDpr = isCoarsePointer ? 1.5 : 2;

    // Build shared polar plasma disk textures once per component mount
    const sharedDisks = {
      inner: buildDiskTexture('inner', 1337),
      outer: buildDiskTexture('outer', 9001),
    };

    const plasmaArcs: PlasmaArc[] = Array.from({ length: PLASMA_ARC_COUNT }, () =>
      createPlasmaArc(true)
    );
    const dustSpecks: DustSpeck[] = Array.from({ length: DUST_COUNT }, () =>
      createDustSpeck()
    );
    const glints: InfallGlint[] = Array.from({ length: GLINT_COUNT }, () =>
      createGlint(true)
    );

    let width = 0;
    let height = 0;
    let horizonR = 0;
    let assets: OffscreenAssets | null = null;
    let smoothX = 0;
    let smoothY = 0;
    let innerSpin = 0;
    let outerSpin = 0;
    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let hasRenderedOnce = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const nextPixelW = Math.round(rect.width * dpr);
      const nextPixelH = Math.round(rect.height * dpr);

      // Avoid reallocating the GPU backing buffer if pixel size didn't actually change
      if (nextPixelW === canvas.width && nextPixelH === canvas.height && assets) {
        return;
      }

      width = rect.width;
      height = rect.height;
      canvas.width = nextPixelW;
      canvas.height = nextPixelH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Canvas covers 230% of .hero-eclipse-stage so radius reaches ~2.3x horizonR (no edge clipping)
      horizonR = Math.min(width, height) * 0.217;
      assets = buildOffscreenAssets(ctx, horizonR, sharedDisks);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const drawVolumetricDiskHalf = (
      isFront: boolean,
      cx: number,
      cy: number,
      diskTilt: number,
      diskFlatten: number
    ) => {
      const a = assets!;
      const drawHalf = horizonR * DISK_OUTER_RADIUS_NORM;
      const drawSize = drawHalf * 2;
      const clipTop = isFront ? -0.6 : -drawHalf * diskFlatten - 12;
      const clipHeight = drawHalf * diskFlatten + 14;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(diskTilt);

      ctx.beginPath();
      ctx.rect(-drawHalf - 12, clipTop, drawSize + 24, clipHeight);
      ctx.clip();

      // Draw pre-rendered volumetric gas sprites flattened into the equatorial 3D plane
      ctx.save();
      ctx.scale(1, diskFlatten);

      // Keep identical alpha across back/front halves so there is zero seam at the equator
      ctx.globalAlpha = 0.82;
      ctx.save();
      ctx.rotate(outerSpin);
      ctx.drawImage(a.diskOuter, -drawHalf, -drawHalf, drawSize, drawSize);
      ctx.restore();

      ctx.globalAlpha = 0.94;
      ctx.save();
      ctx.rotate(innerSpin);
      ctx.drawImage(a.diskInner, -drawHalf, -drawHalf, drawSize, drawSize);
      ctx.restore();
      ctx.restore();

      // Curved Keplerian plasma flow arcs hugging the exact orbital ellipse
      ctx.lineCap = 'round';
      const startLimit = isFront ? 0 : Math.PI;
      const endLimit = isFront ? Math.PI : Math.PI * 2;
      for (let i = 0; i < plasmaArcs.length; i += 1) {
        const p = plasmaArcs[i];
        const normAngle = ((p.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const arcMidInFront = Math.sin(normAngle - p.span * 0.45) >= 0;
        if (isFront ? !arcMidInFront : arcMidInFront) {
          continue;
        }

        const r = horizonR * p.radiusNorm;
        const doppler = 0.52 + 0.62 * (-Math.cos(normAngle) * 0.5 + 0.5);
        const radialFade = Math.max(0.1, 1 - (p.radiusNorm - 1.02) * 0.78);
        const alpha = Math.min(
          0.9,
          p.alpha * doppler * radialFade * (isFront ? 1 : 0.66)
        );
        if (alpha < 0.03) {
          continue;
        }

        const segStart = Math.max(startLimit, normAngle - p.span);
        const segEnd = Math.min(endLimit, normAngle);
        if (segEnd <= segStart) {
          continue;
        }

        ctx.strokeStyle = p.coolTone
          ? `rgba(232, 240, 255, ${alpha.toFixed(3)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = p.width;
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * diskFlatten, 0, segStart, segEnd);
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawFrame = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (width === 0 || height === 0 || !assets) {
        resize();
      }
      if (width === 0 || height === 0 || !assets) {
        if (!reducedMotion && isVisible && isPageVisible) {
          rafId = window.requestAnimationFrame(drawFrame);
        }
        return;
      }

      const ptr = pointerRef.current;
      const scrollProgress = scrollProgressRef.current;
      smoothX += (ptr.x - smoothX) * 0.06;
      smoothY += (ptr.y - smoothY) * 0.06;

      if (!reducedMotion) {
        innerSpin = (innerSpin + dt * 0.24) % (Math.PI * 2);
        outerSpin = (outerSpin + dt * 0.095) % (Math.PI * 2);

        for (let i = 0; i < plasmaArcs.length; i += 1) {
          const p = plasmaArcs[i];
          const keplerBoost = 1 / Math.pow(Math.max(0.85, p.radiusNorm), 1.45);
          p.angle = (p.angle + p.speed * keplerBoost * dt * 1.15) % (Math.PI * 2);
          p.radiusNorm -= p.infallRate * dt * (1 + keplerBoost * 0.35);
          if (p.radiusNorm <= 0.99) {
            plasmaArcs[i] = createPlasmaArc(false);
          }
        }

        for (let i = 0; i < glints.length; i += 1) {
          const g = glints[i];
          g.age += dt;
          if (g.age >= g.duration) {
            glints[i] = createGlint(false);
          }
        }
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5 + smoothX * 6;
      const cy = height * 0.5 + smoothY * 6;
      const timeSec = now * 0.001;
      const diskTilt = DISK_TILT_ANGLE + smoothY * 0.04;
      const diskFlatten = DISK_FLATTEN + smoothY * 0.025 - scrollProgress * 0.032;

      // 1. Quiet deep-space outer dust specks
      for (let i = 0; i < dustSpecks.length; i += 1) {
        const d = dustSpecks[i];
        const twinkle = 0.55 + 0.45 * Math.sin(timeSec * 0.9 + d.phase);
        const sx = cx + (d.x + Math.sin(timeSec * d.drift + d.phase) * 0.04) * horizonR;
        const sy = cy + (d.y + Math.cos(timeSec * d.drift + d.phase) * 0.03) * horizonR;
        ctx.fillStyle = `rgba(225, 234, 250, ${(d.alpha * twinkle).toFixed(3)})`;
        ctx.fillRect(sx, sy, d.size, d.size);
      }

      // 2. Deep gravitational ambient halo (cached gradient)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = assets.ambient;
      ctx.beginPath();
      ctx.arc(0, 0, horizonR * 2.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Seamless gravitationally lensed upper & lower Einstein arcs (single texture blit)
      const lensSize = horizonR * 3.4;
      const lensPulse = 0.88 + Math.sin(timeSec * 1.15) * 0.1 + scrollProgress * 0.08;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(diskTilt);
      ctx.globalAlpha = Math.min(1, lensPulse);
      ctx.drawImage(assets.lensArcs, -lensSize * 0.5, -lensSize * 0.5, lensSize, lensSize);
      ctx.restore();

      // 4. BACK half of volumetric accretion disk + orbiting curved plasma arcs
      drawVolumetricDiskHalf(false, cx, cy, diskTilt, diskFlatten);

      // 5. Pitch-black Event Horizon Shadow + Razor-Sharp Double Photon Ring
      const photonPulse = 0.82 + Math.sin(timeSec * 1.9) * 0.12 + scrollProgress * 0.1;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = assets.shadow;
      ctx.beginPath();
      ctx.arc(0, 0, horizonR, 0, Math.PI * 2);
      ctx.fill();

      // Secondary outer photon echo ring
      ctx.globalAlpha = Math.min(1, photonPulse * 0.72);
      ctx.strokeStyle = assets.photonEcho;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.arc(0, 0, horizonR * 1.038, 0, Math.PI * 2);
      ctx.stroke();

      // Primary crisp inner photon sphere ring
      ctx.globalAlpha = Math.min(1, photonPulse);
      ctx.strokeStyle = assets.photonPrimary;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(0, 0, horizonR * 1.006, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 6. FRONT half of volumetric accretion disk (seamless across horizon limbs)
      drawVolumetricDiskHalf(true, cx, cy, diskTilt, diskFlatten);

      // 7. Relativistic Doppler beaming glow strictly OUTSIDE the event horizon shadow
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      ctx.rect(-width, -height, width * 2, height * 2);
      ctx.arc(0, 0, horizonR * 1.005, 0, Math.PI * 2, true);
      ctx.clip('evenodd');
      ctx.rotate(diskTilt);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.72 + Math.sin(timeSec * 1.35) * 0.1 + scrollProgress * 0.1;
      ctx.fillStyle = assets.dopplerLeft;
      ctx.beginPath();
      ctx.ellipse(-horizonR * 1.24, 0, horizonR * 0.88, horizonR * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 8. Subtle infall glints along the left inner photon edge
      if (!reducedMotion) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(diskTilt);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineCap = 'round';
        for (let i = 0; i < glints.length; i += 1) {
          const g = glints[i];
          if (g.age < 0) {
            continue;
          }
          const t = g.age / g.duration;
          // Fast bright attack, soft exponential fade
          const env = t < 0.25 ? t / 0.25 : Math.pow(1 - (t - 0.25) / 0.75, 1.8);
          const alpha = env * g.intensity;
          if (alpha < 0.03) {
            continue;
          }
          const r = horizonR * 1.015;
          const gx = Math.cos(g.angle) * r;
          const gy = Math.sin(g.angle) * r;
          const arm = g.size * (0.65 + env * 0.55);

          ctx.globalAlpha = alpha;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(gx - arm, gy);
          ctx.lineTo(gx + arm, gy);
          ctx.moveTo(gx, gy - arm * 0.7);
          ctx.lineTo(gx, gy + arm * 0.7);
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(gx, gy, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      hasRenderedOnce = true;

      if (!reducedMotion && isVisible && isPageVisible) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const startLoop = () => {
      if (reducedMotion || !isVisible || !isPageVisible || rafId !== 0) {
        return;
      }
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(drawFrame);
    };

    resize();
    drawFrame(performance.now());
    startLoop();

    const target = observeTargetRef?.current ?? canvas;
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisible = Boolean(entry?.isIntersecting);
          if (isVisible) {
            if (!hasRenderedOnce) {
              drawFrame(performance.now());
            }
            startLoop();
          } else {
            stopLoop();
          }
        },
        { rootMargin: '200px 0px' }
      );
      observer.observe(target);
    }

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const handleResize = () => {
      resize();
      if (!rafId && isVisible && isPageVisible) {
        drawFrame(performance.now());
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      stopLoop();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
    };
  }, [pointerRef, scrollProgressRef, observeTargetRef]);

  return <canvas ref={canvasRef} className="blackhole-canvas" aria-hidden="true" />;
}
