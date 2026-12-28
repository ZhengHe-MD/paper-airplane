import { describe, it, expect } from 'vitest';
import {
  PLANES,
  PLANE_ORDER,
  FLIGHT_PURPOSES,
  getBuiltPlane,
  getFlyingPose,
  getFlightStats,
  getFlightBenchmark,
  parsePlaneMarkdown,
  renderPlaneThumbnail,
} from '@/planes';
import { renderStep } from '@/engine/diagram';
import { generateCreasePatternPDF } from '@/engine/crease-pattern';
import {
  buildAeroBody,
  trimStatic,
  simulateFlight,
  describeBody,
  diagnoseFlight,
} from '@/engine/aero';
import {
  filterCatalogPlanes,
  sortCatalogPlanes,
  formatBenchmarkBadge,
} from '@/lib/catalog-sort';
import { parseSimSearchParams } from '@/lib/sim-params';
import { buildLessonsByPlane } from '@/lib/lessons';
import { simUrl } from '@/lib/url';

// Independent golden Flight Stats measured by the original 20-plane atlas (纸飞机图谱.html)
const GOLDEN_STATS: Record<
  string,
  { area: number; span: number; length: number; ar: number; cg: number; lc: number; paper: number }
> = {
  dart: { area: 206.8, span: 12.6, length: 30.4, ar: 0.76, cg: 53.1, lc: 64.5, paper: 623.7 },
  heavynose: { area: 146.8, span: 12.7, length: 16.1, ar: 1.1, cg: 34.4, lc: 54.9, paper: 623.7 },
  ika: { area: 242.6, span: 14.6, length: 23, ar: 0.88, cg: 41.2, lc: 54.5, paper: 623.7 },
  hunting: { area: 254, span: 17.2, length: 21, ar: 1.16, cg: 45.6, lc: 61.1, paper: 623.7 },
  canard: { area: 202.5, span: 13.8, length: 25.8, ar: 0.94, cg: 47.4, lc: 62, paper: 623.7 },
  hammer: { area: 119.5, span: 13.3, length: 15.9, ar: 1.49, cg: 35.7, lc: 56.7, paper: 623.7 },
  suzanne: { area: 183.9, span: 15.1, length: 20.1, ar: 1.25, cg: 42.4, lc: 59.3, paper: 623.7 },
  sparwing: { area: 131.6, span: 16.7, length: 8.1, ar: 2.11, cg: 29.3, lc: 49.6, paper: 623.7 },
  nakamura: { area: 193.6, span: 17.3, length: 18.1, ar: 1.55, cg: 47, lc: 60.8, paper: 623.7 },
  harrier: { area: 122.9, span: 13.1, length: 16.6, ar: 1.4, cg: 49.7, lc: 60.7, paper: 623.7 },
  blackburn: { area: 153.8, span: 14.9, length: 11.9, ar: 1.44, cg: 27.5, lc: 50.2, paper: 570.8 },
  skyking: { area: 177.5, span: 15.9, length: 14, ar: 1.43, cg: 35.3, lc: 55.8, paper: 623.7 },
  loiter: { area: 170.8, span: 19.7, length: 12, ar: 2.28, cg: 27.7, lc: 53.6, paper: 623.7 },
  tailspin: { area: 170.9, span: 11.7, length: 25.6, ar: 0.8, cg: 47, lc: 60.8, paper: 623.7 },
  boomerang: { area: 187, span: 17.3, length: 17.9, ar: 1.6, cg: 47.5, lc: 60.6, paper: 623.7 },
  noshiika: { area: 198, span: 15.9, length: 14, ar: 1.28, cg: 33.5, lc: 52.6, paper: 623.7 },
  loop: { area: 294, span: 25.7, length: 16, ar: 2.25, cg: 41.1, lc: 54.8, paper: 623.7 },
  bulldog: { area: 219, span: 16.1, length: 22.3, ar: 1.19, cg: 41.7, lc: 63.6, paper: 623.7 },
  tube: { area: 71.3, span: 8.2, length: 8.8, ar: 0.93, cg: 27, lc: 50.3, paper: 600.4 },
  stealth: { area: 230.8, span: 17.1, length: 16.4, ar: 1.26, cg: 36.5, lc: 56.2, paper: 623.7 },
};

