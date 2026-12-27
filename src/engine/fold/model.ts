import type {
  Affine,
  AffineOps,
  BuiltFold,
  BuiltStep,
  Crease,
  CreaseOptions,
  Face,
  FlatState,
  FlyingPose,
  FoldAnnotation,
  FoldDirection,
  FoldDefinition,
  FoldHelpers,
  FoldModelAPI,
  FoldOp,
  FoldOptions,
  PolygonOps,
  ReverseFoldOptions,
  StepAction,
  StepGuide,
  SwingOptions,
  TurnAxis,
  UnfoldSpec,
  Vec2,
  Vec3,
  Vector2Ops,
} from './types';

export const V: Vector2Ops = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
  mul: (a, k) => [a[0] * k, a[1] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1],
  cross: (a, b) => a[0] * b[1] - a[1] * b[0],
  len: (a) => Math.hypot(a[0], a[1]),
  norm: (a) => {
    const l = Math.hypot(a[0], a[1]);
    return [a[0] / l, a[1] / l];
  },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
  dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  mid: (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
};

// Affine [a,b,c,d,e,f]: x' = a·x + c·y + e,  y' = b·x + d·y + f
export const A: AffineOps = {
  I: [1, 0, 0, 1, 0, 0],
  apply: (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]],
  linear: (m, v) => [m[0] * v[0] + m[2] * v[1], m[1] * v[0] + m[3] * v[1]],
  mul: (m, n) => [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ],
  inv: (m) => {
    const det = m[0] * m[3] - m[1] * m[2];
    const a = m[3] / det;
    const b = -m[1] / det;
    const c = -m[2] / det;
    const d = m[0] / det;
    return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])];
  },
  det: (m) => m[0] * m[3] - m[1] * m[2],
  reflect: (p, q) => {
    const u = V.norm(V.sub(q, p));
    const a = 2 * u[0] * u[0] - 1;
    const b = 2 * u[0] * u[1];
    const d = 2 * u[1] * u[1] - 1;
    return [a, b, b, d, p[0] - (a * p[0] + b * p[1]), p[1] - (b * p[0] + d * p[1])];
  },
  rotate: (deg, c) => {
    const r = (deg * Math.PI) / 180;
    const co = Math.cos(r);
    const s = Math.sin(r);
    return [co, s, -s, co, c[0] - (co * c[0] - s * c[1]), c[1] - (s * c[0] + co * c[1])];
  },
  mirrorX: (cx) => [-1, 0, 0, 1, 2 * cx, 0],
  mirrorY: (cy) => [1, 0, 0, -1, 0, 2 * cy],
};

export const P: PolygonOps = {
  area(poly) {
    let s = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      s += p[0] * q[1] - q[0] * p[1];
    }
    return s / 2;
  },
  centroid(poly) {
    let a = 0;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      const cr = p[0] * q[1] - q[0] * p[1];
      a += cr;
      cx += (p[0] + q[0]) * cr;
      cy += (p[1] + q[1]) * cr;
    }
    if (Math.abs(a) < 1e-12) {
      const s = poly.reduce<Vec2>((acc, p) => V.add(acc, p), [0, 0]);
      return V.mul(s, 1 / poly.length);
    }
    return [cx / (3 * a), cy / (3 * a)];
  },
  clean(poly) {
    const out: Vec2[] = [];
    for (const p of poly) {
      if (!out.length || V.dist(p, out[out.length - 1]!) > 1e-7) out.push(p);
    }
    while (out.length > 1 && V.dist(out[0]!, out[out.length - 1]!) < 1e-7) out.pop();
    if (out.length < 3 || Math.abs(P.area(out)) < 1e-5) return null;
    return out;
  },
  clipHalf(poly, a, b, sign) {
    const u = V.norm(V.sub(b, a));
    const sd = (p: Vec2) => sign * V.cross(u, V.sub(p, a));
    const out: Vec2[] = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      const sp = sd(p);
      const sq = sd(q);
      if (sp >= -1e-9) out.push(p);
      if ((sp > 1e-9 && sq < -1e-9) || (sp < -1e-9 && sq > 1e-9)) {
        out.push(V.lerp(p, q, sp / (sp - sq)));
      }
    }
    return P.clean(out);
  },
  contains(poly, p, tol = 1e-6) {
    const s = Math.sign(P.area(poly));
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i]!;
      const b = poly[(i + 1) % poly.length]!;
      const e = V.sub(b, a);
      const l = V.len(e);
      if ((s * V.cross(e, V.sub(p, a))) / l < -tol) return false;
    }
    return true;
  },
  clipLine(a, u, poly) {
    let t0 = -1e9;
    let t1 = 1e9;
    const s = Math.sign(P.area(poly));
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      const e = V.sub(q, p);
      const l = V.len(e);
      const c0 = (s * V.cross(e, V.sub(a, p))) / l;
      const c1 = (s * V.cross(e, u)) / l;
      if (Math.abs(c1) < 1e-10) {
        if (c0 < -1e-7) return null;
        continue;
      }
      const t = -c0 / c1;
      if (c1 > 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
    }
    return t1 - t0 > 1e-6 ? [t0, t1] : null;
  },
  clipSeg(p, q, poly) {
    const d = V.sub(q, p);
    const L = V.len(d);
    if (L < 1e-9) return null;
    const u = V.mul(d, 1 / L);
    const r = P.clipLine(p, u, poly);
    if (!r) return null;
    const t0 = Math.max(0, r[0]);
    const t1 = Math.min(L, r[1]);
    return t1 - t0 > 1e-6 ? [V.add(p, V.mul(u, t0)), V.add(p, V.mul(u, t1))] : null;
  },
};

