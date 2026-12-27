import * as THREE from 'three';
import { pose3D, type FlatState, type FlyingPose, type StepAction, type UnfoldSpec } from '@/engine/fold';

export interface SheetColors {
  front: string;
  back: string;
  edge: string;
}

export interface Viewer3DOptions {
  playbackSpeed?: number;
  planeView?: { az: number; el: number };
  onActionChange?: (action: StepAction | null) => void;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const reduceMotion = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

interface MeshItem {
  geo: THREE.BufferGeometry;
  lgeo: THREE.BufferGeometry;
  front: THREE.Mesh;
  back: THREE.Mesh;
  line: THREE.LineLoop;
  n: number;
}

export class Viewer3D {
  el: HTMLElement;
  colors: SheetColors;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  group: THREE.Group;
  mats: {
    front: THREE.MeshLambertMaterial;
    back: THREE.MeshLambertMaterial;
    edge: THREE.LineBasicMaterial;
  };
  items: MeshItem[] = [];
  cam = { az: 0, el: -24, r: 700, tx: 0, ty: 0, tz: 0 };
  planeView: { az: number; el: number };
  playbackSpeed: number;
  onActionChange?: (action: StepAction | null) => void;
  userMoved = false;
  token = 0;
  aspect = 1;
  rest: { faces: FlyingPose; mode: 'flat' | 'plane' } | null = null;
  private _ro: ResizeObserver;

