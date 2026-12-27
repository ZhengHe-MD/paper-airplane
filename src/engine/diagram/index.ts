import { A, P, V } from '@/engine/fold';
import type { BuiltStep, FlatState, FlyingPose, FoldAnnotation, StepGuide, Vec2, Vec3 } from '@/engine/fold';

const f2 = (n: number): string => (Math.round(n * 100) / 100).toString();
const pts = (poly: Vec2[]): string => poly.map((p) => `${f2(p[0])},${f2(p[1])}`).join(' ');

function bbox(points: { 0: number; 1: number }[]) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of points) {
    x0 = Math.min(x0, p[0]);
    y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]);
    y1 = Math.max(y1, p[1]);
  }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}

function arc(from: Vec2, to: Vec2, away: Vec2, bend = 0.32): Vec2 {
  const m = V.mid(from, to);
  const d = V.sub(to, from);
  const L = V.len(d);
  let n = V.norm([-d[1], d[0]]);
  if (V.dot(n, V.sub(m, away)) < 0) n = V.mul(n, -1);
  return V.add(m, V.mul(n, Math.max(L * bend, 6)));
}

function head(tip: Vec2, dirFrom: Vec2, size: number, cls: string): string {
  const d = V.norm(V.sub(tip, dirFrom));
  const n: Vec2 = [-d[1], d[0]];
  const base = V.sub(tip, V.mul(d, size));
  const l = V.add(base, V.mul(n, size * 0.45));
  const r = V.add(base, V.mul(n, -size * 0.45));
  return `<polygon class="${cls}" points="${pts([tip, l, r])}"/>`;
}

function renderGuide(g: StepGuide, u: number): string {
  if (g.type === 'dot') {
    return `<circle class="gd" cx="${f2(g.p[0])}" cy="${f2(g.p[1])}" r="${f2(3 * u)}"/>`;
  }
  if (g.type === 'dim') {
    const d = V.norm(V.sub(g.q, g.p));
    const n: Vec2 = [-d[1], d[0]];
    const off = V.mul(n, (g.off ?? 10) * u);
    const p = V.add(g.p, off);
    const q = V.add(g.q, off);
    const t = 3 * u;
    let s = `<g class="gm" stroke-width="${f2(0.9 * u)}">`;
    s += `<line x1="${f2(p[0])}" y1="${f2(p[1])}" x2="${f2(q[0])}" y2="${f2(q[1])}"/>`;
    for (const e of [p, q]) {
      const a = V.add(e, V.mul(n, t));
      const b = V.sub(e, V.mul(n, t));
      s += `<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}"/>`;
    }
    s += `</g>`;
    const m = V.add(V.mid(p, q), V.mul(n, (g.textOff ?? 7) * u));
    s += `<text class="gt" x="${f2(m[0])}" y="${f2(m[1])}" font-size="${f2(9.5 * u)}" text-anchor="middle" dominant-baseline="middle">${g.text}</text>`;
    return s;
  }
  if (g.type === 'label') {
    return `<text class="gt" x="${f2(g.p[0])}" y="${f2(g.p[1])}" font-size="${f2(9.5 * u)}" text-anchor="${g.anchor || 'middle'}" dominant-baseline="middle">${g.text}</text>`;
  }
  return '';
}

export interface RenderStepOptions {
  snap?: FlatState;
  annos?: FoldAnnotation[];
  guides?: StepGuide[];
  zoom?: number;
}