let FID = 1;
function makeFace(
  orig: Vec2[],
  M: Affine,
  layer: number,
  hist: number[],
  tags?: Record<string, unknown>,
): Face {
  return {
    id: FID++,
    orig,
    M,
    layer,
    hist,
    tags: tags || {},
    poly: orig.map((p) => A.apply(M, p)),
  };
}

const withM = (f: Face, T: Affine): Face => ({
  ...f,
  M: A.mul(T, f.M),
  poly: f.poly.map((p) => A.apply(T, p)),
});

const xformOp = (op: FoldOp, T: Affine, flipUp: boolean): FoldOp => ({
  ...op,
  a: A.apply(T, op.a),
  b: A.apply(T, op.b),
  n: V.norm(A.linear(T, op.n)),
  upSign: flipUp ? ((op.upSign === 1 ? -1 : 1) as 1 | -1) : op.upSign,
});

export class FoldModel implements FoldModelAPI {
  W: number;
  H: number;
  faces: Face[];
  creases: Crease[];
  ops: FoldOp[];
  names: Record<string, number>;
  step: number;
  annos: FoldAnnotation[];
  actions: StepAction[];
  guides: StepGuide[];

  constructor(W: number, H: number) {
    this.W = W;
    this.H = H;
    this.faces = [
      makeFace(
        [
          [0, 0],
          [W, 0],
          [W, H],
          [0, H],
        ],
        A.I,
        0,
        [],
      ),
    ];
    this.creases = [];
    this.ops = [];
    this.names = {};
    this.step = 0;
    this.annos = [];
    this.actions = [];
    this.guides = [];
  }

  snapshot(): FlatState {
    return {
      W: this.W,
      H: this.H,
      faces: this.faces.map((f) => ({ ...f })),
      creases: this.creases.slice(),
      ops: this.ops.map((o) => ({ ...o })),
      names: { ...this.names },
    };
  }

