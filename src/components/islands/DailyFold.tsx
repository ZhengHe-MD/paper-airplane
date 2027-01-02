import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import FoldCheckIn, { PASSPORT_EVENT } from './FoldCheckIn';
import {
  computeStats,
  dayNumberFor,
  loadPassport,
  matchesQuery,
  pickLucky,
  savePassport,
  setPick,
  type Passport,
} from '@/lib/passport';
import { planeUrl } from '@/lib/url';
import { difficultyLabel } from '@/lib/labels';

export interface PickPlane {
  id: string;
  name: string;
  en: string;
  jp?: string;
  alias?: string;
  difficulty: number;
  steps: number;
}

interface Props {
  planes: PickPlane[];
  basePath?: string;
  /** The server-rendered picker grid (`#pk-grid`) and empty state. */
  children?: ComponentChildren;
}

type Level = 'all' | 'easy' | 'mid' | 'hard';

const LEVELS: readonly [Level, string][] = [
  ['all', '全部'],
  ['easy', '简单'],
  ['mid', '中等'],
  ['hard', '难'],
];

function inLevel(d: number, lv: Level): boolean {
  if (lv === 'easy') return d <= 2;
  if (lv === 'mid') return d === 3;
  if (lv === 'hard') return d >= 4;
  return true;
}

/**
 * Daily fold check-in: pick a plane you have not folded (search, filter or random), fold it, and
 * check in with a photo. Filters the server-rendered picker grid (`#pk-grid`) in place.
 */
