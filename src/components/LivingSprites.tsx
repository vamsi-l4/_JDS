import { useEffect, useRef } from 'react';

export const REAL_SPRITES = {
  doveFront: '/src/assets/images/realistic_white_dove_1798449889558.jpg',
  doveSide: '/src/assets/images/realistic_dove_side_1798449888863.jpg',
  butterfly: '/src/assets/images/realistic_golden_butterfly_1798449896737.jpg',
} as const;

type SpriteKey = keyof typeof REAL_SPRITES;

// In-memory cache of true-alpha transparent RGBA cutout canvases (no mix-blend-mode ever needed!)
const cutoutCache = new Map<SpriteKey, HTMLCanvasElement>();
const pendingLoads = new Map<SpriteKey, Promise<HTMLCanvasElement>>();

/**
 * Loads a studio photo on pure black background and produces a true transparent
 * RGBA canvas using a corner/border BFS flood-fill + anti-aliased fringe feather.
 * Because it flood-fills ONLY from the exterior edges, dark eyes, beak shadows,
 * butterfly thorax, antennae, and dark wing veins remain 100% solid and intact.
 */
function loadTransparentCutout(key: SpriteKey): Promise<HTMLCanvasElement> {
  const existing = cutoutCache.get(key);
  if (existing) return Promise.resolve(existing);

  const inFlight = pendingLoads.get(key);
  if (inFlight) return inFlight;

  const promise = new Promise<HTMLCanvasElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';

    img.onload = () => {
      try {
        const maxDim = key === 'doveSide' ? 420 : 380;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const ctx = off.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Canvas 2D unavailable');

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const total = w * h;
        const visited = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        // Slightly stricter threshold for butterfly to keep delicate dark wing outlines crisp
        const bgThreshold = key === 'butterfly' ? 24 : 30;
        const fringeThreshold = key === 'butterfly' ? 56 : 74;

        const isBg = (idx: number) => {
          const p = idx * 4;
          const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
          return maxC <= bgThreshold;
        };

        const enqueue = (idx: number) => {
          if (visited[idx]) return;
          if (!isBg(idx)) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };

        // Seed flood-fill from all four exterior borders
        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        // Fast BFS across contiguous black backdrop
        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;
          if (x > 0) enqueue(idx - 1);
          if (x < w - 1) enqueue(idx + 1);
          if (y > 0) enqueue(idx - w);
          if (y < h - 1) enqueue(idx + w);
        }

        // Clear exterior pixels to true alpha=0 and feather soft anti-aliased edge halo
        for (let i = 0; i < total; i++) {
          const p = i * 4;
          if (visited[i]) {
            data[p + 3] = 0;
            continue;
          }

          const x = i % w;
          const y = (i - x) / w;
          let touchesBg = false;
          if (x > 0 && visited[i - 1]) touchesBg = true;
          else if (x < w - 1 && visited[i + 1]) touchesBg = true;
          else if (y > 0 && visited[i - w]) touchesBg = true;
          else if (y < h - 1 && visited[i + w]) touchesBg = true;

          if (!touchesBg) {
            // Check 2-pixel neighborhood for faint JPEG dark halo around white feathers
            if (x > 1 && visited[i - 2]) touchesBg = true;
            else if (x < w - 2 && visited[i + 2]) touchesBg = true;
            else if (y > 1 && visited[i - w * 2]) touchesBg = true;
            else if (y < h - 2 && visited[i + w * 2]) touchesBg = true;
          }

          if (touchesBg) {
            const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
            if (maxC < fringeThreshold) {
              const t = Math.max(0, Math.min(1, (maxC - 8) / (fringeThreshold - 8)));
              const smooth = t * t * (3 - 2 * t);
              data[p + 3] = Math.round(smooth * 255);
              // Brighten dark premultiplied feather rim slightly so no grey halo shows over dawn glow
              if (key !== 'butterfly' && smooth > 0.08) {
                const lift = Math.min(1.6, 1 / Math.max(0.55, smooth));
                data[p] = Math.min(255, Math.round(data[p] * lift));
                data[p + 1] = Math.min(255, Math.round(data[p + 1] * lift));
                data[p + 2] = Math.min(255, Math.round(data[p + 2] * lift));
              }
            }
          }
        }

        // Gentle second pass removing isolated near-black dust specks strictly touching alpha=0
        if (key !== 'butterfly') {
          for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
              const i = y * w + x;
              const p = i * 4;
              if (data[p + 3] === 0) continue;
              const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
              if (maxC < 44) {
                const transparentNeighbors =
                  (data[(i - 1) * 4 + 3] === 0 ? 1 : 0) +
                  (data[(i + 1) * 4 + 3] === 0 ? 1 : 0) +
                  (data[(i - w) * 4 + 3] === 0 ? 1 : 0) +
                  (data[(i + w) * 4 + 3] === 0 ? 1 : 0);
                if (transparentNeighbors >= 2) {
                  data[p + 3] = Math.round(data[p + 3] * 0.25);
                }
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        cutoutCache.set(key, off);
        resolve(off);
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => reject(new Error(`Failed to load sprite: ${key}`));
    img.src = REAL_SPRITES[key];
  });

  pendingLoads.set(key, promise);
  return promise;
}

// Pre-warm cutouts once in the browser so opening curtain & burst respond instantaneously
if (typeof window !== 'undefined') {
  loadTransparentCutout('doveFront').catch(() => undefined);
  loadTransparentCutout('doveSide').catch(() => undefined);
  loadTransparentCutout('butterfly').catch(() => undefined);
}

/**
 * Photorealistic front-facing white peace dove (పావురం) with true alpha
 * transparency and seamless continuous mesh-strip wing bending.
 * Zero black boxes, zero split razor seam down the body, natural avian phase lag!
 */
export function LivingFrontDove({
  size = 116,
  flapSpeed = 1.0,
  phaseOffset = 0,
  tiltDeg = 0,
  className = '',
}: {
  size?: number;
  flapSpeed?: number;
  phaseOffset?: number;
  tiltDeg?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const padX = Math.round(size * 0.14);
    const padY = Math.round(size * 0.24);
    const cw = size + padX * 2;
    const ch = size + padY * 2;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;

    let rafId = 0;
    let active = true;
    const startTime = performance.now();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    loadTransparentCutout('doveFront').then((src) => {
      if (!active) return;

      const sw = src.width;
      const sh = src.height;
      // Only flex upper wing area (y < 0.65); tail fan stays calm & natural
      const wingEndY = Math.round(sh * 0.65);
      const tailH = sh - wingEndY;
      const dstWingEndY = padY + size * 0.65;
      const dstTailH = size * 0.35;
      const sliceCount = 52;
      const srcSliceW = sw / sliceCount;

      const render = (now: number) => {
        if (!active) return;
        const elapsed = prefersReduced ? 0 : (now - startTime) / 1000;
        const phase = elapsed * Math.PI * 1.45 * flapSpeed + phaseOffset;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cw, ch);

        // Natural lift bobbing as wings push down
        const bodyBob = prefersReduced ? 0 : Math.sin(phase) * (size * 0.032);
        const wingSweepScaleX = prefersReduced ? 1 : 0.94 + Math.cos(phase) * 0.06;

        ctx.save();
        ctx.translate(cw / 2, ch / 2 + bodyBob);
        if (tiltDeg !== 0) {
          ctx.rotate((tiltDeg * Math.PI) / 180);
        }
        ctx.translate(-cw / 2, -ch / 2);

        // 1. Calm solid tail fan drawn first (never split or bent awkwardly)
        ctx.drawImage(
          src,
          0,
          wingEndY,
          sw,
          tailH,
          padX,
          dstWingEndY - 0.6,
          size,
          dstTailH + 0.6
        );

        // 2. Smooth continuous vertical slice bending across body & wings
        for (let i = 0; i < sliceCount; i++) {
          const sx = i * srcSliceW;
          const nx = (i + 0.5) / sliceCount - 0.5; // -0.5 .. +0.5
          const dist = Math.abs(nx);

          // Continuous hinge anchored cleanly at bodyHalf = 0.085 (zero gap/overlap with body!)
          const bodyHalf = 0.085;
          const sign = nx < 0 ? -1 : 1;
          const arm = Math.max(0, (dist - bodyHalf) / (0.5 - bodyHalf));
          const bend = Math.pow(arm, 1.35);

          // Avian feather phase lag: wingtip trails shoulder stroke organically
          const tipLag = prefersReduced ? 0 : arm * 0.62;
          const localSin = prefersReduced ? 0 : Math.sin(phase - tipLag);

          // Vertical wing sweep + gentle wing-arch foreshortening
          const dy = localSin * bend * (size * 0.25);
          const heightScale = prefersReduced
            ? 1
            : 1 - bend * (0.28 * Math.max(0, -localSin) + 0.14 * Math.max(0, localSin));

          const xFromCenter =
            dist <= bodyHalf
              ? nx * size
              : sign * (bodyHalf + (dist - bodyHalf) * wingSweepScaleX) * size;
          const dstSliceW =
            dist <= bodyHalf ? size / sliceCount : (size / sliceCount) * wingSweepScaleX;
          const dx = cw / 2 + xFromCenter - dstSliceW / 2;

          const drawnH = size * 0.65 * heightScale;
          const shoulderAnchorY = padY + size * 0.48;
          const topOffset = (shoulderAnchorY - padY) * heightScale;
          const drawY = shoulderAnchorY - topOffset + dy;

          ctx.drawImage(
            src,
            sx,
            0,
            srcSliceW + 0.45,
            wingEndY + 1,
            dx - 0.35,
            drawY,
            dstSliceW + 0.75,
            drawnH + 1.2
          );
        }

        ctx.restore();

        if (!prefersReduced) {
          rafId = window.requestAnimationFrame(render);
        }
      };

      rafId = window.requestAnimationFrame(render);
    }).catch(() => undefined);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [size, flapSpeed, phaseOffset, tiltDeg]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none block ${className}`}
      style={{
        filter: 'drop-shadow(0 6px 18px rgba(248, 224, 174, 0.22))',
      }}
    />
  );
}

/**
 * Photorealistic side-profile white peace dove (పావురం) with true alpha
 * transparency and gentle natural wing-arc breathing motion.
 */
export function LivingSideDove({
  width = 148,
  flapSpeed = 1.0,
  phaseOffset = 0,
  flipX = false,
  className = '',
}: {
  width?: number;
  flapSpeed?: number;
  phaseOffset?: number;
  flipX?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const height = Math.round(width * 0.76);
    const padX = Math.round(width * 0.08);
    const padY = Math.round(height * 0.2);
    const cw = width + padX * 2;
    const ch = height + padY * 2;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;

    let rafId = 0;
    let active = true;
    const startTime = performance.now();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    loadTransparentCutout('doveSide').then((src) => {
      if (!active) return;

      const sw = src.width;
      const sh = src.height;
      // Upper wing region (y: 0..0.52) gently breathes while torso, eye, beak, and tail stay crisp
      const sliceCount = 26;
      const srcSliceH = sh / sliceCount;

      const render = (now: number) => {
        if (!active) return;
        const elapsed = prefersReduced ? 0 : (now - startTime) / 1000;
        const phase = elapsed * Math.PI * 1.18 * flapSpeed + phaseOffset;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cw, ch);

        const bodyBob = prefersReduced ? 0 : Math.sin(phase) * (height * 0.032);
        const bodyPitch = prefersReduced ? 0 : Math.cos(phase) * 0.032;

        ctx.save();
        ctx.translate(cw / 2, ch / 2 + bodyBob);
        if (flipX) ctx.scale(-1, 1);
        ctx.rotate(bodyPitch);
        ctx.translate(-cw / 2, -ch / 2);

        for (let i = 0; i < sliceCount; i++) {
          const sy = i * srcSliceH;
          const ny = (i + 0.5) / sliceCount; // 0 (wingtip top) .. 1 (tail bottom)

          // Near upper wing (ny < 0.44) gently sweeps back/down organically
          const upperArm = Math.max(0, (0.44 - ny) / 0.44);
          const wingStroke = prefersReduced ? 0 : Math.sin(phase - upperArm * 0.5) * Math.pow(upperArm, 1.35);

          const dstSliceH = height / sliceCount;
          const dy = wingStroke * (height * 0.14);
          const dx = wingStroke * (width * 0.032);
          const drawY = padY + i * dstSliceH + dy;

          ctx.drawImage(
            src,
            0,
            sy,
            sw,
            srcSliceH + 0.5,
            padX + dx,
            drawY - 0.35,
            width,
            dstSliceH + 0.9
          );
        }

        ctx.restore();

        if (!prefersReduced) {
          rafId = window.requestAnimationFrame(render);
        }
      };

      rafId = window.requestAnimationFrame(render);
    }).catch(() => undefined);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [width, flapSpeed, phaseOffset, flipX]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none block ${className}`}
      style={{
        filter: 'drop-shadow(0 6px 16px rgba(248, 224, 174, 0.2))',
      }}
    />
  );
}

