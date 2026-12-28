import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INVITATION_CONTENT, Language } from './data/invitationData';
import { ambientPlayer } from './utils/ambientMusic';
import { ChristianLivingBackdrop } from './components/ChristianLivingBackdrop';
import { CelebrationBurst, BurstEvent } from './components/CelebrationBurst';
import { InvitationCurtain } from './components/InvitationCurtain';
import { Navbar } from './components/Navbar';
import { HeroOpening } from './components/HeroOpening';
import { EventDetails } from './components/EventDetails';
import { ScriptureJourney } from './components/ScriptureJourney';
import { ClosingInvitation } from './components/ClosingInvitation';
import { PosterModal } from './components/PosterModal';
import { AdminDashboard } from './components/AdminDashboard';
import { trackInteraction, trackVisitOncePerSession } from './utils/analytics';

gsap.registerPlugin(ScrollTrigger);

const STORAGE_KEY = 'jgds_invitation_language';

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'te';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === 'en' ? 'en' : 'te';
}

function isDashboardRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.replace(/\/+$/, '') === '/dashboard';
}

export default function App() {
  if (isDashboardRoute()) {
    return <AdminDashboard />;
  }
  return <InvitationExperience />;
}

function InvitationExperience() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [posterOpen, setPosterOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [invitationOpened, setInvitationOpened] = useState(false);
  const [bursts, setBursts] = useState<BurstEvent[]>([]);
  const burstIdRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const mainRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const content = INVITATION_CONTENT[language];

  const triggerBurst = useCallback(
    (x: number, y: number, kind: BurstEvent['kind'] = 'gentle') => {
      if (reducedMotion) return;
      burstIdRef.current += 1;
      const id = burstIdRef.current;
      setBursts((prev) => [...prev.slice(-4), { id, x, y, kind }]);
    },
    [reducedMotion]
  );

  const expireBurst = useCallback((id: number) => {
    setBursts((prev) => prev.filter((b) => b.id !== id));
  }, []);

  // Track user's reduced-motion preference dynamically
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  // Track real guest visits across devices once per session (zero impact on page load)
  useEffect(() => {
    trackVisitOncePerSession(language);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gracefully pause ambient music when tab is hidden or unmounted
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && ambientPlayer.playing) {
        ambientPlayer.stop();
        setMusicPlaying(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      ambientPlayer.stop();
    };
  }, []);

  // Persist language choice and keep <html lang>, <title>, and og:url synced
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage access errors in restricted webviews
    }
    document.documentElement.lang = language;
    document.title =
      language === 'te'
        ? 'నూతన సంవత్సర ఆరాధన పండుగ — జీవముల గల దేవుని సంఘం'
        : 'New Year Worship Celebration — Jeevamula Gala Devuni Sangham';

    const currentUrl = `${window.location.origin}${window.location.pathname}`;
    let ogUrlMeta = document.querySelector('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.setAttribute('content', currentUrl);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [language]);

  // Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const lenis = new Lenis({
      duration: 1.38,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.3,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Scroll journey progress bar
  useEffect(() => {
    if (!mainRef.current || !progressBarRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(progressBarRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: mainRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25,
        },
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  const handleOpenInvitation = useCallback(
    async (originX: number, originY: number) => {
      setInvitationOpened(true);
      trackInteraction('open', language);
      triggerBurst(originX, originY, 'grand');
      const started = await ambientPlayer.start();
      if (started) setMusicPlaying(true);
    },
    [triggerBurst, language]
  );

  // Subtle celebratory burst when user taps open sky background
  const handleSkyClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('button, a, [role="dialog"], header')) return;
      triggerBurst(e.clientX, e.clientY, 'gentle');
    },
    [triggerBurst]
  );

  const handleToggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'te' ? 'en' : 'te'));
  }, []);

  const handleToggleMusic = useCallback(async () => {
    const nowPlaying = await ambientPlayer.toggle();
    setMusicPlaying(nowPlaying);
  }, []);

  const handleNavigate = useCallback(
    (targetId: string) => {
      const el = document.getElementById(targetId);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { duration: 1.2, offset: -56 });
      } else {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  const handleReturnTop = useCallback(() => {
    triggerBurst(window.innerWidth / 2, window.innerHeight * 0.72, 'gentle');
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.35 });
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [reducedMotion, triggerBurst]);

  return (
    <div
      ref={mainRef}
      onClick={handleSkyClick}
      className="relative min-h-screen w-full bg-[#060e18] text-[#f4efe6] overflow-x-clip"
    >
      {/* Subtle scroll progress hairline */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#c9a96e]/70 via-[#dfc592] to-[#c9a96e]/70 pointer-events-none"
      />

      {/* Video-like Christian Living Backdrop with Photorealistic White Doves & Butterflies */}
      <ChristianLivingBackdrop reducedMotion={reducedMotion} />

      {/* Celebratory Flock & Sparkle Burst Layer */}
      <CelebrationBurst bursts={bursts} onExpire={expireBurst} />

      {/* Sealed Opening Invitation Cover (Releases Music, Doves, Butterflies & Golden Sparks) */}
      <InvitationCurtain
        language={language}
        content={content}
        onOpen={handleOpenInvitation}
      />

      {/* Minimal Fixed Header (Icon-only Music Toggle + Language Switch) */}
      <Navbar
        language={language}
        content={content}
        musicPlaying={musicPlaying}
        onToggleMusic={handleToggleMusic}
        onToggleLanguage={handleToggleLanguage}
        onNavigate={handleNavigate}
      />

      {/* Zero-Duplication Cinematic Storytelling Journey */}
      <main>
        <HeroOpening
          language={language}
          content={content}
          reducedMotion={reducedMotion}
          invitationOpened={invitationOpened}
          onExplore={() => handleNavigate('details')}
        />

        <EventDetails
          language={language}
          content={content}
          reducedMotion={reducedMotion}
        />

        <ScriptureJourney
          language={language}
          content={content}
          reducedMotion={reducedMotion}
        />

        <ClosingInvitation
          language={language}
          content={content}
          reducedMotion={reducedMotion}
          onReturnTop={handleReturnTop}
          onOpenPoster={() => {
            trackInteraction('poster', language);
            triggerBurst(window.innerWidth / 2, window.innerHeight * 0.55, 'gentle');
            setPosterOpen(true);
          }}
        />
      </main>

      {/* Original Printed Poster Viewer */}
      <PosterModal
        open={posterOpen}
        language={language}
        content={content}
        onClose={() => setPosterOpen(false)}
      />
    </div>
  );
}
