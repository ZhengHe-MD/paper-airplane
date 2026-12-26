import type { FlyingPose, Vec3 } from '@/engine/fold';
import type {
  AeroBody,
  AeroBodyDescription,
  AeroControls,
  AeroPanel,
  AeroStrip,
  FlightDiagnosis,
  FlightEnvironment,
  FlightReadout,
  FlightSimulationResult,
  FlightTelemetrySample,
  ForceStripDetail,
  LaunchParams,
  Mat3,
  Quat,
  SimulationOptions,
  StaticTrimResult,
} from './types';

export * from './types';

const DEG = Math.PI / 180;

export const AERO_CONSTANTS = {
  rho: 1.204,
  g: 9.81,
  gsm: 80,
  cell: 0.002,
  stripN: 10,
  stripMin: 0.005,
  stripMax: 0.014,
  planeTol: 0.004,
  cosTol: Math.cos(2.5 * DEG),
  cf: 0.011,
  noseCdA: 0.00004,
  flapChord: 0.012,
  flapFrac: 0.3,
  flapZone: 0.45,
  qFlex: 90,
  flexChord: 0.03,
  flexMin: 8 * DEG,
  flexMax: 60 * DEG,
  qWing1: 60,
  qWing2: 220,
  foldMax: 75 * DEG,
  dt: 1 / 800,
  rec: 8,
  tMax: 60,
  xMax: 250,
};

const K = AERO_CONSTANTS;

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scl = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const len = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
const nrm = (a: Vec3): Vec3 => {
  const l = len(a);
  return l > 1e-12 ? scl(a, 1 / l) : [0, 0, 0];
};
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
const rot = (x: Vec3, ax: Vec3, th: number): Vec3 => {
  const c = Math.cos(th);
  const s = Math.sin(th);
  return add(add(scl(x, c), scl(cross(ax, x), s)), scl(ax, dot(ax, x) * (1 - c)));
};
const qmul = (a: Quat, b: Quat): Quat => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
  a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
];
const qaxis = (ax: Vec3, th: number): Quat => {
  const s = Math.sin(th / 2);
  return [Math.cos(th / 2), ax[0] * s, ax[1] * s, ax[2] * s];
};
const qnorm = (q: Quat): Quat => {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
const qrot = (q: Quat, v: Vec3): Vec3 => {
  const u: Vec3 = [q[1], q[2], q[3]];
  const w = q[0];
  const t = cross(u, v);
  return add(add(v, scl(t, 2 * w)), scl(cross(u, t), 2));
};
const qinv = (q: Quat, v: Vec3): Vec3 => qrot([q[0], -q[1], -q[2], -q[3]], v);
const m3v = (M: Mat3, v: Vec3): Vec3 => [dot(M[0], v), dot(M[1], v), dot(M[2], v)];

function inv3(M: Mat3): Mat3 {
  const [a, b, c] = M[0];
  const [d, e, f] = M[1];
  const [g, h, i] = M[2];
  const A = e * i - f * h;
  const B = -(d * i - f * g);
  const C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [
    [A / det, -(b * i - c * h) / det, (b * f - c * e) / det],
    [B / det, (a * i - c * g) / det, -(a * f - c * d) / det],
    [C / det, -(a * h - b * g) / det, (a * e - b * d) / det],
  ];
}

export const aeroVec = {
  add,
  sub,
  scl,
  dot,
  cross,
  len,
  nrm,
  qrot,
  qinv,
  qmul,
  qaxis,
  qnorm,
  rot,
};

function normalArea(v: Vec3[]): { n: Vec3; A: number } {
  const n: Vec3 = [0, 0, 0];
  for (let i = 0; i < v.length; i++) {
    const p = v[i]!;
    const q = v[(i + 1) % v.length]!;
    n[0] += (p[1] - q[1]) * (p[2] + q[2]);
    n[1] += (p[2] - q[2]) * (p[0] + q[0]);
    n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  }
  const A = len(n) / 2;
  return { n: A > 1e-12 ? scl(n, 1 / (2 * A)) : [0, 1, 0], A };
}

const centroid = (v: Vec3[]): Vec3 =>
  scl(
    v.reduce<Vec3>((s, p) => add(s, p), [0, 0, 0]),
    1 / v.length,
  );

function inPoly(x: number, y: number, poly: [number, number][]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function flatAngle(n: Vec3, v: Vec3): number {
  const vn = dot(v, n);
  const Aa = n[0] - v[0] * vn;
  const Bb = cross(v, n)[0];
  const Cc = v[0] * vn;
  const R = Math.hypot(Aa, Bb);
  if (R < 1e-9 || Math.abs(Cc) > R) return 0;
  const base = Math.atan2(Bb, Aa);
  const off = Math.acos(-Cc / R);
  const c1 = base + off;
  const c2 = base - off;
  const w = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
  return Math.abs(w(c1)) < Math.abs(w(c2)) ? w(c1) : w(c2);
}

function massProps(faces: Vec3[][], sigma: number) {
  let m = 0;
  let c: Vec3 = [0, 0, 0];
  const S: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (const v of faces) {
    for (let i = 1; i + 1 < v.length; i++) {
      const a = v[0]!;
      const b = v[i]!;
      const d = v[i + 1]!;
      const A = len(cross(sub(b, a), sub(d, a))) / 2;
      if (A < 1e-12) continue;
      const mt = sigma * A;
      const s = add(add(a, b), d);
      m += mt;
      c = add(c, scl(s, mt / 3));
      for (let j = 0; j < 3; j++) {
        for (let k = 0; k < 3; k++) {
          S[j]![k]! += (mt / 12) * (a[j]! * a[k]! + b[j]! * b[k]! + d[j]! * d[k]! + s[j]! * s[k]!);
        }
      }
    }
  }
  c = scl(c, 1 / m);
  const I: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const Sc = S.map((row, j) => row.map((x, k) => x - m * c[j]! * c[k]!)) as Mat3;
  const tr = Sc[0][0] + Sc[1][1] + Sc[2][2];
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 3; k++) {
      I[j]![k]! = (j === k ? tr : 0) - Sc[j]![k]!;
    }
  }
  for (let j = 0; j < 3; j++) I[j]![j]! += m * 1e-6;
  return { m, c, I };
}

