import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Share2,
  Copy,
  Check,
  MapPin,
  ArrowUp,
  FileImage,
  CalendarPlus,
  Download,
} from 'lucide-react';
import { InvitationContent, Language, MAPS_URL } from '../data/invitationData';
import { downloadCalendarIcs, getGoogleCalendarUrl } from '../utils/calendar';

gsap.registerPlugin(ScrollTrigger);

interface ClosingInvitationProps {
  language: Language;
  content: InvitationContent;
  reducedMotion: boolean;
  onReturnTop: () => void;
  onOpenPoster: () => void;
}

/**
 * Single dedicated closing action area housing WhatsApp share, link copy,
 * one-tap Add to Calendar (Google Calendar + .ics), Google Maps directions,
 * original printed poster view, and return to top.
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
      className="relative z-20 px-4 sm:px-6 md:px-8 pt-12 pb-16 md:pt-16 md:pb-22 text-center"
    >
      <div className="mx-auto max-w-2xl">
        <div
          aria-hidden="true"
          className="closing-beam mx-auto mb-12 h-px w-full origin-center bg-gradient-to-r from-transparent via-[#c9a96e]/40 to-transparent"
        />

        <h2
          className={`closing-item ${
            isTe
              ? 'font-te-display text-2xl sm:text-3xl font-medium'
              : 'font-en-display text-3xl sm:text-4xl font-medium'
          } text-[#f4efe6] mb-7`}
        >
          {content.sections.shareTitle}
        </h2>

        <div className="closing-item flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-lg mx-auto">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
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

        {/* Single closing utility row: Add to Calendar, Google Maps, Original Poster, Back to Top */}
        <div className="closing-item mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-[#dcd4c6]/90">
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
                  onClick={() => setCalendarOpen(false)}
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

          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#dfc592] transition-colors min-h-[40px]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#c9a96e]" aria-hidden="true" />
            <span className={isTe ? 'font-te-body' : 'font-en-body'}>
              {content.actions.openMaps}
            </span>
          </a>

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
      </div>
    </footer>
  );
}
