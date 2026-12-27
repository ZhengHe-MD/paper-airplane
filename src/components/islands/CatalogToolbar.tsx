import { useEffect, useState } from 'preact/hooks';
import {
  CATALOG_SORT_OPTIONS,
  formatBenchmarkBadge,
  sortCatalogPlanes,
  type CatalogSortMode,
  type SortablePlaneEntry,
} from '@/lib/catalog-sort';

interface Props {
  planes: SortablePlaneEntry[];
  recordsHref: string;
}

const VALID_MODES = new Set<string>(CATALOG_SORT_OPTIONS.map((o) => o.id));

function readSortFromUrl(): CatalogSortMode {
  if (typeof window === 'undefined') return 'purpose';
  const raw = new URLSearchParams(window.location.search).get('sort') ?? '';
  return VALID_MODES.has(raw) ? (raw as CatalogSortMode) : 'purpose';
}

export default function CatalogToolbar({ planes, recordsHref }: Props) {
  const [mode, setMode] = useState<CatalogSortMode>('purpose');

  useEffect(() => {
    setMode(readSortFromUrl());
  }, []);

  useEffect(() => {
    const byPurpose = document.getElementById('catalog-by-purpose');
    const sortedSection = document.getElementById('catalog-sorted');
    const sortedGrid = document.getElementById('catalog-sorted-grid');
    if (!byPurpose || !sortedSection || !sortedGrid) return;

    if (mode === 'purpose') {
      byPurpose.hidden = false;
      sortedSection.hidden = true;
      return;
    }

    const sourceCards = new Map<string, HTMLElement>();
    byPurpose.querySelectorAll<HTMLElement>('[data-plane-id]').forEach((el) => {
      const id = el.dataset.planeId;
      if (id) sourceCards.set(id, el);
    });

    const ordered = sortCatalogPlanes(planes, mode);
    const frag = document.createDocumentFragment();
    for (const entry of ordered) {
      const orig = sourceCards.get(entry.id);
      if (!orig) continue;
      const clone = orig.cloneNode(true) as HTMLElement;
      const benchEl = clone.querySelector<HTMLElement>('[data-benchmark]');
      const label = formatBenchmarkBadge(entry.benchmark, mode);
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
      frag.appendChild(clone);
    }

    sortedGrid.replaceChildren(frag);
    byPurpose.hidden = true;
    sortedSection.hidden = false;
  }, [mode, planes]);

  const handleSelect = (next: CatalogSortMode) => {
    setMode(next);
    const url = new URL(window.location.href);
    if (next === 'purpose') url.searchParams.delete('sort');
    else url.searchParams.set('sort', next);
    window.history.replaceState(null, '', url.toString());
  };

  return (
    <div class="catalog-bar" role="region" aria-label="排序与纪录">
      <div class="sort-tabs" role="tablist" aria-label="排序方式">
        {CATALOG_SORT_OPTIONS.map((opt) => (
          <button
            type="button"
            role="tab"
            key={opt.id}
            aria-selected={mode === opt.id}
            onClick={() => handleSelect(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <a class="records-link" href={recordsHref}>
        世界纪录 →
      </a>
    </div>
  );
}