function cluster(fs: { v: Vec3[]; n: Vec3; A: number }[]): AeroPanel[] {
  const panels: AeroPanel[] = [];
  for (const f of fs) {
    let hit: AeroPanel | null = null;
    for (const p of panels) {
      if (Math.abs(dot(p.n, f.n)) < K.cosTol) continue;
      if (f.v.every((q) => Math.abs(dot(sub(q, p.o), p.n)) <= K.planeTol)) {
        hit = p;
        break;
      }
    }
    if (hit) hit.faces.push(f);
    else {
      panels.push({
        n: f.n,
        o: centroid(f.v),
        faces: [f],
        u: [1, 0, 0],
        v: [0, 0, 1],
        area: 0,
        eu: 0,
        ev: 0,
        strips: [],
        kind: 'wing',
        ar: 1,
        cna: 1,
        kv: 0,
        as: 0.2,
        cn90: 1.5,
        cp0: 0.25,
      });
    }
  }
  return panels;
}

function rasterize(p: AeroPanel) {
  let n = p.n;
  const big = Math.abs(n[1]) > 0.5 ? 1 : Math.abs(n[2]) > 0.5 ? 2 : 0;
  if (n[big]! < 0) n = scl(n, -1);
  let u = sub([1, 0, 0], scl(n, n[0]));
  if (len(u) < 0.3) u = sub([0, 1, 0], scl(n, n[1]));
  u = nrm(u);
  let v = cross(n, u);
  if (v[2] < -1e-9 || (Math.abs(v[2]) <= 1e-9 && v[1] < 0)) v = scl(v, -1);

  const o = scl(n, dot(p.o, n));
  const cell = K.cell;
  p.o = o;
  const polys = p.faces.map((f) =>
    f.v.map((q): [number, number] => {
      const d = sub(q, o);
      return [dot(d, u), dot(d, v)];
    }),
  );
  let u0 = Infinity;
  let u1 = -Infinity;
  let v0 = Infinity;
  let v1 = -Infinity;
  for (const poly of polys) {
    for (const [a, b] of poly) {
      u0 = Math.min(u0, a);
      u1 = Math.max(u1, a);
      v0 = Math.min(v0, b);
      v1 = Math.max(v1, b);
    }
  }
  const ext = { eu: u1 - u0, ev: v1 - v0, vmin: v0 };
  u0 = Math.floor(u0 / cell) * cell;
  v0 = Math.floor(v0 / cell) * cell;
  const nu = Math.ceil((u1 - u0) / cell) + 1;
  const nv = Math.ceil((v1 - v0) / cell) + 1;
  const occ = new Uint8Array(nu * nv);
  for (const poly of polys) {
    const bu0 = Math.max(0, Math.floor((Math.min(...poly.map((q) => q[0])) - u0) / cell));
    const bu1 = Math.min(nu - 1, Math.ceil((Math.max(...poly.map((q) => q[0])) - u0) / cell));
    const bv0 = Math.max(0, Math.floor((Math.min(...poly.map((q) => q[1])) - v0) / cell));
    const bv1 = Math.min(nv - 1, Math.ceil((Math.max(...poly.map((q) => q[1])) - v0) / cell));
    for (let j = bv0; j <= bv1; j++) {
      for (let i = bu0; i <= bu1; i++) {
        if (occ[j * nu + i]) continue;
        if (inPoly(u0 + (i + 0.5) * cell, v0 + (j + 0.5) * cell, poly)) occ[j * nu + i] = 1;
      }
    }
  }
  let count = 0;
  for (let i = 0; i < occ.length; i++) count += occ[i]!;
  p.n = n;
  p.u = u;
  p.v = v;
  p.area = count * cell * cell;
  p.eu = ext.eu;
  p.ev = ext.ev;

  const sw = clamp(p.ev / K.stripN, K.stripMin, K.stripMax);
  const nb = Math.max(1, Math.round(p.ev / sw));
  const bw = p.ev / nb;
  p.strips = [];
  for (let b = 0; b < nb; b++) {
    const j0 = Math.max(0, Math.floor((ext.vmin + b * bw - v0) / cell));
    const j1 = Math.min(nv - 1, Math.ceil((ext.vmin + (b + 1) * bw - v0) / cell) - 1);
    let cnt = 0;
    let su = 0;
    let sv = 0;
    let umax = -Infinity;
    let umin = Infinity;
    for (let j = j0; j <= j1; j++) {
      for (let i = 0; i < nu; i++) {
        if (!occ[j * nu + i]) continue;
        const uu = u0 + (i + 0.5) * cell;
        const vv = v0 + (j + 0.5) * cell;
        cnt++;
        su += uu;
        sv += vv;
        umax = Math.max(umax, uu);
        umin = Math.min(umin, uu);
      }
    }
    if (!cnt) continue;
    const uc = su / cnt;
    const vc = sv / cnt;
    const c = Math.max(umax - umin, cell);
    const at = (uu: number, vv: number) => add(o, add(scl(u, uu), scl(v, vv)));
    const le = at(umax, vc);
    const te = at(umin, vc);
    const pc = at(uc, vc);
    p.strips.push({ p: pc, le, te, u, v, n, A: cnt * cell * cell, c, w: bw, z: pc[2], panel: p });
  }
}

