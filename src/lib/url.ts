import type { AeroControls } from '@/engine/aero';
import type { SimLaunchState, SimPresetId } from './sim-params';

/**
 * Prefix an internal site path with Astro's configured BASE_URL so links work
 * identically at root ("/") and subpath deployments (e.g. "/paper-airplane/").
 */
export function withBase(path: string, base: string = import.meta.env.BASE_URL || '/'): string {
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  if (!path || path === '/') return `${cleanBase}/`;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
}

export function planeUrl(id: string, base?: string): string {
  return withBase(`/planes/${id}/`, base);
}

export function lessonUrl(id: string, base?: string): string {
  return withBase(`/learn/${id}/`, base);
}

export interface SimUrlParams extends Partial<SimLaunchState>, Partial<AeroControls> {
  preset?: SimPresetId;
  gsm?: number;
  wind?: number;
}

export function simUrl(planeId?: string, params?: SimUrlParams, base?: string): string {
  const u = withBase('/sim/', base);
  const qs = new URLSearchParams();
  if (planeId) qs.set('plane', planeId);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined) qs.set(k, String(v));
    }
  }
  const str = qs.toString();
  return str ? `${u}?${str}` : u;
}
