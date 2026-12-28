import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, User, Utensils } from 'lucide-react';
import { InvitationContent, Language } from '../data/invitationData';

gsap.registerPlugin(ScrollTrigger);

interface EventDetailsProps {
  language: Language;
  content: InvitationContent;
  reducedMotion: boolean;
}

/**
 * Pure, uncluttered 3-column glass folio (Speaker, Venue, Hospitality)
 * plus a balanced 2x2 Isaiah 61:1 editorial grid with scroll-linked
 * cinema mask reveals and sweeping hairline dividers.
 * Action buttons live exclusively in the closing footer.
 */
export function EventDetails({ language, content, reducedMotion }: EventDetailsProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isTe = language === 'te';

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Smooth hairline beam draw across top of section
      gsap.fromTo(
        '.details-beam',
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

      // Gentle soft-focus glass folio rise
      gsap.fromTo(
        '.detail-folio',
        { y: 36, opacity: 0, clipPath: 'inset(6% 0% 0% 0% round 16px)' },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0% round 16px)',
          duration: 1.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: '.detail-folio',
            start: 'top 84%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.detail-col',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.detail-folio',
            start: 'top 80%',
            once: true,
          },
        }
      );

      // Subtle scrubbed parallax on the Isaiah editorial statements
      gsap.fromTo(
        '.isaiah-card',
        { y: 24, opacity: 0, filter: 'blur(4px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.95,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity,filter',
          scrollTrigger: {
            trigger: '.isaiah-grid',
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="details"
      ref={sectionRef}
      className="relative z-20 px-4 sm:px-6 md:px-8 py-16 md:py-22"
    >
      <div className="mx-auto max-w-5xl">
        {/* Heading with scroll-scrubbed gold hairline */}
        <div className="mb-9 md:mb-11 text-center">
          <h2
            className={`${
              isTe
                ? 'font-te-display text-2xl sm:text-3xl md:text-[2.2rem] font-semibold'
                : 'font-en-display text-3xl sm:text-4xl font-medium tracking-wide'
            } text-[#f4efe6]`}
          >
            {content.sections.detailsTitle}
          </h2>
          <div
            aria-hidden="true"
            className="details-beam mx-auto mt-4 h-px w-24 origin-center bg-gradient-to-r from-transparent via-[#c9a96e]/80 to-transparent"
          />
        </div>

        {/* Pure 3-Column Glass Folio (zero action buttons here) */}
        <div className="detail-folio sanctuary-glass rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#c9a96e]/16">
            {/* Speaker */}
            <div className="detail-col p-7 sm:p-8 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 text-[#c9a96e] mb-3.5">
                <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className={isTe ? 'font-te-body text-xs' : 'font-en-body text-xs tracking-[0.14em]'}>
                  {content.speakerLabel}
                </span>
              </div>
              <p
                className={`${
                  isTe
                    ? 'font-te-display text-xl sm:text-[1.4rem] leading-[1.45] font-semibold'
                    : 'font-en-display text-2xl sm:text-[1.7rem] leading-tight font-medium'
                } text-[#f4efe6]`}
              >
                {content.speakerName}
              </p>
              <p
                className={`mt-1.5 ${
                  isTe ? 'font-te-body text-base' : 'font-en-body text-sm tracking-wide'
                } text-[#dfc592]`}
              >
                {content.speakerLocation}
              </p>
            </div>

            {/* Venue */}
            <div className="detail-col p-7 sm:p-8 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 text-[#c9a96e] mb-3.5">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className={isTe ? 'font-te-body text-xs' : 'font-en-body text-xs tracking-[0.14em]'}>
                  {content.venueLabel}
                </span>
              </div>
              <p
                className={`${
                  isTe
                    ? 'font-te-display text-xl sm:text-[1.35rem] leading-[1.45] font-semibold'
                    : 'font-en-display text-2xl sm:text-[1.6rem] leading-snug font-medium'
                } text-[#f4efe6]`}
              >
                {content.venueLine1}
              </p>
              <p
                className={`${
                  isTe ? 'font-te-display text-lg' : 'font-en-display text-xl'
                } text-[#dcd4c6]`}
              >
                {content.venueLine2}
              </p>
            </div>

            {/* Welcome & Love Feast */}
            <div className="detail-col p-7 sm:p-8 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 text-[#c9a96e] mb-3.5">
                <Utensils className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className={isTe ? 'font-te-body text-xs' : 'font-en-body text-xs tracking-[0.14em]'}>
                  {content.hospitalityLabel}
                </span>
              </div>
              <p
                className={`${
                  isTe
                    ? 'font-te-display text-xl sm:text-[1.35rem] leading-[1.45] font-semibold'
                    : 'font-en-display text-2xl sm:text-[1.6rem] leading-snug font-medium'
                } text-[#f4efe6]`}
              >
                {content.welcomeMessage}
              </p>
              <p
                className={`mt-1.5 ${
                  isTe ? 'font-te-body text-base' : 'font-en-body text-sm tracking-wide'
                } text-[#dfc592]`}
              >
                {content.fellowshipMeal}
              </p>
            </div>
          </div>
        </div>

        {/* Balanced 2x2 Editorial Grid for Isaiah 61:1 */}
        <div className="mt-16 md:mt-20">
          <div className="mb-7 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 border-b border-[#c9a96e]/22 pb-3.5 text-center sm:text-left">
            <h3
              className={`${
                isTe
                  ? 'font-te-display text-xl sm:text-2xl font-medium'
                  : 'font-en-display italic text-2xl sm:text-3xl'
              } text-[#f4efe6]`}
            >
              {content.sections.programTitle}
            </h3>
            <span
              className={`${
                isTe ? 'font-te-body text-sm' : 'font-en-body text-xs tracking-[0.14em]'
              } text-[#dfc592] tabular-nums`}
            >
              — {content.isaiahStatements.reference}
            </span>
          </div>

          <div className="isaiah-grid grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-0">
            {content.isaiahStatements.items.map((line, index) => (
              <div
                key={index}
                className="isaiah-card flex items-baseline gap-4 border-b border-[#f4efe6]/10 py-5"
              >
                <span className="font-en-display text-sm text-[#c9a96e] tabular-nums shrink-0">
                  0{index + 1}
                </span>
                <p
                  className={`${
                    isTe
                      ? 'font-te-display text-lg sm:text-[1.22rem] leading-[1.6]'
                      : 'font-en-display text-xl sm:text-[1.45rem] leading-[1.38]'
                  } text-[#f4efe6]`}
                >
                  {line}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
