import type { FlyingPose, Vec2, Vec3 } from '@/engine/fold';

export interface FlightStats {
  /** Top-down projected wing/lifting area in cm². */
  area: number;
  /** Wingspan in cm. */
  span: number;
  /** Nose-to-tail length in cm. */
  length: number;
  /** Aspect ratio (span² / area). */
  ar: number;
  /** Centre of gravity distance from nose (% of length). */
  cg: number;
  /** Lift centre (projected area centroid) distance from nose (% of length). */
  lc: number;
  /** Total paper surface area in cm². */
  paper: number;
  /** Longitudinal paper area distribution in 5 mm slices from nose to tail (cm²). */
  dist: number[];
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function inPoly2(x: number, y: number, poly: Vec2[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i]![0];
    const yi = poly[i]![1];
    const xj = poly[j]![0];
    const yj = poly[j]![1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function clipPolyXBand(poly: Vec3[], xMin: number, xMax: number): Vec3[] {
  const clip = (pts: Vec3[], keep: (p: Vec3) => boolean, cut: number): Vec3[] => {
    const out: Vec3[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]!;
      const b = pts[(i + 1) % pts.length]!;
      const ka = keep(a);
      const kb = keep(b);
      if (ka) out.push(a);
      if (ka !== kb) {
        const t = (cut - a[0]) / (b[0] - a[0]);
        out.push([
          cut,
          a[1] + (b[1] - a[1]) * t,
          a[2] + (b[2] - a[2]) * t,
        ]);
      }
    }
    return out;
  };
  let cur = clip(poly, (p) => p[0] >= xMin, xMin);
  if (cur.length < 3) return [];
  cur = clip(cur, (p) => p[0] <= xMax, xMax);
  return cur.length >= 3 ? cur : [];
}

function polyArea3D(v: Vec3[]): number {
  let total = 0;
  for (let i = 1; i + 1 < v.length; i++) {
    const cr = cross3(sub3(v[i]!, v[0]!), sub3(v[i + 1]!, v[0]!));
    total += Math.hypot(cr[0], cr[1], cr[2]) / 2;
  }
  return total;
}

/**
 * Derive Flight Stats from a Plane's 3D Flying Pose (mm; nose along +x, up +y, right wing +z).
 */
export function computeFlightStats(pose: FlyingPose): FlightStats {
  let x0 = Infinity;
  let x1 = -Infinity;
  let z0 = Infinity;
  let z1 = -Infinity;

  let totalAreaMm2 = 0;
  let weightedX = 0;

  const projPolys: Vec2[][] = [];

  for (const { v } of pose) {
    for (const p of v) {
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
      z0 = Math.min(z0, p[2]);
      z1 = Math.max(z1, p[2]);
    }
    for (let i = 1; i + 1 < v.length; i++) {
      const a = v[0]!;
      const b = v[i]!;
      const c = v[i + 1]!;
      const cr = cross3(sub3(b, a), sub3(c, a));
      const triArea = Math.hypot(cr[0], cr[1], cr[2]) / 2;
      if (triArea < 1e-6) continue;
      totalAreaMm2 += triArea;
      weightedX += triArea * ((a[0] + b[0] + c[0]) / 3);
    }
    projPolys.push(v.map((p): Vec2 => [p[0], p[2]]));
  }

  const lengthMm = Math.max(x1 - x0, 1e-6);
  const spanMm = Math.max(z1 - z0, 0);
  const cgX = weightedX / Math.max(totalAreaMm2, 1e-6);

  // Rasterize top-down XZ projection at 0.5 mm resolution for accurate non-overlapping lifting area & lift centre
  const cell = 0.5;
  const nx = Math.max(1, Math.ceil(lengthMm / cell));
  const nz = Math.max(1, Math.ceil(spanMm / cell));
  const occ = new Uint8Array(nx * nz);
  for (const poly of projPolys) {
    let px0 = Infinity;
    let px1 = -Infinity;
    let pz0 = Infinity;
    let pz1 = -Infinity;
    for (const [px, pz] of poly) {
      px0 = Math.min(px0, px);
      px1 = Math.max(px1, px);
      pz0 = Math.min(pz0, pz);
      pz1 = Math.max(pz1, pz);
    }
    const i0 = Math.max(0, Math.floor((px0 - x0) / cell));
    const i1 = Math.min(nx - 1, Math.ceil((px1 - x0) / cell));
    const j0 = Math.max(0, Math.floor((pz0 - z0) / cell));
    const j1 = Math.min(nz - 1, Math.ceil((pz1 - z0) / cell));
    for (let j = j0; j <= j1; j++) {
      const gz = z0 + (j + 0.5) * cell;
      for (let i = i0; i <= i1; i++) {
        if (occ[j * nx + i]) continue;
        const gx = x0 + (i + 0.5) * cell;
        if (inPoly2(gx, gz, poly)) occ[j * nx + i] = 1;
      }
    }
  }

  let occCount = 0;
  let occSumX = 0;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      if (occ[j * nx + i]) {
        occCount++;
        occSumX += x0 + (i + 0.5) * cell;
      }
    }
  }

  const areaCm2 = (occCount * cell * cell) / 100;
  const lcX = occCount > 0 ? occSumX / occCount : cgX;
  const spanCm = spanMm / 10;
  const lengthCm = lengthMm / 10;
  const ar = areaCm2 > 0 ? (spanCm * spanCm) / areaCm2 : 0;

  // Longitudinal mass distribution in 5 mm slices from nose (x1) to tail (x0)
  const sliceMm = 5;
  const nSlices = Math.ceil(lengthMm / sliceMm);
  const dist: number[] = [];
  for (let s = 0; s < nSlices; s++) {
    const hi = x1 - s * sliceMm;
    const lo = hi - sliceMm;
    let sliceAreaMm2 = 0;
    for (const { v } of pose) {
      const clipped = clipPolyXBand(v, lo, hi);
      if (clipped.length >= 3) sliceAreaMm2 += polyArea3D(clipped);
    }
    dist.push(r2(sliceAreaMm2 / 100));
  }

  return {
    area: r1(areaCm2),
    span: r1(spanCm),
    length: r1(lengthCm),
    ar: r2(ar),
    cg: r1(((x1 - cgX) / lengthMm) * 100),
    lc: r1(((x1 - lcX) / lengthMm) * 100),
    paper: r1(totalAreaMm2 / 100),
    dist,
  };
}