export function buildAeroBody(faces3d: FlyingPose, { gsm = K.gsm } = {}): AeroBody {
  let raw = faces3d.map(({ v }) => v.map((p): Vec3 => [p[0] / 1000, p[1] / 1000, p[2] / 1000]));
  let nbar: Vec3 = [0, 0, 0];
  for (const v of raw) {
    const { n, A } = normalArea(v);
    if (Math.abs(n[1]) >= 0.6) nbar = add(nbar, scl(n, A * Math.sign(n[1])));
  }
  const tilt = len(nbar) > 1e-9 ? Math.atan2(nbar[0], nbar[1]) : 0;
  if (Math.abs(tilt) > 1e-6) raw = raw.map((v) => v.map((p) => rot(p, [0, 0, 1], tilt)));

  const mp = massProps(raw, gsm / 1000);
  const faces = raw.map((v) => v.map((p) => sub(p, mp.c)));
  const fs = faces.map((v) => ({ v, ...normalArea(v) })).filter((f) => f.A > 1e-7);

  let x0 = Infinity;
  let x1 = -Infinity;
  let z0 = Infinity;
  let z1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  let radius = 0;
  const verts: Vec3[] = [];
  for (const v of faces) {
    for (const p of v) {
      verts.push(p);
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
      z0 = Math.min(z0, p[2]);
      z1 = Math.max(z1, p[2]);
      y0 = Math.min(y0, p[1]);
      y1 = Math.max(y1, p[1]);
      radius = Math.max(radius, len(p));
    }
  }

  const panels = cluster(fs);
  for (const p of panels) rasterize(p);

  let bz0 = Infinity;
  let bz1 = -Infinity;
  let Sw = 0;
  for (const p of panels) {
    p.kind = Math.abs(p.n[1]) >= 0.6 ? 'wing' : 'fin';
    if (p.kind !== 'wing') continue;
    Sw += p.area;
    for (const s of p.strips) {
      bz0 = Math.min(bz0, s.z - s.w / 2);
      bz1 = Math.max(bz1, s.z + s.w / 2);
    }
  }
  const span = bz1 - bz0;
  const arW = Sw > 0 ? (span * span) / Sw : 1;

  for (const p of panels) {
    const ar = p.kind === 'wing' ? arW : Math.max((p.ev * p.ev) / Math.max(p.area, 1e-6), 0.02);
    const sh = Math.max(p.eu, p.ev) / Math.max(1e-3, Math.min(p.eu, p.ev));
    p.ar = ar;
    p.cna = (2 * Math.PI * ar) / (2 + Math.sqrt(ar * ar + 4));
    p.kv = Math.PI * clamp(1 - ar / 2.5, 0, 1);
    p.as = (10 + 10 * clamp(1 - ar / 4, 0, 1)) * DEG;
    p.cn90 = 1.17 + 0.8 * (1 - 1 / sh);
    p.cp0 = 0.25 + 0.25 * clamp((2.5 - ar) / 1.75, 0, 1);
  }

  const length = x1 - x0;
  const strips: AeroStrip[] = [];
  for (const p of panels) {
    for (const s of p.strips) {
      const teX = s.te[0];
      if (teX < x1 - (1 - K.flapZone) * length && (p.kind === 'wing' || Math.abs(p.n[1]) < 0.5)) {
        const fc = Math.min(K.flapChord, K.flapFrac * s.c);
        const d0 = scl(s.u, -1);
        const sw = cross(s.v, d0);
        const sign = p.kind === 'wing' ? Math.sign(sw[1] || 1) : Math.sign(sw[2] || 1);
        s.flap = { c: fc, sign };
      }
      s.kind = p.kind;
      if (p.kind === 'wing' && p.eu <= K.flexChord && teX < x1 - (1 - K.flapZone) * length) {
        const df = flatAngle(s.n, s.v);
        if (Math.abs(df) >= K.flexMin && Math.abs(df) <= K.flexMax) {
          s.flex = { h: s.le, nF: rot(s.n, s.v, df), uF: rot(s.u, s.v, df), d: -df };
        }
      }
      strips.push(s);
    }
  }

  for (const p of panels) {
    if (p.kind !== 'wing' || !p.strips.length) continue;
    const vs = p.strips.map((s) => dot(s.p, p.v));
    const zs = p.strips.map((s) => s.z);
    const straddle = Math.min(...zs) < -0.004 && Math.max(...zs) > 0.004;
    const zOfV = (vv: number) => dot(p.o, [0, 0, 1]) + p.v[2] * vv;
    let vRoot: number;
    if (straddle && Math.abs(p.v[2]) > 0.5) vRoot = -dot(p.o, [0, 0, 1]) / p.v[2];
    else {
      vRoot =
        Math.abs(zOfV(Math.min(...vs))) < Math.abs(zOfV(Math.max(...vs)))
          ? Math.min(...vs) - 0.5 * p.strips[0]!.w
          : Math.max(...vs) + 0.5 * p.strips[0]!.w;
    }
    for (const s of p.strips) {
      const vc = dot(s.p, p.v);
      if (straddle && Math.abs(vc - vRoot) < 0.003) continue;
      const r0 = add(s.p, scl(p.v, vRoot - vc));
      const lever = cross(p.u, sub(s.p, r0));
      s.hinge = { r0, ax: p.u, sign: lever[1] >= 0 ? 1 : -1, arm: Math.abs(vc - vRoot) };
    }
  }

  const body: AeroBody = {
    m: mp.m,
    cg: mp.c,
    I: mp.I,
    Iinv: inv3(mp.I),
    gsm,
    faces,
    verts,
    panels,
    strips,
    length,
    span,
    Sw,
    arW,
    radius,
    tilt: tilt / DEG,
    nose: [x1, 0, 0],
    bounds: { x0, x1, y0, y1, z0, z1 },
    ctl: { elev: 0, ail: 0, rud: 0 },
    active: strips,
  };
  setControls(body, {});
  return body;
}

