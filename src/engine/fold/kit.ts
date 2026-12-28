import { A, H, P, V } from './model';
import type {
  Face,
  FaceFilter,
  FlatState,
  FlyingPose,
  FoldDirection,
  FoldModelAPI,
  UnfoldSpec,
  Vec2,
  Vec3,
} from './types';

const movedBy = (name: string): FaceFilter => (f, m) => f.hist.includes(m.names[name]!);

const halfIsFront = (f: Face, m: FoldModelAPI, name: string): boolean => {
  const op = m.ops[m.names[name]!]!;
  const moved = f.hist.includes(op.id);
  return op.upSign > 0 ? moved : !moved;
};

export interface CurlOptions {
  C: number;
  dz?: number;
  strip?: number;
  spiral?: number;
  turn?: number;
  /** Optional slight radius taper from leading edge (top) to trailing edge (bottom), in mm. */
  taper?: number;
  /** Optional polygonal facets (e.g. 6 for hexagonal ring wing); omit for smooth cylinder. */
  sides?: number;
}

export const FoldKit = {
  movedBy,
  front: (name = 'half'): FaceFilter => (f, m) => halfIsFront(f, m, name),
  back: (name = 'half'): FaceFilter => (f, m) => !halfIsFront(f, m, name),
  and: (...fs: FaceFilter[]): FaceFilter => (f, m) => fs.every((g) => g(f, m)),
  origIn: (test: (c: Vec2) => boolean): FaceFilter => (f) => test(P.centroid(f.orig)),

  centreCrease(m: FoldModelAPI, dir: FoldDirection = 'valley') {
    const W = m.W;
    const Hh = m.H;
    m.crease({ a: [W / 2, 0], b: [W / 2, Hh], move: [W, Hh / 2], dir });
  },

  cornersToCentre(m: FoldModelAPI, top = 0) {
    const W = m.W;
    m.fold({ a: m.pt(W / 2, top), b: m.pt(0, top + W / 2), move: m.pt(0, top) });
    m.fold({ a: m.pt(W / 2, top), b: m.pt(W, top + W / 2), move: m.pt(W, top) });
  },

  edgesToCentre(m: FoldModelAPI, tipOrig: Vec2, sideL: Vec2, sideR: Vec2) {
    const tip = m.pt(...tipOrig);
    const down: Vec2 = [tip[0], tip[1] + 100];
    const l = m.pt(...sideL);
    const r = m.pt(...sideR);
    const [a1, b1] = H.bisector(tip, l, down);
    m.fold({ a: a1, b: b1, move: l });
    const [a2, b2] = H.bisector(tip, r, down);
    m.fold({ a: a2, b: b2, move: r });
  },

  halve(m: FoldModelAPI, dir: FoldDirection = 'mountain') {
    const b = m.bounds();
    const x = m.W / 2;
    m.fold({
      a: [x, b.y1 + 10],
      b: [x, b.y0 - 10],
      move: [x + 10, (b.y0 + b.y1) / 2],
      dir,
      name: 'half',
    });
  },

  above(m: FoldModelAPI): Vec2 {
    const b = m.bounds();
    return [(b.x0 + b.x1) / 2, b.y0 - 200];
  },

  wings(
    m: FoldModelAPI,
    p: Vec2,
    q: Vec2,
    up: Vec2 = FoldKit.above(m),
    names: [string, string] = ['wingF', 'wingB'],
  ) {
    m.fold({ a: p, b: q, move: up, dir: 'valley', only: FoldKit.front(), name: names[0] });
    m.fold({
      a: p,
      b: q,
      move: up,
      dir: 'mountain',
      only: FoldKit.back(),
      name: names[1],
      anno: false,
    });
  },

  keelLine(m: FoldModelAPI, h: number): [Vec2, Vec2] {
    const b = m.bounds();
    const y = b.y1 - h;
    return [
      [b.x0 - 5, y],
      [b.x1 + 5, y],
    ];
  },

  wingtipLine(m: FoldModelAPI, width: number): { a: Vec2; b: Vec2; out: Vec2 } {
    const wf = m.faces.filter((f) => movedBy('wingF')(f, m));
    const b = m.bounds(wf.length ? wf : m.faces);
    const y = b.y1 - width;
    return {
      a: [b.x0 - 5, y],
      b: [b.x1 + 5, y],
      out: [(b.x0 + b.x1) / 2, b.y1 + 20],
    };
  },

  winglets(
    m: FoldModelAPI,
    p: Vec2,
    q: Vec2,
    out: Vec2,
    up = true,
    names: [string, string] = ['tipF', 'tipB'],
    partial: number | undefined = up ? 90 : undefined,
  ) {
    m.fold({
      a: p,
      b: q,
      move: out,
      dir: up ? 'valley' : 'mountain',
      only: movedBy('wingF'),
      under: up ? undefined : movedBy('wingF'),
      name: names[0],
      partial,
    });
    m.fold({
      a: p,
      b: q,
      move: out,
      dir: up ? 'mountain' : 'valley',
      only: movedBy('wingB'),
      over: up ? undefined : movedBy('wingB'),
      name: names[1],
      anno: false,
      partial,
    });
  },

  elevators(
    m: FoldModelAPI,
    te0: Vec2,
    te1: Vec2,
    inset: number,
    bendF = 25,
    bendB = bendF,
    names: [string, string] = ['elevF', 'elevB'],
  ) {
    const p = m.pt(...te0);
    const q = m.pt(...te1);
    const c = m.center();
    let n = V.norm([-(q[1] - p[1]), q[0] - p[0]]);
    if (V.dot(n, V.sub(c, p)) < 0) n = V.mul(n, -1);
    const d = V.norm(V.sub(q, p));
    const a = V.add(V.sub(p, V.mul(d, 60)), V.mul(n, inset));
    const b = V.add(V.add(q, V.mul(d, 60)), V.mul(n, inset));
    const out = V.sub(V.mid(p, q), V.mul(n, 20));
    const notTip: FaceFilter = (f, mm) =>
      !(
        mm.names.tipF !== undefined &&
        (f.hist.includes(mm.names.tipF) || f.hist.includes(mm.names.tipB!))
      );
    m.fold({
      a,
      b,
      move: out,
      dir: 'valley',
      only: (f, mm) => movedBy('wingF')(f, mm) && notTip(f, mm),
      name: names[0],
      partial: bendF,
    });
    m.fold({
      a,
      b,
      move: out,
      dir: 'mountain',
      only: (f, mm) => movedBy('wingB')(f, mm) && notTip(f, mm),
      name: names[1],
      anno: false,
      partial: bendB,
    });
  },

  flyPose({
    keel = 16,
    dihedral = 6,
    extra = [],
  }: { keel?: number; dihedral?: number; extra?: UnfoldSpec[] } = {}): UnfoldSpec[] {
    const w = 90 + dihedral + keel / 2;
    return [
      { op: 'half', deg: keel, sym: true },
      { op: 'wingF', deg: w },
      { op: 'wingB', deg: w },
      ...extra,
    ];
  },

  tips: (deg = 90): UnfoldSpec[] => [
    { op: 'tipF', deg },
    { op: 'tipB', deg },
  ],

  elev: (bendF = 25, bendB = bendF): UnfoldSpec[] => [
    { op: 'elevF', deg: 180 - bendF },
    { op: 'elevB', deg: 180 - bendB },
  ],

  curl(
    snap: FlatState,
    k: number,
    { C, dz = 0.35, strip = 5, spiral = 1.4, turn = 0, taper = 0, sides }: CurlOptions,
  ): FlyingPose {
    const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (const f of snap.faces) {
      for (const p of f.poly) {
        b.x0 = Math.min(b.x0, p[0]);
        b.x1 = Math.max(b.x1, p[0]);
        b.y0 = Math.min(b.y0, p[1]);
        b.y1 = Math.max(b.y1, p[1]);
      }
    }
    const L = b.x1 - b.x0;
    const Hspan = Math.max(b.y1 - b.y0, 1e-6);
    const cx = (b.x0 + b.x1) / 2;
    const out: FlyingPose = [];
    if (sides && sides >= 3) {
      const sideLen = C / sides;
      for (const f of snap.faces) {
        const xs = f.poly.map((p) => p[0]);
        const lo = Math.min(...xs);
        const hi = Math.max(...xs);
        const mStart = Math.floor((lo - cx) / sideLen + 0.5);
        const mEnd = Math.floor((hi - cx) / sideLen + 0.5);
        for (let mIdx = mStart; mIdx <= mEnd; mIdx++) {
          const xL = cx + (mIdx - 0.5) * sideLen;
          const xR = cx + (mIdx + 0.5) * sideLen;
          let poly = P.clipHalf(f.poly, [xL, 0], [xL, 1], -1);
          if (poly) poly = P.clipHalf(poly, [xR, 0], [xR, 1], 1);
          if (!poly) continue;
          const orig = poly.map((p) => A.apply(A.inv(f.M), p));
          out.push({
            f: { ...f, poly, orig },
            v: orig.map((o): Vec3 => {
              const p = A.apply(f.M, o);
              return [p[0], -p[1], f.layer * dz];
            }),
          });
        }
      }
      if (k < 1e-4) return out;
      const alpha = (2 * Math.PI * k) / sides;
      const inR = (sideLen / 2) / Math.tan(alpha / 2);
      const phi = turn * k;
      const ct = Math.cos(phi);
      const st = Math.sin(phi);
      for (const x of out) {
        const midX = x.v.reduce((s, p) => s + p[0], 0) / x.v.length;
        const mIdx = Math.floor((midX - cx) / sideLen + 0.5);
        const sideAng = mIdx * alpha;
        const ca = Math.cos(sideAng);
        const sa = Math.sin(sideAng);
        x.v = x.v.map(([px, py, pz]): Vec3 => {
          const yFrac = Math.max(0, Math.min(1, (-py - b.y0) / Hspan));
          const dr = -pz - spiral * k * ((px - b.x0) / L) + taper * k * (yFrac - 0.5);
          const u = px - (cx + mIdx * sideLen);
          const r = inR + dr;
          const X = r * sa + u * ca;
          const Z = inR - (r * ca - u * sa);
          return [cx + X * ct - py * st, X * st + py * ct, Z];
        });
      }
      return out;
    }

    for (const f of snap.faces) {
      const xs = f.poly.map((p) => p[0]);
      const lo = Math.min(...xs);
      const hi = Math.max(...xs);
      for (let x = lo; x < hi - 1e-6; x += strip) {
        let poly = P.clipHalf(f.poly, [x, 0], [x, 1], -1);
        if (poly) poly = P.clipHalf(poly, [x + strip, 0], [x + strip, 1], 1);
        if (!poly) continue;
        const orig = poly.map((p) => A.apply(A.inv(f.M), p));
        out.push({
          f: { ...f, poly, orig },
          v: orig.map((o): Vec3 => {
            const p = A.apply(f.M, o);
            return [p[0], -p[1], f.layer * dz];
          }),
        });
      }
    }
    if (k < 1e-4) return out;
    const R = C / (2 * Math.PI * k);
    const phi = turn * k;
    const ct = Math.cos(phi);
    const st = Math.sin(phi);
    for (const x of out) {
      x.v = x.v.map(([px, py, pz]): Vec3 => {
        const yFrac = Math.max(0, Math.min(1, (-py - b.y0) / Hspan));
        const r = R - pz - spiral * k * ((px - b.x0) / L) + taper * k * (yFrac - 0.5);
        const th = (px - cx) / R;
        const X = r * Math.sin(th);
        const Z = R - r * Math.cos(th);
        return [cx + X * ct - py * st, X * st + py * ct, Z];
      });
    }
    return out;
  },
};
