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

export function simUrl(planeId?: string, base?: string): string {
  const u = withBase('/sim/', base);
  return planeId ? `${u}?plane=${encodeURIComponent(planeId)}` : u;
}
