import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { InvitationContent, Language } from '../data/invitationData';

gsap.registerPlugin(ScrollTrigger);

interface ScriptureJourneyProps {
  language: Language;
  content: InvitationContent;
  reducedMotion: boolean;
}

/**
 * Meditative scripture folio featuring soft-focus veil reveals and
 * subtle scroll-scrubbed depth drift for each exact verse from the poster.
 */
export function ScriptureJourney({ language, content, reducedMotion }: ScriptureJourneyProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isTe = language === 'te';

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.scripture-beam',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 86%',
            end: 'top 46%',
            scrub: 0.65,
          },
        }
      );

      gsap.fromTo(
        '.scripture-folio',
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.0,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.scripture-folio',
            start: 'top 84%',
            once: true,
          },
        }
      );

      const entries = gsap.utils.toArray<HTMLElement>('.scripture-entry');
      entries.forEach((entry) => {
        const lines = entry.querySelectorAll('.scripture-line');
        gsap.fromTo(
          lines,
          { y: 20, opacity: 0, filter: 'blur(5px)' },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 1.05,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity,filter',
            scrollTrigger: {
              trigger: entry,
              start: 'top 82%',
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="scripture"
      ref={sectionRef}
      className="relative z-20 px-4 sm:px-6 md:px-8 py-16 md:py-22"
    >
      <div className="mx-auto max-w-4xl">
        <div className="text-center mb-10 md:mb-12">
          <h2
            className={`${
              isTe
                ? 'font-te-display text-2xl sm:text-3xl md:text-[2.2rem] font-semibold'
                : 'font-en-display text-3xl sm:text-4xl font-medium tracking-wide'
            } text-[#f4efe6]`}
          >
            {content.sections.scriptureTitle}
          </h2>
          <div
            aria-hidden="true"
            className="scripture-beam mx-auto mt-4 h-px w-24 origin-center bg-gradient-to-r from-transparent via-[#c9a96e]/80 to-transparent"
          />
        </div>

        <div className="scripture-folio sanctuary-glass rounded-2xl divide-y divide-[#c9a96e]/16 overflow-hidden">
          {content.scriptures.map((verse) => (
            <article
              key={verse.id}
              className="scripture-entry px-6 py-10 sm:px-10 sm:py-12 md:px-14 md:py-12 text-center"
            >
              <blockquote
                className={`${
                  isTe
                    ? 'font-te-display text-[clamp(1.2rem,2.6vw,1.68rem)] leading-[1.78]'
                    : 'font-en-display italic text-[clamp(1.48rem,3vw,2.08rem)] leading-[1.42]'
                } text-[#f4efe6] text-balance`}
              >
                {verse.lines.map((line, lineIdx) => (
                  <p key={lineIdx} className="scripture-line mb-1 last:mb-0">
                    {line}
                  </p>
                ))}
              </blockquote>

              <p
                className={`scripture-line mt-5 ${
                  isTe ? 'font-te-body text-sm sm:text-base' : 'font-en-body text-xs sm:text-sm tracking-[0.14em]'
                } text-[#dfc592] tabular-nums`}
              >
                — {verse.reference}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