export default function DailyFold({ planes, basePath = '/', children }: Props) {
  const [passport, setPassport] = useState<Passport | null>(null);
  const [today, setToday] = useState(1);
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<Level>('all');
  const [onlyNew, setOnlyNew] = useState(true);
  const [pick, setPickState] = useState<string | null>(null);
  const [spinning, setSpinning] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Map<string, HTMLElement>>(new Map());

  const byId = (id: string | null) => (id ? planes.find((p) => p.id === id) : undefined);

  useEffect(() => {
    const p = loadPassport();
    setPassport(p);
    setToday(dayNumberFor(new Date()));
    const q = new URLSearchParams(window.location.search).get('plane');
    const initial =
      q && planes.some((x) => x.id === q)
        ? q
        : p.pick && planes.some((x) => x.id === p.pick)
          ? p.pick
          : null;
    setPickState(initial);
    const map = new Map<string, HTMLElement>();
    document.querySelectorAll<HTMLElement>('#pk-grid [data-plane-id]').forEach((el) => {
      map.set(el.dataset.planeId!, el);
    });
    cardsRef.current = map;
    const onClick = (e: Event) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-plane-id]');
      if (!el) return;
      e.preventDefault();
      choose(el.dataset.planeId!, true);
    };
    const grid = document.getElementById('pk-grid');
    grid?.addEventListener('click', onClick);
    const onChange = () => setPassport(loadPassport());
    window.addEventListener(PASSPORT_EVENT, onChange);
    return () => {
      grid?.removeEventListener('click', onClick);
      window.removeEventListener(PASSPORT_EVENT, onChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planes]);

  /* apply filters + marks to the static grid */
  const visibleIds: string[] = [];
  for (const p of planes) {
    const got = Boolean(passport?.badges[p.id]);
    if (onlyNew && got) continue;
    if (!inLevel(p.difficulty, level)) continue;
    if (!matchesQuery(p, query)) continue;
    visibleIds.push(p.id);
  }
  useEffect(() => {
    const vis = new Set(visibleIds);
    for (const [id, el] of cardsRef.current) {
      el.hidden = !vis.has(id);
      el.classList.toggle('got', Boolean(passport?.badges[id]));
      el.classList.toggle('on', id === (spinning ?? pick));
      el.setAttribute('aria-pressed', String(id === pick));
    }
    const empty = document.getElementById('pk-empty');
    if (empty) empty.hidden = vis.size > 0;
  });

  const choose = (id: string, scroll = false) => {
    setPickState(id);
    const next = setPick(loadPassport(), id);
    savePassport(next);
    setPassport(next);
    const url = new URL(window.location.href);
    url.searchParams.set('plane', id);
    window.history.replaceState(null, '', url.toString());
    if (scroll && window.matchMedia('(max-width: 900px)').matches) {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const lucky = () => {
    if (!passport) return;
    const pool = visibleIds.length ? visibleIds : planes.map((p) => p.id);
    const target = pickLucky(pool, passport.badges, Math.random, pick ?? undefined);
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || pool.length < 3) {
      choose(target, true);
      return;
    }
    let n = 0;
    const tick = () => {
      if (n++ < 9) {
        setSpinning(pool[Math.floor(Math.random() * pool.length)]!);
        window.setTimeout(tick, 45 + n * 12);
      } else {
        setSpinning(null);
        choose(target, true);
        cardsRef.current.get(target)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    };
    tick();
  };

  const stats = passport ? computeStats(passport, today) : null;
  const shown = byId(spinning ?? pick);
  const thumb = shown ? cardsRef.current.get(shown.id)?.querySelector('.thumb')?.innerHTML ?? '' : '';
  const todayNames = stats ? stats.today.map((id) => byId(id)?.name ?? id) : [];
  const total = planes.length;

  return (
    <div class="ci-page">
      <div class="ci-status">
        {stats ? (
          <p>
            {stats.today.length > 0 ? (
              <>
                <b class="ok">今天折了</b> {todayNames.join('、')}
              </>
            ) : (
              <b>今天还没折</b>
            )}
            {stats.streak > 0 && (
              <span class="muted">
                {' '}
                · 连续 <b>{stats.streak}</b> 天
              </span>
            )}
          </p>
        ) : (
          <p>&nbsp;</p>
        )}
        <div class="ci-progress" aria-label={`已集 ${stats?.count ?? 0} / ${total}`}>
          <i>
            <b style={{ width: `${((stats?.count ?? 0) / total) * 100}%` }} />
          </i>
          <span class="mono">
            {stats?.count ?? 0} / {total}
          </span>
        </div>
      </div>

      <div class="ci-grid">
        <section class="ci-pick">
          <div class="pk-tools">
            <label class="catalog-search">
              <span class="sr-only">搜机名</span>
              <input
                type="search"
                placeholder="搜机名…"
                value={query}
                onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
              />
            </label>
            <div class="purpose-tabs" role="tablist" aria-label="难度">
              {LEVELS.map(([lv, label]) => (
                <button
                  type="button"
                  role="tab"
                  key={lv}
                  aria-selected={level === lv}
                  onClick={() => setLevel(lv)}
                >
                  {label}
                </button>
              ))}
            </div>
            <label class="chk pk-new">
              <input
                type="checkbox"
                checked={onlyNew}
                onChange={(e) => setOnlyNew((e.target as HTMLInputElement).checked)}
              />
              只看没折的
            </label>
            <button type="button" class="btn pri pk-lucky" onClick={lucky} disabled={!passport}>
              随便抽一架
            </button>
          </div>
          {children}
        </section>

        <aside class="ci-panel" ref={panelRef}>
          {shown ? (
            <div class="ci-card">
              <div class="ci-pick-head">
                <div class="thumb" dangerouslySetInnerHTML={{ __html: thumb }} />
                <div>
                  <b class="ci-name">{shown.name}</b>
                  <span class="mono muted">
                    {difficultyLabel(shown.difficulty)} · {shown.steps} 步
                  </span>
                  <a class="inline-more" href={`${planeUrl(shown.id, basePath)}#fold`}>
                    看折法 →
                  </a>
                </div>
              </div>
              <div class="dl-tear" aria-hidden="true" />
              {spinning ? (
                <p class="ci-msg">抽签中…</p>
              ) : (
                <FoldCheckIn
                  key={shown.id}
                  planeId={shown.id}
                  planeName={shown.name}
                  total={total}
                  basePath={basePath}
                  variant="panel"
                />
              )}
            </div>
          ) : (
            <div class="ci-card ci-empty">
              <p class="ci-msg">挑一架想折的，或者点「随便抽一架」。</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
