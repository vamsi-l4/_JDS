import { useState } from 'react';
import { InvitationContent, Language } from '../data/invitationData';
import { LivingFrontDove } from './LivingSprites';

interface InvitationCurtainProps {
  language: Language;
  content: InvitationContent;
  onOpen: (originX: number, originY: number) => void;
}

/**
 * Two pleated navy-and-gold silk curtains parted by a radiant center beam of
 * golden light. Above the congregation name glide two truly transparent,
 * seamlessly flapping white peace doves echoing the original Telugu poster.
 */
export function InvitationCurtain({ language, content, onOpen }: InvitationCurtainProps) {
  const [opening, setOpening] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const isTe = language === 'te';

  if (dismissed) return null;

  const handleTapOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (opening) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOpening(true);
    onOpen(cx, cy);
    window.setTimeout(() => setDismissed(true), 1280);
  };

  return (
    <div
      aria-label={isTe ? 'ఆహ్వానం తెరవండి' : 'Open Invitation'}
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden ${
        opening ? 'pointer-events-none' : ''
      }`}
    >
      {/* Left parting silk curtain panel */}
      <div
        aria-hidden="true"
        className={`silk-curtain-left fixed inset-y-0 left-0 w-1/2 will-change-transform transition-transform duration-[1150ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          opening ? '-translate-x-[102%]' : 'translate-x-0'
        }`}
      >
        <div className="pointer-events-none absolute inset-y-5 left-5 sm:inset-y-8 sm:left-8 right-0 rounded-l-2xl border-y border-l border-[#c9a96e]/25" />
      </div>

      {/* Right parting silk curtain panel */}
      <div
        aria-hidden="true"
        className={`silk-curtain-right fixed inset-y-0 right-0 w-1/2 will-change-transform transition-transform duration-[1150ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          opening ? 'translate-x-[102%]' : 'translate-x-0'
        }`}
      >
        <div className="pointer-events-none absolute inset-y-5 right-5 sm:inset-y-8 sm:right-8 left-0 rounded-r-2xl border-y border-r border-[#c9a96e]/25" />
      </div>

      {/* Golden light seam running vertically where the silk curtains meet */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#fce6b0] to-transparent shadow-[0_0_28px_8px_rgba(223,197,146,0.42)] ${
          opening ? 'animate-silk-flare' : 'opacity-45'
        }`}
      />

      {/* Soft ambient radial dawn glow behind the center seal */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed left-1/2 top-1/2 h-[65vmin] w-[65vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(248,220,156,0.18)_0%,rgba(201,169,110,0.06)_44%,transparent_72%)] transition-all duration-[1000ms] ${
          opening ? 'scale-[2.4] opacity-0' : 'scale-100 opacity-100'
        }`}
      />

      {/* Center invitation seal content that lifts away softly as curtains part */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center px-6 text-center transition-all duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          opening ? 'opacity-0 scale-105 -translate-y-4' : 'opacity-100 scale-100 translate-y-0'
        }`}
      >
        {/* Paired true-alpha living white peace doves echoing the original Telugu poster */}
        <div className="mb-1 flex items-center justify-center gap-2 sm:gap-10">
          <LivingFrontDove size={98} flapSpeed={0.82} phaseOffset={0.2} tiltDeg={-10} />
          <LivingFrontDove size={98} flapSpeed={0.78} phaseOffset={1.35} tiltDeg={10} />
        </div>

        <p
          className={`${
            isTe ? 'font-te-display text-sm sm:text-base' : 'font-en-display italic text-lg sm:text-xl'
          } text-[#dfc592] mb-3`}
        >
          {content.openingLine}
        </p>

        <h2
          className={`${
            isTe
              ? 'font-te-display text-2xl sm:text-4xl font-semibold leading-[1.35]'
              : 'font-en-display text-3xl sm:text-5xl font-medium leading-tight'
          } text-[#f4efe6] max-w-xl text-balance drop-shadow-[0_6px_24px_rgba(3,9,18,0.85)]`}
        >
          {content.churchName}
        </h2>

        <p
          className={`mt-2 ${
            isTe ? 'font-te-body text-sm sm:text-base' : 'font-en-body text-sm tracking-wide'
          } text-[#dcd4c6]/90`}
        >
          {content.hostedBy} · {content.eventTitle}
        </p>

        {/* Single Golden Wax-Seal Open Trigger */}
        <button
          type="button"
          onClick={handleTapOpen}
          className="group relative mt-10 inline-flex items-center justify-center rounded-full border border-[#f0d9a2]/85 bg-gradient-to-b from-[#dfc183] to-[#b5904e] px-8 py-4 text-sm sm:text-base font-semibold text-[#060e18] shadow-[0_14px_44px_-6px_rgba(223,197,146,0.72)] hover:from-[#efd69e] hover:to-[#c9a96e] active:scale-95 transition-all duration-200 cursor-pointer min-h-[52px]"
        >
          <span className={isTe ? 'font-te-body' : 'font-en-body tracking-wide'}>
            {isTe ? 'ఆహ్వానం తెరవండి' : 'Open Invitation'}
          </span>
        </button>
      </div>
    </div>
  );
}
