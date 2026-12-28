import { useEffect, useState } from 'react';
import { Language } from '../data/invitationData';

// Exact event start time: Saturday, January 2, 2027 at 6:00 PM IST (+05:30)
const EVENT_TIMESTAMP_MS = new Date('2027-01-02T18:00:00+05:30').getTime();
const EVENT_DURATION_MS = 3 * 60 * 60 * 1000;

interface TimeLeft {
  status: 'upcoming' | 'live' | 'ended';
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function computeTimeLeft(): TimeLeft {
  const diff = EVENT_TIMESTAMP_MS - Date.now();

  if (diff <= 0) {
    if (Math.abs(diff) < EVENT_DURATION_MS) {
      return { status: 'live', days: '00', hours: '00', minutes: '00', seconds: '00' };
    }
    return { status: 'ended', days: '00', hours: '00', minutes: '00', seconds: '00' };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  return {
    status: 'upcoming',
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
}

interface LiveCountdownProps {
  language: Language;
  labels: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
    liveNow: string;
    ended: string;
  };
}

export function LiveCountdown({ language, labels }: LiveCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft());
  const isTe = language === 'te';

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (timeLeft.status === 'live') {
    return (
      <p
        className={`mt-7 ${
          isTe ? 'font-te-display text-xl sm:text-2xl' : 'font-en-display italic text-2xl sm:text-3xl'
        } text-[#dfc592]`}
      >
        {labels.liveNow}
      </p>
    );
  }

  if (timeLeft.status === 'ended') {
    return (
      <p
        className={`mt-7 ${
          isTe ? 'font-te-display text-lg sm:text-xl' : 'font-en-display italic text-xl sm:text-2xl'
        } text-[#dcd4c6]`}
      >
        {labels.ended}
      </p>
    );
  }

  const units = [
    { key: 'days', value: timeLeft.days, label: labels.days },
    { key: 'hours', value: timeLeft.hours, label: labels.hours },
    { key: 'minutes', value: timeLeft.minutes, label: labels.minutes },
    { key: 'seconds', value: timeLeft.seconds, label: labels.seconds },
  ];

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label={`${timeLeft.days} ${labels.days}, ${timeLeft.hours} ${labels.hours}, ${timeLeft.minutes} ${labels.minutes}, ${timeLeft.seconds} ${labels.seconds}`}
      className="mt-8 inline-grid grid-cols-4 items-center gap-0 rounded-2xl border border-[#c9a96e]/28 bg-[rgba(7,16,27,0.68)] overflow-hidden shadow-[0_18px_48px_-18px_rgba(2,6,14,0.8)]"
    >
      {units.map((unit, idx) => (
        <div
          key={unit.key}
          className={`flex flex-col items-center justify-center px-3.5 py-3 sm:px-6 sm:py-3.5 ${
            idx > 0 ? 'border-l border-[#c9a96e]/18' : ''
          }`}
        >
          <span
            key={unit.value}
            className="countdown-digit font-en-display text-2xl sm:text-[2.1rem] md:text-[2.35rem] leading-none font-medium text-[#f4efe6] tabular-nums tracking-wide"
          >
            {unit.value}
          </span>
          <span
            className={`mt-1.5 ${
              isTe ? 'font-te-body text-[11px] sm:text-xs' : 'font-en-body text-[10px] sm:text-[11px] tracking-[0.14em]'
            } text-[#dfc592]/90 whitespace-nowrap`}
          >
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
