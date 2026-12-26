import type { Vec3 } from '@/engine/fold';

export type Quat = [number, number, number, number];
export type Mat3 = [Vec3, Vec3, Vec3];

export interface AeroControls {
  elev: number;
  ail: number;
  rud: number;
}

export interface AeroStrip {
  p: Vec3;
  le: Vec3;
  te: Vec3;
  u: Vec3;
  v: Vec3;
  n: Vec3;
  A: number;
  c: number;
  w: number;
  z: number;
  panel: AeroPanel;
  kind?: 'wing' | 'fin';
  flap?: { c: number; sign: number };
  flex?: { h: Vec3; nF: Vec3; uF: Vec3; d: number };
  hinge?: { r0: Vec3; ax: Vec3; sign: number; arm: number };
  camber?: number;
  isFlap?: boolean;
  defl?: number;
}

export interface AeroPanel {
  n: Vec3;
  o: Vec3;
  faces: { v: Vec3[]; n: Vec3; A: number }[];
  u: Vec3;
  v: Vec3;
  area: number;
  eu: number;
  ev: number;
  strips: AeroStrip[];
  kind: 'wing' | 'fin';
  ar: number;
  cna: number;
  kv: number;
  as: number;
  cn90: number;
  cp0: number;
}

export interface AeroBody {
  m: number;
  cg: Vec3;
  I: Mat3;
  Iinv: Mat3;
  gsm: number;
  faces: Vec3[][];
  verts: Vec3[];
  panels: AeroPanel[];
  strips: AeroStrip[];
  length: number;
  span: number;
  Sw: number;
  arW: number;
  radius: number;
  tilt: number;
  nose: Vec3;
  bounds: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number };
  ctl: AeroControls;
  active: AeroStrip[];
}

export interface LaunchParams {
  h?: number;
  v?: number;
  theta?: number;
  alpha?: number;
  bank?: number;
}

export interface FlightEnvironment {
  wind: Vec3;
}

export interface ForceStripDetail {
  cp: Vec3;
  F: Vec3;
  alpha: number;
  sep: number;
  s: AeroStrip;
}

export interface FlightReadout {
  V: number;
  alpha: number;
  beta: number;
  pitch: number;
  bank: number;
  heading: number;
  va: Vec3;
  fwd: Vec3;
  up: Vec3;
}

/** Phase 2 telemetry seam: per-sample aerodynamic forces & attitude summary. */
export interface FlightTelemetrySample {
  t: number;
  lift: Vec3;
  drag: Vec3;
  gravity: Vec3;
  pitchMoment: number;
  alpha: number;
  speed: number;
  cg: Vec3;
  cp: Vec3;
}

export type FlightDiagnosticCode =
  | 'out_of_bounds'
  | 'inverted_glide'
  | 'inverted'
  | 'stall_tumble'
  | 'dive'
  | 'spiral_bank'
  | 'mush_stall'
  | 'phugoid'
  | 'smooth_glide_high'
  | 'smooth_glide';

/** Phase 2 diagnostics seam: structured code + human text + related Lesson IDs. */
export interface FlightDiagnosis {
  code: FlightDiagnosticCode;
  message: string;
  shortLabel: string;
  lessonIds: string[];
}

export interface SimulationOptions {
  dt?: number;
  rec?: number;
  tMax?: number;
  recordTelemetry?: boolean;
}

export interface FlightSimulationResult {
  samples: number[][];
  telemetry?: FlightTelemetrySample[];
  landed: boolean;
  time: number;
  distance: number;
  forward: number;
  side: number;
  maxH: number;
  maxV: number;
  vLand: number;
  pathLen: number;
  glide: number;
  maxAlpha: number;
  minAlpha: number;
  maxBank: number;
  oscill: number;
  inverted: boolean;
  invFrac: number;
}

export interface StaticTrimResult {
  elev: number;
  alpha: number;
  v: number;
  clamped: boolean;
}

export interface AeroBodyDescription {
  panels: number;
  wings: number;
  fins: number;
  strips: number;
  flaps: number;
  mass: number;
  Sw: number;
  ar: number;
  span: number;
  length: number;
  cgPct: number;
  loading: number;
}