export function setControls(body: AeroBody, ctl: Partial<AeroControls>): AeroBody {
  body.ctl = { ...body.ctl, ...ctl };
  const { elev, ail, rud } = body.ctl;
  const act: AeroStrip[] = [];
  for (const s of body.strips) {
    if (!s.flap) {
      act.push(s);
      continue;
    }
    let d = s.kind === 'wing' ? elev + (s.z > 0 ? 1 : -1) * ail : rud;
    d *= DEG * s.flap.sign;
    if (Math.abs(d) < 1e-6) {
      act.push(s);
      continue;
    }
    const fc = s.flap.c;
    const mc = s.c - fc;
    const h = sub(s.le, scl(s.u, mc));
    const E = fc / s.c;
    const th = Math.acos(2 * E - 1);
    const tau = 1 - (th - Math.sin(th)) / Math.PI;
    act.push({
      ...s,
      c: mc,
      A: (s.A * mc) / s.c,
      te: h,
      p: sub(s.le, scl(s.u, mc / 2)),
      camber: d * dot(s.v, cross(s.n, s.u)) * Math.max(0, tau - E),
    });
    const dd = rot(scl(s.u, -1), s.v, d);
    const nn = rot(s.n, s.v, d);
    act.push({
      ...s,
      n: nn,
      u: scl(dd, -1),
      c: fc,
      A: (s.A * fc) / s.c,
      le: h,
      te: add(h, scl(dd, fc)),
      p: add(h, scl(dd, fc / 2)),
      isFlap: true,
      defl: d,
      flex: { h, nF: s.n, uF: s.u, d },
    });
  }
  body.active = act;
  return body;
}

