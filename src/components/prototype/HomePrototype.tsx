/* PROTOTYPE — Three structurally different paper-like variants of the homepage (/),
 * switchable via ?variant=A|B|C and the floating bottom switcher.
 */
import { useEffect, useState } from 'preact/hooks';
import PrototypeSwitcher, { type PrototypeVariantMeta } from './PrototypeSwitcher';
import './home-prototype.css';

export interface PrototypePlaneItem {
  id: string;
  name: string;
  purpose: string;
  difficulty: number;
  difficultyLabel: string;
  hasRecord: boolean;
  needs?: string;
  href: string;
  thumbSvg: string;
}

export interface PrototypePurposeItem {
  id: string;
  name: string;
}

export interface PrototypeNavLinks {
  home: string;
  sim: string;
  learn: string;
  records: string;
  throwGuide: string;
}

interface VariantProps {
  planes: PrototypePlaneItem[];
  purposes: PrototypePurposeItem[];
  nav: PrototypeNavLinks;
}

const VARIANTS: readonly PrototypeVariantMeta[] = [
  { key: 'A', label: '折纸书（暖纸平印 · 折痕线分栏）' },
  { key: 'B', label: '折页卡片（折角单页 · 文件夹标签）' },
  { key: 'C', label: '白纸图录（裁切白纸 · 左栏索引）' },
] as const;

function dots(n: number): string {
  return '●'.repeat(n) + '○'.repeat(5 - n);
}

