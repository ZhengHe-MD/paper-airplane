export type Vec2 = [number, number];
export type Vec3 = [number, number, number];
export type Affine = [number, number, number, number, number, number];
export type FoldDirection = 'valley' | 'mountain';
export type TurnAxis = 'v' | 'h';

export interface Face {
  id: number;
  orig: Vec2[];
  M: Affine;
  layer: number;
  hist: number[];
  tags: Record<string, unknown>;
  poly: Vec2[];
}

export interface Crease {
  p: Vec2;
  q: Vec2;
  mv: 'V' | 'M';
  steps: number[];
}

export interface FoldOp {
  id: number;
  name?: string;
  a: Vec2;
  b: Vec2;
  dir: FoldDirection;
  upSign: 1 | -1;
  n: Vec2;
  step: number;
  partial?: number;
  bounded?: boolean;
}

export interface FlatState {
  W: number;
  H: number;
  faces: Face[];
  creases: Crease[];
  ops: FoldOp[];
  names: Record<string, number>;
}

export interface Face3D {
  f: Face;
  v: Vec3[];
}

export type FlyingPose = Face3D[];

export interface UnfoldSpec {
  op: number | string;
  deg: number;
  sym?: boolean;
}

export interface FoldAnnotation {
  kind: 'fold' | 'crease' | 'reverse' | 'swing';
  dir: FoldDirection;
  line: [Vec2, Vec2] | null;
  from: Vec2;
  to: Vec2;
  extend?: number;
  arrow?: boolean;
}

export type StepGuide =
  | { type: 'dot'; p: Vec2 }
  | { type: 'dim'; p: Vec2; q: Vec2; text: string; off?: number; textOff?: number }
  | { type: 'label'; p: Vec2; text: string; anchor?: 'start' | 'middle' | 'end' };

export type StepAction =
  | { type: 'rotate'; deg: number; c: Vec2; pre: FlatState; post: FlatState }
  | { type: 'turn'; axis: TurnAxis; c: Vec2; pre: FlatState; post: FlatState }
  | { type: 'fold'; opId?: number; opIds?: number[]; post: FlatState }
  | { type: 'crease'; opId: number; post: FlatState; after: FlatState }
  | { type: 'morph'; pre: FlatState; post: FlatState }
  | { type: 'custom'; frame: (k: number) => FlyingPose };

export type ViewTransform = ['rotate', number] | ['turn', TurnAxis];

export interface BuiltStep {
  n: number;
  text: string;
  note?: string;
  badges: string[];
  zoom?: number;
  figure?: (step: BuiltStep) => string;
  view: ViewTransform[];
  pre: FlatState;
  annos: FoldAnnotation[];
  guides: StepGuide[];
  actions: StepAction[];
  post: FlatState;
}

export interface FoldModelAPI {
  W: number;
  H: number;
  faces: Face[];
  creases: Crease[];
  ops: FoldOp[];
  names: Record<string, number>;
  step: number;
  snapshot(): FlatState;
  bounds(faces?: Face[]): { x0: number; y0: number; x1: number; y1: number };
  center(): Vec2;
  pt(ox: number, oy: number): Vec2;
  rotate(deg: number): void;
  turnOver(axis?: TurnAxis): void;
  fold(opts: FoldOptions): FoldOp;
  crease(opts: CreaseOptions): void;
  reverseFold(opts: ReverseFoldOptions): void;
  swing(opts: SwingOptions): void;
  custom(frame: (k: number) => FlyingPose): void;
  mark(guide: StepGuide): void;
}

export type FaceFilter = (f: Face, m: FoldModelAPI) => boolean;

export interface FoldOptions {
  a: Vec2;
  b: Vec2;
  move: Vec2;
  dir?: FoldDirection;
  only?: FaceFilter;
  under?: FaceFilter;
  over?: FaceFilter;
  name?: string;
  anno?: boolean;
  arrow?: boolean;
  arrowFrom?: Vec2;
  arrowTo?: Vec2;
  extend?: number;
  partial?: number;
}

export interface CreaseOptions {
  a: Vec2;
  b: Vec2;
  move: Vec2;
  dir?: FoldDirection;
  only?: FaceFilter;
  arrow?: boolean;
  arrowFrom?: Vec2;
  arrowTo?: Vec2;
  extend?: number;
}

