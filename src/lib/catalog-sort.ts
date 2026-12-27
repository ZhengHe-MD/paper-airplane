import type { FlightBenchmark } from '@/engine/benchmarks';

export type CatalogSortMode = 'purpose' | 'distance' | 'time' | 'speed' | 'difficulty';

export interface CatalogSortOption {
  id: CatalogSortMode;
  label: string;
}

export const CATALOG_SORT_OPTIONS: readonly CatalogSortOption[] = [
  { id: 'purpose', label: '按用途' },
  { id: 'distance', label: '飞最远' },
  { id: 'time', label: '飞最久' },
  { id: 'speed', label: '飞最快' },
  { id: 'difficulty', label: '最易折' },
] as const;

export interface SortablePlaneEntry {
  id: string;
  difficulty: number;
  benchmark: FlightBenchmark;
}

export function sortCatalogPlanes<T extends SortablePlaneEntry>(
  items: readonly T[],
  mode: CatalogSortMode,
): T[] {
  const indexed = items.map((item, index) => ({ item, index }));
  if (mode === 'purpose') return indexed.map((x) => x.item);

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
  if (mode === 'purpose' || mode === 'difficulty') return null;
  if (benchmark.ringWing) return '环翼';
  if (mode === 'distance') return `模拟 ${benchmark.distance.toFixed(1)} m`;
  if (mode === 'time') return `模拟 ${benchmark.timeAloft.toFixed(1)} s`;
  return `${benchmark.cruiseSpeed.toFixed(1)} m/s`;
}