  bounds(faces: Face[] = this.faces) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const f of faces) {
      for (const p of f.poly) {
        x0 = Math.min(x0, p[0]);
        y0 = Math.min(y0, p[1]);
        x1 = Math.max(x1, p[0]);
        y1 = Math.max(y1, p[1]);
      }
    }
    return { x0, y0, x1, y1 };
  }

  center(): Vec2 {
    const b = this.bounds();
    return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
  }

  pt(ox: number, oy: number): Vec2 {
    const p: Vec2 = [ox, oy];
    for (const f of this.faces) {
      if (P.contains(f.orig, p, 1e-5)) return A.apply(f.M, p);
    }
    throw new Error(`point (${ox},${oy}) is not on the sheet`);
  }

  static oc(f: Face): Vec2 {
    return P.centroid(f.orig);
  }

  private _viewXform(
    T: Affine,
    flip: boolean,
    action: { type: 'rotate'; deg: number; c: Vec2 } | { type: 'turn'; axis: TurnAxis; c: Vec2 },
  ) {
    const pre = this.snapshot();
    this.faces = this.faces.map((f) => ({ ...withM(f, T), layer: flip ? -f.layer : f.layer }));
    this.ops = this.ops.map((o) => xformOp(o, T, flip));
    this._normalize();
    this.actions.push({ ...action, pre, post: this.snapshot() });
  }

  rotate(deg: number) {
    const c = this.center();
    this._viewXform(A.rotate(deg, c), false, { type: 'rotate', deg, c });
  }

  turnOver(axis: TurnAxis = 'v') {
    const c = this.center();
    this._viewXform(axis === 'v' ? A.mirrorX(c[0]) : A.mirrorY(c[1]), true, {
      type: 'turn',
      axis,
      c,
    });
  }

  fold(opts: FoldOptions): FoldOp {
    const { a, b, move, dir = 'valley', only, name } = opts;
    const u = V.norm(V.sub(b, a));
    const s = Math.sign(V.cross(u, V.sub(move, a)));
    if (!s) throw new Error('move point lies on the fold line');
    const R = A.reflect(a, b);
    const opId = this.ops.length;
    const keep: Face[] = [];
    const moving: Face[] = [];
    const movingParts: Vec2[][] = [];
    const touched: Vec2[][] = [];
    let lo = Infinity;
    let hi = -Infinity;
    for (const f of this.faces) {
      lo = Math.min(lo, f.layer);
      hi = Math.max(hi, f.layer);
    }

    for (const f of this.faces) {
      if (only && !only(f, this)) {
        keep.push(f);
        continue;
      }
      const pm = P.clipHalf(f.poly, a, b, s);
      const ps = P.clipHalf(f.poly, a, b, -s);
      if (!pm) {
        keep.push(f);
        if (P.clipLine(a, u, f.poly)) touched.push(f.poly);
        continue;
      }
      touched.push(f.poly);
      const Minv = A.inv(f.M);
      if (ps) {
        keep.push(
          makeFace(
            ps.map((p) => A.apply(Minv, p)),
            f.M,
            f.layer,
            f.hist,
            f.tags,
          ),
        );
        this._recordCrease(f, a, u, dir);
      }
      movingParts.push(pm);
      moving.push(
        makeFace(
          pm.map((p) => A.apply(Minv, p)),
          A.mul(R, f.M),
          f.layer,
          f.hist.concat([opId]),
          f.tags,
        ),
      );
    }
    if (!moving.length) throw new Error(`fold step ${this.step}: nothing moves`);
    const mx = Math.max(...moving.map((f) => f.layer));
    const mn = Math.min(...moving.map((f) => f.layer));
    const cap = opts.under
      ? Math.min(...keep.filter((f) => opts.under!(f, this)).map((f) => f.layer))
      : null;
    const floor = opts.over
      ? Math.max(...keep.filter((f) => opts.over!(f, this)).map((f) => f.layer))
      : null;
    const span = mx - mn + 1;
    for (const f of moving) {
      if (cap !== null) f.layer = cap - 0.9 + 0.8 * ((mx - f.layer) / span);
      else if (floor !== null) f.layer = floor + 0.1 + 0.8 * ((mx - f.layer) / span);
      else f.layer = dir === 'valley' ? hi + 1 + (mx - f.layer) : lo - 1 - (f.layer - mn);
    }
    this.faces = keep.concat(moving);
    this._normalize();

    const nL: Vec2 = [-u[1], u[0]];
    const op: FoldOp = {
      id: opId,
      name,
      a,
      b,
      dir,
      upSign: dir === 'valley' ? 1 : -1,
      n: V.mul(nL, -s),
      step: this.step,
      partial: opts.partial,
      bounded: Boolean(opts.under || opts.over),
    };
    this.ops.push(op);
    if (name) this.names[name] = opId;
    if (opts.anno !== false) {
      this.annos.push(this._foldAnno('fold', a, u, dir, touched, movingParts, opts));
    }
    this.actions.push({ type: 'fold', opId, post: this.snapshot() });
    return op;
  }

  crease(opts: CreaseOptions) {
    const { a, b, move, dir = 'valley', only } = opts;
    const u = V.norm(V.sub(b, a));
    const s = Math.sign(V.cross(u, V.sub(move, a)));
    const touched: Vec2[][] = [];
    const movingParts: Vec2[][] = [];
    for (const f of this.faces) {
      if (only && !only(f, this)) continue;
      const pm = P.clipHalf(f.poly, a, b, s);
      const ps = P.clipHalf(f.poly, a, b, -s);
      if (pm) movingParts.push(pm);
      if (P.clipLine(a, u, f.poly)) touched.push(f.poly);
      if (pm && ps) this._recordCrease(f, a, u, dir);
    }
    const tmp = new FoldModel(this.W, this.H);
    tmp.faces = this.faces.map((f) => ({ ...f }));
    tmp.ops = this.ops.slice();
    tmp.names = {};
    tmp.creases = [];
    tmp.annos = [];
    tmp.actions = [];
    tmp.step = this.step;
    tmp.fold({ ...opts, anno: false, name: undefined });
    const tmpAction = tmp.actions[0];
    if (tmpAction && tmpAction.type === 'fold') {
      this.annos.push(this._foldAnno('crease', a, u, dir, touched, movingParts, opts));
      this.actions.push({
        type: 'crease',
        opId: tmp.ops.length - 1,
        post: tmpAction.post,
        after: this.snapshot(),
      });
    }
  }

  reverseFold(opts: ReverseFoldOptions) {
    const { a, b, move, front, only, name } = opts;
    const u = V.norm(V.sub(b, a));
    const s = Math.sign(V.cross(u, V.sub(move, a)));
    const R = A.reflect(a, b);
    const idF = this.ops.length;
    const idB = idF + 1;
    const inGroup = (f: Face) => !only || only(f, this);
    const F = this.faces.filter((f) => inGroup(f) && front(f, this));
    const B = this.faces.filter((f) => inGroup(f) && !front(f, this));
    const Fmin = Math.min(...F.map((f) => f.layer));
    const Bmax = Math.max(...B.map((f) => f.layer));
    const keep: Face[] = [];
    const movedF: Face[] = [];
    const movedB: Face[] = [];
    const parts: Vec2[][] = [];
    const touched: Vec2[][] = [];
    for (const f of this.faces) {
      if (!inGroup(f)) {
        keep.push(f);
        continue;
      }
      const isF = front(f, this);
      const pm = P.clipHalf(f.poly, a, b, s);
      const ps = P.clipHalf(f.poly, a, b, -s);
      if (P.clipLine(a, u, f.poly)) touched.push(f.poly);
      if (!pm) {
        keep.push(f);
        continue;
      }
      const Minv = A.inv(f.M);
      if (ps) {
        keep.push(
          makeFace(
            ps.map((p) => A.apply(Minv, p)),
            f.M,
            f.layer,
            f.hist,
            f.tags,
          ),
        );
        this._recordCrease(f, a, u, isF ? 'mountain' : 'valley');
      }
      parts.push(pm);
      const nf = makeFace(
        pm.map((p) => A.apply(Minv, p)),
        A.mul(R, f.M),
        f.layer,
        f.hist.concat([isF ? idF : idB]),
        f.tags,
      );
      (isF ? movedF : movedB).push(nf);
    }
    const place = (arr: Face[], base: number, sign: number) => {
      if (!arr.length) return;
      const mx = Math.max(...arr.map((f) => f.layer));
      const mn = Math.min(...arr.map((f) => f.layer));
      const d = 0.2 / (mx - mn + 1);
      for (const f of arr) {
        f.layer = sign < 0 ? base - 0.3 - (f.layer - mn) * d : base + 0.3 + (mx - f.layer) * d;
      }
    };
    place(movedF, Fmin, -1);
    place(movedB, Bmax, +1);
    this.faces = keep.concat(movedF, movedB);
    this._normalize();
    const n = V.mul([-u[1], u[0]], -s);
    this.ops.push({
      id: idF,
      name: name ? `${name}F` : undefined,
      a,
      b,
      dir: 'mountain',
      upSign: -1,
      n,
      step: this.step,
    });
    this.ops.push({
      id: idB,
      name: name ? `${name}B` : undefined,
      a,
      b,
      dir: 'valley',
      upSign: 1,
      n,
      step: this.step,
    });
    if (opts.anno !== false) {
      this.annos.push({
        ...this._foldAnno('fold', a, u, 'mountain', touched, parts, opts),
        kind: 'reverse',
      });
    }
    this.actions.push({ type: 'fold', opIds: [idF, idB], post: this.snapshot() });
  }

  swing(opts: SwingOptions) {
    const { only, hinge, to, probe } = opts;
    const pre = this.snapshot();
    const d0 = V.norm(V.sub(hinge[1], hinge[0]));
    const d1 = V.norm(V.sub(to[1], to[0]));
    const cands: Affine[] = [];
    for (const refl of [false, true]) {
      const m0: Affine = refl
        ? [
            d0[0] * d0[0] - d0[1] * d0[1],
            2 * d0[0] * d0[1],
            2 * d0[0] * d0[1],
            d0[1] * d0[1] - d0[0] * d0[0],
            0,
            0,
          ]
        : A.I;
      const c = d0[0] * d1[0] + d0[1] * d1[1];
      const sn = d0[0] * d1[1] - d0[1] * d1[0];
      const rot: Affine = [c, sn, -sn, c, 0, 0];
      let T = A.mul(rot, m0);
      const p = A.apply(T, hinge[0]);
      T = [T[0], T[1], T[2], T[3], T[4] + to[0][0] - p[0], T[5] + to[0][1] - p[1]];
      cands.push(T);
    }
    const T = cands.sort(
      (x, y) => V.dist(A.apply(x, probe.orig), probe.near) - V.dist(A.apply(y, probe.orig), probe.near),
    )[0]!;
    const top = Math.max(...this.faces.map((f) => f.layer)) + 1;
    const moved: { before: Vec2[]; after: Vec2[] }[] = [];
    this.faces = this.faces.map((f) => {
      if (!only(f, this)) return f;
      const nf: Face = {
        ...f,
        M: T,
        poly: f.orig.map((p) => A.apply(T, p)),
        layer: top + f.layer * 0.001,
      };
      moved.push({ before: f.poly, after: nf.poly });
      return nf;
    });
    if (!moved.length) throw new Error(`swing step ${this.step}: nothing selected`);
    this._normalize();
    const cen = (k: 'before' | 'after'): Vec2 => {
      const cs = moved.map((x) => P.centroid(x[k]));
      return V.mul(
        cs.reduce<Vec2>((acc, p) => V.add(acc, p), [0, 0]),
        1 / cs.length,
      );
    };
    if (opts.anno !== false) {
      this.annos.push({
        kind: 'swing',
        dir: 'valley',
        line: null,
        from: opts.arrowFrom || cen('before'),
        to: opts.arrowTo || cen('after'),
      });
    }
    this.actions.push({ type: 'morph', pre, post: this.snapshot() });
  }

  custom(frame: (k: number) => FlyingPose) {
    this.actions.push({ type: 'custom', frame });
  }

  mark(guide: StepGuide) {
    this.guides.push(guide);
  }

  private _recordCrease(f: Face, a: Vec2, u: Vec2, dir: FoldDirection) {
    const r = P.clipLine(a, u, f.poly);
    if (!r) return;
    const Minv = A.inv(f.M);
    const p = A.apply(Minv, V.add(a, V.mul(u, r[0])));
    const q = A.apply(Minv, V.add(a, V.mul(u, r[1])));
    if (V.dist(p, q) < 0.3) return;
    const frontUp = A.det(f.M) > 0;
    const mv: 'V' | 'M' = (dir === 'valley') === frontUp ? 'V' : 'M';
    for (const c of this.creases) {
      const d = V.norm(V.sub(c.q, c.p));
      const off1 = Math.abs(V.cross(d, V.sub(p, c.p)));
      const off2 = Math.abs(V.cross(d, V.sub(q, c.p)));
      if (off1 < 0.05 && off2 < 0.05) {
        const t = (x: Vec2) => V.dot(V.sub(x, c.p), d);
        const L = V.dist(c.p, c.q);
        const a0 = Math.min(t(p), t(q));
        const a1 = Math.max(t(p), t(q));
        if (a1 > 0.1 && a0 < L - 0.1) {
          if (a0 < 0) c.p = V.add(c.p, V.mul(d, a0));
          if (a1 > L) c.q = V.add(c.p, V.mul(d, a1 - Math.min(a0, 0)));
          c.mv = mv;
          if (!c.steps.includes(this.step)) c.steps.push(this.step);
          return;
        }
      }
    }
    this.creases.push({ p, q, mv, steps: [this.step] });
  }

  private _foldAnno(
    kind: 'fold' | 'crease',
    a: Vec2,
    u: Vec2,
    dir: FoldDirection,
    touched: Vec2[][],
    movingParts: Vec2[][],
    opts: { arrowFrom?: Vec2; arrowTo?: Vec2; extend?: number; arrow?: boolean },
  ): FoldAnnotation {
    let t0 = Infinity;
    let t1 = -Infinity;
    for (const poly of touched) {
      const r = P.clipLine(a, u, poly);
      if (r) {
        t0 = Math.min(t0, r[0]);
        t1 = Math.max(t1, r[1]);
      }
    }
    const line: [Vec2, Vec2] = [V.add(a, V.mul(u, t0)), V.add(a, V.mul(u, t1))];
    let from = opts.arrowFrom;
    if (!from) {
      let best = -1;
      const pts: [Vec2, number][] = [];
      for (const poly of movingParts) {
        for (const p of poly) {
          const d = Math.abs(V.cross(u, V.sub(p, a)));
          if (d > best + 1e-6) best = d;
          pts.push([p, d]);
        }
      }
      const far = pts.filter(([, d]) => d > best * 0.985).map(([p]) => p);
      let sx = 0;
      let sy = 0;
      for (const p of far) {
        sx += p[0];
        sy += p[1];
      }
      from = [sx / far.length, sy / far.length];
    }
    const R = A.reflect(a, V.add(a, u));
    const to = opts.arrowTo || A.apply(R, from);
    return { kind, dir, line, from, to, extend: opts.extend, arrow: opts.arrow !== false };
  }

  private _normalize() {
    const vals = [...new Set(this.faces.map((f) => f.layer))].sort((x, y) => x - y);
    const rank = new Map(vals.map((v, i) => [v, i]));
    for (const f of this.faces) f.layer = rank.get(f.layer)!;
  }
}

