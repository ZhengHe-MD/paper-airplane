import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  CATALOG_SORT_OPTIONS,
  filterCatalogPlanes,
  formatBenchmarkBadge,
  sortCatalogPlanes,
  type CatalogPurposeFilter,
  type CatalogSortMode,
  type SortablePlaneEntry,
} from '@/lib/catalog-sort';
import type { FlightPurpose } from '@/planes/purposes';

interface Props {
  planes: SortablePlaneEntry[];
  purposes: FlightPurpose[];
}

const VALID_SORTS = new Set<string>(CATALOG_SORT_OPTIONS.map((o) => o.id));

function readInitialState(validPurposes: Set<string>): {
  sort: CatalogSortMode;
  purpose: CatalogPurposeFilter;
  query: string;
} {
  if (typeof window === 'undefined') return { sort: 'default', purpose: 'all', query: '' };
  const sp = new URLSearchParams(window.location.search);
  const rawSort = sp.get('sort') ?? '';
  const rawPurpose = sp.get('purpose') ?? '';
  const query = sp.get('q') ?? '';
  return {
    sort: VALID_SORTS.has(rawSort) ? (rawSort as CatalogSortMode) : 'default',
    purpose: validPurposes.has(rawPurpose) ? (rawPurpose as CatalogPurposeFilter) : 'all',
    query,
  };
}

export default function CatalogToolbar({ planes, purposes }: Props) {
  const cardMapRef = useRef<Map<string, HTMLElement> | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const validPurposes = useMemo(() => new Set<string>(purposes.map((p) => p.id)), [purposes]);

  const [sort, setSort] = useState<CatalogSortMode>('default');
  const [purpose, setPurpose] = useState<CatalogPurposeFilter>('all');
  const [query, setQuery] = useState<string>('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const init = readInitialState(validPurposes);
    setSort(init.sort);
    setPurpose(init.purpose);
    setQuery(init.query);
  }, [validPurposes]);

  useEffect(() => {
    const resetBtn = document.getElementById('catalog-reset');
    if (!resetBtn) return;
    const onReset = () => {
      setPurpose('all');
      setQuery('');
      syncUrl(sort, 'all', '');
    };
    resetBtn.addEventListener('click', onReset);
    return () => resetBtn.removeEventListener('click', onReset);
  }, [sort]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const visibleEntries = useMemo(() => {
    const filtered = filterCatalogPlanes(planes, { purpose, query });
    return sortCatalogPlanes(filtered, sort);
  }, [planes, purpose, query, sort]);

  useEffect(() => {
    const grid = document.getElementById('catalog-grid');
    const emptyEl = document.getElementById('catalog-empty');
    if (!grid) return;

    if (!cardMapRef.current) {
      const map = new Map<string, HTMLElement>();
      grid.querySelectorAll<HTMLElement>('[data-plane-id]').forEach((el) => {
        const id = el.dataset.planeId;
        if (id) map.set(id, el);
      });
      cardMapRef.current = map;
    }

    const frag = document.createDocumentFragment();
    for (const entry of visibleEntries) {
      const card = cardMapRef.current.get(entry.id);
      if (!card) continue;
      const benchEl = card.querySelector<HTMLElement>('[data-benchmark]');
      const label = formatBenchmarkBadge(entry.benchmark, sort);
      if (benchEl) {
        if (label) {
          benchEl.textContent = label;
          benchEl.hidden = false;
          benchEl.classList.toggle('ring', entry.benchmark.ringWing);
        } else {
          benchEl.textContent = '';
          benchEl.hidden = true;
        }
      }
      frag.appendChild(card);
    }

    grid.replaceChildren(frag);
    if (emptyEl) emptyEl.hidden = visibleEntries.length > 0;
  }, [visibleEntries, sort]);

  const syncUrl = (nextSort: CatalogSortMode, nextPurpose: CatalogPurposeFilter, nextQuery: string) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (nextSort === 'default') url.searchParams.delete('sort');
    else url.searchParams.set('sort', nextSort);
    if (nextPurpose === 'all') url.searchParams.delete('purpose');
    else url.searchParams.set('purpose', nextPurpose);
    if (!nextQuery.trim()) url.searchParams.delete('q');
    else url.searchParams.set('q', nextQuery.trim());
    window.history.replaceState(null, '', url.toString());
  };

  const handleSort = (next: CatalogSortMode) => {
    setSort(next);
    setOpen(false);
    syncUrl(next, purpose, query);
  };

  const handlePurpose = (next: CatalogPurposeFilter) => {
    setPurpose(next);
    syncUrl(sort, next, query);
  };

  const handleQuery = (next: string) => {
    setQuery(next);
    syncUrl(sort, purpose, next);
  };

  const currentOpt =
    CATALOG_SORT_OPTIONS.find((o) => o.id === sort) ?? CATALOG_SORT_OPTIONS[0]!;
  const isFiltered = purpose !== 'all' || query.trim().length > 0;

  return (
    <div class="catalog-bar">
      <div class="purpose-tabs" role="tablist" aria-label="按飞行用途筛选">
        <button
          type="button"
          role="tab"
          aria-selected={purpose === 'all'}
          onClick={() => handlePurpose('all')}
        >
          全部
        </button>
        {purposes.map((pu) => (
          <button
            type="button"
            role="tab"
            key={pu.id}
            aria-selected={purpose === pu.id}
            onClick={() => handlePurpose(pu.id)}
          >
            {pu.name}
          </button>
        ))}
      </div>

      <div class="catalog-tools">
        <div class="catalog-search">
          <input
            type="search"
            value={query}
            placeholder="搜索机名…"
            aria-label="搜索纸飞机名称"
            onInput={(e) => handleQuery((e.target as HTMLInputElement).value)}
          />
          {query && (
            <button
              type="button"
              class="search-clear"
              aria-label="清空搜索"
              onClick={() => handleQuery('')}
            >
              ×
            </button>
          )}
        </div>

        <span class="catalog-count mono" aria-live="polite">
          {isFiltered ? `${visibleEntries.length} / ${planes.length} 架` : `共 ${planes.length} 架`}
        </span>

        <div class="sort-menu" ref={menuRef}>
          <span class="sort-label">排序</span>
          <button
            type="button"
            class="sort-trigger"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span>{currentOpt.label}</span>
            <svg viewBox="0 0 12 12" aria-hidden="true" class={open ? 'open' : ''}>
              <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.3" />
            </svg>
          </button>

          {open && (
            <div class="sort-pop" role="listbox" aria-label="排序方式">
              {CATALOG_SORT_OPTIONS.map((opt) => (
                <button
                  type="button"
                  role="option"
                  key={opt.id}
                  class="sort-opt"
                  aria-selected={sort === opt.id}
                  onClick={() => handleSort(opt.id)}
                >
                  <span>{opt.label}</span>
                  {sort === opt.id && <span class="sort-check" aria-hidden="true">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
