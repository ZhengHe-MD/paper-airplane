import { describe, it, expect } from 'vitest';
import {
  PASSPORT_KEY,
  awardBadge,
  computeStats,
  dateLabelForDay,
  dayNumberFor,
  emptyPassport,
  formatCountdown,
  loadPassport,
  matchesQuery,
  mergePassports,
  msUntilNextDay,
  parsePassport,
  pickLucky,
  removeBadge,
  savePassport,
  setPick,
  shareText,
  type Passport,
} from '@/lib/passport';

function withBadges(days: Record<string, number>): Passport {
  let p = emptyPassport();
  for (const [id, day] of Object.entries(days)) p = awardBadge(p, id, day, 0.9);
  return p;
}

describe('Check-in calendar', () => {
  it('numbers local days from 2027-01-01 = #1', () => {
    expect(dayNumberFor(new Date(2027, 0, 1, 0, 0, 1))).toBe(1);
    expect(dayNumberFor(new Date(2027, 0, 1, 23, 59, 59))).toBe(1);
    expect(dayNumberFor(new Date(2027, 0, 2))).toBe(2);
    expect(dayNumberFor(new Date(2027, 2, 1))).toBe(60);
    expect(dayNumberFor(new Date(2028, 0, 1))).toBe(366);
    expect(dayNumberFor(new Date(2026, 5, 1))).toBe(1);
    expect(dateLabelForDay(1)).toBe('2027.01.01');
    expect(dateLabelForDay(60)).toBe('2027.03.01');
    expect(dateLabelForDay(dayNumberFor(new Date(2029, 6, 14)))).toBe('2029.07.14');
  });

  it('counts down to local midnight', () => {
    expect(msUntilNextDay(new Date(2027, 0, 1, 23, 0, 0))).toBe(3_600_000);
    expect(formatCountdown(3_600_000 + 61_000)).toBe('01:01:01');
    expect(formatCountdown(-5)).toBe('00:00:00');
  });
});

describe('Passport badges', () => {
  it('awards badges once, keeps the first date, and clears a matching pick', () => {
    let p = setPick(emptyPassport(), 'dart');
    p = awardBadge(p, 'dart', 3, 0.7);
    expect(p.badges.dart).toEqual({ planeId: 'dart', day: 3, date: '2027.01.03', score: 0.7 });
    expect(p.pick).toBeUndefined();
    const again = awardBadge(p, 'dart', 9, 0.95);
    expect(again.badges.dart).toMatchObject({ day: 3, date: '2027.01.03', score: 0.95 });
    expect(awardBadge(again, 'dart', 10, 0.5).badges.dart!.score).toBe(0.95);
    expect(removeBadge(again, 'dart').badges).toEqual({});
    expect(setPick(setPick(emptyPassport(), 'basic'), undefined).pick).toBeUndefined();
  });

  it('computes streaks from check-in days', () => {
    const p = withBadges({ a: 1, b: 3, c: 4, d: 4, e: 5 });
    const s5 = computeStats(p, 5);
    expect(s5).toMatchObject({ count: 5, streak: 3, maxStreak: 3, days: 4 });
    expect(s5.today).toEqual(['e']);
    expect(computeStats(p, 6)).toMatchObject({ streak: 3, today: [] }); // today still open
    expect(computeStats(p, 7).streak).toBe(0);
    expect(computeStats(emptyPassport(), 10)).toMatchObject({ count: 0, streak: 0, maxStreak: 0, days: 0 });
  });

  it('parses stored passports defensively and round-trips through storage', () => {
    expect(parsePassport(null)).toEqual(emptyPassport());
    expect(parsePassport('{oops')).toEqual(emptyPassport());
    expect(parsePassport(JSON.stringify({ v: 2, badges: {} }))).toEqual(emptyPassport());
    const dirty = parsePassport(
      JSON.stringify({
        v: 1,
        pick: 'basic',
        badges: {
          dart: { planeId: 'dart', day: 2, date: '2027.01.02', score: 0.8 },
          wrong: { planeId: 'other', day: 2, date: '2027.01.02' },
          bad: { planeId: 'bad', day: 'x', date: '2027.01.02' },
        },
      }),
    );
    expect(Object.keys(dirty.badges)).toEqual(['dart']);
    expect(dirty.pick).toBe('basic');

    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const p = withBadges({ dart: 2 });
    savePassport(p, storage);
    expect(mem.has(PASSPORT_KEY)).toBe(true);
    expect(loadPassport(storage)).toEqual(p);
    expect(loadPassport(null)).toEqual(emptyPassport());
  });

  it('merges backups with local badges winning', () => {
    const local = withBadges({ dart: 5 });
    const incoming = withBadges({ dart: 1, basic: 2 });
    const m = mergePassports(local, incoming);
    expect(m.badges.dart!.day).toBe(5);
    expect(m.badges.basic!.day).toBe(2);
  });
});

describe('Picking a plane', () => {
  it('picks only planes without a badge, avoiding the current pick when possible', () => {
    const ids = ['a', 'b', 'c', 'd'];
    const badges = { a: 1, c: 1 };
    for (const r of [0, 0.3, 0.6, 0.99]) {
      expect(['b', 'd']).toContain(pickLucky(ids, badges, () => r));
      expect(pickLucky(ids, badges, () => r, 'b')).toBe('d');
    }
    expect(pickLucky(['b'], badges, () => 0.5, 'b')).toBe('b');
    expect(pickLucky(ids, { a: 1, b: 1, c: 1, d: 1 })).toBeNull();
  });

  it('searches names, English names, Japanese names and aliases', () => {
    const p = { id: 'kamome', name: '海鸥', en: 'Kamome Glider', jp: 'かもめ', alias: 'Seagull' };
    expect(matchesQuery(p, '')).toBe(true);
    expect(matchesQuery(p, '海鸥')).toBe(true);
    expect(matchesQuery(p, 'glider')).toBe(true);
    expect(matchesQuery(p, 'かも')).toBe(true);
    expect(matchesQuery(p, 'SEAGULL')).toBe(true);
    expect(matchesQuery(p, 'dart')).toBe(false);
  });

  it('formats the share text', () => {
    expect(
      shareText({ day: 12, planeName: '经典飞镖', count: 7, total: 220, streak: 3 }, 'https://example.com/daily/'),
    ).toBe(['今天折了「经典飞镖」✈', '纸飞机博物馆 · 已集 7/220 · 连续 3 天', 'https://example.com/daily/'].join('\n'));
    expect(
      shareText({ day: 12, planeName: '经典飞镖', count: 1, total: 220, streak: 0 }, 'https://example.com/daily/'),
    ).toBe(['今天折了「经典飞镖」✈', '纸飞机博物馆 · 已集 1/220', 'https://example.com/daily/'].join('\n'));
  });
});
