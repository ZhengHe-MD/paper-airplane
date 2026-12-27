import { useEffect, useRef, useState } from 'preact/hooks';
import {
  CATALOG_SORT_OPTIONS,
  formatBenchmarkBadge,
  sortCatalogPlanes,
  type CatalogSortMode,
  type SortablePlaneEntry,
} from '@/lib/catalog-sort';

interface Props {
  planes: SortablePlaneEntry[];
}

const VALID_SORTS = new Set<string>(CATALOG_SORT_OPTIONS.map((o) => o.id));

function readInitialSort(): CatalogSortMode {
  if (typeof window === 'undefined') return 'default';
  const raw = new URLSearchParams(window.location.search).get('sort') ?? '';
  return VALID_SORTS.has(raw) ? (raw as CatalogSortMode) : 'default';
}

export default function CatalogToolbar({ planes }: Props) {
  const cardMapRef = useRef<Map<string, HTMLElement> | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [sort, setSort] = useState<CatalogSortMode>('default');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setSort(readInitialSort());
  }, []);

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

  useEffect(() => {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;

    if (!cardMapRef.current) {
      const map = new Map<string, HTMLElement>();
      grid.querySelectorAll<HTMLElement>('[data-plane-id]').forEach((el) => {
        const id = el.dataset.planeId;
        if (id) map.set(id, el);
      });
      cardMapRef.current = map;
    }

    const ordered = sortCatalogPlanes(planes, sort);
    const frag = document.createDocumentFragment();
    for (const entry of ordered) {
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
  }, [planes, sort]);

  const handleSort = (next: CatalogSortMode) => {
    setSort(next);
    setOpen(false);
    const url = new URL(window.location.href);
    if (next === 'default') url.searchParams.delete('sort');
    else url.searchParams.set('sort', next);
    window.history.replaceState(null, '', url.toString());
  };

  const currentOpt =
    CATALOG_SORT_OPTIONS.find((o) => o.id === sort) ?? CATALOG_SORT_OPTIONS[0]!;

  return (
    <div class="catalog-bar">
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
  );
}
