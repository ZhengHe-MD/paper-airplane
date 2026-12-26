/**
 * On-demand CLI to search the Parametric Families (Dart & Rolled-Spar)
 * using the 6-DoF Aero engine.
 *
 * Usage:
 *   npm run design -- --objective=distance --samples=40
 *   npm run design -- --objective=time --samples=40 --gsm=80
 */
import {
  buildFold,
  flyingPose,
  ROLLED_SPAR_FAMILY,
  type RolledSparFamilyParams,
} from '../src/engine/fold';
import {
  buildAeroBody,
  setControls,
  simulateFlight,
  trimStatic,
} from '../src/engine/aero';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? 'true'];
  }),
);

const objective = args.objective === 'time' ? 'time' : 'distance';
const samples = Number(args.samples) || 30;
const gsm = Number(args.gsm) || (objective === 'distance' ? 100 : 80);
const speed = Number(args.speed) || (objective === 'distance' ? 30 : 27);
const thetas = objective === 'distance' ? [20, 30, 40] : [75, 85, 88];

function rand(min: number, max: number, step: number): number {
  const n = Math.floor((max - min) / step);
  return min + Math.floor(Math.random() * (n + 1)) * step;
}

function sampleRolledSpar(): RolledSparFamilyParams {
  const n = rand(5, 8, 1);
  const r0 = rand(14, 22, 0.5);
  const gap = rand(1.2, 2.4, 0.2);
  return {
    fam: 'B',
    land: 0,
    corners: Math.random() < 0.5 ? 'none' : 'top',
    cx: rand(68, 100, 2),
    r0,
    gap,
    n,
    kd: rand(15, 28, 1),
    t: Math.random() < 0.6 ? 0 : rand(8, 16, 2),
    kdp: rand(8, 16, 1),
    di: rand(6, 16, 2),
  };
}

interface Candidate {
  params: RolledSparFamilyParams;
  score: number;
  distance: number;
  time: number;
  elev: number;
  theta: number;
}

const results: Candidate[] = [];
for (let i = 0; i < samples; i++) {
  const params = sampleRolledSpar();
  try {
    const def = ROLLED_SPAR_FAMILY.build(params);
    const built = buildFold(def);
    const pose = flyingPose(built, 1);
    const body = buildAeroBody(pose, { gsm });
    const trim = trimStatic(body);
    if (trim.clamped) continue;

    let best: Candidate | null = null;
    for (const theta of thetas) {
      for (const dElev of [-2, 0, 2]) {
        const elev = trim.elev + dElev;
        setControls(body, { elev, ail: 0, rud: 0 });
        const run = simulateFlight(body, { h: 1.6, v: speed, theta, alpha: 0, bank: 0 });
        if (!run.landed || run.invFrac > 0.3) continue;
        const score = objective === 'time' ? run.time : run.distance;
        if (!best || score > best.score) {
          best = { params, score, distance: run.distance, time: run.time, elev, theta };
        }
      }
    }
    if (best) results.push(best);
  } catch {
    // Skip invalid geometric combinations
  }
}

results.sort((a, b) => b.score - a.score);
console.log(
  `Evaluated ${samples} candidates for "${objective}" (${gsm} g/m², ${speed} m/s). Valid: ${results.length}`,
);
for (const r of results.slice(0, 5)) {
  console.log({
    distance: +r.distance.toFixed(1),
    time: +r.time.toFixed(1),
    elev: r.elev,
    theta: r.theta,
    params: r.params,
  });
}
