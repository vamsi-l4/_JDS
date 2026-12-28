import { useEffect, useMemo } from 'react';
import { LivingButterfly, LivingFrontDove, LivingSideDove } from './LivingSprites';

export interface BurstEvent {
  id: number;
  x: number;
  y: number;
  kind: 'grand' | 'gentle';
}

interface CelebrationBurstProps {
  bursts: BurstEvent[];
  onExpire: (id: number) => void;
}

/**
 * Interactive celebratory release of true-alpha living white doves,
 * smoothly flapping golden butterflies, and warm golden light sparks.
 * Wide outward-and-upward flight arcs keep the center title completely clear!
 */
export function CelebrationBurst({ bursts, onExpire }: CelebrationBurstProps) {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none select-none overflow-hidden"
    >
      {bursts.map((burst) => (
        <SingleBurst key={burst.id} burst={burst} onExpire={onExpire} />
      ))}
    </div>
  );
}

function SingleBurst({ burst, onExpire }: { burst: BurstEvent; onExpire: (id: number) => void }) {
  const isGrand = burst.kind === 'grand';

  useEffect(() => {
    const timeout = window.setTimeout(() => onExpire(burst.id), isGrand ? 3600 : 2200);
    return () => window.clearTimeout(timeout);
  }, [burst.id, isGrand, onExpire]);

  const sparks = useMemo(() => {
    const sparkCount = isGrand ? 34 : 16;
    return Array.from({ length: sparkCount }, (_, i) => {
      const angle = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const dist = isGrand ? 110 + Math.random() * 240 : 48 + Math.random() * 92;
      return {
        tx: `${Math.cos(angle) * dist}px`,
        ty: `${Math.sin(angle) * dist - (isGrand ? 40 : 18)}px`,
        size: isGrand ? 3 + Math.random() * 4.5 : 2.2 + Math.random() * 3,
        dur: isGrand ? 0.9 + Math.random() * 0.8 : 0.65 + Math.random() * 0.5,
        warm: i % 3 !== 0,
      };
    });
  }, [isGrand]);

  const launchedDoves = useMemo(
    () =>
      isGrand
        ? [
            // Sweep wide into the upper-left and upper-right sky so the Telugu heading stays completely unobstructed!
            { bx: '-52vw', by: '-54vh', rot: '-16deg', scale: 1.02, delay: '0ms', dur: '2.9s', front: false, flip: true },
            { bx: '52vw', by: '-56vh', rot: '16deg', scale: 1.0, delay: '80ms', dur: '3.0s', front: false, flip: false },
            { bx: '-36vw', by: '-68vh', rot: '-10deg', scale: 0.9, delay: '160ms', dur: '3.15s', front: true, flip: false },
            { bx: '38vw', by: '-66vh', rot: '10deg', scale: 0.9, delay: '120ms', dur: '3.1s', front: true, flip: false },
            { bx: '60vw', by: '-26vh', rot: '6deg', scale: 0.86, delay: '50ms', dur: '2.8s', front: false, flip: false },
            { bx: '-62vw', by: '-24vh', rot: '-6deg', scale: 0.86, delay: '100ms', dur: '2.85s', front: false, flip: true },
          ]
        : [
            {
              bx: `${Math.random() > 0.5 ? '' : '-'}26vw`,
              by: '-32vh',
              rot: '0deg',
              scale: 0.72,
              delay: '0ms',
              dur: '1.9s',
              front: true,
              flip: false,
            },
          ],
    [isGrand]
  );

  const launchedButterflies = useMemo(
    () =>
      isGrand
        ? [
            { bx: '-42vw', by: '-16vh', rot: '-18deg', scale: 0.95, delay: '60ms', dur: '3.1s', size: 46 },
            { bx: '44vw', by: '-14vh', rot: '20deg', scale: 0.92, delay: '90ms', dur: '3.2s', size: 44 },
            { bx: '-48vw', by: '12vh', rot: '-26deg', scale: 0.84, delay: '180ms', dur: '3.15s', size: 40 },
            { bx: '50vw', by: '10vh', rot: '24deg', scale: 0.86, delay: '160ms', dur: '3.2s', size: 40 },
          ]
        : [
            { bx: '-16vw', by: '-18vh', rot: '-18deg', scale: 0.8, delay: '0ms', dur: '1.8s', size: 36 },
            { bx: '18vw', by: '-16vh', rot: '18deg', scale: 0.78, delay: '60ms', dur: '1.9s', size: 34 },
          ],
    [isGrand]
  );

  return (
    <div className="fixed" style={{ left: burst.x, top: burst.y }}>
      {/* Radiating golden light shockwave ring */}
      <div
        className="absolute left-0 top-0 rounded-full border border-[#fce8bc]/70"
        style={{
          width: isGrand ? 96 : 44,
          height: isGrand ? 96 : 44,
          animation: `burst-ring ${isGrand ? '1.1s' : '0.75s'} cubic-bezier(0.16, 1, 0.3, 1) forwards`,
        }}
      />

      {/* Golden sparkle light rays */}
      {sparks.map((s, idx) => (
        <span
          key={idx}
          className="absolute left-0 top-0 rounded-full"
          style={{
            width: s.size,
            height: s.size,
            backgroundColor: s.warm ? '#fce4ad' : '#ffffff',
            boxShadow: s.warm
              ? '0 0 12px 2px rgba(245, 206, 126, 0.85)'
              : '0 0 10px 2px rgba(255, 255, 255, 0.75)',
            '--tx': s.tx,
            '--ty': s.ty,
            animation: `spark-fly ${s.dur} cubic-bezier(0.16, 1, 0.3, 1) forwards`,
          } as React.CSSProperties}
        />
      ))}

      {/* Released flock of true-alpha living white doves */}
      {launchedDoves.map((d, idx) => (
        <div
          key={`dove-${idx}`}
          className="absolute left-0 top-0"
          style={{
            '--bx': d.bx,
            '--by': d.by,
            '--brot': d.rot,
            '--bscale': d.scale,
            opacity: 0,
            animation: `burst-bird-launch ${d.dur} cubic-bezier(0.22, 1, 0.36, 1) ${d.delay} forwards`,
          } as React.CSSProperties}
        >
          {d.front ? (
            <LivingFrontDove
              size={isGrand ? 96 : 68}
              flapSpeed={1.35}
              phaseOffset={idx * 0.7}
            />
          ) : (
            <LivingSideDove
              width={isGrand ? 132 : 96}
              flapSpeed={1.3}
              phaseOffset={idx * 0.9}
              flipX={d.flip}
            />
          )}
        </div>
      ))}

      {/* Released fluttering true-alpha golden butterflies */}
      {launchedButterflies.map((b, idx) => (
        <div
          key={`bf-${idx}`}
          className="absolute left-0 top-0"
          style={{
            '--bx': b.bx,
            '--by': b.by,
            '--brot': b.rot,
            '--bscale': b.scale,
            opacity: 0,
            animation: `burst-bird-launch ${b.dur} cubic-bezier(0.22, 1, 0.36, 1) ${b.delay} forwards`,
          } as React.CSSProperties}
        >
          <LivingButterfly size={b.size} flapSpeed={1.5} phaseOffset={idx * 0.8} />
        </div>
      ))}
    </div>
  );
}
