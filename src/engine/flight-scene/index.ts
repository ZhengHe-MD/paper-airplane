import * as THREE from 'three';
import {
  AERO_CONSTANTS,
  aeroVec,
  computeForces,
  readoutState,
  type AeroBody,
  type FlightEnvironment,
  type FlightReadout,
  type FlightSimulationResult,
  type ForceStripDetail,
  type LaunchParams,
} from '@/engine/aero';

const DEG = Math.PI / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const css = (name: string, fb: string) =>
  (typeof document !== 'undefined' &&
    getComputedStyle(document.documentElement).getPropertyValue(name).trim()) ||
  fb;

export type CameraMode = 'chase' | 'side' | 'top' | 'all' | 'orbit';

export interface GhostTrail {
  samples: number[][];
  color: string;
}

export interface FrameReadout extends FlightReadout {
  t: number;
  dist: number;
  h: number;
  L: number;
  D: number;
}

export class FlightScene {
  el: HTMLElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  mode: CameraMode = 'chase';
  orbit = { az: -35, el: 22, r: 3 };
  plane = new THREE.Group();
  shadowG = new THREE.Group();
  ghostG = new THREE.Group();
  showForces = true;
  onMode?: (mode: CameraMode) => void;

  private col!: Record<string, string>;
  private groundMesh?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private gridMinor?: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private gridMajor?: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private post?: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
  private labels: THREE.Sprite[] = [];
  private mark!: THREE.Sprite;
  private arrow!: { lift: THREE.ArrowHelper; drag: THREE.ArrowHelper; weight: THREE.ArrowHelper };
  private stripLines!: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private mats?: {
    front: THREE.MeshLambertMaterial;
    back: THREE.MeshLambertMaterial;
    edge: THREE.LineBasicMaterial;
    shadow: THREE.MeshBasicMaterial;
  };
  private trailMat?: THREE.LineBasicMaterial;
  private pathMat?: THREE.LineBasicMaterial;
  private mesh?: {
    geo: THREE.BufferGeometry;
    lgeo: THREE.BufferGeometry;
    front: THREE.Mesh;
    back: THREE.Mesh;
    edge: THREE.LineSegments;
  };
  private shadow?: THREE.Mesh;
  private body?: AeroBody;
  private run?: FlightSimulationResult;
  private trail?: THREE.Line;
  private path?: THREE.Line;
  private bounds?: { x0: number; x1: number; y1: number; z0: number; z1: number };
  private camReset = true;
  private _ro: ResizeObserver;

