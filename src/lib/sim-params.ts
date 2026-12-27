import { BENCHMARK_LAUNCHES } from '@/engine/benchmarks';
import type { AeroControls, LaunchParams } from '@/engine/aero';

export interface SimLaunchState extends Required<LaunchParams> {}

export type SimPresetId = 'glide' | 'level' | 'high' | 'balcony' | 'dist' | 'loft';

export interface SimPreset extends SimLaunchState {
  id: SimPresetId;
  name: string;
  showButton?: boolean;
}

export const SIM_BOUNDS = {
  h: [0.5, 12],
  v: [1, 25],
  theta: [-30, 85],
  alpha: [-6, 16],
  bank: [-60, 60],
  elev: [-20, 45],
  ail: [-15, 15],
  rud: [-20, 20],
  wind: [-4, 4],
} as const satisfies Record<keyof SimLaunchState | keyof AeroControls | 'wind', readonly [number, number]>;

export const SIM_GSM_OPTIONS = [70, 80, 100] as const;

export const SIM_PRESETS: readonly SimPreset[] = [
  { id: 'glide', name: '轻推滑翔', h: 1.6, v: 5, theta: 0, alpha: 4, bank: 0, showButton: true },
  { id: 'level', name: '用力平扔', h: 1.6, v: 12, theta: 8, alpha: 2, bank: 0, showButton: true },
  { id: 'high', name: '全力上抛', h: 1.6, v: 20, theta: 70, alpha: 0, bank: 0, showButton: true },
  { id: 'balcony', name: '二楼放飞', h: 5, v: 3.5, theta: -3, alpha: 5, bank: 0, showButton: true },
  { id: 'dist', name: '远距离基准', ...BENCHMARK_LAUNCHES.dist },
  { id: 'loft', name: '滞空基准', ...BENCHMARK_LAUNCHES.loft },
] as const;

const PRESET_MAP = new Map<string, SimPreset>(SIM_PRESETS.map((p) => [p.id, p]));
const ALLOWED_GSM = new Set<number>(SIM_GSM_OPTIONS);

export interface SimUrlState {
  planeId: string;
  launch: SimLaunchState;
  elev?: number;
  ail: number;
  rud: number;
  gsm: number;
  wind: number;
}

function parseClamped(
  params: URLSearchParams,
  key: keyof typeof SIM_BOUNDS,
): number | undefined {
  const raw = params.get(key);
  if (raw === null || raw.trim() === '') return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n)) return undefined;
  const [min, max] = SIM_BOUNDS[key];
  return Math.max(min, Math.min(max, n));
}

export function parseSimSearchParams(
  search: string | URLSearchParams,
  validPlaneIds: readonly string[],
): SimUrlState {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  const reqPlane = params.get('plane') ?? '';
  const planeId = validPlaneIds.includes(reqPlane) ? reqPlane : 'dart';

  const presetKey = params.get('preset') ?? '';
  const preset = PRESET_MAP.get(presetKey) ?? SIM_PRESETS[0]!;

  const launch: SimLaunchState = {
    h: parseClamped(params, 'h') ?? preset.h,
    v: parseClamped(params, 'v') ?? preset.v,
    theta: parseClamped(params, 'theta') ?? preset.theta,
    alpha: parseClamped(params, 'alpha') ?? preset.alpha,
    bank: parseClamped(params, 'bank') ?? preset.bank,
  };

  const elev = parseClamped(params, 'elev');
  const ail = parseClamped(params, 'ail') ?? 0;
  const rud = parseClamped(params, 'rud') ?? 0;
  const wind = parseClamped(params, 'wind') ?? 0;
  const rawGsm = Number(params.get('gsm'));
  const gsm = ALLOWED_GSM.has(rawGsm) ? rawGsm : 80;

  return { planeId, launch, elev, ail, rud, gsm, wind };
}