export function computeForces(
  body: AeroBody,
  va: Vec3,
  wb: Vec3,
  detail?: ForceStripDetail[] | null,
): { F: Vec3; M: Vec3 } {
  let F: Vec3 = [0, 0, 0];
  let M: Vec3 = [0, 0, 0];
  const q0 = 0.5 * K.rho;
  const qb = q0 * dot(va, va);
  const relief = 1 / (1 + qb / K.qFlex);
  const fold = K.foldMax * smooth((qb - K.qWing1) / (K.qWing2 - K.qWing1));

  for (const s0 of body.active) {
    let s = s0;
    if (s0.flex && relief < 0.999) {
      const fx = s0.flex;
      const d = fx.d * relief;
      const u = rot(fx.uF, s0.v, d);
      const n = rot(fx.nF, s0.v, d);
      const dd = scl(u, -1);
      s = {
        ...s0,
        n,
        u,
        le: fx.h,
        te: add(fx.h, scl(dd, s0.c)),
        p: add(fx.h, scl(dd, s0.c / 2)),
      };
    }
    if (s0.hinge && fold > 1e-4) {
      const hg = s0.hinge;
      const th = fold * hg.sign;
      const R = (x: Vec3) => rot(x, hg.ax, th);
      const Ppt = (x: Vec3) => add(hg.r0, rot(sub(x, hg.r0), hg.ax, th));
      s = {
        ...s,
        n: R(s.n),
        u: R(s.u),
        v: R(s.v),
        le: Ppt(s.le),
        te: Ppt(s.te),
        p: Ppt(s.p),
      };
    }
    const vs = add(va, cross(wb, s.p));
    const V2 = dot(vs, vs);
    if (V2 < 1e-8) continue;
    const V = Math.sqrt(V2);
    const q = q0 * V2;
    const w = scl(vs, -1 / V);
    const sa = dot(w, s.n);
    const wt = sub(w, scl(s.n, sa));
    const ca = len(wt);
    const aa = Math.atan2(Math.abs(sa), ca);
    const P = s.panel;
    const asb = Math.abs(sa);
    const saC = s0.camber ? Math.sin(Math.atan2(sa, ca) - s0.camber * relief) : sa;
    const cnA = P.cna * saC + P.kv * saC * Math.abs(saC);
    const cnS =
      (Math.sign(sa) * P.cn90 * (1 / (0.222 + 0.283 / Math.max(asb, 1e-6)))) / 1.98;
    const t = smooth((aa - P.as) / (7 * DEG) + 0.5);
    const cn = cnA * (1 - t) + cnS * t;
    const fcp = P.cp0 + (0.5 - P.cp0) * t;
    const Fs = add(scl(s.n, cn * q * s.A), scl(wt, K.cf * q * s.A));
    const rev = dot(wt, s.u) > 0;
    const cp = rev ? add(s.te, scl(s.u, fcp * s.c)) : sub(s.le, scl(s.u, fcp * s.c));
    F = add(F, Fs);
    M = add(M, cross(cp, Fs));
    if (detail) detail.push({ cp, F: Fs, alpha: Math.atan2(sa, ca), sep: t, s });
  }
  const V = len(va);
  if (V > 1e-6) {
    const D = scl(va, -q0 * V * K.noseCdA);
    F = add(F, D);
    M = add(M, cross(body.nose, D));
  }
  return { F, M };
}

