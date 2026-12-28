import {
  addDoc,
  collection,
  doc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Language } from '../data/invitationData';

export type AnalyticsEventType =
  | 'visit'
  | 'open'
  | 'share'
  | 'maps'
  | 'calendar'
  | 'poster'
  | 'call';

type DeviceType = 'mobile' | 'tablet' | 'desktop';

const UNIQUE_STORAGE_KEY = 'jgds_visitor_seen_v1';
const SESSION_VISIT_KEY = 'jgds_visit_counted_v1';
const PRODUCTION_HOST = 'jds-invitation.vercel.app';

/**
 * Only record real visitor activity on the live production link
 * (never on localhost, AI Studio previews, Vercel preview URLs, or /dashboard).
 */
function shouldTrackAnalytics(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.hostname.toLowerCase() !== PRODUCTION_HOST) return false;
  if (window.location.pathname.replace(/\/+$/, '') === '/dashboard') return false;
  return true;
}

function detectDevice(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function getTodayIstKey(): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    if (/^\d{4}-\d{2}-\d{2}$/.test(parts)) return parts;
  } catch {
    // Fallback below
  }
  const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

function checkIsUniqueVisitor(): boolean {
  try {
    if (window.localStorage.getItem(UNIQUE_STORAGE_KEY) === '1') {
      return false;
    }
    window.localStorage.setItem(UNIQUE_STORAGE_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

function isNotFoundError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === 'not-found'
  );
}

async function incrementSummary(fields: {
  totalVisits?: boolean;
  uniqueVisitors?: boolean;
  invitationOpens?: boolean;
  whatsappShares?: boolean;
  mapsClicks?: boolean;
  calendarSaves?: boolean;
  posterViews?: boolean;
  phoneCalls?: boolean;
}): Promise<void> {
  const ref = doc(db, 'stats', 'summary');
  const patch: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (fields.totalVisits) patch.totalVisits = increment(1);
  if (fields.uniqueVisitors) patch.uniqueVisitors = increment(1);
  if (fields.invitationOpens) patch.invitationOpens = increment(1);
  if (fields.whatsappShares) patch.whatsappShares = increment(1);
  if (fields.mapsClicks) patch.mapsClicks = increment(1);
  if (fields.calendarSaves) patch.calendarSaves = increment(1);
  if (fields.posterViews) patch.posterViews = increment(1);
  if (fields.phoneCalls) patch.phoneCalls = increment(1);

  try {
    await updateDoc(ref, patch);
  } catch (err) {
    if (!isNotFoundError(err)) return;
    try {
      await setDoc(ref, {
        totalVisits: fields.totalVisits ? 1 : 0,
        uniqueVisitors: fields.uniqueVisitors ? 1 : 0,
        invitationOpens: fields.invitationOpens ? 1 : 0,
        whatsappShares: fields.whatsappShares ? 1 : 0,
        mapsClicks: fields.mapsClicks ? 1 : 0,
        calendarSaves: fields.calendarSaves ? 1 : 0,
        posterViews: fields.posterViews ? 1 : 0,
        phoneCalls: fields.phoneCalls ? 1 : 0,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Ignore silent tracking failure (e.g., offline guest or race on very first visit)
    }
  }
}

async function incrementDaily(
  dateKey: string,
  fields: {
    visits?: boolean;
    uniqueVisitors?: boolean;
    opens?: boolean;
    shares?: boolean;
    mapsClicks?: boolean;
  }
): Promise<void> {
  const ref = doc(db, 'dailyStats', dateKey);
  const patch: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (fields.visits) patch.visits = increment(1);
  if (fields.uniqueVisitors) patch.uniqueVisitors = increment(1);
  if (fields.opens) patch.opens = increment(1);
  if (fields.shares) patch.shares = increment(1);
  if (fields.mapsClicks) patch.mapsClicks = increment(1);

  try {
    await updateDoc(ref, patch);
  } catch (err) {
    if (!isNotFoundError(err)) return;
    try {
      await setDoc(ref, {
        dateKey,
        visits: fields.visits ? 1 : 0,
        uniqueVisitors: fields.uniqueVisitors ? 1 : 0,
        opens: fields.opens ? 1 : 0,
        shares: fields.shares ? 1 : 0,
        mapsClicks: fields.mapsClicks ? 1 : 0,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Ignore race condition if another visitor initialized the same day doc simultaneously
    }
  }
}

async function writeLog(
  event: AnalyticsEventType,
  language: Language,
  isUnique: boolean
): Promise<void> {
  try {
    await addDoc(collection(db, 'visitLogs'), {
      event,
      device: detectDevice(),
      language,
      isUnique,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking anonymous log write
  }
}

/**
 * Counts one visit per browser tab session so reloads/dev double-mounts
 * stay accurate, while never blocking or slowing the guest's invitation.
 */
export function trackVisitOncePerSession(language: Language): void {
  if (!shouldTrackAnalytics()) return;
  try {
    if (window.sessionStorage.getItem(SESSION_VISIT_KEY) === '1') return;
    window.sessionStorage.setItem(SESSION_VISIT_KEY, '1');
  } catch {
    // Continue even if sessionStorage is restricted
  }

  const isUnique = checkIsUniqueVisitor();
  const dateKey = getTodayIstKey();

  void Promise.all([
    incrementSummary({ totalVisits: true, uniqueVisitors: isUnique }),
    incrementDaily(dateKey, { visits: true, uniqueVisitors: isUnique }),
    writeLog('visit', language, isUnique),
  ]);
}

/**
 * Records a guest interaction (open, share, maps, calendar, poster, call).
 */
export function trackInteraction(event: Exclude<AnalyticsEventType, 'visit'>, language: Language): void {
  if (!shouldTrackAnalytics()) return;
  const dateKey = getTodayIstKey();

  const summaryFields = {
    invitationOpens: event === 'open',
    whatsappShares: event === 'share',
    mapsClicks: event === 'maps',
    calendarSaves: event === 'calendar',
    posterViews: event === 'poster',
    phoneCalls: event === 'call',
  };

  const dailyFields =
    event === 'open' || event === 'share' || event === 'maps'
      ? {
          opens: event === 'open',
          shares: event === 'share',
          mapsClicks: event === 'maps',
        }
      : null;

  const jobs: Promise<void>[] = [
    incrementSummary(summaryFields),
    writeLog(event, language, false),
  ];
  if (dailyFields) {
    jobs.push(incrementDaily(dateKey, dailyFields));
  }
  void Promise.all(jobs);
}
