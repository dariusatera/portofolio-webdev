import { useEffect, useRef } from 'react';

interface BlackHoleVisualProps {
  pointerX: number;
  pointerY: number;
  scrollProgress: number;
}

interface AccretionParticle {
  radiusNorm: number;
  angle: number;
  speed: number;
  size: number;
  alpha: number;
  infallRate: number;
  bandOffset: number;
  warmth: number;
}

const PARTICLE_COUNT = 120;
const DISK_TILT_ANGLE = -0.24; // ~ -13.7 deg tilt
const DISK_FLATTEN = 0.27; // 3D perspective flattening of the equatorial plane

function createParticle(randomRadius = true): AccretionParticle {
  const radiusNorm = randomRadius
    ? 1.06 + Math.pow(Math.random(), 1.35) * 1.12
    : 1.95 + Math.random() * 0.25;
  return {
    radiusNorm,
    angle: Math.random() * Math.PI * 2,
    speed: 0.42 + Math.random() * 0.28,
    size: 0.7 + Math.random() * 1.45,
    alpha: 0.25 + Math.random() * 0.65,
    infallRate: 0.012 + Math.random() * 0.022,
    bandOffset: (Math.random() - 0.5) * 0.08,
    warmth: Math.random(),
  };
}

export function BlackHoleVisual({
  pointerX,
  pointerY,
  scrollProgress,
}: BlackHoleVisualProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    pointerX,
    pointerY,
    scrollProgress,
    smoothX: 0,
    smoothY: 0,
  });

  stateRef.current.pointerX = pointerX;
  stateRef.current.pointerY = pointerY;
  stateRef.current.scrollProgress = scrollProgress;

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
    const particles: AccretionParticle[] = Array.from({ length: PARTICLE_COUNT }, () =>
      createParticle(true)
    );

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (width === 0 || height === 0) {
        resize();
      }
      if (width === 0 || height === 0) {
        if (!reducedMotion) {
          rafId = window.requestAnimationFrame(drawFrame);
        }
        return;
      }

      const st = stateRef.current;
      st.smoothX += (st.pointerX - st.smoothX) * 0.06;
      st.smoothY += (st.pointerY - st.smoothY) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5 + st.smoothX * 6;
      const cy = height * 0.5 + st.smoothY * 6;
      // Canvas covers 180% of .hero-eclipse-stage, so event horizon radius is ~ 1 / 3.6 of canvas width
      const horizonR = Math.min(width, height) * 0.278;
      const timeSec = now * 0.001;
      const diskTilt = DISK_TILT_ANGLE + st.smoothY * 0.04;
      const diskFlatten = DISK_FLATTEN + st.smoothY * 0.025 - st.scrollProgress * 0.03;

      // 1. Subtle deep gravitational ambient halo
      const ambientGrad = ctx.createRadialGradient(
        cx - horizonR * 0.25,
        cy,
        horizonR * 0.9,
        cx,
        cy,
        horizonR * 2.1
      );
      ambientGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      ambientGrad.addColorStop(0.32, 'rgba(220, 228, 245, 0.06)');
      ambientGrad.addColorStop(0.68, 'rgba(180, 190, 215, 0.02)');
      ambientGrad.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = ambientGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, horizonR * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Helper to project a point on the tilted 3D accretion plane
      const cosTilt = Math.cos(diskTilt);
      const sinTilt = Math.sin(diskTilt);
      const projectDisk = (r: number, angle: number, zOff = 0) => {
        const localX = Math.cos(angle) * r;
        const localY = Math.sin(angle) * r * diskFlatten + zOff;
        return {
          x: cx + localX * cosTilt - localY * sinTilt,
          y: cy + localX * sinTilt + localY * cosTilt,
          depth: Math.sin(angle), // < 0 is behind the black hole, > 0 is in front
        };
      };

      // Update particle orbits
      if (!reducedMotion) {
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          // Keplerian differential angular velocity: faster closer to horizon
          const keplerBoost = 1 / Math.pow(Math.max(0.85, p.radiusNorm), 1.45);
          p.angle = (p.angle + p.speed * keplerBoost * dt * 1.45) % (Math.PI * 2);
          p.radiusNorm -= p.infallRate * dt * (1 + keplerBoost * 0.35);
          if (p.radiusNorm <= 0.98) {
            particles[i] = createParticle(false);
          }
        }
      }

      // 2. Gravitationally lensed upper & lower Einstein arcs (bent light from rear disk)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(diskTilt);

      for (let arcIdx = 0; arcIdx < 3; arcIdx += 1) {
        const arcR = horizonR * (1.035 + arcIdx * 0.042);
        const pulse = 0.72 + Math.sin(timeSec * 1.4 + arcIdx * 1.2) * 0.14;
        const alpha = (0.34 - arcIdx * 0.09) * pulse;

        // Upper lensed arch
        const upperGrad = ctx.createLinearGradient(-arcR, 0, arcR, 0);
        upperGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 1.25})`);
        upperGrad.addColorStop(0.45, `rgba(235, 240, 255, ${alpha * 0.9})`);
        upperGrad.addColorStop(1, `rgba(200, 210, 230, ${alpha * 0.3})`);
        ctx.strokeStyle = upperGrad;
        ctx.lineWidth = 3.2 - arcIdx * 0.8;
        ctx.beginPath();
        ctx.ellipse(0, -horizonR * 0.03, arcR, arcR * 0.98, 0, Math.PI * 1.04, Math.PI * 1.96);
        ctx.stroke();

        // Lower lensed arch (slightly dimmer secondary image)
        ctx.strokeStyle = `rgba(230, 235, 245, ${alpha * 0.48})`;
        ctx.lineWidth = 2.0 - arcIdx * 0.45;
        ctx.beginPath();
        ctx.ellipse(0, horizonR * 0.03, arcR * 0.99, arcR * 0.96, 0, Math.PI * 0.06, Math.PI * 0.94);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Draw BACK half of accretion disk filaments + back particles
      const drawAccretionHalf = (isFront: boolean) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(diskTilt);

        const startAngle = isFront ? 0 : Math.PI;
        const endAngle = isFront ? Math.PI : Math.PI * 2;
        const ringCount = 9;

        for (let rIdx = 0; rIdx < ringCount; rIdx += 1) {
          const t = rIdx / (ringCount - 1);
          const radius = horizonR * (1.08 + t * 0.86);
          const shimmer =
            0.78 +
            0.22 *
              Math.sin(
                timeSec * (1.8 - t * 0.8) + rIdx * 1.7 + (isFront ? 0.5 : 2.1)
              );
          const baseAlpha = (1 - t * 0.72) * (isFront ? 0.38 : 0.22) * shimmer;

          // Relativistic Doppler beaming: left (-radius) brighter than right (+radius)
          const diskGrad = ctx.createLinearGradient(-radius, 0, radius, 0);
          diskGrad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.85, baseAlpha * 1.75)})`);
          diskGrad.addColorStop(0.35, `rgba(244, 244, 248, ${baseAlpha * 1.15})`);
          diskGrad.addColorStop(0.7, `rgba(205, 212, 228, ${baseAlpha * 0.55})`);
          diskGrad.addColorStop(1, `rgba(170, 178, 196, ${baseAlpha * 0.22})`);

          ctx.strokeStyle = diskGrad;
          ctx.lineWidth = (isFront ? 2.8 : 2.1) * (1 - t * 0.45);
          ctx.beginPath();
          ctx.ellipse(0, 0, radius, radius * diskFlatten, 0, startAngle, endAngle);
          ctx.stroke();
        }
        ctx.restore();

        // Draw orbiting matter streaks for this half
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const depth = Math.sin(p.angle);
          if (isFront ? depth < 0 : depth >= 0) {
            continue;
          }

          const r = horizonR * p.radiusNorm;
          const pos = projectDisk(r, p.angle, p.bandOffset * horizonR);
          const trailSpan = 0.08 + (1.8 - Math.min(1.6, p.radiusNorm)) * 0.11;
          const prevPos = projectDisk(r, p.angle - trailSpan, p.bandOffset * horizonR);

          // Doppler factor: approaching side (cos(angle) < 0) is brighter
          const doppler = 0.68 + 0.52 * (-Math.cos(p.angle) * 0.5 + 0.5);
          const radialFade = Math.max(0.12, 1 - (p.radiusNorm - 1.02) * 0.72);
          const alpha = Math.min(0.92, p.alpha * doppler * radialFade * (isFront ? 1 : 0.72));

          const tone =
            p.warmth > 0.65
              ? `rgba(255, 248, 236, ${alpha})`
              : `rgba(226, 234, 250, ${alpha})`;

          ctx.strokeStyle = tone;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(prevPos.x, prevPos.y);
          ctx.lineTo(pos.x, pos.y);
          ctx.stroke();
        }
      };

      drawAccretionHalf(false);

      // 4. Event Horizon Shadow (occludes the back half of the accretion disk)
      ctx.save();
      const shadowGrad = ctx.createRadialGradient(
        cx,
        cy,
        horizonR * 0.84,
        cx,
        cy,
        horizonR * 1.02
      );
      shadowGrad.addColorStop(0, '#030304');
      shadowGrad.addColorStop(0.92, '#050507');
      shadowGrad.addColorStop(1, 'rgba(5, 5, 5, 0.96)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, horizonR, 0, Math.PI * 2);
      ctx.fill();

      // 5. Razor-sharp Photon Sphere around Event Horizon
      const photonPulse = 0.75 + Math.sin(timeSec * 2.1) * 0.14;
      const photonGrad = ctx.createLinearGradient(
        cx - horizonR,
        cy - horizonR * 0.3,
        cx + horizonR,
        cy + horizonR * 0.3
      );
      photonGrad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * photonPulse})`);
      photonGrad.addColorStop(0.5, `rgba(235, 240, 255, ${0.46 * photonPulse})`);
      photonGrad.addColorStop(1, `rgba(210, 218, 235, ${0.18 * photonPulse})`);

      ctx.strokeStyle = photonGrad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, horizonR * 1.005, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 6. Draw FRONT half of accretion disk crossing in front of the black hole shadow
      drawAccretionHalf(true);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    rafId = window.requestAnimationFrame(drawFrame);

    window.addEventListener('resize', resize, { passive: true });
    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="blackhole-canvas" aria-hidden="true" />;
}