export function deriv(body: AeroBody, s: number[], env: FlightEnvironment): number[] {
  const q: Quat = [s[6]!, s[7]!, s[8]!, s[9]!];
  const w: Vec3 = [s[10]!, s[11]!, s[12]!];
  const vW: Vec3 = [s[3]!, s[4]!, s[5]!];
  const va = qinv(q, sub(vW, env.wind));
  const { F, M } = computeForces(body, va, w);
  const FW = qrot(q, F);
  const dq = qmul(q, [0, w[0], w[1], w[2]]);
  const dw = m3v(body.Iinv, sub(M, cross(w, m3v(body.I, w))));
  return [
    vW[0],
    vW[1],
    vW[2],
    FW[0] / body.m,
    FW[1] / body.m - K.g,
    FW[2] / body.m,
    dq[0] / 2,
    dq[1] / 2,
    dq[2] / 2,
    dq[3] / 2,
    dw[0],
    dw[1],
    dw[2],
  ];
}

export function rk4(body: AeroBody, s: number[], env: FlightEnvironment, dt: number): number[] {
  const ax = (a: number[], k: number[], h: number) => a.map((x, i) => x + k[i]! * h);
  const k1 = deriv(body, s, env);
  const k2 = deriv(body, ax(s, k1, dt / 2), env);
  const k3 = deriv(body, ax(s, k2, dt / 2), env);
  const k4 = deriv(body, ax(s, k3, dt), env);
  const out = s.map((x, i) => x + (dt / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!));
  const q = qnorm([out[6]!, out[7]!, out[8]!, out[9]!]);
  out[6] = q[0];
  out[7] = q[1];
  out[8] = q[2];
  out[9] = q[3];
  return out;
}

function lowestY(body: AeroBody, s: number[]): number {
  const q: Quat = [s[6]!, s[7]!, s[8]!, s[9]!];
  let y = Infinity;
  for (const v of body.verts) y = Math.min(y, s[1]! + qrot(q, v)[1]);
  return y;
}

export function initialState(launch: LaunchParams = {}): number[] {
  const { h = 1.6, v = 6, theta = 0, alpha = 4, bank = 0 } = launch;
  const th = theta * DEG;
  const q = qnorm(qmul(qaxis([0, 0, 1], th + alpha * DEG), qaxis([1, 0, 0], bank * DEG)));
  return [0, h, 0, v * Math.cos(th), v * Math.sin(th), 0, q[0], q[1], q[2], q[3], 0, 0, 0];
}

export function readoutState(_body: AeroBody, s: number[], env: FlightEnvironment): FlightReadout {
  const q: Quat = [s[6]!, s[7]!, s[8]!, s[9]!];
  const vW: Vec3 = [s[3]!, s[4]!, s[5]!];
  const va = qinv(q, sub(vW, env.wind));
  const V = len(va);
  const fwd = qrot(q, [1, 0, 0]);
  const up = qrot(q, [0, 1, 0]);
  const right = qrot(q, [0, 0, 1]);
  return {
    V,
    alpha: V > 1e-6 ? Math.atan2(-va[1], va[0]) / DEG : 0,
    beta: V > 1e-6 ? Math.asin(clamp(va[2] / V, -1, 1)) / DEG : 0,
    pitch: Math.asin(clamp(fwd[1], -1, 1)) / DEG,
    bank: Math.atan2(-right[1], up[1]) / DEG,
    heading: Math.atan2(fwd[2], fwd[0]) / DEG,
    va,
    fwd,
    up,
  };
}

function sampleTelemetry(
  body: AeroBody,
  t: number,
  s: number[],
  env: FlightEnvironment,
): FlightTelemetrySample {
  const r = readoutState(body, s, env);
  const q: Quat = [s[6]!, s[7]!, s[8]!, s[9]!];
  const detail: ForceStripDetail[] = [];
  const { F, M } = computeForces(body, r.va, [s[10]!, s[11]!, s[12]!], detail);
  const FW = qrot(q, F);
  const vAir = sub([s[3]!, s[4]!, s[5]!], env.wind);
  const V = len(vAir);
  const vh: Vec3 = V > 1e-6 ? scl(vAir, 1 / V) : [1, 0, 0];
  const drag = scl(vh, dot(FW, vh));
  const lift = sub(FW, drag);
  const gravity: Vec3 = [0, -body.m * K.g, 0];
  let wSum = 0;
  let cpLocal: Vec3 = [0, 0, 0];
  for (const d of detail) {
    const fMag = len(d.F);
    wSum += fMag;
    cpLocal = add(cpLocal, scl(d.cp, fMag));
  }
  const cpBody: Vec3 = wSum > 1e-9 ? scl(cpLocal, 1 / wSum) : [0, 0, 0];
  const pos: Vec3 = [s[0]!, s[1]!, s[2]!];
  return {
    t,
    lift,
    drag,
    gravity,
    pitchMoment: M[2],
    alpha: r.alpha,
    speed: r.V,
    cg: pos,
    cp: add(pos, qrot(q, cpBody)),
  };
}

