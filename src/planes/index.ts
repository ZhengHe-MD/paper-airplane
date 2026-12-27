import { buildFold, flyingPose, type BuiltFold, type FlyingPose, type FoldDefinition } from '@/engine/fold';
import { renderPose, type RenderPoseOptions } from '@/engine/diagram';
import { computeFlightStats, type FlightStats } from '@/engine/stats';
import { computeFlightBenchmark, type FlightBenchmark } from '@/engine/benchmarks';
import { parsePlaneMarkdown, type PlaneGuide } from './schema';
import { FLIGHT_PURPOSES, type FlightPurpose } from './purposes';

export { FLIGHT_PURPOSES, type FlightPurpose } from './purposes';
export { parsePlaneMarkdown, PlaneFrontmatterSchema, type PlaneGuide, type FlightPurposeId } from './schema';

export const PLANE_ORDER = [
  // Core Classics & World Record Legends
  'dart',
  'basic',
  'suzanne',
  'research',
  'mach5',
  'cheetah',
  'zerofighter',
  'skyking',
  'blackburn',
  'blackburn83',
  'krieger',
  'felch',
  'nakamura',
  'heso',
  'flatnose',
  'suzylock',
  'plasmaz',
  'redbull',
  // Distance Darts & Speed Flyers
  'heavynose',
  'ika',
  'hunting',
  'canard',
  'hammer',
  'sparwing',
  'yari',
  'zipdart',
  'arrow',
  'needle',
  'fasthawk',
  'sprinter',
  'javelin',
  'arrowhead',
  'crossbow',
  'marauder',
  'stretchlock',
  'maxlock',
  'hornet',
  'stiletto',
  'dreadnought',
  'usletter',
  // Modern Jets, Supersonic & Historic Warbirds
  'concorde',
  'f15',
  'f16',
  'f14',
  'f22',
  'sr71',
  'mirage',
  'eurofighter',
  'mig29',
  'valkyrie',
  'starfighter',
  'galactica',
  'spitfire',
  'mustang',
  'lightning',
  'warthog',
  'shuttle',
  // Gliders, Thermal Soarers & Engineering Wings
  'harrier',
  'loiter',
  'ultraglide',
  'albatross',
  'condor',
  'proglider',
  'soaringeagle',
  'tonbi',
  'kamome',
  'seagull',
  'kingfisher',
  'pelican',
  'vulture',
  'raven',
  'whitedove',
  'floater',
  'lockbottom',
  'seaglider',
  'sailorwing',
  'royalwing',
  'skyomni',
  'broadhead',
  'pterodactyl',
  'vwings',
  'navyplane',
  'squareglider',
  // Stunt, Boomerang & Aerobatic Flyers
  'boomerang',
  'circuitracer',
  'loop',
  'tailspin',
  'spinner',
  'noshiika',
  'bassackwards',
  'bat',
  'moth',
  'tsubakuro',
  'fastswallow',
  'stuntplane',
  'vortex',
  'kingbee',
  'eagleeye',
  // Indoor, Origami, Flying Wings, Ring Wings & Novelty
  'stealth',
  'bulldog',
  'bluntglider',
  'mantaray',
  'stingray',
  'dragonfly',
  'butterfly',
  'shuriken',
  'orizuru',
  'kabuto',
  'starwing',
  'crosswing',
  'tube',
  'ringthing',
  'hexring',
  'conering',
  'flyingshovel',
  'wedge',
  'ufo',
  'squareplane',
  'mosquito',
  'microdart',
] as const;

export type PlaneId = (typeof PLANE_ORDER)[number];

export interface Plane extends FoldDefinition, PlaneGuide {
  id: string;
}

const geoModules = import.meta.glob<{ geometry: FoldDefinition }>('./*/geometry.ts', {
  eager: true,
});
const mdModules = import.meta.glob<string>('./*/index.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function loadAllPlanes(): Plane[] {
  const byId = new Map<string, Plane>();
  for (const [geoPath, mod] of Object.entries(geoModules)) {
    const m = geoPath.match(/^\.\/([^/]+)\/geometry\.ts$/);
    if (!m) continue;
    const id = m[1]!;
    const rawMd = mdModules[`./${id}/index.md`];
    if (!rawMd) {
      throw new Error(`Plane "${id}" is missing its co-located index.md file`);
    }
    const guide = parsePlaneMarkdown(rawMd, id);
    byId.set(id, { id, ...mod.geometry, ...guide });
  }

  const ordered: Plane[] = [];
  for (const id of PLANE_ORDER) {
    const plane = byId.get(id);
    if (!plane) throw new Error(`Plane "${id}" listed in PLANE_ORDER was not found`);
    ordered.push(plane);
    byId.delete(id);
  }
  // Include any newly added planes automatically even if not yet added to PLANE_ORDER
  for (const extra of byId.values()) ordered.push(extra);
  return ordered;
}

export const PLANES: Plane[] = loadAllPlanes();

const planeMap = new Map<string, Plane>(PLANES.map((p) => [p.id, p]));
const builtCache = new Map<string, BuiltFold<Plane>>();
const poseCache = new Map<string, FlyingPose>();
const statsCache = new Map<string, FlightStats>();
const benchmarkCache = new Map<string, FlightBenchmark>();

export function getPlane(id: string): Plane | undefined {
  return planeMap.get(id);
}

export function getBuiltPlane(id: string): BuiltFold<Plane> {
  const cached = builtCache.get(id);
  if (cached) return cached;
  const plane = planeMap.get(id);
  if (!plane) throw new Error(`Unknown plane: ${id}`);
  const built = buildFold(plane);
  builtCache.set(id, built);
  return built;
}

export function getFlyingPose(id: string, k = 1): FlyingPose {
  if (k === 1 && poseCache.has(id)) return poseCache.get(id)!;
  const pose = flyingPose(getBuiltPlane(id), k);
  if (k === 1) poseCache.set(id, pose);
  return pose;
}

export function getFlightStats(id: string): FlightStats {
  const cached = statsCache.get(id);
  if (cached) return cached;
  const stats = computeFlightStats(getFlyingPose(id, 1));
  statsCache.set(id, stats);
  return stats;
}

export function getAllFlightStats(): Record<string, FlightStats> {
  const out: Record<string, FlightStats> = {};
  for (const p of PLANES) out[p.id] = getFlightStats(p.id);
  return out;
}

export function getFlightBenchmark(id: string): FlightBenchmark {
  const cached = benchmarkCache.get(id);
  if (cached) return cached;
  const plane = planeMap.get(id);
  if (!plane) throw new Error(`Unknown plane: ${id}`);
  const benchmark = computeFlightBenchmark(getFlyingPose(id, 1), {
    ringWing: plane.ringWing,
  });
  benchmarkCache.set(id, benchmark);
  return benchmark;
}

export function renderPlaneThumbnail(id: string, opt: RenderPoseOptions = {}): string {
  const built = getBuiltPlane(id);
  return renderPose(getFlyingPose(id, 1), { ...(built.def.view || {}), ...opt });
}

export function getPurpose(id: string): FlightPurpose {
  const found = FLIGHT_PURPOSES.find((p) => p.id === id);
  if (!found) throw new Error(`Unknown Flight Purpose: ${id}`);
  return found;
}
