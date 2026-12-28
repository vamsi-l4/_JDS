import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  Timestamp,
} from 'firebase/firestore';
import {
  ArrowLeft,
  CalendarPlus,
  DoorOpen,
  Eye,
  FileImage,
  Lock,
  LogOut,
  MapPin,
  Phone,
  RefreshCw,
  Share2,
  ShieldAlert,
  Smartphone,
  Monitor,
  Tablet,
  Users,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isVerifiedAdmin,
  OperationType,
} from '../firebase';

interface SummaryStats {
  totalVisits: number;
  uniqueVisitors: number;
  invitationOpens: number;
  whatsappShares: number;
  mapsClicks: number;
  calendarSaves: number;
  posterViews: number;
  phoneCalls: number;
  updatedAt: Date | null;
}

interface DailyStatRow {
  dateKey: string;
  visits: number;
  uniqueVisitors: number;
  opens: number;
  shares: number;
  mapsClicks: number;
}

interface VisitLogRow {
  id: string;
  event: string;
  device: 'mobile' | 'tablet' | 'desktop';
  language: 'te' | 'en';
  isUnique: boolean;
  createdAt: Date | null;
}

const EMPTY_SUMMARY: SummaryStats = {
  totalVisits: 0,
  uniqueVisitors: 0,
  invitationOpens: 0,
  whatsappShares: 0,
  mapsClicks: 0,
  calendarSaves: 0,
  posterViews: 0,
  phoneCalls: 0,
  updatedAt: null,
};

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return null;
}

function formatIst(date: Date | null): string {
  if (!date) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

function formatShortDay(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
  }).format(date);
}

const EVENT_LABELS: Record<string, string> = {
  visit: 'Opened Page',
  open: 'Opened Invitation',
  share: 'WhatsApp Share',
  maps: 'Google Maps',
  calendar: 'Saved to Calendar',
  poster: 'Viewed Poster',
  call: 'Phone Call Tap',
};

function DeviceIcon({ device }: { device: VisitLogRow['device'] }) {
  if (device === 'mobile') return <Smartphone className="h-3.5 w-3.5 text-[#c9a96e]" />;
  if (device === 'tablet') return <Tablet className="h-3.5 w-3.5 text-[#c9a96e]" />;
  return <Monitor className="h-3.5 w-3.5 text-[#c9a96e]" />;
}

/**
 * Private admin-only /dashboard route protected by Google Sign-In and
 * server-enforced Firestore Security Rules (restricted to the owner email).
 */
