import { buildFold, flyingPose, type BuiltFold, type FlyingPose, type FoldDefinition } from '@/engine/fold';

const lazyGeoModules = import.meta.glob<{ geometry: FoldDefinition }>('./*/geometry.ts');

const builtCache = new Map<string, BuiltFold>();
const poseCache = new Map<string, FlyingPose>();

export async function loadPlaneGeometry(id: string): Promise<FoldDefinition> {
  const loader = lazyGeoModules[`./${id}/geometry.ts`];
  if (!loader) throw new Error(`Unknown plane geometry: ${id}`);
  const mod = await loader();
  return mod.geometry;
}

export async function loadBuiltPlane(id: string): Promise<BuiltFold> {
  const cached = builtCache.get(id);
  if (cached) return cached;
  const def = await loadPlaneGeometry(id);
  const built = buildFold(def);
  builtCache.set(id, built);
  return built;
}

export async function loadFlyingPose(id: string, k = 1): Promise<FlyingPose> {
  if (k === 1 && poseCache.has(id)) return poseCache.get(id)!;
  const built = await loadBuiltPlane(id);
  const pose = flyingPose(built, k);
  if (k === 1) poseCache.set(id, pose);
  return pose;
}