export function lineAt(p: Vec2, deg: number, len = 100): [Vec2, Vec2] {
  const r = (deg * Math.PI) / 180;
  return [p, [p[0] - Math.sin(r) * len, p[1] + Math.cos(r) * len]];
}

export function bisector(p: Vec2, q1: Vec2, q2: Vec2): [Vec2, Vec2] {
  const d = V.add(V.norm(V.sub(q1, p)), V.norm(V.sub(q2, p)));
  return [p, V.add(p, d)];
}

export function perpBisector(x: Vec2, y: Vec2): [Vec2, Vec2] {
  const m = V.mid(x, y);
  const d = V.sub(y, x);
  return [m, V.add(m, [-d[1], d[0]])];
}

export function intersect(p: Vec2, q: Vec2, a: Vec2, b: Vec2): Vec2 {
  const r = V.sub(q, p);
  const s = V.sub(b, a);
  const den = V.cross(r, s);
  const t = V.cross(V.sub(a, p), s) / den;
  return V.add(p, V.mul(r, t));
}

export const H: FoldHelpers = {
  V,
  A,
  P,
  lineAt,
  bisector,
  perpBisector,
  intersect,
  oc: FoldModel.oc,
};

export function buildFold<TDef extends FoldDefinition>(def: TDef): BuiltFold<TDef> {
  FID = 1;
  const m = new FoldModel(def.W, def.H);
  const steps: BuiltStep[] = [];
  def.steps.forEach((st, i) => {
    m.step = i + 1;
    m.annos = [];
    m.actions = [];
    m.guides = [];
    for (const [kind, arg] of st.view || []) {
      if (kind === 'rotate') m.rotate(arg);
      else m.turnOver(arg);
    }
    const viewActions = m.actions.slice();
    m.actions = [];
    const pre = m.snapshot();
    if (st.do) st.do(m, H);
    steps.push({
      n: i + 1,
      text: st.text,
      note: st.note,
      badges: st.badges || [],
      zoom: st.zoom,
      figure: st.figure,
      view: st.view || [],
      pre,
      annos: m.annos.slice(),
      guides: m.guides.slice(),
      actions: viewActions.concat(m.actions),
      post: m.snapshot(),
    });
  });
  const final = m.snapshot();
  return { def, steps, final };
}