export interface ReverseFoldOptions {
  a: Vec2;
  b: Vec2;
  move: Vec2;
  front: FaceFilter;
  only?: FaceFilter;
  name?: string;
  anno?: boolean;
  arrow?: boolean;
  arrowFrom?: Vec2;
  arrowTo?: Vec2;
  extend?: number;
}

export interface SwingOptions {
  only: FaceFilter;
  hinge: [Vec2, Vec2];
  to: [Vec2, Vec2];
  probe: { orig: Vec2; near: Vec2 };
  anno?: boolean;
  arrowFrom?: Vec2;
  arrowTo?: Vec2;
}

export interface FoldHelpers {
  V: Vector2Ops;
  A: AffineOps;
  P: PolygonOps;
  lineAt(p: Vec2, deg: number, len?: number): [Vec2, Vec2];
  bisector(p: Vec2, q1: Vec2, q2: Vec2): [Vec2, Vec2];
  perpBisector(x: Vec2, y: Vec2): [Vec2, Vec2];
  intersect(p: Vec2, q: Vec2, a: Vec2, b: Vec2): Vec2;
  oc(f: Face): Vec2;
}

export interface Vector2Ops {
  add(a: Vec2, b: Vec2): Vec2;
  sub(a: Vec2, b: Vec2): Vec2;
  mul(a: Vec2, k: number): Vec2;
  dot(a: Vec2, b: Vec2): number;
  cross(a: Vec2, b: Vec2): number;
  len(a: Vec2): number;
  norm(a: Vec2): Vec2;
  lerp(a: Vec2, b: Vec2, t: number): Vec2;
  dist(a: Vec2, b: Vec2): number;
  mid(a: Vec2, b: Vec2): Vec2;
}

export interface AffineOps {
  I: Affine;
  apply(m: Affine, p: Vec2): Vec2;
  linear(m: Affine, v: Vec2): Vec2;
  mul(m: Affine, n: Affine): Affine;
  inv(m: Affine): Affine;
  det(m: Affine): number;
  reflect(p: Vec2, q: Vec2): Affine;
  rotate(deg: number, c: Vec2): Affine;
  mirrorX(cx: number): Affine;
  mirrorY(cy: number): Affine;
}

export interface PolygonOps {
  area(poly: Vec2[]): number;
  centroid(poly: Vec2[]): Vec2;
  clean(poly: Vec2[]): Vec2[] | null;
  clipHalf(poly: Vec2[], a: Vec2, b: Vec2, sign: number): Vec2[] | null;
  contains(poly: Vec2[], p: Vec2, tol?: number): boolean;
  clipLine(a: Vec2, u: Vec2, poly: Vec2[]): [number, number] | null;
  clipSeg(p: Vec2, q: Vec2, poly: Vec2[]): [Vec2, Vec2] | null;
}

export interface StepDefinition {
  text: string;
  note?: string;
  view?: ViewTransform[];
  badges?: string[];
  zoom?: number;
  figure?: (step: BuiltStep) => string;
  do?: (m: FoldModelAPI, h: FoldHelpers) => void;
}

export interface PoseViewOptions {
  yaw?: number;
  pitch?: number;
}

export interface CameraPreset {
  az: number;
  el: number;
}

export interface FoldDefinition {
  W: number;
  H: number;
  steps: StepDefinition[];
  pose?: UnfoldSpec[];
  shape?: (built: BuiltFold, k: number) => FlyingPose;
  view?: PoseViewOptions;
  cam?: CameraPreset;
  ringWing?: boolean;
  params?: Record<string, number | string | boolean>;
}

export interface BuiltFold<TDef extends FoldDefinition = FoldDefinition> {
  def: TDef;
  steps: BuiltStep[];
  final: FlatState;
}

export type ParametricParamSpec =
  | {
      kind: 'number';
      key: string;
      label: string;
      unit: string;
      min: number;
      max: number;
      step: number;
      defaultValue: number;
    }
  | {
      kind: 'select';
      key: string;
      label: string;
      options: { value: string | number; label: string }[];
      defaultValue: string | number;
    }
  | {
      kind: 'boolean';
      key: string;
      label: string;
      defaultValue: boolean;
    };

export interface ParametricFamily<TParams extends Record<string, any>> {
  id: string;
  name: string;
  en: string;
  params: ParametricParamSpec[];
  defaults: TParams;
  build: (params: TParams) => FoldDefinition;
}