export function simulateFlight(
  body: AeroBody,
  launch: LaunchParams = {},
  envInput: Partial<FlightEnvironment> = {},
  opt: SimulationOptions = {},
): FlightSimulationResult {
  const env: FlightEnvironment = { wind: [0, 0, 0], ...envInput };
  const dt = opt.dt || K.dt;
  const rec = opt.rec || K.rec;
  const tMax = opt.tMax || K.tMax;
  let s = initialState(launch);
  let t = 0;
  let step = 0;
  let landed = false;
  const samples: number[][] = [[0, ...s]];
  const telemetry: FlightTelemetrySample[] | undefined = opt.recordTelemetry
    ? [sampleTelemetry(body, 0, s, env)]
    : undefined;

  let maxH = s[1]!;
  let maxV = len([s[3]!, s[4]!, s[5]!]);
  let maxAlpha = 0;
  let minAlpha = 0;
  let maxBank = 0;
  let pathLen = 0;
  let lastVy = s[4]!;
  let dir = 0;
  let turns = 0;
  let inverted = false;
  let invN = 0;
  let sampN = 0;

  while (t < tMax) {
    const prev = s;
    s = rk4(body, s, env, dt);
    t += dt;
    step++;
    pathLen += Math.hypot(s[0]! - prev[0]!, s[1]! - prev[1]!, s[2]! - prev[2]!);
    if (step % rec === 0) {
      samples.push([t, ...s]);
      if (telemetry) telemetry.push(sampleTelemetry(body, t, s, env));
      const r = readoutState(body, s, env);
      maxH = Math.max(maxH, s[1]!);
      maxV = Math.max(maxV, r.V);
      maxAlpha = Math.max(maxAlpha, r.alpha);
      minAlpha = Math.min(minAlpha, r.alpha);
      maxBank = Math.max(maxBank, Math.abs(r.bank));
      sampN++;
      if (r.up[1] < 0) {
        inverted = true;
        invN++;
      }
      const d = Math.sign(s[4]! - lastVy);
      if (d && dir && d !== dir) turns++;
      if (d) dir = d;
      lastVy = s[4]!;
    }
    if (!Number.isFinite(s[0]) || !Number.isFinite(s[6])) break;
    if (s[1]! - body.radius < 0 && lowestY(body, s) <= 0) {
      landed = true;
      break;
    }
    if (Math.abs(s[0]!) > K.xMax || Math.abs(s[2]!) > K.xMax) break;
  }
  if (step % rec) {
    samples.push([t, ...s]);
    if (telemetry) telemetry.push(sampleTelemetry(body, t, s, env));
  }
  const V = len([s[3]!, s[4]!, s[5]!]);
  const distance = Math.hypot(s[0]!, s[2]!);
  return {
    samples,
    telemetry,
    landed,
    time: t,
    distance,
    forward: s[0]!,
    side: s[2]!,
    maxH,
    maxV,
    vLand: V,
    pathLen,
    glide: distance / Math.max(launch.h || 1.6, 0.01),
    maxAlpha,
    minAlpha,
    maxBank,
    oscill: turns,
    inverted,
    invFrac: sampN ? invN / sampN : 0,
  };
}

export function trimStatic(
  body: AeroBody,
  { v, CL = 0.2, lo = -20, hi = 50 }: { v?: number; CL?: number; lo?: number; hi?: number } = {},
): StaticTrimResult {
  const W = body.m * K.g;
  const q0 = 0.5 * K.rho;
  const vUse = v ?? Math.sqrt(W / (q0 * Math.max(body.Sw, 1e-4) * CL));
  const keep = { ...body.ctl };
  const wings = body.panels.filter((p) => p.kind === 'wing');
  const aCap = (wings.length ? Math.min(...wings.map((p) => p.as)) : 15 * DEG) + 2 * DEG;
  const at = (a: number, d: number) => {
    setControls(body, { ...keep, elev: d });
    const r = computeForces(body, [vUse * Math.cos(a), -vUse * Math.sin(a), 0], [0, 0, 0]);
    return { M: r.M[2], L: r.F[0] * Math.sin(a) + r.F[1] * Math.cos(a) };
  };
  const alphaOf = (d: number) => {
    let a0 = -12 * DEG;
    let a1 = aCap;
    if (at(a0, d).M < 0) return a0;
    if (at(a1, d).M > 0) return a1;
    for (let i = 0; i < 18; i++) {
      const m = (a0 + a1) / 2;
      if (at(m, d).M > 0) a0 = m;
      else a1 = m;
    }
    return (a0 + a1) / 2;
  };
  let a = lo;
  let b = hi;
  let r: number;
  let clamped = false;
  const La = at(alphaOf(a), a).L;
  const Lb = at(alphaOf(b), b).L;
  if (La >= W) {
    r = a;
    clamped = true;
  } else if (Lb <= W) {
    clamped = true;
    for (let i = 0; i < 16; i++) {
      const m = (a + b) / 2;
      if (alphaOf(m) >= aCap - 1 * DEG) b = m;
      else a = m;
    }
    r = (a + b) / 2;
  } else {
    for (let i = 0; i < 16; i++) {
      const m = (a + b) / 2;
      if (at(alphaOf(m), m).L > W) b = m;
      else a = m;
    }
    r = (a + b) / 2;
  }
  r = Math.round(r * 2) / 2;
  const alpha = alphaOf(r);
  setControls(body, { ...keep, elev: r });
  return { elev: r, alpha: alpha / DEG, v: vUse, clamped };
}