  constructor(el: HTMLElement, colors: SheetColors, opts: Viewer3DOptions = {}) {
    this.el = el;
    this.colors = colors;
    this.planeView = opts.planeView || { az: -50, el: 30 };
    this.playbackSpeed = opts.playbackSpeed ?? 1;
    this.onActionChange = opts.onActionChange;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(28, 1, 5, 6000);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8f99aa, 0.58));
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.16));
    const sun = new THREE.DirectionalLight(0xffffff, 0.34);
    sun.position.set(-200, 420, 520);
    this.scene.add(sun);

    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.mats = this._materials(colors);
    this._bindControls();
    this._ro = new ResizeObserver(() => this._resize());
    this._ro.observe(el);
    this._resize();
  }

  setPlaybackSpeed(speed: number) {
    this.playbackSpeed = Math.max(0.25, Math.min(4, speed));
  }

  private _materials(c: SheetColors) {
    const base = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 };
    return {
      front: new THREE.MeshLambertMaterial({ ...base, color: c.front, side: THREE.FrontSide }),
      back: new THREE.MeshLambertMaterial({ ...base, color: c.back, side: THREE.BackSide }),
      edge: new THREE.LineBasicMaterial({ color: c.edge, transparent: true, opacity: 0.85 }),
    };
  }

  setColors(c: SheetColors) {
    this.colors = c;
    this.mats.front.color.set(c.front);
    this.mats.back.color.set(c.back);
    this.mats.edge.color.set(c.edge);
    this.render();
  }

  private _build(faces3d: FlyingPose) {
    for (const it of this.items) {
      it.geo.dispose();
      it.lgeo.dispose();
      this.group.remove(it.front, it.back, it.line);
    }
    this.items = faces3d.map(({ v }) => {
      const n = v.length;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const idx: number[] = [];
      for (let i = 1; i + 1 < n; i++) idx.push(0, i + 1, i);
      geo.setIndex(idx);
      const lgeo = new THREE.BufferGeometry();
      lgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const front = new THREE.Mesh(geo, this.mats.front);
      const back = new THREE.Mesh(geo, this.mats.back);
      const line = new THREE.LineLoop(lgeo, this.mats.edge);
      this.group.add(front, back, line);
      return { geo, lgeo, front, back, line, n };
    });
  }

  private _update(faces3d: FlyingPose) {
    if (
      faces3d.length !== this.items.length ||
      faces3d.some((x, i) => x.v.length !== this.items[i]!.n)
    ) {
      this._build(faces3d);
    }
    faces3d.forEach(({ v }, i) => {
      const it = this.items[i]!;
      const posAttr = it.geo.attributes.position as THREE.BufferAttribute;
      const lineAttr = it.lgeo.attributes.position as THREE.BufferAttribute;
      const a = posAttr.array as Float32Array;
      const b = lineAttr.array as Float32Array;
      v.forEach((p, j) => {
        a.set(p, j * 3);
        b.set(p, j * 3);
      });
      posAttr.needsUpdate = true;
      lineAttr.needsUpdate = true;
      it.geo.computeVertexNormals();
      it.geo.computeBoundingSphere();
    });
  }

  private _bounds(faces3d: FlyingPose) {
    let x0 = Infinity;
    let y0 = Infinity;
    let z0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    let z1 = -Infinity;
    for (const { v } of faces3d) {
      for (const p of v) {
        x0 = Math.min(x0, p[0]);
        x1 = Math.max(x1, p[0]);
        y0 = Math.min(y0, p[1]);
        y1 = Math.max(y1, p[1]);
        z0 = Math.min(z0, p[2]);
        z1 = Math.max(z1, p[2]);
      }
    }
    return {
      c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] as const,
      r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2,
    };
  }

  private _frame(faces3d: FlyingPose, mode: 'flat' | 'plane') {
    const b = this._bounds(faces3d);
    const half = (this.camera.fov * Math.PI) / 360;
    const hHalf = Math.atan(Math.tan(half) * (this.aspect || 1));
    const fit = (b.r / Math.sin(Math.min(half, hHalf))) * (mode === 'plane' ? 0.92 : 0.98);
    const pv = this.planeView;
    const tgt = mode === 'plane' ? { az: pv.az, el: pv.el, r: fit } : { az: 0, el: -24, r: fit };
    return { ...tgt, tx: b.c[0], ty: b.c[1], tz: b.c[2] };
  }

  private _applyCam() {
    const c = this.cam;
    const az = (c.az * Math.PI) / 180;
    const el = (c.el * Math.PI) / 180;
    this.camera.position.set(
      c.tx + c.r * Math.sin(az) * Math.cos(el),
      c.ty + c.r * Math.sin(el),
      c.tz + c.r * Math.cos(az) * Math.cos(el),
    );
    this.camera.lookAt(new THREE.Vector3(c.tx, c.ty, c.tz));
  }

  private _resize() {
    const w = this.el.clientWidth || 300;
    const h = this.el.clientHeight || 300;
    this.aspect = w / h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.rest && !this.userMoved) {
      Object.assign(this.cam, this._frame(this.rest.faces, this.rest.mode));
    }
    this.render();
  }

  render() {
    this._applyCam();
    this.renderer.render(this.scene, this.camera);
  }

  private _bindControls() {
    const el = this.renderer.domElement;
    el.style.touchAction = 'none';
    const ptrs = new Map<number, [number, number]>();
    let pinch = 0;
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    });
    el.addEventListener('pointermove', (e) => {
      if (!ptrs.has(e.pointerId)) return;
      const prev = ptrs.get(e.pointerId)!;
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 1) {
        this.cam.az -= (e.clientX - prev[0]) * 0.45;
        this.cam.el = Math.max(-85, Math.min(85, this.cam.el + (e.clientY - prev[1]) * 0.35));
      } else if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()] as [[number, number], [number, number]];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) this.cam.r = Math.max(80, Math.min(4000, this.cam.r * (pinch / d)));
        pinch = d;
      }
      this.userMoved = true;
      this.render();
    });
    const up = (e: PointerEvent) => {
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch = 0;
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.cam.r = Math.max(80, Math.min(4000, this.cam.r * Math.exp(e.deltaY * 0.0012)));
        this.userMoved = true;
        this.render();
      },
      { passive: false },
    );
  }

  private _tween(ms: number, fn: (eased: number, raw: number) => void): Promise<boolean> {
    const my = ++this.token;
    const scaledMs = reduceMotion() ? Math.min(ms, 1) : ms / this.playbackSpeed;
    return new Promise((res) => {
      const t0 = performance.now();
      const tick = (now: number) => {
        if (my !== this.token) return res(false);
        const t = Math.min(1, (now - t0) / Math.max(scaledMs, 1));
        fn(ease(t), t);
        this.render();
        if (t < 1) requestAnimationFrame(tick);
        else res(true);
      };
      requestAnimationFrame(tick);
    });
  }

  stop() {
    this.token++;
    this.rest = null;
  }

  private _moveCam(to: typeof this.cam, ms = 700) {
    const from = { ...this.cam };
    const target = this.userMoved ? { ...to, az: from.az, el: from.el } : to;
    const keys = Object.keys(target) as (keyof typeof this.cam)[];
    return this._tween(ms, (k) => {
      for (const key of keys) this.cam[key] = lerp(from[key], target[key], k);
    });
  }

  show(
    snap: FlatState,
    { mode = 'flat', unfolds = [], snapCam = false }: { mode?: 'flat' | 'plane'; unfolds?: UnfoldSpec[]; snapCam?: boolean } = {},
  ) {
    this.stop();
    this.group.rotation.set(0, 0, 0);
    this.group.position.set(0, 0, 0);
    const f3 = pose3D(snap, unfolds);
    this._update(f3);
    const tgt = this._frame(f3, mode);
    if (snapCam) {
      Object.assign(this.cam, tgt);
      this.render();
      return Promise.resolve(true);
    }
    return this._moveCam(tgt, 500);
  }

  async play(actions: StepAction[]): Promise<boolean> {
    for (const act of actions) {
      this.onActionChange?.(act);
      const ok = await this._playAction(act);
      if (!ok) return false;
    }
    this.onActionChange?.(null);
    return true;
  }

  private _partialUnfolds(snap: FlatState, excludeIds: readonly number[] = []): UnfoldSpec[] {
    const out: UnfoldSpec[] = [];
    for (const op of snap.ops) {
      if (op.partial !== undefined && !excludeIds.includes(op.id)) {
        out.push({ op: op.id, deg: 180 - op.partial });
      }
    }
    return out;
  }

  private async _playAction(act: StepAction): Promise<boolean> {
    this.stop();
    this.group.rotation.set(0, 0, 0);
    this.group.position.set(0, 0, 0);
    if (act.type === 'fold' || act.type === 'crease') {
      const snap = act.post;
      const ids = act.type === 'fold' && act.opIds ? act.opIds : [act.opId!];
      const baseUnfolds = this._partialUnfolds(snap, ids);
      const at = (deg: number) =>
        pose3D(snap, [...baseUnfolds, ...ids.map((op) => ({ op, deg }))]);
      const start = at(180);
      this._update(start);
      const tgt = this._frame(start, 'flat');
      await this._moveCam(tgt, 300);
      if (act.type === 'fold') {
        const partial = snap.ops[ids[0]!]?.partial;
        const end = partial ? 180 - partial : 0;
        return this._tween(1100, (k) => this._update(at(180 + (end - 180) * k)));
      }
      let ok = await this._tween(800, (k) =>
        this._update(
          pose3D(snap, [...baseUnfolds, { op: act.opId, deg: 180 - 172 * k }]),
        ),
      );
      if (!ok) return false;
      ok = await this._tween(700, (k) =>
        this._update(
          pose3D(snap, [...baseUnfolds, { op: act.opId, deg: 8 + 172 * k }]),
        ),
      );
      if (ok) this._update(pose3D(act.after, this._partialUnfolds(act.after)));
      return ok;
    }
    if (act.type === 'custom') {
      const f0 = act.frame(0);
      this._update(f0);
      await this._moveCam(this._frame(f0, 'flat'), 300);
      const ok = await this._tween(1600, (k) => this._update(act.frame(k)));
      if (ok) await this._moveCam(this._frame(act.frame(1), 'plane'), 700);
      return ok;
    }
    if (act.type === 'morph') {
      const a = pose3D(act.pre, []);
      const b = pose3D(act.post, []);
      const byId = new Map(a.map((x) => [x.f.id, x.v]));
      const lift = 18;
      this._update(b.map((x) => ({ ...x, v: byId.get(x.f.id) || x.v })));
      await this._moveCam(this._frame(b, 'flat'), 300);
      return this._tween(1000, (k) =>
        this._update(
          b.map((x) => {
            const v0 = byId.get(x.f.id);
            if (!v0) return x;
            return {
              ...x,
              v: x.v.map((p, j) => [
                lerp(v0[j]![0], p[0], k),
                lerp(v0[j]![1], p[1], k),
                lerp(v0[j]![2], p[2], k) + Math.sin(Math.PI * k) * lift,
              ]),
            };
          }),
        ),
      );
    }
    if (act.type === 'rotate' || act.type === 'turn') {
      this._update(pose3D(act.pre, []));
      const c = act.c;
      const pivot = new THREE.Vector3(c[0], -c[1], 0);
      const ok = await this._tween(900, (k) => {
        const q = new THREE.Quaternion();
        if (act.type === 'rotate') {
          q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), ((-act.deg * Math.PI) / 180) * k);
        } else {
          q.setFromAxisAngle(
            act.axis === 'v' ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0),
            Math.PI * k,
          );
        }
        this.group.quaternion.copy(q);
        const p = pivot.clone().sub(pivot.clone().applyQuaternion(q));
        this.group.position.copy(p);
      });
      this.group.rotation.set(0, 0, 0);
      this.group.position.set(0, 0, 0);
      this._update(pose3D(act.post, []));
      this.render();
      return ok;
    }
    return true;
  }

  async fly(frame: (k: number) => FlyingPose): Promise<boolean> {
    this.stop();
    this.group.rotation.set(0, 0, 0);
    this.group.position.set(0, 0, 0);
    this.userMoved = false;
    const end = frame(1);
    this._update(frame(0));
    const tgt = this._frame(end, 'plane');
    const from = { ...this.cam };
    const keys = Object.keys(tgt) as (keyof typeof this.cam)[];
    return this._tween(1600, (k) => {
      this._update(frame(k));
      for (const key of keys) this.cam[key] = lerp(from[key], tgt[key], k);
    });
  }

  showPose(faces3d: FlyingPose) {
    this.stop();
    this.group.rotation.set(0, 0, 0);
    this.group.position.set(0, 0, 0);
    this.rest = { faces: faces3d, mode: 'plane' };
    this._update(faces3d);
    Object.assign(this.cam, this._frame(faces3d, 'plane'));
    this.render();
  }

  dispose() {
    this.stop();
    this._ro.disconnect();
    for (const it of this.items) {
      it.geo.dispose();
      it.lgeo.dispose();
    }
    this.mats.front.dispose();
    this.mats.back.dispose();
    this.mats.edge.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.el) {
      this.el.removeChild(this.renderer.domElement);
    }
  }
}