/**
 * Photorealistic golden-ivory butterfly with true alpha transparency
 * and seamless 3D-foreshortened wing beats (thorax & antennae stay sharp & intact!).
 */
export function LivingButterfly({
  size = 48,
  flapSpeed = 1.0,
  phaseOffset = 0,
  className = '',
}: {
  size?: number;
  flapSpeed?: number;
  phaseOffset?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pad = Math.round(size * 0.16);
    const cw = size + pad * 2;
    const ch = size + pad * 2;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;

    let rafId = 0;
    let active = true;
    const startTime = performance.now();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    loadTransparentCutout('butterfly').then((src) => {
      if (!active) return;

      const sw = src.width;
      const sh = src.height;
      const sliceCount = 38;
      const srcSliceW = sw / sliceCount;

      const render = (now: number) => {
        if (!active) return;
        const elapsed = prefersReduced ? 0 : (now - startTime) / 1000;
        const phase = elapsed * Math.PI * 3.1 * flapSpeed + phaseOffset;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cw, ch);

        // Realistic flutter bobbing and smooth wing-fold compression (0.28..1.0)
        const openRatio = prefersReduced ? 0.92 : 0.28 + 0.72 * Math.abs(Math.cos(phase));
        const bobY = prefersReduced ? 0 : Math.sin(phase * 2) * (size * 0.045);

        ctx.save();
        ctx.translate(0, bobY);

        for (let i = 0; i < sliceCount; i++) {
          const sx = i * srcSliceW;
          const nx = (i + 0.5) / sliceCount - 0.5;
          const dist = Math.abs(nx);
          const bodyHalf = 0.036;
          const sign = nx < 0 ? -1 : 1;
          const arm = Math.max(0, (dist - bodyHalf) / (0.5 - bodyHalf));

          // Continuous wing hinge anchored at thorax edge (zero seam, zero pinch!)
          const xOffset =
            dist <= bodyHalf
              ? nx * size
              : sign * (bodyHalf + (dist - bodyHalf) * openRatio) * size;
          const dstW = dist <= bodyHalf ? size / sliceCount : (size / sliceCount) * openRatio;
          const dx = cw / 2 + xOffset - dstW / 2;

          // Subtle upward curl as wings close
          const liftY = prefersReduced ? 0 : -(1 - openRatio) * Math.pow(arm, 1.25) * (size * 0.14);

          ctx.drawImage(
            src,
            sx,
            0,
            srcSliceW + 0.45,
            sh,
            dx - 0.3,
            pad + liftY,
            dstW + 0.65,
            size
          );
        }

        ctx.restore();

        if (!prefersReduced) {
          rafId = window.requestAnimationFrame(render);
        }
      };

      rafId = window.requestAnimationFrame(render);
    }).catch(() => undefined);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [size, flapSpeed, phaseOffset]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none block ${className}`}
      style={{
        filter: 'drop-shadow(0 0 12px rgba(252, 224, 158, 0.35))',
      }}
    />
  );
}
