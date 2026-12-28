import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LivingButterfly, LivingSideDove } from './LivingSprites';

gsap.registerPlugin(ScrollTrigger);

const SKY_PLATES = {
  dusk: '/src/assets/images/aerial_dusk_clouds_1798446158149.jpg',
  mist: '/src/assets/images/descent_mist_layers_1798446162832.jpg',
  dawn: '/src/assets/images/golden_dawn_sanctuary_1798446161080.jpg',
} as const;

interface Mote {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
  alpha: number;
  warm: boolean;
}

interface ChristianLivingBackdropProps {
  reducedMotion: boolean;
}

/**
 * Full-bleed Christian living world featuring:
 * - Photographic dusk -> parting mist -> golden dawn cloud plates
 * - Scroll-scrubbed Ken Burns camera glide & crossfades
 * - Sweeping heavenly sunbeams & subtle horizon cross of light
 * - True-alpha transparent soaring white doves & seamlessly flapping golden butterflies
 *   (zero black boxes, zero split seams, zero mix-blend-mode breakage!)
 * - Soft floating sunlit dust motes on Canvas
 */
export function ChristianLivingBackdrop({ reducedMotion }: ChristianLivingBackdropProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const duskRef = useRef<HTMLDivElement | null>(null);
  const mistRef = useRef<HTMLDivElement | null>(null);
  const dawnRef = useRef<HTMLDivElement | null>(null);
  const crossLightRef = useRef<HTMLDivElement | null>(null);
  const raysRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.75,
        },
      });

      if (duskRef.current) {
        tl.fromTo(
          duskRef.current,
          { scale: 1.05, yPercent: 0, opacity: 1 },
          { scale: 1.2, yPercent: -6, opacity: 0, ease: 'none', duration: 0.48 },
          0
        );
      }

      if (mistRef.current) {
        tl.fromTo(
          mistRef.current,
          { scale: 1.04, yPercent: 4, opacity: 0 },
          { scale: 1.12, yPercent: 0, opacity: 1, ease: 'none', duration: 0.28 },
          0.14
        );
        tl.to(
          mistRef.current,
          { scale: 1.2, yPercent: -5, opacity: 0.14, ease: 'none', duration: 0.42 },
          0.54
        );
      }

      if (dawnRef.current) {
        tl.fromTo(
          dawnRef.current,
          { scale: 1.09, yPercent: 5, opacity: 0 },
          { scale: 1.02, yPercent: 0, opacity: 1, ease: 'none', duration: 0.44 },
          0.56
        );
      }

      if (crossLightRef.current) {
        tl.fromTo(
          crossLightRef.current,
          { opacity: 0.2, scale: 0.92, yPercent: 2 },
          { opacity: 0.48, scale: 1.06, yPercent: -3, ease: 'none', duration: 1 },
          0
        );
      }

      if (raysRef.current) {
        tl.fromTo(
          raysRef.current,
          { xPercent: -4, opacity: 0.42 },
          { xPercent: 5, opacity: 0.78, ease: 'none', duration: 1 },
          0
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Subtle ambient sunlit dust motes canvas
  useEffect(() => {
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let motes: Mote[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 28 : 54;
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + Math.random() * 1.9,
        vy: -0.14 - Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + Math.random() * 0.36,
        warm: Math.random() > 0.35,
      }));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      elapsed += dt;
      const step = dt * 60;

      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        m.y += m.vy * step;
        m.x += Math.sin(elapsed * 0.45 + m.phase) * 0.16 * step;
        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }
        const twinkle = 0.7 + Math.sin(elapsed * 1.7 + m.phase) * 0.3;
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 2.8);
        const rgb = m.warm ? '248, 224, 168' : '244, 240, 232';
        grad.addColorStop(0, `rgba(${rgb}, ${(m.alpha * twinkle).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-gradient-to-b from-[#060f1a] via-[#0b1f2c] to-[#07131f]"
    >
      {/* Plate 01: Aerial Dusk Clouds */}
      <div ref={duskRef} className="absolute inset-0 will-change-transform">
        <img
          src={SKY_PLATES.dusk}
          alt=""
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover object-center ${
            reducedMotion ? '' : 'animate-ken-burns'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050c16]/68 via-[#071624]/48 to-[#060e18]/82" />
      </div>

      {/* Plate 02: Parting Golden Mist */}
      <div ref={mistRef} className="absolute inset-0 opacity-0 will-change-transform">
        <img
          src={SKY_PLATES.mist}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06101b]/74 via-[#091c27]/54 to-[#060e18]/78" />
      </div>

      {/* Plate 03: Peaceful Golden Dawn Horizon */}
      <div ref={dawnRef} className="absolute inset-0 opacity-0 will-change-transform">
        <img
          src={SKY_PLATES.dawn}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-bottom"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050d17]/82 via-[#071624]/66 to-[#060e18]/78" />
      </div>

      {/* Sweeping Heavenly Crepuscular Sunbeams */}
      <div
        ref={raysRef}
        className={`absolute inset-[-15%] opacity-50 will-change-transform ${
          reducedMotion ? '' : 'animate-sunbeams'
        }`}
      >
        <div className="absolute left-[18%] top-[-10%] h-[125%] w-[18%] rotate-[-22deg] bg-gradient-to-b from-[#f7dfab]/18 via-[#dfc592]/7 to-transparent blur-2xl" />
        <div className="absolute left-[42%] top-[-12%] h-[130%] w-[24%] rotate-[-16deg] bg-gradient-to-b from-[#ffe7b8]/20 via-[#dfc592]/8 to-transparent blur-3xl" />
        <div className="absolute left-[68%] top-[-8%] h-[120%] w-[15%] rotate-[-25deg] bg-gradient-to-b from-[#f4d89f]/15 via-[#c9a96e]/6 to-transparent blur-2xl" />
      </div>

      {/* Soft Radiant Cross of Light at the Horizon */}
      <div
        ref={crossLightRef}
        className="absolute inset-0 flex items-center justify-center opacity-25 will-change-transform"
        style={{ transform: 'translateY(-14%)' }}
      >
        <div className="relative h-[46vh] w-[26vw] max-w-[320px] min-w-[180px]">
          <div className="absolute left-1/2 top-[28%] h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,235,186,0.34)_0%,rgba(201,169,110,0.12)_42%,transparent_72%)] blur-xl" />
          <div className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#fce8bc]/65 to-transparent shadow-[0_0_24px_6px_rgba(245,212,142,0.22)]" />
          <div className="absolute left-0 right-0 top-[28%] h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#fce8bc]/65 to-transparent shadow-[0_0_24px_6px_rgba(245,212,142,0.22)]" />
        </div>
      </div>

      {/* Ambient Sunlit Motes */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* True-Alpha Living White Doves (పావురాలు) & Smoothly Flapping Golden Butterflies */}
      {!reducedMotion && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="dove-glide absolute top-[8%] left-0"
            style={{
              '--dove-scale': 0.96,
              '--dove-opacity': 0.9,
              animation: 'dove-glide-ltr 26s linear infinite',
            } as React.CSSProperties}
          >
            <LivingSideDove width={142} flapSpeed={0.95} phaseOffset={0.1} />
          </div>

          <div
            className="dove-glide absolute top-[34%] left-0"
            style={{
              '--dove-scale': 0.8,
              '--dove-opacity': 0.78,
              animation: 'dove-glide-rtl 32s linear -11s infinite',
            } as React.CSSProperties}
          >
            <LivingSideDove width={126} flapSpeed={0.86} phaseOffset={1.6} flipX />
          </div>

          <div
            className="dove-glide hidden sm:block absolute top-[64%] left-0"
            style={{
              '--dove-scale': 0.72,
              '--dove-opacity': 0.68,
              animation: 'dove-glide-ltr 38s linear -20s infinite',
            } as React.CSSProperties}
          >
            <LivingSideDove width={114} flapSpeed={0.78} phaseOffset={2.8} />
          </div>

          {/* True-Alpha Smoothly Flapping Golden-Ivory Butterflies */}
          <div
            className="butterfly-drift absolute top-[20%] left-0"
            style={{ animation: 'butterfly-drift-a 21s ease-in-out infinite' }}
          >
            <LivingButterfly size={44} flapSpeed={0.92} phaseOffset={0.3} />
          </div>
          <div
            className="butterfly-drift absolute top-[56%] left-0"
            style={{ animation: 'butterfly-drift-b 25s ease-in-out -8s infinite' }}
          >
            <LivingButterfly size={50} flapSpeed={0.84} phaseOffset={1.7} />
          </div>
          <div
            className="butterfly-drift hidden sm:block absolute top-[76%] left-0"
            style={{ animation: 'butterfly-drift-a 28s ease-in-out -14s infinite' }}
          >
            <LivingButterfly size={38} flapSpeed={1.0} phaseOffset={2.4} />
          </div>
        </div>
      )}

      {/* Subtle atmospheric dark vignette preserving crisp foreground text contrast */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,transparent_34%,rgba(4,9,16,0.46)_100%)]" />
    </div>
  );
}
