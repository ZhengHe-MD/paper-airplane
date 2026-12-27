import type { FlightBenchmark } from '@/engine/benchmarks';
import type { FlightPurposeId } from '@/planes/schema';

export type CatalogSortMode = 'default' | 'distance' | 'time' | 'speed' | 'difficulty';
export type CatalogPurposeFilter = 'all' | FlightPurposeId;

export interface CatalogSortOption {
  id: CatalogSortMode;
  label: string;
}

export const CATALOG_SORT_OPTIONS: readonly CatalogSortOption[] = [
  { id: 'default', label: '默认排序' },
  { id: 'distance', label: '飞行距离（从远到近）' },
  { id: 'time', label: '滞空时间（从久到短）' },
  { id: 'speed', label: '飞行速度（从快到慢）' },
  { id: 'difficulty', label: '折叠难度（从易到难）' },
] as const;

export interface SortablePlaneEntry {
  id: string;
  difficulty: number;
  benchmark: FlightBenchmark;
  name?: string;
  en?: string;
  jp?: string;
  alias?: string;
  purpose?: FlightPurposeId;
  record?: string;
}

export interface CatalogFilterOptions {
  purpose?: CatalogPurposeFilter;
  query?: string;
}

export function filterCatalogPlanes<T extends SortablePlaneEntry>(
  items: readonly T[],
  { purpose = 'all', query = '' }: CatalogFilterOptions,
): T[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (purpose !== 'all' && item.purpose && item.purpose !== purpose) return false;
    if (!q) return true;
    const hay = [item.id, item.name, item.en, item.jp, item.alias, item.record]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function sortCatalogPlanes<T extends SortablePlaneEntry>(
  items: readonly T[],
  mode: CatalogSortMode,
): T[] {
  const indexed = items.map((item, index) => ({ item, index }));
  if (mode === 'default') return indexed.map((x) => x.item);

  indexed.sort((a, b) => {
    if (mode === 'difficulty') {
      return a.item.difficulty - b.item.difficulty || a.index - b.index;
    }

    // Exclude ring-wing Planes from flat-plate aerodynamic rankings
    if (a.item.benchmark.ringWing !== b.item.benchmark.ringWing) {
      return a.item.benchmark.ringWing ? 1 : -1;
    }

    if (mode === 'distance') {
      return b.item.benchmark.distance - a.item.benchmark.distance || a.index - b.index;
    }
    if (mode === 'time') {
      return b.item.benchmark.timeAloft - a.item.benchmark.timeAloft || a.index - b.index;
    }
    // speed
    return (
      b.item.benchmark.cruiseSpeed - a.item.benchmark.cruiseSpeed ||
      b.item.benchmark.loading - a.item.benchmark.loading ||
      a.index - b.index
    );
  });

  return indexed.map((x) => x.item);
}

export function formatBenchmarkBadge(
  benchmark: FlightBenchmark,
  mode: CatalogSortMode,
): string | null {
  if (mode === 'default' || mode === 'difficulty') return null;
  if (benchmark.ringWing) return '环翼';
  if (mode === 'distance') return `模拟 ${benchmark.distance.toFixed(1)} m`;
  if (mode === 'time') return `模拟 ${benchmark.timeAloft.toFixed(1)} s`;
  return `${benchmark.cruiseSpeed.toFixed(1)} m/s`;
}