export function describeBody(body: AeroBody): AeroBodyDescription {
  const wings = body.panels.filter((p) => p.kind === 'wing').length;
  return {
    panels: body.panels.length,
    wings,
    fins: body.panels.length - wings,
    strips: body.strips.length,
    flaps: body.strips.filter((s) => s.flap).length,
    mass: body.m * 1000,
    Sw: body.Sw * 1e4,
    ar: body.arW,
    span: body.span * 100,
    length: body.length * 100,
    cgPct: ((body.bounds.x1 - 0) / body.length) * 100,
    loading: (body.m * K.g) / Math.max(body.Sw, 1e-6),
  };
}

export function diagnoseFlight(run: FlightSimulationResult, body: AeroBody): FlightDiagnosis {
  if (!run.landed) {
    return {
      code: 'out_of_bounds',
      shortLabel: '飞出范围',
      message: '飞出了模拟范围，没等到它落地。',
      lessonIds: ['03'],
    };
  }
  const as = body.panels.filter((p) => p.kind === 'wing').reduce((m, p) => Math.max(m, p.as), 0) / DEG;
  if (run.invFrac > 0.5) {
    return {
      code: 'inverted_glide',
      shortLabel: '倒着飞（无效）',
      message:
        '翻过来以后就一直倒着飞。模型里的平板上下对称，倒着也能滑翔，真纸飞机不会这样。这一次的结果别信。',
      lessonIds: ['05', '06'],
    };
  }
  if (run.inverted) {
    return {
      code: 'inverted',
      shortLabel: '翻了过来',
      message:
        '中途翻了过来。速度比配平速度快得多，升力把机头一路抬过了头，翻过来之后怎么落全看运气。',
      lessonIds: ['05', '06'],
    };
  }
  if (run.maxAlpha > 45 && run.oscill >= 2) {
    return {
      code: 'stall_tumble',
      shortLabel: '失速翻滚',
      message: '中途失速翻滚。出手太猛，或者后缘翘得太多，飞机抬头抬过了头。',
      lessonIds: ['02', '06'],
    };
  }
  if (run.minAlpha < -4 && run.maxBank < 30) {
    return {
      code: 'dive',
      shortLabel: '栽头',
      message: '一路栽头。后缘上翘不够，或者出手时压得太低。',
      lessonIds: ['05', '06'],
    };
  }
  if (run.maxBank > 60) {
    return {
      code: 'spiral_bank',
      shortLabel: '侧翻转弯',
      message: '侧翻着转了大弯。左右不对称，或者倾斜出手，飞机拐向一侧就直不回来。',
      lessonIds: ['07', '09'],
    };
  }
  if (run.maxAlpha > as + 3) {
    return {
      code: 'mush_stall',
      shortLabel: '轻微失速',
      message: '滑翔里带着失速。速度太慢，机翼撑不住，掉一段再加速。',
      lessonIds: ['02', '04'],
    };
  }
  if (run.oscill >= 3) {
    return {
      code: 'phugoid',
      shortLabel: '起伏',
      message: '起伏飞行。出手速度比配平速度快，它就一起一伏地飞，这是沉浮振荡。',
      lessonIds: ['05', '06'],
    };
  }
  if (run.glide > 4.5) {
    return {
      code: 'smooth_glide_high',
      shortLabel: '平稳',
      message: '平稳滑翔，滑翔比不错。',
      lessonIds: ['03', '10'],
    };
  }
  return {
    code: 'smooth_glide',
    shortLabel: '平稳',
    message: '平稳滑翔。',
    lessonIds: ['01', '03'],
  };
}
