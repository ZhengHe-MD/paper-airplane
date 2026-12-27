import type { FlyingPose } from '@/engine/fold';
import {
  buildAeroBody,
  describeBody,
  setControls,
  simulateFlight,
  trimStatic,
  type AeroBody,
  type LaunchParams,
} from '@/engine/aero';

export type BenchmarkPresetKey = 'dist' | 'loft';

export const BENCHMARK_LAUNCHES: Record<BenchmarkPresetKey, Required<LaunchParams>> = {
  dist: { h: 1.6, v: 15, theta: 22, alpha: 2, bank: 0 },
  loft: { h: 1.6, v: 20, theta: 70, alpha: 0, bank: 0 },
};

export type WingLoadingCue = '轻飘' | '均衡' | '高速';

export interface FlightBenchmark {
  ringWing: boolean;
  loading: number;
  loadingCue: WingLoadingCue;
  cruiseSpeed: number;
  distance: number;
  distanceElev: number;
  timeAloft: number;
  timeAloftElev: number;
}

const BENCHMARK_ENV = { wind: [0, 0, 0] as [number, number, number] };
const BENCHMARK_SIM_OPT = { dt: 1 / 120, rec: 1, tMax: 12 };

function classifyWingLoading(loading: number): WingLoadingCue {
  if (loading < 2.4) return '轻飘';
  if (loading < 3.2) return '均衡';
  return '高速';
}

function round1(x: number): number {
  return Math.round(x * 10) / 10;
}

const ELEV_MIN = -20;
const ELEV_MAX = 45;

function clampElev(e: number): number {
  return Math.max(ELEV_MIN, Math.min(ELEV_MAX, round1(e)));
}

function sweepBestTrim(
  body: AeroBody,
  launch: LaunchParams,
  staticElev: number,
  objective: 'distance' | 'time',
): { value: number; elev: number } {
  const candidates = Array.from(
    new Set([
      clampElev(staticElev - 4),
      clampElev(staticElev),
      clampElev(staticElev + 4),
    ]),
  );

  let bestValue = -Infinity;
  let bestElev = round1(staticElev);

  for (const elev of candidates) {
    setControls(body, { elev, ail: 0, rud: 0 });
    const res = simulateFlight(body, launch, BENCHMARK_ENV, BENCHMARK_SIM_OPT);
    const value = res[objective];
    if (value > bestValue) {
      bestValue = value;
      bestElev = elev;
    }
  }

  return { value: round1(bestValue), elev: bestElev };
}

export function computeFlightBenchmark(
  pose: FlyingPose,
  opt: { ringWing?: boolean; gsm?: number } = {},
): FlightBenchmark {
  const body = buildAeroBody(pose, { gsm: opt.gsm ?? 80 });
  const desc = describeBody(body);
  const trim = trimStatic(body);
  const loading = round1(desc.loading);

  if (opt.ringWing) {
    return {
      ringWing: true,
      loading,
      loadingCue: classifyWingLoading(loading),
      cruiseSpeed: round1(trim.v),
      distance: 0,
      distanceElev: 0,
      timeAloft: 0,
      timeAloftElev: 0,
    };
  }

  const dist = sweepBestTrim(body, BENCHMARK_LAUNCHES.dist, trim.elev, 'distance');
  const loft = sweepBestTrim(body, BENCHMARK_LAUNCHES.loft, trim.elev, 'time');

  return {
    ringWing: false,
    loading,
    loadingCue: classifyWingLoading(loading),
    cruiseSpeed: round1(trim.v),
    distance: dist.value,
    distanceElev: dist.elev,
    timeAloft: loft.value,
    timeAloftElev: loft.elev,
  };
}