export function renderStep(step: BuiltStep, opt: RenderStepOptions = {}): string {
  const snap = opt.snap || step.pre;
  const annos = opt.annos || step.annos || [];
  const guides = opt.guides || step.guides || [];
  const faces = snap.faces.slice().sort((a, b) => a.layer - b.layer || a.id - b.id);

  const all = faces.flatMap((f) => f.poly);
  const mb = bbox(all);
  const center: Vec2 = [(mb.x0 + mb.x1) / 2, (mb.y0 + mb.y1) / 2];
  const arcs = annos.map((an) => ({ an, c: arc(an.from, an.to, center) }));
  const extra: Vec2[] = [];
  for (const { an, c } of arcs) {
    if (an.line) extra.push(an.line[0], an.line[1]);
    extra.push(an.from, an.to, V.lerp(V.mid(an.from, an.to), c, 0.5));
  }
  for (const g of guides) {
    if ('p' in g && g.p) extra.push(g.p);
    if ('q' in g && g.q) extra.push(g.q);
  }
  let b = bbox(all.concat(extra));
  const zoom = opt.zoom ?? step.zoom;
  if (zoom) {
    const ab = bbox(extra.length ? extra : all);
    const side = Math.max(Math.max(b.w, b.h) / zoom, ab.w * 1.25, ab.h * 1.25);
    const cx = (ab.x0 + ab.x1) / 2;
    const cy = (ab.y0 + ab.y1) / 2;
    b = { x0: cx - side / 2, y0: cy - side / 2, x1: cx + side / 2, y1: cy + side / 2, w: side, h: side };
  }
  const size = Math.max(b.w, b.h);
  const u = size / 230;
  const pad = 16 * u;
  const vb = [b.x0 - pad, b.y0 - pad, b.w + 2 * pad, b.h + 2 * pad];

  let s = `<svg class="dg" viewBox="${vb.map(f2).join(' ')}" xmlns="http://www.w3.org/2000/svg" role="img">`;
  s += `<g stroke-linejoin="round" stroke-linecap="round">`;
  for (const f of faces) {
    const front = A.det(f.M) > 0;
    s += `<polygon class="${front ? 'pf' : 'pb'}" points="${pts(f.poly)}" stroke-width="${f2(1.1 * u)}"/>`;
    for (const c of snap.creases) {
      const seg = P.clipSeg(c.p, c.q, f.orig);
      if (!seg) continue;
      const a = A.apply(f.M, seg[0]);
      const bb = A.apply(f.M, seg[1]);
      s += `<line class="cr" x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(bb[0])}" y2="${f2(bb[1])}" stroke-width="${f2(0.7 * u)}"/>`;
    }
    s += `<polygon class="po" points="${pts(f.poly)}" stroke-width="${f2(1.1 * u)}"/>`;
  }
  s += `</g>`;

  for (const { an } of arcs) {
    if (!an.line) continue;
    const d = V.norm(V.sub(an.line[1], an.line[0]));
    const ext = (an.extend ?? 7) * u;
    const p = V.sub(an.line[0], V.mul(d, ext));
    const q = V.add(an.line[1], V.mul(d, ext));
    const dash =
      an.dir === 'valley'
        ? `${f2(5 * u)} ${f2(3.2 * u)}`
        : `${f2(7 * u)} ${f2(2.4 * u)} ${f2(1.2 * u)} ${f2(2.4 * u)} ${f2(1.2 * u)} ${f2(2.4 * u)}`;
    s += `<line class="${an.dir === 'valley' ? 'fv' : 'fm'}" x1="${f2(p[0])}" y1="${f2(p[1])}" x2="${f2(q[0])}" y2="${f2(q[1])}" stroke-width="${f2(1.6 * u)}" stroke-dasharray="${dash}"/>`;
  }
  for (const { an, c } of arcs) {
    if (an.arrow === false) continue;
    const hs = 7 * u;
    if (an.kind === 'reverse' && an.line) {
      const m = V.mid(an.line[0], an.line[1]);
      const d = V.norm(V.sub(an.line[1], an.line[0]));
      let n: Vec2 = [-d[1], d[0]];
      if (V.dot(n, V.sub(an.from, m)) < 0) n = V.mul(n, -1);
      const p0 = V.add(m, V.mul(n, 26 * u));
      const p1 = V.add(m, V.mul(n, 5 * u));
      s += `<path class="ar" d="M${f2(p0[0])},${f2(p0[1])} L${f2(p1[0])},${f2(p1[1])}" stroke-width="${f2(1.6 * u)}"/>`;
      s += head(p1, p0, hs * 1.2, 'ahh');
      continue;
    }
    const tip = V.sub(an.to, V.mul(V.norm(V.sub(an.to, c)), 1.5 * u));
    const dash = an.kind === 'swing' ? ` stroke-dasharray="${f2(3 * u)} ${f2(2.5 * u)}"` : '';
    s += `<path class="ar" d="M${f2(an.from[0])},${f2(an.from[1])} Q${f2(c[0])},${f2(c[1])} ${f2(tip[0])},${f2(tip[1])}" stroke-width="${f2(1.4 * u)}"${dash}/>`;
    s += head(tip, c, hs, an.dir === 'mountain' ? 'ahh' : 'ah');
    if (an.kind === 'crease') s += head(an.from, c, hs * 0.9, 'ahh');
    else s += `<circle class="ad" cx="${f2(an.from[0])}" cy="${f2(an.from[1])}" r="${f2(1.8 * u)}"/>`;
  }
  for (const g of guides) s += renderGuide(g, u);
  s += `</svg>`;
  return s;
}

export interface RenderPoseOptions {
  yaw?: number;
  pitch?: number;
  cls?: string;
  stroke?: number;
}