  constructor(el: HTMLElement) {
    this.el = el;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.insertBefore(this.renderer.domElement, el.firstChild);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1.6, 0.03, 800);
    this.camera.position.set(-3, 2.4, 3);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8f99aa, 0.62));
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.18));
    const sun = new THREE.DirectionalLight(0xffffff, 0.4);
    sun.position.set(-20, 60, 30);
    this.scene.add(sun);

    this.shadowG.scale.set(1, 0.001, 1);
    this.scene.add(this.plane, this.shadowG, this.ghostG);

    this._theme();
    this._ground();
    this._arrows();
    this._controls();
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(el);
    this.resize();
  }

  private _theme() {
    this.col = {
      ground: css('--sim-ground', '#dfe4d8'),
      grid: css('--sim-grid', '#c9d0c3'),
      grid2: css('--sim-grid2', '#a9b3a6'),
      fog: css('--sky-bot', '#eef2f6'),
      paper: css('--paper', '#fdfcf8'),
      kraft: css('--kraft', '#e2bf85'),
      blue: css('--blue', '#2350a8'),
      red: css('--red', '#c8392b'),
      ink2: css('--ink-2', '#545f72'),
      ink: css('--ink', '#17202d'),
      label: css('--ink-2', '#545f72'),
    };
    this.scene.fog = new THREE.Fog(new THREE.Color(this.col.fog), 25, 170);
    if (this.groundMesh && this.gridMinor && this.gridMajor && this.post) {
      this.groundMesh.material.color.set(this.col.ground!);
      this.gridMinor.material.color.set(this.col.grid!);
      this.gridMajor.material.color.set(this.col.grid2!);
      this.post.material.color.set(this.col.ink2!);
      for (const s of this.labels) this._label(s, s.userData.text as string);
    }
    if (this.mats && this.trailMat && this.pathMat) {
      this.mats.front.color.set(this.col.paper!);
      this.mats.back.color.set(this.col.kraft!);
      this.mats.edge.color.set(this.col.ink!);
      this.trailMat.color.set(this.col.blue!);
      this.pathMat.color.set(this.col.blue!);
      this.arrow.lift.setColor(new THREE.Color(this.col.blue));
      this.arrow.drag.setColor(new THREE.Color(this.col.red));
      this.arrow.weight.setColor(new THREE.Color(this.col.ink2));
      this.stripLines.material.color.set(this.col.blue!);
    }
  }

  private _ground() {
    const g = new THREE.Mesh(
      new THREE.PlaneGeometry(700, 400),
      new THREE.MeshBasicMaterial({ color: this.col.ground }),
    );
    g.rotation.x = -Math.PI / 2;
    g.position.set(150, -0.002, 0);
    this.groundMesh = g;
    const minor: number[] = [];
    const major: number[] = [];
    for (let x = -20; x <= 300; x += 1) (x % 5 ? minor : major).push(x, 0, -60, x, 0, 60);
    for (let z = -60; z <= 60; z += 1) (z % 5 ? minor : major).push(-20, 0, z, 300, 0, z);
    const mk = (arr: number[], col: string) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      return new THREE.LineSegments(
        geo,
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.9 }),
      );
    };
    this.gridMinor = mk(minor, this.col.grid!);
    this.gridMajor = mk(major, this.col.grid2!);
    this.gridMinor.position.y = 0.0005;
    this.gridMajor.position.y = 0.001;
    this.labels = [];
    for (let x = 5; x <= 200; x += 5) {
      const s = this._label(null, `${x} m`);
      s.position.set(x, 0.03, -2.2);
      this.labels.push(s);
    }
    this.post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 1, 10),
      new THREE.MeshBasicMaterial({ color: this.col.ink2 }),
    );
    this.scene.add(g, this.gridMinor, this.gridMajor, this.post, ...this.labels);
    this.mark = this._label(null, '');
    this.mark.visible = false;
    this.scene.add(this.mark);
  }

  private _label(sprite: THREE.Sprite | null, text: string, big = false): THREE.Sprite {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 96;
    const c = cv.getContext('2d')!;
    c.font = `${big ? 44 : 40}px "B612 Mono", ui-monospace, Menlo, monospace`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = this.col.label!;
    c.fillText(text, 128, 50);
    const tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.LinearFilter;
    if (!sprite) {
      sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }),
      );
      sprite.scale.set(0.8, 0.3, 1);
    } else {
      sprite.material.map?.dispose();
      sprite.material.map = tex;
      sprite.material.needsUpdate = true;
    }
    sprite.userData.text = text;
    return sprite;
  }

  private _arrows() {
    const mk = (col: string) => {
      const a = new THREE.ArrowHelper(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(),
        0.2,
        new THREE.Color(col),
        0.05,
        0.03,
      );
      a.visible = false;
      return a;
    };
    this.arrow = {
      lift: mk(this.col.blue!),
      drag: mk(this.col.red!),
      weight: mk(this.col.ink2!),
    };
    this.scene.add(this.arrow.lift, this.arrow.drag, this.arrow.weight);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6 * 400), 3));
    geo.setDrawRange(0, 0);
    this.stripLines = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ color: this.col.blue, transparent: true, opacity: 0.75 }),
    );
    this.plane.add(this.stripLines);
  }

  private _controls() {
    const el = this.renderer.domElement;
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
      if (this.mode !== 'orbit') this._seedOrbit();
      if (ptrs.size === 1) {
        this.orbit.az -= (e.clientX - prev[0]) * 0.4;
        this.orbit.el = clamp(this.orbit.el + (e.clientY - prev[1]) * 0.3, -10, 85);
      } else if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()] as [[number, number], [number, number]];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) this.orbit.r = clamp(this.orbit.r * (pinch / d), 0.6, 40);
        pinch = d;
      }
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
        if (this.mode !== 'orbit') this._seedOrbit();
        this.orbit.r = clamp(this.orbit.r * Math.exp(e.deltaY * 0.0012), 0.6, 40);
      },
      { passive: false },
    );
  }

  private _seedOrbit() {
    const d = this.camera.position.clone().sub(this.plane.position);
    const r = d.length() || 3;
    this.orbit = {
      r,
      el: Math.asin(clamp(d.y / r, -1, 1)) / DEG,
      az: Math.atan2(d.x, d.z) / DEG,
    };
    this.setMode('orbit', true);
  }

  setMode(m: CameraMode, quiet = false) {
    this.mode = m;
    this.camera.up.set(0, 1, 0);
    if (!quiet) this.onMode?.(m);
  }

  resize() {
    const w = this.el.clientWidth || 640;
    const h = this.el.clientHeight || 400;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  retheme() {
    this._theme();
    this.render();
  }

  setBody(body: AeroBody) {
    this.body = body;
    if (this.mesh && this.shadow) {
      this.plane.remove(this.mesh.front, this.mesh.back, this.mesh.edge);
      this.shadowG.remove(this.shadow);
      this.mesh.geo.dispose();
      this.mesh.lgeo.dispose();
    }
    if (!this.mats) {
      const base = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 };
      this.mats = {
        front: new THREE.MeshLambertMaterial({ ...base, color: this.col.paper, side: THREE.FrontSide }),
        back: new THREE.MeshLambertMaterial({ ...base, color: this.col.kraft, side: THREE.BackSide }),
        edge: new THREE.LineBasicMaterial({ color: this.col.ink, transparent: true, opacity: 0.8 }),
        shadow: new THREE.MeshBasicMaterial({
          color: 0x000000,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      };
      this.trailMat = new THREE.LineBasicMaterial({
        color: this.col.blue,
        transparent: true,
        opacity: 0.9,
      });
      this.pathMat = new THREE.LineBasicMaterial({
        color: this.col.blue,
        transparent: true,
        opacity: 0.22,
      });
    }
    const pos: number[] = [];
    const lines: number[] = [];
    for (const v of body.faces) {
      for (let i = 1; i + 1 < v.length; i++) pos.push(...v[0]!, ...v[i + 1]!, ...v[i]!);
      for (let i = 0; i < v.length; i++) lines.push(...v[i]!, ...v[(i + 1) % v.length]!);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    const lgeo = new THREE.BufferGeometry();
    lgeo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    const front = new THREE.Mesh(geo, this.mats.front);
    const back = new THREE.Mesh(geo, this.mats.back);
    const edge = new THREE.LineSegments(lgeo, this.mats.edge);
    this.plane.add(front, back, edge);
    this.shadow = new THREE.Mesh(geo, this.mats.shadow);
    this.shadowG.add(this.shadow);
    this.mesh = { geo, lgeo, front, back, edge };
  }

  setRun(run: FlightSimulationResult, launch: LaunchParams) {
    this.run = run;
    if (this.trail) {
      this.scene.remove(this.trail);
      this.trail.geometry.dispose();
    }
    const n = run.samples.length;
    const arr = new Float32Array(n * 3);
    let x0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    let z0 = Infinity;
    let z1 = -Infinity;
    run.samples.forEach((s, i) => {
      arr[i * 3] = s[1]!;
      arr[i * 3 + 1] = s[2]!;
      arr[i * 3 + 2] = s[3]!;
      x0 = Math.min(x0, s[1]!);
      x1 = Math.max(x1, s[1]!);
      y1 = Math.max(y1, s[2]!);
      z0 = Math.min(z0, s[3]!);
      z1 = Math.max(z1, s[3]!);
    });
    this.bounds = { x0, x1, y1, z0, z1 };
    const attr = new THREE.BufferAttribute(arr, 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', attr);
    geo.setDrawRange(0, 0);
    this.trail = new THREE.Line(geo, this.trailMat);
    if (this.path) {
      this.scene.remove(this.path);
      this.path.geometry.dispose();
    }
    this.path = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', attr), this.pathMat);
    this.scene.add(this.path, this.trail);
    if (this.post) {
      const h = launch.h ?? 1.6;
      this.post.scale.y = h;
      this.post.position.set(0, h / 2, 0);
    }
    const last = run.samples[n - 1]!;
    this._label(this.mark, `${run.distance.toFixed(1)} m`, true);
    this.mark.position.set(last[1]!, 0.2, last[3]!);
    this.mark.visible = false;
    this.camReset = true;
  }

  setGhosts(list: GhostTrail[] | null) {
    while (this.ghostG.children.length) {
      const c = this.ghostG.children[0] as THREE.Line;
      this.ghostG.remove(c);
      c.geometry.dispose();
      (c.material as THREE.Material).dispose();
    }
    if (!list) return;
    for (const g of list) {
      const arr = new Float32Array(g.samples.length * 3);
      g.samples.forEach((s, i) => {
        arr[i * 3] = s[1]!;
        arr[i * 3 + 1] = s[2]!;
        arr[i * 3 + 2] = s[3]!;
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      this.ghostG.add(
        new THREE.Line(
          geo,
          new THREE.LineBasicMaterial({ color: g.color, transparent: true, opacity: 0.55 }),
        ),
      );
    }
  }

  showAt(t: number, dt: number, env: FlightEnvironment): FrameReadout | null {
    const run = this.run;
    const body = this.body;
    if (!run || !body || !this.trail || !this.shadow) return null;
    const smp = run.samples;
    const T1 = smp[smp.length - 1]![0]!;
    const tc = clamp(t, 0, T1);
    let i = Math.min(smp.length - 1, Math.floor((tc / Math.max(T1, 1e-9)) * (smp.length - 1)));
    while (i > 0 && smp[i]![0]! > tc) i--;
    while (i < smp.length - 2 && smp[i + 1]![0]! <= tc) i++;
    const s = smp[i]!.slice(1);
    const q = new THREE.Quaternion(s[7]!, s[8]!, s[9]!, s[6]!);
    this.plane.position.set(s[0]!, s[1]!, s[2]!);
    this.plane.quaternion.copy(q);
    this.shadowG.position.set(s[0]!, 0.003, s[2]!);
    this.shadow.quaternion.copy(q);
    this.trail.geometry.setDrawRange(0, i + 1);
    this.mark.visible = i >= smp.length - 1 && run.landed;

    const r = readoutState(body, s, env);
    const det: ForceStripDetail[] | null = this.showForces ? [] : null;
    const F = computeForces(body, r.va, [s[10]!, s[11]!, s[12]!], det);
    const FW = aeroVec.qrot([s[6]!, s[7]!, s[8]!, s[9]!], F.F);
    const vW: [number, number, number] = [s[3]!, s[4]!, s[5]!];
    const vAir = aeroVec.sub(vW, env.wind);
    const V = Math.hypot(...vAir);
    const vh: [number, number, number] =
      V > 1e-6 ? [vAir[0] / V, vAir[1] / V, vAir[2] / V] : [1, 0, 0];
    const dD = aeroVec.dot(FW, vh);
    const D: [number, number, number] = [vh[0] * dD, vh[1] * dD, vh[2] * dD];
    const L = aeroVec.sub(FW, D);

    const kF = 4;
    const put = (a: THREE.ArrowHelper, vec: [number, number, number], on: boolean) => {
      const l = Math.hypot(...vec) * kF;
      a.visible = on && l > 0.01;
      if (!a.visible) return;
      a.position.copy(this.plane.position);
      a.setDirection(new THREE.Vector3(...vec).normalize());
      a.setLength(Math.min(l, 1.5), Math.min(0.06, l * 0.3), 0.035);
    };
    put(this.arrow.lift, L, this.showForces);
    put(this.arrow.drag, D, this.showForces);
    put(this.arrow.weight, [0, -body.m * AERO_CONSTANTS.g, 0], this.showForces);

    if (this.showForces && det) {
      const posAttr = this.stripLines.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      let k = 0;
      for (const d of det) {
        if (k + 6 > arr.length) break;
        arr[k++] = d.cp[0];
        arr[k++] = d.cp[1];
        arr[k++] = d.cp[2];
        arr[k++] = d.cp[0] + d.F[0] * 12;
        arr[k++] = d.cp[1] + d.F[1] * 12;
        arr[k++] = d.cp[2] + d.F[2] * 12;
      }
      this.stripLines.geometry.setDrawRange(0, k / 3);
      posAttr.needsUpdate = true;
      this.stripLines.visible = true;
    } else {
      this.stripLines.visible = false;
    }

    this._camera(dt, vh, V, r);
    this.render();
    return {
      ...r,
      t: smp[i]![0]!,
      dist: Math.hypot(s[0]!, s[2]!),
      h: s[1]!,
      L: Math.hypot(...L),
      D: Math.hypot(...D),
    };
  }

  private _camera(dt: number, vh: [number, number, number], V: number, r: FlightReadout) {
    const P = this.plane.position;
    const k = this.camReset ? 1 : 1 - Math.exp(-dt * 5);
    const target = new THREE.Vector3();
    const pos = new THREE.Vector3();
    let fwd =
      V > 0.8
        ? new THREE.Vector3(vh[0], 0, vh[2])
        : new THREE.Vector3(r.fwd[0], 0, r.fwd[2]);
    if (fwd.lengthSq() < 1e-6) fwd = new THREE.Vector3(1, 0, 0);
    fwd.normalize();
    const side = new THREE.Vector3(-fwd.z, 0, fwd.x);
    if (this.mode === 'chase') {
      pos
        .copy(P)
        .addScaledVector(fwd, -1.3)
        .addScaledVector(side, 0.45)
        .add(new THREE.Vector3(0, 0.45, 0));
      target.copy(P).addScaledVector(fwd, 0.3);
    } else if (this.mode === 'side') {
      pos.set(P.x, Math.max(0.35, P.y + 0.2), P.z + 3.2);
      target.copy(P);
    } else if (this.mode === 'top') {
      pos.set(P.x, P.y + 4.5, P.z + 0.001);
      target.copy(P);
      this.camera.up.set(0, 0, -1);
    } else if (this.mode === 'all' && this.bounds) {
      const b = this.bounds;
      const cx = (b.x0 + b.x1) / 2;
      const cy = b.y1 / 2;
      const cz = (b.z0 + b.z1) / 2;
      const w =
        Math.max(b.x1 - b.x0, b.y1 * this.camera.aspect * 1.2, Math.abs(b.z1 - b.z0), 3) * 1.15;
      const hf = Math.atan(Math.tan((this.camera.fov * DEG) / 2) * this.camera.aspect);
      const dist = w / (2 * Math.tan(hf)) + 1;
      pos.set(cx, cy + dist * 0.28, cz + dist);
      target.set(cx, cy, cz);
    } else {
      const o = this.orbit;
      const az = o.az * DEG;
      const el = o.el * DEG;
      pos.set(
        P.x + o.r * Math.sin(az) * Math.cos(el),
        P.y + o.r * Math.sin(el),
        P.z + o.r * Math.cos(az) * Math.cos(el),
      );
      target.copy(P);
    }
    if (this.mode === 'orbit' || this.mode === 'all') this.camera.position.copy(pos);
    else this.camera.position.lerp(pos, k);
    if (this.camera.position.y < 0.08) this.camera.position.y = 0.08;
    this.camera.lookAt(target);
    this.camReset = false;
  }

  dispose() {
    this._ro.disconnect();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