describe('Seam 1 — Full Plane Catalog & Pure Engine Pipeline', () => {
  it('registers all 220 unique Planes across 4 Flight Purposes with Zod-validated guides', () => {
    expect(PLANES).toHaveLength(220);
    expect(PLANES.map((p) => p.id)).toEqual([...PLANE_ORDER]);
    const purposeIds = new Set(FLIGHT_PURPOSES.map((p) => p.id));
    const seenNames = new Set<string>();
    const seenEn = new Set<string>();
    for (const plane of PLANES) {
      expect(purposeIds.has(plane.purpose)).toBe(true);
      expect('ratings' in plane).toBe(false);
      expect(plane.throw.length).toBeGreaterThan(0);
      expect(seenNames.has(plane.name), `Duplicate plane name: ${plane.name}`).toBe(false);
      expect(seenEn.has(plane.en), `Duplicate plane English name: ${plane.en}`).toBe(false);
      seenNames.add(plane.name);
      seenEn.add(plane.en);
    }

    expect(() =>
      parsePlaneMarkdown(
        `---\nname: "Bad"\nen: "Bad"\npurpose: "unknown"\ndifficulty: 1\nthrow: "toss"\n---\n`,
        'bad',
      ),
    ).toThrow(/Invalid frontmatter/);
    expect(() =>
      parsePlaneMarkdown(`---\nname: "Missing"\n---\n`, 'missing'),
    ).toThrow(/Invalid frontmatter/);
  });

  it('derives deterministic build-time Flight Benchmarks across all 220 Planes with ring-wing flags', { timeout: 240000 }, async () => {
    for (let i = 0; i < PLANES.length; i++) {
      if (i > 0 && i % 10 === 0) await new Promise((r) => setImmediate(r));
      const plane = PLANES[i]!;
      const b1 = getFlightBenchmark(plane.id);
      const b2 = getFlightBenchmark(plane.id);
      expect(b1).toEqual(b2);
      expect(b1.ringWing).toBe(Boolean(plane.ringWing));
      expect(Number.isFinite(b1.loading) && b1.loading > 0).toBe(true);
      expect(['轻飘', '均衡', '高速']).toContain(b1.loadingCue);
      expect(Number.isFinite(b1.cruiseSpeed) && b1.cruiseSpeed > 0).toBe(true);
      if (b1.ringWing) {
        expect(b1.distance).toBe(0);
        expect(b1.timeAloft).toBe(0);
      } else {
        expect(Number.isFinite(b1.distance) && b1.distance > 0.5).toBe(true);
        expect(Number.isFinite(b1.distanceElev)).toBe(true);
        expect(Number.isFinite(b1.timeAloft) && b1.timeAloft > 0.5).toBe(true);
        expect(Number.isFinite(b1.timeAloftElev)).toBe(true);
      }
    }
  });

  it('builds, renders SVG diagrams, generates 2-page Crease Pattern PDFs, and validates Flight Stats across all 220 Planes', { timeout: 120000 }, async () => {
    for (let i = 0; i < PLANES.length; i++) {
      if (i > 0 && i % 15 === 0) await new Promise((r) => setImmediate(r));
      const plane = PLANES[i]!;
      const id = plane.id;
      const built = getBuiltPlane(id);
      expect(built.steps.length, `${id} steps`).toBeGreaterThanOrEqual(4);
      expect(built.final.faces.length, `${id} faces`).toBeGreaterThan(0);
      expect(built.final.creases.length, `${id} creases`).toBeGreaterThan(0);

      for (const step of built.steps) {
        const svg = step.figure ? step.figure(step) : renderStep(step);
        expect(svg).toMatch(/^<svg[\s\S]*<\/svg>$/);
        expect(svg).not.toContain('NaN');
      }

      const flat = getFlyingPose(id, 0);
      const pose = getFlyingPose(id, 1);
      expect(flat.length).toBeGreaterThan(0);
      expect(pose.length).toBeGreaterThan(0);
      const thumb = renderPlaneThumbnail(id);
      expect(thumb).toMatch(/^<svg[\s\S]*<\/svg>$/);
      expect(thumb).not.toContain('NaN');

      // Geometric integrity: winglets must not protrude behind trailing edge or cut crookedly (blackburn has an intentional triangular winglet)
      if (built.final.names.tipF !== undefined && id !== 'blackburn') {
        const wStep = built.steps.find(
          (st) => st.post.names.tipF !== undefined && st.pre.names.tipF === undefined,
        )!;
        const preWing = wStep.pre.faces.filter((f) =>
          built.final.names.wingF !== undefined ? f.hist.includes(built.final.names.wingF) : true,
        );
        let x0 = Infinity;
        let y0 = Infinity;
        let y1 = -Infinity;
        for (const f of preWing) {
          for (const pt of f.poly) {
            x0 = Math.min(x0, pt[0]);
            y0 = Math.min(y0, pt[1]);
            y1 = Math.max(y1, pt[1]);
          }
        }
        const postTip = wStep.post.faces.filter((f) => f.hist.includes(wStep.post.names.tipF!));
        const tx0 = Math.min(...postTip.flatMap((f) => f.poly.map((pt) => pt[0])));
        expect(tx0, `${id} winglet must not protrude past trailing edge`).toBeGreaterThanOrEqual(
          x0 - 0.5,
        );
        const anno = wStep.annos[0]!;
        const dx = Math.abs(anno.line![1][0] - anno.line![0][0]);
        const dy = Math.abs(anno.line![1][1] - anno.line![0][1]);
        const angDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
        expect(angDeg, `${id} winglet fold line angle`).toBeLessThanOrEqual(0.5);
        if (built.final.names.wingF !== undefined) {
          const tipWidth = y1 - Math.min(anno.line![0][1], anno.line![1][1]);
          const frac = tipWidth / (y1 - y0);
          expect(frac, `${id} winglet depth ratio`).toBeGreaterThanOrEqual(0.05);
          expect(frac, `${id} winglet depth ratio`).toBeLessThanOrEqual(0.4);
        }
      }

      // Left-right 3D symmetry for all non-ring, non-asymmetric-stunt planes
      const ASYMMETRIC_STUNT_IDS = new Set([
        'boomerang',
        'tailspin',
        'spinner',
        'circuitracer',
        'vortex',
        'crescent',
        'helidart',
        'barrelroll',
      ]);
      if (!plane.ringWing && !ASYMMETRIC_STUNT_IDS.has(id)) {
        const zs = pose.flatMap((f) => f.v.map((v) => v[2]));
        const zMid = (Math.min(...zs) + Math.max(...zs)) / 2;
        const leftVerts = pose.flatMap((f) => f.v).filter((v) => v[2] < zMid - 5);
        const rightVerts = pose.flatMap((f) => f.v).filter((v) => v[2] > zMid + 5);
        if (leftVerts.length && rightVerts.length) {
          const lMaxY = Math.max(...leftVerts.map((v) => v[1]));
          const rMaxY = Math.max(...rightVerts.map((v) => v[1]));
          const lMinY = Math.min(...leftVerts.map((v) => v[1]));
          const rMinY = Math.min(...rightVerts.map((v) => v[1]));
          expect(Math.abs(lMaxY - rMaxY), `${id} 3D left/right maxY symmetry`).toBeLessThanOrEqual(2.5);
          expect(Math.abs(lMinY - rMinY), `${id} 3D left/right minY symmetry`).toBeLessThanOrEqual(2.5);
        }
      }

      const stats = getFlightStats(id);
      const expectedPaper = (built.def.W * built.def.H) / 100;
      expect(Math.abs(stats.paper - expectedPaper), `${id} paper area`).toBeLessThanOrEqual(
        expectedPaper * 0.06,
      );
      if (!plane.ringWing) {
        expect(stats.cg, `${id} static stability (cg < lc)`).toBeLessThan(stats.lc);
        expect(stats.span).toBeGreaterThan(3);
        expect(stats.length).toBeGreaterThan(5);
        expect(stats.area).toBeGreaterThan(15);
      }
      expect(stats.dist.length).toBeGreaterThan(5);

      const expected = GOLDEN_STATS[id];
      if (expected) {
        expect(stats.paper).toBeCloseTo(expected.paper, 0);
        expect(Math.abs(stats.length - expected.length)).toBeLessThanOrEqual(0.2);
        expect(Math.abs(stats.span - expected.span)).toBeLessThanOrEqual(0.2);
        expect(Math.abs(stats.area - expected.area)).toBeLessThanOrEqual(2.5);
        expect(Math.abs(stats.ar - expected.ar)).toBeLessThanOrEqual(0.04);
        expect(Math.abs(stats.cg - expected.cg)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(stats.lc - expected.lc)).toBeLessThanOrEqual(0.8);
      }

      const pdfBytes = generateCreasePatternPDF(built, { label: built.def.en });
      const pdfText = new TextDecoder('latin1').decode(pdfBytes);
      const ptW = ((built.def.W * 72) / 25.4).toFixed(2);
      const ptH = ((built.def.H * 72) / 25.4).toFixed(2);
      expect(pdfText.startsWith('%PDF-1.4')).toBe(true);
      expect(pdfText).toContain('/Count 2');
      expect(pdfText).toContain(`/MediaBox [0 0 ${ptW} ${ptH}]`);
      expect(pdfText).toContain('xref');
      expect(pdfText.trimEnd().endsWith('%%EOF')).toBe(true);
    }
  });

  it('runs deterministic 6-DoF Flight Simulation across all 220 Planes with static trim, telemetry, and diagnostics', { timeout: 240000 }, async () => {
    for (let i = 0; i < PLANE_ORDER.length; i++) {
      if (i > 0 && i % 10 === 0) await new Promise((r) => setImmediate(r));
      const id = PLANE_ORDER[i]!;
      const pose = getFlyingPose(id, 1);
      const body = buildAeroBody(pose, { gsm: 80 });
      const desc = describeBody(body);
      expect(desc.panels).toBeGreaterThan(0);
      expect(desc.strips).toBeGreaterThan(0);
      expect(desc.mass).toBeGreaterThan(0.5);

      const trim = trimStatic(body);
      expect(Number.isFinite(trim.elev)).toBe(true);
      expect(Number.isFinite(trim.alpha)).toBe(true);

      const run1 = simulateFlight(
        body,
        { h: 1.6, v: 6, theta: 2, alpha: 4, bank: 0 },
        { wind: [0, 0, 0] },
        { recordTelemetry: true },
      );
      const run2 = simulateFlight(
        body,
        { h: 1.6, v: 6, theta: 2, alpha: 4, bank: 0 },
        { wind: [0, 0, 0] },
      );

      expect(run1.distance).toBe(run2.distance);
      expect(run1.time).toBe(run2.time);
      expect(run1.landed).toBe(true);
      expect(Number.isFinite(run1.distance)).toBe(true);
      expect(run1.distance).toBeGreaterThan(0.5);
      expect(run1.samples.length).toBeGreaterThan(5);
      expect(run1.telemetry?.length).toBe(run1.samples.length);
      for (const t of run1.telemetry!) {
        expect(Number.isFinite(t.pitchMoment) && Number.isFinite(t.alpha) && Number.isFinite(t.speed)).toBe(true);
      }

      const diag = diagnoseFlight(run1, body);
      expect(diag.code).toBeTruthy();
      expect(diag.message.length).toBeGreaterThan(0);
      expect(diag.lessonIds.length).toBeGreaterThan(0);
    }
  });

  it('filters and sorts catalog Planes by purpose, search query, and goal, putting ring-wings last on flat-plate benchmarks', () => {
    const entries = PLANES.map((p) => ({
      id: p.id,
      name: p.name,
      en: p.en,
      jp: p.jp,
      alias: p.alias,
      purpose: p.purpose,
      record: p.record,
      difficulty: p.difficulty,
      benchmark: getFlightBenchmark(p.id),
    }));

    const ringCount = entries.filter((e) => e.benchmark.ringWing).length;
    expect(ringCount).toBe(7);

    const byDist = sortCatalogPlanes(entries, 'distance');
    for (let i = byDist.length - ringCount; i < byDist.length; i++) {
      expect(byDist[i]!.benchmark.ringWing).toBe(true);
    }
    expect(byDist[0]!.benchmark.distance).toBeGreaterThanOrEqual(byDist[1]!.benchmark.distance);
    expect(formatBenchmarkBadge(byDist[0]!.benchmark, 'distance')).toMatch(/^模拟 \d+\.\d m$/);
    expect(formatBenchmarkBadge(getFlightBenchmark('tube'), 'distance')).toBe('环翼');

    const byTime = sortCatalogPlanes(entries, 'time');
    for (let i = byTime.length - ringCount; i < byTime.length; i++) {
      expect(byTime[i]!.benchmark.ringWing).toBe(true);
    }
    expect(byTime[0]!.benchmark.timeAloft).toBeGreaterThanOrEqual(byTime[1]!.benchmark.timeAloft);
    expect(formatBenchmarkBadge(byTime[0]!.benchmark, 'time')).toMatch(/^模拟 \d+\.\d s$/);

    const bySpeed = sortCatalogPlanes(entries, 'speed');
    for (let i = bySpeed.length - ringCount; i < bySpeed.length; i++) {
      expect(bySpeed[i]!.benchmark.ringWing).toBe(true);
    }
    expect(bySpeed[0]!.benchmark.cruiseSpeed).toBeGreaterThanOrEqual(
      bySpeed[1]!.benchmark.cruiseSpeed,
    );
    expect(formatBenchmarkBadge(bySpeed[0]!.benchmark, 'speed')).toMatch(/^\d+\.\d m\/s$/);
    expect(formatBenchmarkBadge(getFlightBenchmark('hexring'), 'speed')).toBe('环翼');

    const byDiff = sortCatalogPlanes(entries, 'difficulty');
    expect(byDiff[0]!.difficulty).toBe(1);
    expect(byDiff[byDiff.length - 1]!.difficulty).toBeGreaterThanOrEqual(byDiff[0]!.difficulty);
    expect(formatBenchmarkBadge(byDiff[0]!.benchmark, 'difficulty')).toBeNull();

    // Filtering by Flight Purpose & search query
    const gliders = filterCatalogPlanes(entries, { purpose: 'glide' });
    expect(gliders.length).toBeGreaterThan(20);
    expect(gliders.every((e) => e.purpose === 'glide')).toBe(true);

    const recordHits = filterCatalogPlanes(entries, { query: '纪录' });
    expect(recordHits.length).toBeGreaterThanOrEqual(9);
    expect(recordHits.some((e) => e.id === 'mach5')).toBe(true);
    expect(recordHits.some((e) => e.id === 'research')).toBe(true);

    const jpHits = filterCatalogPlanes(entries, { query: '零戦' });
    expect(jpHits.map((e) => e.id)).toEqual(['zerofighter']);
  });

  it('parses and clamps Flight Simulator URL query parameters and builds base-path-safe deep links', () => {
    const def = parseSimSearchParams('', PLANE_ORDER);
    expect(def.planeId).toBe('dart');
    expect(def.elev).toBeUndefined();
    expect(def.launch.v).toBe(5);

    const dist = parseSimSearchParams('?plane=suzanne&preset=dist&elev=5.5&v=99&theta=-99', PLANE_ORDER);
    expect(dist.planeId).toBe('suzanne');
    expect(dist.launch.v).toBe(25);
    expect(dist.launch.theta).toBe(-30);
    expect(dist.elev).toBe(5.5);

    const invalid = parseSimSearchParams('?plane=nonexistent&preset=bogus&elev=abc&gsm=999', PLANE_ORDER);
    expect(invalid.planeId).toBe('dart');
    expect(invalid.elev).toBeUndefined();
    expect(invalid.gsm).toBe(80);

    expect(simUrl('suzanne', { preset: 'dist', elev: 5.5 }, '/paper-airplane/')).toBe(
      '/paper-airplane/sim/?plane=suzanne&preset=dist&elev=5.5',
    );
  });

  it('derives reverse Plane -> Lesson links cleanly from Lesson related lists', () => {
    const map = buildLessonsByPlane([
      { id: '01', title: '四个力', related: ['dart', 'nakamura'] },
      { id: '03', title: '滑翔比', related: ['suzanne', 'skyking'] },
      { id: '07', title: '上反角', related: ['skyking', 'suzanne'] },
    ]);
    expect(map['suzanne']).toEqual([
      { id: '03', title: '滑翔比' },
      { id: '07', title: '上反角' },
    ]);
    expect(map['dart']).toEqual([{ id: '01', title: '四个力' }]);
    expect(map['hammer']).toBeUndefined();
  });
});
