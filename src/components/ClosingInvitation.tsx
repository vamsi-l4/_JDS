import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Share2,
  Copy,
  Check,
  Map as MapIcon,
  ArrowUp,
  FileImage,
  CalendarPlus,
  Download,
  ExternalLink,
} from 'lucide-react';
import {
  INVITATION_CONTENT,
  InvitationContent,
  Language,
  MAPS_URL,
} from '../data/invitationData';
import { downloadCalendarIcs, getGoogleCalendarUrl } from '../utils/calendar';
import { trackInteraction } from '../utils/analytics';

gsap.registerPlugin(ScrollTrigger);

interface ClosingInvitationProps {
  language: Language;
  content: InvitationContent;
  reducedMotion: boolean;
  onReturnTop: () => void;
  onOpenPoster: () => void;
}

/**
 * Single dedicated closing action area housing:
 * - Prominent animated Venue & Directions card with stylized glowing route map
 *   and full-width gold "Open in Google Maps" button pointing to the exact link.
 * - WhatsApp share, link copy, one-tap Add to Calendar, original poster, and top.
 */
export function ClosingInvitation({
  language,
  content,
  reducedMotion,
  onReturnTop,
  onOpenPoster,
}: ClosingInvitationProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  const calendarMenuRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const isTe = language === 'te';

  const teContent = INVITATION_CONTENT.te;
  const enContent = INVITATION_CONTENT.en;

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    content.whatsappMessage(shareUrl)
  )}`;

  const googleCalendarHref = getGoogleCalendarUrl(language);

  useEffect(() => {
    if (!calendarOpen) return;
    const onOutsideClick = (event: MouseEvent) => {
      if (calendarMenuRef.current && !calendarMenuRef.current.contains(event.target as Node)) {
        setCalendarOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCalendarOpen(false);
    };
    document.addEventListener('mousedown', onOutsideClick);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      document.removeEventListener('keydown', onEscape);
    };
  }, [calendarOpen]);

  useEffect(() => {
    if (reducedMotion || !footerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.closing-beam',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 90%',
            end: 'top 58%',
            scrub: 0.65,
          },
        }
      );

      gsap.fromTo(
        '.closing-item',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = shareUrl;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer
      id="closing"
      ref={footerRef}
      className="relative z-20 px-4 sm:px-6 md:px-8 pt-10 pb-16 md:pt-14 md:pb-22 text-center"
    >
      <div className="mx-auto max-w-2xl">
        <div
          aria-hidden="true"
          className="closing-beam mx-auto mb-10 h-px w-full origin-center bg-gradient-to-r from-transparent via-[#c9a96e]/40 to-transparent"
        />

        {/* Prominent Animated Venue & Directions Card */}
        <div className="closing-item sanctuary-glass mx-auto mb-10 max-w-xl rounded-2xl p-5 sm:p-6 text-left">
          <p className="mb-4 text-center text-sm sm:text-base font-medium text-[#e8cf9a]">
            <span className="font-en-display text-lg sm:text-xl tracking-wide">
              Venue &amp; Directions
            </span>
            <span aria-hidden="true" className="mx-2 text-[#c9a96e]/70">/</span>
            <span className="font-te-display text-sm sm:text-base">
              స్థలం మరియు దారి
            </span>
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-5">
            {/* Animated stylized night-map preview (clickable straight to Google Maps) */}
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackInteraction('maps', language)}
              aria-label={content.actions.openMaps}
              className="group relative block h-32 sm:h-[126px] w-full sm:w-[235px] shrink-0 overflow-hidden rounded-xl border border-[#dfc592]/45 bg-[#081928] shadow-[inset_0_0_24px_rgba(3,9,18,0.85)] transition-transform duration-300 hover:scale-[1.02]"
            >
              {/* Stylized subtle architectural road grid (decorative only — zero fake names) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 260 140"
                className="absolute inset-0 h-full w-full"
                fill="none"
              >
                <defs>
                  <radialGradient id="mapSpot" cx="50%" cy="54%" r="55%">
                    <stop offset="0%" stopColor="rgba(218, 182, 108, 0.24)" />
                    <stop offset="55%" stopColor="rgba(22, 58, 78, 0.14)" />
                    <stop offset="100%" stopColor="rgba(6, 18, 30, 0)" />
                  </radialGradient>
                </defs>

                <rect width="260" height="140" fill="url(#mapSpot)" />

                {/* Fine background grid roads */}
                <path
                  d="M-10 30 L270 18 M-10 72 L270 96 M-10 112 L270 124 M36 -10 L18 150 M88 -10 L74 150 M152 -10 L132 150 M214 -10 L198 150 M12 140 L122 54 L236 10 M52 -10 L146 86 L250 142"
                  stroke="rgba(166, 194, 212, 0.2)"
                  strokeWidth="1.25"
                />
                <path
                  d="M0 95 Q85 88 130 74 T260 40 M60 0 Q100 50 148 92 T228 140"
                  stroke="rgba(166, 194, 212, 0.13)"
                  strokeWidth="1"
                />

                {/* Soft glowing main approach road */}
                <path
                  d="M242 138 Q190 108 132 76"
                  stroke="rgba(235, 198, 122, 0.38)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M242 138 Q190 108 132 76"
                  stroke="#f4d48c"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeDasharray="10 8"
                  className="animate-route-flow"
                />
              </svg>

              {/* Expanding golden radar pulse rings under pin */}
              <span
                aria-hidden="true"
                className="animate-pin-ripple pointer-events-none absolute left-1/2 top-[56%] h-9 w-9 rounded-full border border-[#f5d58c]/75"
              />
              <span
                aria-hidden="true"
                className="animate-pin-ripple pointer-events-none absolute left-1/2 top-[56%] h-9 w-9 rounded-full border border-[#f5d58c]/55"
                style={{ animationDelay: '1.1s' }}
              />

              {/* Grounded golden dot glow */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[56%] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fce6b0] shadow-[0_0_16px_5px_rgba(245,204,116,0.72)]"
              />

              {/* Floating golden map pin marker */}
              <svg
                aria-hidden="true"
                viewBox="0 0 36 46"
                className="animate-pin-float pointer-events-none absolute left-1/2 top-[56%] h-10 w-8 drop-shadow-[0_6px_14px_rgba(245,204,116,0.55)]"
              >
                <path
                  d="M18 1.5C8.89 1.5 1.5 8.89 1.5 18c0 12.1 14.3 25.1 15.65 26.25a1.3 1.3 0 0 0 1.7 0C20.2 43.1 34.5 30.1 34.5 18 34.5 8.89 27.11 1.5 18 1.5Z"
                  fill="#f3cf80"
                  stroke="#fff3d2"
                  strokeWidth="1.4"
                />
                <circle cx="18" cy="18" r="6.2" fill="#081928" />
              </svg>
            </a>

            {/* Clear bilingual venue address matching the printed poster */}
            <div className="flex-1 text-center sm:text-left">
              <p className="font-en-body text-base sm:text-[1.05rem] font-semibold leading-snug text-[#f4efe6]">
                {enContent.venueLine1}
                <br />
                {enContent.venueLine2}
              </p>
              <p className="mt-2 font-te-body text-sm sm:text-[0.95rem] leading-relaxed text-[#e6dfd1]">
                {teContent.venueLine1}
                <br />
                {teContent.venueLine2}
              </p>
            </div>
          </div>

          {/* Full-width bold gold "Open in Google Maps" direct button */}
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackInteraction('maps', language)}
            className="group relative mt-5 flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#fae6b5]/80 bg-gradient-to-b from-[#e8cd93] via-[#d4b26d] to-[#be964c] px-5 py-3.5 text-sm sm:text-[0.95rem] font-semibold text-[#060e18] shadow-[0_12px_32px_-8px_rgba(223,197,146,0.62)] transition-all duration-200 hover:brightness-105 active:scale-[0.985] min-h-[50px]"
          >
            <span
              aria-hidden="true"
              className="animate-cta-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            />
            <MapIcon className="relative h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="relative flex flex-wrap items-center justify-center gap-x-1.5 leading-tight">
              <span className="font-en-body">Open in Google Maps</span>
              <span aria-hidden="true" className="opacity-60">/</span>
              <span className="font-te-body font-semibold">గూగుల్ మ్యాప్స్‌లో చూడండి</span>
            </span>
            <ExternalLink className="relative h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
          </a>
        </div>

        {/* Share heading + actions */}
        <h2
          className={`closing-item ${
            isTe
              ? 'font-te-display text-2xl sm:text-3xl font-medium'
              : 'font-en-display text-3xl sm:text-4xl font-medium'
          } text-[#f4efe6] mb-6`}
        >
          {content.sections.shareTitle}
        </h2>

        <div className="closing-item flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-lg mx-auto">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackInteraction('share', language)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#c9a96e] px-5 py-3 text-sm font-medium text-[#060e18] hover:bg-[#dfc592] transition-colors whitespace-nowrap min-h-[46px]"
          >
            <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className={isTe ? 'font-te-body' : 'font-en-body'}>
              {content.actions.shareWhatsApp}
            </span>
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#c9a96e]/42 bg-[#060e18]/50 px-5 py-3 text-sm font-medium text-[#f4efe6] hover:border-[#c9a96e] hover:bg-[#0c222b]/75 transition-colors whitespace-nowrap min-h-[46px] cursor-pointer"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[#dfc592] shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 text-[#c9a96e] shrink-0" aria-hidden="true" />
            )}
            <span className={isTe ? 'font-te-body' : 'font-en-body'}>
              {copied ? content.actions.linkCopied : content.actions.copyLink}
            </span>
          </button>
        </div>

        {/* Clean secondary utility row (Maps is prominently featured in the animated card above) */}
        <div className="closing-item mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-xs sm:text-sm text-[#dcd4c6]/90">
          <div ref={calendarMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setCalendarOpen((prev) => !prev)}
              aria-expanded={calendarOpen}
              className="inline-flex items-center gap-1.5 hover:text-[#dfc592] transition-colors min-h-[40px] cursor-pointer"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-[#c9a96e]" aria-hidden="true" />
              <span className={isTe ? 'font-te-body' : 'font-en-body'}>
                {content.actions.addToCalendar}
              </span>
            </button>

            {calendarOpen && (
              <div
                role="menu"
                className="sanctuary-glass absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 min-w-[205px] rounded-xl p-1.5 text-left z-40"
              >
                <a
                  href={googleCalendarHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => {
                    trackInteraction('calendar', language);
                    setCalendarOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-[#f4efe6] hover:bg-[#c9a96e]/18 transition-colors"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[#c9a96e] shrink-0" aria-hidden="true" />
                  <span className={isTe ? 'font-te-body' : 'font-en-body'}>
                    {content.actions.googleCalendar}
                  </span>
                </a>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    trackInteraction('calendar', language);
                    downloadCalendarIcs(language);
                    setCalendarOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-[#f4efe6] hover:bg-[#c9a96e]/18 transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#c9a96e] shrink-0" aria-hidden="true" />
                  <span className={isTe ? 'font-te-body' : 'font-en-body'}>
                    {content.actions.downloadIcs}
                  </span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPoster}
            className="inline-flex items-center gap-1.5 hover:text-[#dfc592] transition-colors min-h-[40px] cursor-pointer"
          >
            <FileImage className="h-3.5 w-3.5 text-[#c9a96e]" aria-hidden="true" />
            <span className={isTe ? 'font-te-body' : 'font-en-body'}>
              {content.actions.viewPoster}
            </span>
          </button>

          <button
            type="button"
            onClick={onReturnTop}
            className="inline-flex items-center gap-1.5 hover:text-[#dfc592] transition-colors min-h-[40px] cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[#c9a96e]" aria-hidden="true" />
            <span className={isTe ? 'font-te-body' : 'font-en-body'}>
              {content.actions.returnTop}
            </span>
          </button>
        </div>

        {/* Printed pamphlet closing box: ప్రేమతో ఆహ్వానించు వారు... */}
        <div className="closing-item sanctuary-glass mx-auto mt-14 max-w-xl rounded-2xl border border-[#c9a96e]/38 px-5 sm:px-7 pt-5 pb-6 text-left">
          <div className="mb-4 flex items-center gap-3">
            <span aria-hidden="true" className="h-px flex-1 bg-[#c9a96e]/38" />
            <p
              className={`shrink-0 text-center text-sm sm:text-base font-medium text-[#dfc592] ${
                isTe ? 'font-te-display' : 'font-en-display text-lg sm:text-xl tracking-wide'
              }`}
            >
              {content.inviters.heading}
            </p>
            <span aria-hidden="true" className="h-px flex-1 bg-[#c9a96e]/38" />
          </div>

          <div className={`space-y-2.5 text-sm sm:text-[0.96rem] ${isTe ? 'font-te-body' : 'font-en-body'}`}>
            <div className="grid grid-cols-[112px_12px_1fr] sm:grid-cols-[140px_14px_1fr] items-baseline gap-x-1">
              <span className="text-[#d6ccbc]">{content.inviters.pastorLabel}</span>
              <span className="text-[#c9a96e]">:</span>
              <span className="text-[#f4efe6] leading-relaxed">
                <strong className="font-semibold">{content.inviters.pastorName}</strong>{' '}
                <span className="text-[#e2d8c8]">{content.inviters.pastorPlace}</span>
              </span>
            </div>

            <div className="grid grid-cols-[112px_12px_1fr] sm:grid-cols-[140px_14px_1fr] items-baseline gap-x-1">
              <span className="text-[#d6ccbc]">{content.inviters.servantsLabel}</span>
              <span className="text-[#c9a96e]">:</span>
              <span className="text-[#f4efe6] leading-relaxed">
                <strong className="font-semibold block">{content.inviters.servantsNames}</strong>
                <span className="text-[#e2d8c8] block mt-0.5">{content.inviters.membersLine}</span>
              </span>
            </div>

            <div className="grid grid-cols-[112px_12px_1fr] sm:grid-cols-[140px_14px_1fr] items-baseline gap-x-1 pt-0.5">
              <span className="text-[#d6ccbc]">{content.inviters.cellLabel}</span>
              <span className="text-[#c9a96e]">:</span>
              <span className="text-[#f4efe6] tabular-nums">
                {content.inviters.phones.map((phone, idx) => (
                  <span key={phone.tel}>
                    <a
                      href={`tel:${phone.tel}`}
                      onClick={() => trackInteraction('call', language)}
                      className="font-en-body font-medium tracking-wide hover:text-[#dfc592] transition-colors whitespace-nowrap"
                    >
                      {phone.display}
                    </a>
                    {idx === 0 ? <span className="text-[#c9a96e]">, </span> : <span>.</span>}
                  </span>
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