export function renderPose(faces3d: FlyingPose, opt: RenderPoseOptions = {}): string {
  const yaw = ((opt.yaw ?? -38) * Math.PI) / 180;
  const pitch = ((opt.pitch ?? 28) * Math.PI) / 180;
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const proj = (p: Vec3): Vec3 => {
    const x1 = p[0] * cy + p[2] * sy;
    const z1 = -p[0] * sy + p[2] * cy;
    const y2 = p[1] * cp - z1 * sp;
    const z2 = p[1] * sp + z1 * cp;
    return [x1, -y2, z2];
  };
  const light = (() => {
    const l: Vec3 = [0.3, 0.8, 0.5];
    const k = Math.hypot(...l);
    return l.map((x) => x / k) as Vec3;
  })();

  const polys = faces3d.map(({ v }) => {
    const q = v.map(proj);
    let ax = 0;
    let ay = 0;
    let az = 0;
    for (let i = 1; i + 1 < q.length; i++) {
      const a = q[0]!;
      const b = q[i]!;
      const c = q[i + 1]!;
      const ux = b[0] - a[0];
      const uy = b[1] - a[1];
      const uz = b[2] - a[2];
      const wx = c[0] - a[0];
      const wy = c[1] - a[1];
      const wz = c[2] - a[2];
      ax += uy * wz - uz * wy;
      ay += uz * wx - ux * wz;
      az += ux * wy - uy * wx;
    }
    const al = Math.hypot(ax, ay, az) || 1;
    let pn: Vec3 = [ax / al, ay / al, az / al];
    if (pn[2] < 0) pn = [-pn[0], -pn[1], -pn[2]];
    const pd = pn[0] * q[0]![0] + pn[1] * q[0]![1] + pn[2] * q[0]![2];

    let nx = 0;
    let ny = 0;
    let nz = 0;
    for (let i = 1; i + 1 < v.length; i++) {
      const a = v[0]!;
      const b = v[i]!;
      const c = v[i + 1]!;
      const ux = b[0] - a[0];
      const uy = b[1] - a[1];
      const uz = b[2] - a[2];
      const wx = c[0] - a[0];
      const wy = c[1] - a[1];
      const wz = c[2] - a[2];
      nx += uy * wz - uz * wy;
      ny += uz * wx - ux * wz;
      nz += ux * wy - uy * wx;
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lam = Math.abs((nx * light[0] + ny * light[1] + nz * light[2]) / nl);
    const area2 = P.area(q.map((p): Vec2 => [p[0], p[1]]));
    const front = area2 > 0;
    const depth = q.reduce((s, p) => s + p[2], 0) / q.length;
    return { q, front, lam, depth, pn, pd };
  });

  type PolyItem = (typeof polys)[number];
  const panels: { pn: Vec3; pd: number; depth: number; items: PolyItem[] }[] = [];
  for (const p of polys) {
    const hit = panels.find(
      (g) =>
        g.pn[0] * p.pn[0] + g.pn[1] * p.pn[1] + g.pn[2] * p.pn[2] > 0.995 &&
        Math.abs(g.pd - p.pd) < 3,
    );
    if (hit) hit.items.push(p);
    else panels.push({ pn: p.pn, pd: p.pd, depth: 0, items: [p] });
  }
  for (const g of panels) {
    g.items.sort((a, b) => a.pd - b.pd);
    const zs = g.items.flatMap((p) => p.q.map((x) => x[2]));
    g.depth = zs.reduce((s, z) => s + z, 0) / zs.length;
  }
  panels.sort((a, b) => a.depth - b.depth);
  polys.length = 0;
  for (const g of panels) polys.push(...g.items);

  const b = bbox(polys.flatMap((p) => p.q));
  const pad = Math.max(b.w, b.h) * 0.06;
  const u = Math.max(b.w, b.h) / 230;
  let s = `<svg class="${opt.cls || 'pose'}" viewBox="${f2(b.x0 - pad)} ${f2(b.y0 - pad)} ${f2(b.w + 2 * pad)} ${f2(b.h + 2 * pad)}" xmlns="http://www.w3.org/2000/svg" role="img">`;
  s += `<g stroke-linejoin="round">`;
  for (const p of polys) {
    const P2 = pts(p.q.map((x): Vec2 => [x[0], x[1]]));
    s += `<polygon class="${p.front ? 'pf' : 'pb'}" points="${P2}" stroke-width="${f2((opt.stroke ?? 1) * u)}"/>`;
    s += `<polygon class="sh" points="${P2}" fill-opacity="${f2(0.26 * (1 - p.lam))}"/>`;
  }
  s += `</g></svg>`;
  return s;
}