export function rotAxis(v: Vec3, o: Vec3, k: Vec3, th: number): Vec3 {
  const c = Math.cos(th);
  const s = Math.sin(th);
  const x = v[0] - o[0];
  const y = v[1] - o[1];
  const z = v[2] - o[2];
  const kx = k[0];
  const ky = k[1];
  const kz = k[2];
  const dot = kx * x + ky * y + kz * z;
  const cx = ky * z - kz * y;
  const cy = kz * x - kx * z;
  const cz = kx * y - ky * x;
  return [
    o[0] + x * c + cx * s + kx * dot * (1 - c),
    o[1] + y * c + cy * s + ky * dot * (1 - c),
    o[2] + z * c + cz * s + kz * dot * (1 - c),
  ];
}

export function pose3D(snap: FlatState, unfolds: UnfoldSpec[] = [], dz = 0.35): FlyingPose {
  const faces: FlyingPose = snap.faces.map((f) => ({
    f,
    v: f.orig.map((p): Vec3 => {
      const q = A.apply(f.M, p);
      return [q[0], -q[1], f.layer * dz];
    }),
  }));
  const list = unfolds
    .map((u) => ({
      ...u,
      id: typeof u.op === 'number' ? u.op : snap.names[u.op],
    }))
    .filter((u): u is UnfoldSpec & { id: number } => u.id !== undefined && Boolean(u.deg))
    .sort((x, y) => y.id - x.id);

  for (const u of list) {
    const op = snap.ops[u.id]!;
    const moved = faces.filter((x) => x.f.hist.includes(u.id));
    const still = faces.filter((x) => !x.f.hist.includes(u.id));
    const zOf = (arr: FlyingPose) => arr.flatMap((x) => x.v.map((p) => p[2]));
    const usesBoundedLayers =
      op.bounded || moved.some((x) => x.f.hist.some((hid) => snap.ops[hid]?.bounded));
    let za: number;
    if (usesBoundedLayers) {
      const movedLayers = moved.map((x) => x.f.layer * dz);
      const stillLayers = still.length ? still.map((x) => x.f.layer * dz) : [0];
      const movedMin = Math.min(...movedLayers);
      const movedMax = Math.max(...movedLayers);
      const stillBelow = stillLayers.filter((z) => z < movedMin + 1e-6);
      const stillAbove = stillLayers.filter((z) => z > movedMax - 1e-6);
      za =
        op.upSign > 0
          ? (movedMin + (stillBelow.length ? Math.max(...stillBelow) : Math.max(...stillLayers))) / 2
          : (movedMax + (stillAbove.length ? Math.min(...stillAbove) : Math.min(...stillLayers))) / 2;
    } else {
      za =
        op.upSign > 0
          ? (Math.min(...zOf(moved)) + Math.max(...(still.length ? zOf(still) : [0]))) / 2
          : (Math.max(...zOf(moved)) + Math.min(...(still.length ? zOf(still) : [0]))) / 2;
    }
    const o: Vec3 = [op.a[0], -op.a[1], za];
    const d = V.norm([op.b[0] - op.a[0], -(op.b[1] - op.a[1])]);
    const k: Vec3 = [d[0], d[1], 0];
    const n: Vec2 = [op.n[0], -op.n[1]];
    const cz = k[0] * n[1] - k[1] * n[0];
    const th = ((u.deg * Math.PI) / 180) * op.upSign * Math.sign(cz);
    const tm = u.sym ? th / 2 : th;
    for (const x of moved) x.v = x.v.map((p) => rotAxis(p, o, k, tm));
    if (u.sym) {
      for (const x of still) x.v = x.v.map((p) => rotAxis(p, o, k, -th / 2));
    }
  }
  return faces;
}

export function flyingPose(built: BuiltFold, k = 1): FlyingPose {
  if (built.def.shape) return built.def.shape(built, k);
  return pose3D(
    built.final,
    (built.def.pose || []).map((u) => {
      const id = typeof u.op === 'number' ? u.op : built.final.names[u.op];
      const partial = id !== undefined ? built.final.ops[id]?.partial : undefined;
      const startDeg = partial !== undefined ? 180 - partial : 0;
      return { ...u, deg: startDeg + (u.deg - startDeg) * k };
    }),
  );
}
