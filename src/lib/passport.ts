/**
 * Fold check-in calendar, the visitor's Passport (badges earned by photo-verified folds), streaks,
 * the "feeling lucky" picker and share text.
 *
 * Everything lives in the visitor's own browser: badge metadata in `localStorage`, badge photos in
 * IndexedDB (see `photo-store.ts`). The site stays fully static.
 */

/** Day #1 of the check-in calendar (local date). */
export const DAILY_EPOCH = { y: 2027, m: 1, d: 1 } as const;

const DAY_MS = 86_400_000;

function utcDay(y: number, m: number, d: number): number {
  return Math.floor(Date.UTC(y, m - 1, d) / DAY_MS);
}

/** Local calendar date → check-in day number (≥ 1). */
export function dayNumberFor(date: Date): number {
  const n =
    utcDay(date.getFullYear(), date.getMonth() + 1, date.getDate()) -
    utcDay(DAILY_EPOCH.y, DAILY_EPOCH.m, DAILY_EPOCH.d) +
    1;
  return Math.max(1, n);
}

/** Day number → `YYYY.MM.DD`. */
export function dateLabelForDay(day: number): string {
  const d = new Date((utcDay(DAILY_EPOCH.y, DAILY_EPOCH.m, DAILY_EPOCH.d) + day - 1) * DAY_MS);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getUTCFullYear()}.${p(d.getUTCMonth() + 1)}.${p(d.getUTCDate())}`;
}

export function msUntilNextDay(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(0, next.getTime() - now.getTime());
}

export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (x: number) => String(x).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

/* ─────────────── passport ─────────────── */

export interface Badge {
  planeId: string;
  /** Check-in day number the badge was earned on. */
  day: number;
  /** `YYYY.MM.DD` of that day. */
  date: string;
  /** Photo check confidence (0–1) at the time the badge was earned. */
  score: number;
}

export interface Passport {
  v: 1;
  badges: Record<string, Badge>;
  /** The plane the visitor chose to fold next (kept until they earn its badge or pick another). */
  pick?: string;
}

export const PASSPORT_KEY = 'paper-airplane:passport:v1';

export function emptyPassport(): Passport {
  return { v: 1, badges: {} };
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Parse a stored passport defensively; anything malformed becomes an empty passport. */
export function parsePassport(raw: string | null): Passport {
  if (!raw) return emptyPassport();
  try {
    const x = JSON.parse(raw) as Partial<Passport>;
    if (!x || x.v !== 1 || typeof x.badges !== 'object' || x.badges === null) return emptyPassport();
    const badges: Record<string, Badge> = {};
    for (const [id, b] of Object.entries(x.badges)) {
      if (
        b &&
        b.planeId === id &&
        typeof b.day === 'number' &&
        Number.isFinite(b.day) &&
        typeof b.date === 'string'
      ) {
        badges[id] = { planeId: id, day: b.day, date: b.date, score: Number(b.score) || 0 };
      }
    }
    const out: Passport = { v: 1, badges };
    if (typeof x.pick === 'string' && x.pick) out.pick = x.pick;
    return out;
  } catch {
    return emptyPassport();
  }
}

export function loadPassport(storage: StorageLike | null = defaultStorage()): Passport {
  if (!storage) return emptyPassport();
  try {
    return parsePassport(storage.getItem(PASSPORT_KEY));
  } catch {
    return emptyPassport();
  }
}

export function savePassport(p: Passport, storage: StorageLike | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(PASSPORT_KEY, JSON.stringify(p));
  } catch {
    /* storage full or blocked: progress simply isn't persisted */
  }
}

/** Award (or re-confirm) a badge. Re-checking keeps the original date and the best score. */
export function awardBadge(p: Passport, planeId: string, day: number, score: number): Passport {
  const prev = p.badges[planeId];
  const badge: Badge = prev
    ? { ...prev, score: Math.max(prev.score, score) }
    : { planeId, day, date: dateLabelForDay(day), score };
  const next: Passport = { ...p, badges: { ...p.badges, [planeId]: badge } };
  if (next.pick === planeId) delete next.pick;
  return next;
}

export function removeBadge(p: Passport, planeId: string): Passport {
  const badges = { ...p.badges };
  delete badges[planeId];
  return { ...p, badges };
}

export function setPick(p: Passport, planeId: string | undefined): Passport {
  const next: Passport = { ...p };
  if (planeId) next.pick = planeId;
  else delete next.pick;
  return next;
}

/** Merge a backup into this passport; existing local badges win. */
export function mergePassports(local: Passport, incoming: Passport): Passport {
  return { ...local, badges: { ...incoming.badges, ...local.badges } };
}

export interface PassportStats {
  count: number;
  /** Consecutive check-in days (≥ 1 badge) ending today, or yesterday if today has none yet. */
  streak: number;
  maxStreak: number;
  /** Distinct days with at least one badge. */
  days: number;
  /** Badges earned today, in catalog-agnostic insertion order. */
  today: string[];
}

export function computeStats(p: Passport, today: number): PassportStats {
  const list = Object.values(p.badges);
  const daySet = new Set(list.map((b) => b.day));
  let streak = 0;
  let d = daySet.has(today) ? today : today - 1;
  while (daySet.has(d)) {
    streak++;
    d--;
  }
  let maxStreak = 0;
  let run = 0;
  let prev = -Infinity;
  for (const day of [...daySet].sort((a, b) => a - b)) {
    run = day === prev + 1 ? run + 1 : 1;
    maxStreak = Math.max(maxStreak, run);
    prev = day;
  }
  return {
    count: list.length,
    streak,
    maxStreak,
    days: daySet.size,
    today: list.filter((b) => b.day === today).map((b) => b.planeId),
  };
}

/** Pick a random plane the visitor has not earned a badge for yet (or `null` when all are done). */
export function pickLucky(
  candidates: readonly string[],
  badges: Record<string, unknown>,
  rng: () => number = Math.random,
  avoid?: string,
): string | null {
  let pool = candidates.filter((id) => !badges[id]);
  if (pool.length > 1 && avoid) pool = pool.filter((id) => id !== avoid);
  if (pool.length === 0) return null;
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))]!;
}

export interface SearchablePlane {
  id: string;
  name: string;
  en: string;
  jp?: string;
  alias?: string;
}

export function matchesQuery(p: SearchablePlane, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [p.id, p.name, p.en, p.jp, p.alias].filter(Boolean).join(' ').toLowerCase().includes(q);
}

export function shareText(
  opts: { day: number; planeName: string; count: number; total: number; streak: number },
  url: string,
): string {
  const streak = opts.streak > 0 ? ` · 连续 ${opts.streak} 天` : '';
  return [
    `今天折了「${opts.planeName}」✈`,
    `纸飞机博物馆 · 已集 ${opts.count}/${opts.total}${streak}`,
    url,
  ].join('\n');
}