export function AdminDashboard() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [summary, setSummary] = useState<SummaryStats>(EMPTY_SUMMARY);
  const [dailyStats, setDailyStats] = useState<DailyStatRow[]>([]);
  const [logs, setLogs] = useState<VisitLogRow[]>([]);

  useEffect(() => {
    document.title = 'Private Dashboard — Invitation Analytics';
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const fetchAnalytics = useCallback(async () => {
    if (!auth.currentUser || !isVerifiedAdmin(auth.currentUser)) return;
    setLoadingData(true);
    setDataError(null);

    try {
      // 1. Summary aggregate document (1 read)
      const summarySnap = await getDoc(doc(db, 'stats', 'summary')).catch((err) => {
        handleFirestoreError(err, OperationType.GET, 'stats/summary');
      });

      if (summarySnap && summarySnap.exists()) {
        const d = summarySnap.data();
        setSummary({
          totalVisits: Number(d.totalVisits ?? 0),
          uniqueVisitors: Number(d.uniqueVisitors ?? 0),
          invitationOpens: Number(d.invitationOpens ?? 0),
          whatsappShares: Number(d.whatsappShares ?? 0),
          mapsClicks: Number(d.mapsClicks ?? 0),
          calendarSaves: Number(d.calendarSaves ?? 0),
          posterViews: Number(d.posterViews ?? 0),
          phoneCalls: Number(d.phoneCalls ?? 0),
          updatedAt: toDate(d.updatedAt),
        });
      } else {
        setSummary(EMPTY_SUMMARY);
      }

      // 2. Last 14 days trend (<= 14 reads)
      const dailyQuery = query(
        collection(db, 'dailyStats'),
        orderBy('dateKey', 'desc'),
        limit(14)
      );
      const dailySnap = await getDocs(dailyQuery).catch((err) => {
        handleFirestoreError(err, OperationType.LIST, 'dailyStats');
      });
      if (dailySnap) {
        const rows: DailyStatRow[] = dailySnap.docs
          .map((snap) => {
            const d = snap.data();
            return {
              dateKey: String(d.dateKey ?? snap.id),
              visits: Number(d.visits ?? 0),
              uniqueVisitors: Number(d.uniqueVisitors ?? 0),
              opens: Number(d.opens ?? 0),
              shares: Number(d.shares ?? 0),
              mapsClicks: Number(d.mapsClicks ?? 0),
            };
          })
          .reverse();
        setDailyStats(rows);
      }

      // 3. Recent 30 anonymous interaction logs (<= 30 reads)
      const logsQuery = query(
        collection(db, 'visitLogs'),
        orderBy('createdAt', 'desc'),
        limit(30)
      );
      const logsSnap = await getDocs(logsQuery).catch((err) => {
        handleFirestoreError(err, OperationType.LIST, 'visitLogs');
      });
      if (logsSnap) {
        setLogs(
          logsSnap.docs.map((snap) => {
            const d = snap.data();
            return {
              id: snap.id,
              event: String(d.event ?? 'visit'),
              device:
                d.device === 'mobile' || d.device === 'tablet' || d.device === 'desktop'
                  ? d.device
                  : 'desktop',
              language: d.language === 'en' ? 'en' : 'te',
              isUnique: Boolean(d.isUnique),
              createdAt: toDate(d.createdAt),
            };
          })
        );
      }
    } catch (err) {
      setDataError(
        err instanceof Error
          ? 'Could not load live stats right now. Please try Refresh in a moment.'
          : 'Unable to load analytics.'
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && isVerifiedAdmin(user)) {
      void fetchAnalytics();
    }
  }, [authReady, user, fetchAnalytics]);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError(null);
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'This domain is not yet authorized in Firebase Auth settings. Add your Vercel domain under Authentication → Settings → Authorized domains.'
        );
      } else {
        setAuthError('Sign-in failed. Please allow popups and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setSummary(EMPTY_SUMMARY);
    setDailyStats([]);
    setLogs([]);
  };

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#060e18] text-[#f4efe6] flex items-center justify-center px-6">
        <div className="text-sm text-[#dcd4c6]/80 font-en-body">Checking access…</div>
      </div>
    );
  }

  // Signed-out lock screen
  if (!user) {
    return (
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_20%,#0d2434_0%,#060e18_70%)] text-[#f4efe6] flex items-center justify-center px-5 py-12">
        <div className="sanctuary-glass w-full max-w-md rounded-2xl p-8 text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a96e]/40 bg-[#c9a96e]/12">
            <Lock className="h-5 w-5 text-[#dfc592]" aria-hidden="true" />
          </div>
          <h1 className="font-en-display text-3xl font-medium text-[#f4efe6]">
            Private Dashboard
          </h1>
          <p className="mt-2 font-en-body text-sm text-[#b7c2c4]">
            Restricted to the invitation owner account only. Sign in with Google to view live visitor counts.
          </p>

          {authError && (
            <p className="mt-4 rounded-xl border border-amber-400/35 bg-amber-950/40 px-4 py-2.5 text-xs text-amber-200 font-en-body text-left">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleSignIn}
            className="mt-7 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#c9a96e] px-6 py-3.5 text-sm font-semibold text-[#060e18] hover:bg-[#dfc592] disabled:opacity-60 transition-colors cursor-pointer min-h-[48px]"
          >
            <span className="font-en-body">
              {signingIn ? 'Opening Google Sign-In…' : 'Sign in with Google'}
            </span>
          </button>

          <a
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 text-xs text-[#b7c2c4] hover:text-[#dfc592] transition-colors font-en-body"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Invitation</span>
          </a>
        </div>
      </div>
    );
  }

  // Signed in with a different (non-owner) account
  if (!isVerifiedAdmin(user)) {
    return (
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_20%,#0d2434_0%,#060e18_70%)] text-[#f4efe6] flex items-center justify-center px-5 py-12">
        <div className="sanctuary-glass w-full max-w-md rounded-2xl p-8 text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-rose-400/40 bg-rose-950/40">
            <ShieldAlert className="h-5 w-5 text-rose-300" aria-hidden="true" />
          </div>
          <h1 className="font-en-display text-3xl font-medium text-[#f4efe6]">
            Access Restricted
          </h1>
          <p className="mt-2 font-en-body text-sm text-[#b7c2c4]">
            Signed in as <span className="text-[#f4efe6]">{user.email}</span>. Only the authorized owner account ({ADMIN_EMAIL}) can view this dashboard.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#c9a96e] px-5 py-3 text-sm font-semibold text-[#060e18] hover:bg-[#dfc592] transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out &amp; switch account</span>
            </button>
            <a
              href="/"
              className="inline-flex items-center justify-center gap-1.5 text-xs text-[#b7c2c4] hover:text-[#dfc592] transition-colors font-en-body py-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Invitation</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const maxDailyVisits = Math.max(1, ...dailyStats.map((d) => d.visits));

  const kpiCards = [
    { label: 'Total Visits', value: summary.totalVisits, icon: Eye },
    { label: 'Unique Guests', value: summary.uniqueVisitors, icon: Users },
    { label: 'Opened Curtain', value: summary.invitationOpens, icon: DoorOpen },
    { label: 'WhatsApp Shares', value: summary.whatsappShares, icon: Share2 },
    { label: 'Maps Clicks', value: summary.mapsClicks, icon: MapPin },
    { label: 'Calendar Saves', value: summary.calendarSaves, icon: CalendarPlus },
    { label: 'Poster Views', value: summary.posterViews, icon: FileImage },
    { label: 'Phone Call Taps', value: summary.phoneCalls, icon: Phone },
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_0%,#0e2636_0%,#060e18_58%)] text-[#f4efe6] font-en-body px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        {/* Top bar */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#c9a96e]/20">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#dfc592]">
              Private Analytics · /dashboard
            </p>
            <h1 className="mt-1 font-en-display text-3xl sm:text-4xl font-medium text-[#f4efe6]">
              Invitation Visitor Insights
            </h1>
            <p className="mt-1 text-xs text-[#b7c2c4]">
              Counting live visits on jds-invitation.vercel.app · Last updated:{' '}
              {summary.updatedAt ? formatIst(summary.updatedAt) : 'No visits recorded yet'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={loadingData}
              onClick={fetchAnalytics}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a96e]/40 bg-[#0b1d2c]/70 px-4 py-2 text-xs font-medium text-[#f4efe6] hover:border-[#c9a96e] transition-colors cursor-pointer disabled:opacity-60 min-h-[40px]"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#c9a96e] ${loadingData ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh</span>
            </button>

            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a96e]/28 px-4 py-2 text-xs font-medium text-[#dcd4c6] hover:text-[#f4efe6] hover:border-[#c9a96e]/60 transition-colors min-h-[40px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Invitation</span>
            </a>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-[#b7c2c4] hover:text-[#f4efe6] hover:border-white/30 transition-colors cursor-pointer min-h-[40px]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </header>

        {dataError && (
          <div className="mt-5 rounded-xl border border-amber-400/35 bg-amber-950/35 px-4 py-3 text-sm text-amber-200">
            {dataError}
          </div>
        )}

        {/* KPI Grid */}
        <section className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="sanctuary-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#b7c2c4]">{card.label}</span>
                  <Icon className="h-4 w-4 text-[#c9a96e] shrink-0" aria-hidden="true" />
                </div>
                <p className="mt-3 font-en-display text-3xl sm:text-4xl font-semibold text-[#f4efe6] tabular-nums">
                  {card.value.toLocaleString('en-IN')}
                </p>
              </div>
            );
          })}
        </section>

        {/* Daily Visits Bar Chart */}
        <section className="mt-8 sanctuary-glass rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <h2 className="font-en-display text-2xl text-[#f4efe6]">Daily Visits (IST)</h2>
            <span className="text-xs text-[#b7c2c4]">Last {dailyStats.length || 0} active days</span>
          </div>

          {dailyStats.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#b7c2c4]">
              Daily chart will appear automatically as guests open your invitation link.
            </p>
          ) : (
            <div className="flex items-end gap-2 sm:gap-3 h-44 pt-4 overflow-x-auto pb-1">
              {dailyStats.map((row) => {
                const heightPct = Math.max(8, Math.round((row.visits / maxDailyVisits) * 100));
                return (
                  <div
                    key={row.dateKey}
                    className="flex flex-col items-center justify-end h-full min-w-[42px] flex-1"
                  >
                    <span className="text-[11px] font-medium text-[#dfc592] tabular-nums mb-1.5">
                      {row.visits}
                    </span>
                    <div
                      title={`${row.dateKey}: ${row.visits} visits, ${row.uniqueVisitors} unique`}
                      className="w-full max-w-[38px] rounded-t-lg bg-gradient-to-t from-[#b58e49] to-[#e7ca8e] transition-all duration-300"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="mt-2 text-[10px] text-[#b7c2c4] whitespace-nowrap">
                      {formatShortDay(row.dateKey)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Anonymous Activity Feed */}
        <section className="mt-8 sanctuary-glass rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-en-display text-2xl text-[#f4efe6]">Recent Activity</h2>
            <span className="text-xs text-[#b7c2c4]">Latest 30 anonymous events</span>
          </div>

          {logs.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#b7c2c4]">
              No activity recorded yet. Share your invitation link on WhatsApp to see live opens here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#c9a96e]/18 text-[#b7c2c4]">
                    <th className="py-2.5 pr-4 font-medium">Action</th>
                    <th className="py-2.5 pr-4 font-medium">Device</th>
                    <th className="py-2.5 pr-4 font-medium">Language</th>
                    <th className="py-2.5 pr-4 font-medium">Visitor</th>
                    <th className="py-2.5 text-right font-medium">Time (IST)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {logs.map((row) => (
                    <tr key={row.id} className="text-[#e6dfd1]">
                      <td className="py-2.5 pr-4 font-medium text-[#f4efe6] whitespace-nowrap">
                        {EVENT_LABELS[row.event] ?? row.event}
                      </td>
                      <td className="py-2.5 pr-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 capitalize">
                          <DeviceIcon device={row.device} />
                          {row.device}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 whitespace-nowrap">
                        {row.language === 'te' ? 'Telugu' : 'English'}
                      </td>
                      <td className="py-2.5 pr-4 whitespace-nowrap">
                        {row.isUnique ? (
                          <span className="text-[#dfc592]">New</span>
                        ) : (
                          <span className="text-[#b7c2c4]">Returning</span>
                        )}
                      </td>
                      <td className="py-2.5 text-right text-[#b7c2c4] whitespace-nowrap tabular-nums">
                        {formatIst(row.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