export function VariantA({ planes, purposes, nav }: VariantProps) {
  return (
    <div class="proto-a">
      <div class="proto-a-wrap">
        <header class="proto-a-bar">
          <a class="proto-a-brand" href={nav.home}>
            纸飞机图谱
          </a>
          <nav class="proto-a-nav" aria-label="主导航">
            <a href={nav.home} aria-current="page">
              图谱
            </a>
            <a href={nav.sim}>试飞</a>
            <a href={nav.learn}>原理</a>
            <a href={nav.records}>纪录</a>
            <a href={nav.throwGuide}>怎么扔</a>
          </nav>
        </header>

        <nav class="proto-a-toc" aria-label="飞行目的">
          {purposes.map((pu, i) => {
            const count = planes.filter((p) => p.purpose === pu.id).length;
            return (
              <a key={pu.id} href={`#a-${pu.id}`}>
                <span class="num">0{i + 1}</span>
                <span>{pu.name}</span>
                <span class="num">({count})</span>
              </a>
            );
          })}
        </nav>

        <main>
          {purposes.map((pu, i) => {
            const list = planes.filter((p) => p.purpose === pu.id);
            return (
              <section class="proto-a-sec" id={`a-${pu.id}`} key={pu.id}>
                <header class="proto-a-sec-head">
                  <span class="idx">0{i + 1}</span>
                  <h2>{pu.name}</h2>
                  <span class="cnt">{list.length}</span>
                </header>
                <div class="proto-a-grid">
                  {list.map((plane) => (
                    <a class="proto-a-cell" href={plane.href} key={plane.id}>
                      <div
                        class="proto-a-thumb"
                        dangerouslySetInnerHTML={{ __html: plane.thumbSvg }}
                      />
                      <div class="proto-a-meta">
                        <span class="proto-a-name">{plane.name}</span>
                        <span class="proto-a-sub">
                          {plane.hasRecord && <span class="proto-a-mark">纪录</span>}
                          {plane.needs && <span class="proto-a-mark cut">{plane.needs}</span>}
                          <span aria-label={`难度 ${plane.difficultyLabel}`}>
                            {dots(plane.difficulty)}
                          </span>
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            );
          })}
        </main>
      </div>
    </div>
  );
}

export function VariantB({ planes, purposes, nav }: VariantProps) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const visible =
    activeTab === 'all' ? planes : planes.filter((p) => p.purpose === activeTab);

  return (
    <div class="proto-b">
      <div class="proto-b-airmail" aria-hidden="true" />
      <div class="proto-b-bar-wrap">
        <div class="proto-b-wrap">
          <header class="proto-b-bar">
            <a class="proto-b-brand" href={nav.home}>
              纸飞机图谱
            </a>
            <nav class="proto-b-nav" aria-label="主导航">
              <a href={nav.home} aria-current="page">
                图谱
              </a>
              <a href={nav.sim}>试飞</a>
              <a href={nav.learn}>原理</a>
              <a href={nav.records}>纪录</a>
              <a href={nav.throwGuide}>怎么扔</a>
            </nav>
          </header>
        </div>
      </div>

      <main class="proto-b-wrap">
        <div class="proto-b-tabs" role="tablist" aria-label="按飞行目的筛选">
          <button
            type="button"
            role="tab"
            class="proto-b-tab"
            aria-selected={activeTab === 'all'}
            onClick={() => setActiveTab('all')}
          >
            全部
            <span class="cnt">{planes.length}</span>
          </button>
          {purposes.map((pu) => {
            const count = planes.filter((p) => p.purpose === pu.id).length;
            return (
              <button
                type="button"
                role="tab"
                class="proto-b-tab"
                key={pu.id}
                aria-selected={activeTab === pu.id}
                onClick={() => setActiveTab(pu.id)}
              >
                {pu.name}
                <span class="cnt">{count}</span>
              </button>
            );
          })}
        </div>

        <div class="proto-b-grid">
          {visible.map((plane) => (
            <a class="proto-b-sheet" href={plane.href} key={plane.id}>
              <div
                class="proto-b-thumb"
                dangerouslySetInnerHTML={{ __html: plane.thumbSvg }}
              />
              <div class="proto-b-foot">
                <span class="proto-b-name">{plane.name}</span>
                <span class="proto-b-right">
                  {plane.hasRecord && <span class="proto-b-tag">纪录</span>}
                  {plane.needs && <span class="proto-b-tag cut">{plane.needs}</span>}
                  <span>{plane.difficultyLabel}</span>
                </span>
              </div>
            </a>
          ))}
        </div>
      </main>
    </div>
  );
}

type DiffFilter = 'all' | 'easy' | 'mid' | 'hard';

export function VariantC({ planes, purposes, nav }: VariantProps) {
  const [diffFilter, setDiffFilter] = useState<DiffFilter>('all');

  const matchesDiff = (d: number) => {
    if (diffFilter === 'all') return true;
    if (diffFilter === 'easy') return d <= 2;
    if (diffFilter === 'mid') return d === 3;
    return d >= 4;
  };

  return (
    <div class="proto-c">
      <div class="proto-c-sheet">
        <header class="proto-c-bar">
          <a class="proto-c-brand" href={nav.home}>
            纸飞机图谱
          </a>
          <nav class="proto-c-nav" aria-label="主导航">
            <a href={nav.home} aria-current="page">
              图谱
            </a>
            <a href={nav.sim}>试飞</a>
            <a href={nav.learn}>原理</a>
            <a href={nav.records}>纪录</a>
            <a href={nav.throwGuide}>怎么扔</a>
          </nav>
        </header>

        <div class="proto-c-layout">
          <aside class="proto-c-rail">
            <div class="proto-c-rail-group">
              <div class="proto-c-rail-title">目录</div>
              {purposes.map((pu, i) => {
                const count = planes.filter(
                  (p) => p.purpose === pu.id && matchesDiff(p.difficulty),
                ).length;
                return (
                  <a key={pu.id} href={`#c-${pu.id}`}>
                    <span>
                      0{i + 1} {pu.name}
                    </span>
                    <span class="num">{count}</span>
                  </a>
                );
              })}
            </div>

            <div class="proto-c-rail-group">
              <div class="proto-c-rail-title">难度</div>
              {(
                [
                  ['all', '全部'],
                  ['easy', '入门 · 简单'],
                  ['mid', '中等'],
                  ['hard', '较难 · 挑战'],
                ] as const
              ).map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={diffFilter === key}
                  onClick={() => setDiffFilter(key)}
                >
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </aside>

          <main>
            {purposes.map((pu, i) => {
              const list = planes.filter(
                (p) => p.purpose === pu.id && matchesDiff(p.difficulty),
              );
              if (list.length === 0) return null;
              return (
                <section class="proto-c-sec" id={`c-${pu.id}`} key={pu.id}>
                  <header class="proto-c-sec-head">
                    <span class="num">0{i + 1}</span>
                    <h2>{pu.name}</h2>
                  </header>
                  <div class="proto-c-plates">
                    {list.map((plane) => (
                      <a class="proto-c-plate" href={plane.href} key={plane.id}>
                        <div
                          class="proto-c-thumb"
                          dangerouslySetInnerHTML={{ __html: plane.thumbSvg }}
                        />
                        <div class="proto-c-info">
                          <span class="proto-c-name">{plane.name}</span>
                          <span class="proto-c-diff">
                            {dots(plane.difficulty)}
                            <span>{plane.difficultyLabel}</span>
                          </span>
                          {plane.hasRecord && <span class="proto-c-note">世界纪录机型</span>}
                          {plane.needs && <span class="proto-c-note cut">{plane.needs}</span>}
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              );
            })}
          </main>
        </div>
      </div>
    </div>
  );
}

function readVariantFromUrl(): string {
  if (typeof window === 'undefined') return 'A';
  const raw = new URLSearchParams(window.location.search).get('variant')?.toUpperCase();
  return VARIANTS.some((v) => v.key === raw) ? raw! : 'A';
}

export default function HomePrototype(props: VariantProps) {
  const [variant, setVariant] = useState<string>('A');

  useEffect(() => {
    setVariant(readVariantFromUrl());
    const onPop = () => setVariant(readVariantFromUrl());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleSelect = (key: string) => {
    setVariant(key);
    const url = new URL(window.location.href);
    url.searchParams.set('variant', key);
    window.history.replaceState(null, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <>
      {variant === 'A' && <VariantA {...props} />}
      {variant === 'B' && <VariantB {...props} />}
      {variant === 'C' && <VariantC {...props} />}
      <PrototypeSwitcher variants={VARIANTS} current={variant} onSelect={handleSelect} />
    </>
  );
}
