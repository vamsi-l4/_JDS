import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { InvitationContent, Language } from '../data/invitationData';
import { LiveCountdown } from './LiveCountdown';

gsap.registerPlugin(ScrollTrigger);

interface HeroOpeningProps {
  language: Language;
  content: InvitationContent;
  reducedMotion: boolean;
  invitationOpened: boolean;
  onExplore: () => void;
}

/**
 * Pure, distraction-free cinematic title opening with animated Telugu
 * calligraphy brush-clip sweep reveal timed with the parting silk curtains,
 * live countdown timer to Jan 2, 2027 6:00 PM IST, and smooth parallax exit.
 */
export function HeroOpening({
  language,
  content,
  reducedMotion,
  invitationOpened,
  onExplore,
}: HeroOpeningProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isTe = language === 'te';

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !invitationOpened) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: 0.28 });

      // Soft focus-pull entrance evoking cinema title cards
      tl.fromTo(
        '.hero-focus-in',
        { y: 24, opacity: 0, filter: 'blur(6px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1.15,
          stagger: 0.12,
          clearProps: 'filter,transform,opacity',
        }
      ).fromTo(
        '.hero-draw-line',
        { scaleX: 0, opacity: 0 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 1.0,
          stagger: 0.08,
          ease: 'power3.inOut',
        },
        0.18
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, invitationOpened]);

  // Separate scroll-scrubbed exit effect active immediately
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to('.hero-stage', {
        y: -58,
        scale: 0.96,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.65,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const showTitleReveal = reducedMotion || invitationOpened;

  return (
    <section
      id="opening"
      ref={sectionRef}
      className="relative z-20 flex min-h-[96svh] flex-col items-center justify-center px-5 pt-20 pb-14 text-center"
    >
      <div className="hero-stage mx-auto flex w-full max-w-4xl flex-col items-center will-change-transform">
        {/* Opening verse phrase */}
        <p
          className={`hero-focus-in ${
            isTe
              ? 'font-te-display text-base sm:text-lg md:text-xl leading-relaxed'
              : 'font-en-display italic text-xl sm:text-2xl md:text-[1.65rem]'
          } text-[#dfc592] text-balance`}
        >
          {content.openingLine}
        </p>

        <div
          aria-hidden="true"
          className="hero-draw-line my-4 h-px w-20 origin-center bg-gradient-to-r from-transparent via-[#c9a96e]/80 to-transparent"
        />

        {/* Congregation attribution */}
        <p
          className={`hero-focus-in ${
            isTe
              ? 'font-te-body text-sm sm:text-base md:text-lg'
              : 'font-en-body text-sm sm:text-base tracking-[0.06em]'
          } text-[#dcd4c6] text-balance`}
        >
          <span className="font-medium text-[#f4efe6]">{content.churchName}</span>
          <span aria-hidden="true" className="mx-2 text-[#c9a96e]">·</span>
          <span>{content.hostedBy}</span>
        </p>

        {/* Dominant event title with animated left-to-right calligraphy sweep reveal */}
        <div className="relative mt-4 overflow-hidden px-3 py-1">
          <h1
            key={`${language}-${invitationOpened ? 'open' : 'sealed'}`}
            className={`${
              reducedMotion
                ? 'opacity-100'
                : showTitleReveal
                ? 'calligraphy-title-reveal'
                : 'calligraphy-title-pending'
            } ${
              isTe
                ? 'font-te-display text-[clamp(2rem,5.4vw,3.9rem)] leading-[1.3] font-semibold'
                : 'font-en-display text-[clamp(2.45rem,5.8vw,4.7rem)] leading-[1.08] font-medium'
            } text-[#f4efe6] text-balance drop-shadow-[0_14px_38px_rgba(3,9,18,0.72)]`}
            style={{ animationDelay: showTitleReveal && !reducedMotion ? '340ms' : '0ms' }}
          >
            {content.eventTitle}
          </h1>

          {/* Delicate shimmering golden light brush sweeping across title as it reveals */}
          {showTitleReveal && !reducedMotion && (
            <span
              key={`sheen-${language}-${invitationOpened ? 'open' : 'sealed'}`}
              aria-hidden="true"
              className="calligraphy-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#fce6b0]/38 to-transparent blur-md"
              style={{ animationDelay: '380ms' }}
            />
          )}
        </div>

        <p
          className={`hero-focus-in mt-2 ${
            isTe
              ? 'font-en-display italic text-xl sm:text-2xl md:text-[1.8rem] tracking-wide'
              : 'font-te-display text-lg sm:text-xl md:text-2xl leading-[1.4]'
          } text-[#dfc592]/95 text-balance`}
        >
          {content.eventTitleSecondary}
        </p>

        {/* Crisp Date · Day · Time line flanked by animated hairlines */}
        <div className="hero-focus-in mt-7 flex flex-col items-center">
          <div
            aria-hidden="true"
            className="hero-draw-line h-px w-full min-w-[240px] max-w-md origin-center bg-gradient-to-r from-transparent via-[#c9a96e]/42 to-transparent"
          />
          <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 px-5 py-2.5 text-sm sm:text-base text-[#f4efe6] tabular-nums">
            <span className="font-en-body font-medium tracking-wide">{content.dateValue}</span>
            <span aria-hidden="true" className="text-[#c9a96e]">·</span>
            <span className={isTe ? 'font-te-body' : 'font-en-body'}>{content.dayValue}</span>
            <span aria-hidden="true" className="text-[#c9a96e]">·</span>
            <span className={`${isTe ? 'font-te-body' : 'font-en-body'} text-[#dfc592]`}>
              {content.timeValue}
            </span>
          </div>
          <div
            aria-hidden="true"
            className="hero-draw-line h-px w-full min-w-[240px] max-w-md origin-center bg-gradient-to-r from-transparent via-[#c9a96e]/42 to-transparent"
          />
        </div>

        {/* Live Countdown Timer to January 2, 2027 at 6:00 PM IST */}
        <div className="hero-focus-in">
          <LiveCountdown language={language} labels={content.countdown} />
        </div>
      </div>

      {/* Minimal scroll indicator */}
      <button
        type="button"
        onClick={onExplore}
        aria-label={content.scrollHint}
        className="absolute bottom-7 left-1/2 -translate-x-1/2 inline-flex flex-col items-center gap-1.5 text-[#dcd4c6]/75 hover:text-[#f4efe6] transition-colors cursor-pointer px-4"
      >
        <span className={isTe ? 'font-te-body text-[11px]' : 'font-en-body text-[11px] tracking-[0.14em]'}>
          {content.scrollHint}
        </span>
        <span className="inline-flex flex-col items-center animate-scroll-breath">
          <ArrowDown className="h-3.5 w-3.5 text-[#c9a96e]" aria-hidden="true" />
        </span>
      </button>
    </section>
  );
}
