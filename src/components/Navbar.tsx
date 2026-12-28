import { useEffect, useState } from 'react';
import { Globe, VolumeX } from 'lucide-react';
import { InvitationContent, Language } from '../data/invitationData';

interface NavbarProps {
  language: Language;
  content: InvitationContent;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  onToggleLanguage: () => void;
  onNavigate: (targetId: string) => void;
}

export function Navbar({
  language,
  content,
  musicPlaying,
  onToggleMusic,
  onToggleLanguage,
  onNavigate,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTe = language === 'te';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#060e18]/78 backdrop-blur-md border-b border-[#c9a96e]/18'
          : 'bg-gradient-to-b from-[#060e18]/58 to-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 md:px-8">
        {/* Zone 1: Minimal single-word anchor */}
        <a
          href="#opening"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('opening');
          }}
          className={`${
            isTe ? 'font-te-display text-sm sm:text-[15px]' : 'font-en-display text-lg tracking-[0.06em]'
          } text-[#dfc592] hover:text-[#f4efe6] transition-colors whitespace-nowrap shrink-0`}
        >
          {content.brandLabel}
        </a>

        {/* Zone 2: Clean single-line chapter links (desktop) */}
        <nav
          aria-label="Invitation sections"
          className="hidden md:flex items-center gap-7"
        >
          {[
            { id: 'details', label: content.nav.details },
            { id: 'scripture', label: content.nav.scripture },
            { id: 'closing', label: content.nav.share },
          ].map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
              className={`${
                isTe ? 'font-te-body text-sm' : 'font-en-body text-[13px] tracking-wide'
              } text-[#dcd4c6]/82 hover:text-[#f4efe6] transition-colors whitespace-nowrap shrink-0 py-1`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Icon-only music toggle + language toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicPlaying ? content.nav.musicOn : content.nav.musicOff}
            title={musicPlaying ? content.nav.musicOn : content.nav.musicOff}
            aria-pressed={musicPlaying}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer shrink-0 ${
              musicPlaying
                ? 'border-[#c9a96e]/75 bg-[#c9a96e]/18 text-[#dfc592]'
                : 'border-[#c9a96e]/32 bg-[#0a1826]/60 text-[#dcd4c6] hover:border-[#c9a96e]/70 hover:text-[#f4efe6]'
            }`}
          >
            {musicPlaying ? (
              <span className="flex h-3.5 items-end justify-center gap-[2.5px]" aria-hidden="true">
                <span className="sound-bar h-3.5 w-[2px] rounded-full bg-[#dfc592]" style={{ animationDelay: '0ms' }} />
                <span className="sound-bar h-3.5 w-[2px] rounded-full bg-[#dfc592]" style={{ animationDelay: '220ms' }} />
                <span className="sound-bar h-3.5 w-[2px] rounded-full bg-[#dfc592]" style={{ animationDelay: '440ms' }} />
              </span>
            ) : (
              <VolumeX className="h-4 w-4 text-[#c9a96e]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={isTe ? 'Switch to English' : 'Switch to Telugu'}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#c9a96e]/38 bg-[#0a1826]/65 px-3 text-xs font-medium text-[#f4efe6] hover:border-[#c9a96e] hover:bg-[#0c222b]/85 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[#c9a96e] shrink-0" aria-hidden="true" />
            <span className={isTe ? 'font-en-body tracking-wide' : 'font-te-body'}>
              {content.nav.toggleLabel}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
