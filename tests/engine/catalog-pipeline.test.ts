import { describe, it, expect } from 'vitest';
import {
  PLANES,
  PLANE_ORDER,
  FLIGHT_PURPOSES,
  getBuiltPlane,
  getFlyingPose,
  getFlightStats,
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

// Independent golden Flight Stats measured by the original atlas (纸飞机图谱.html)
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
  it('registers all 20 Planes across 4 Flight Purposes with Zod-validated guides', () => {
    expect(PLANES).toHaveLength(20);
    expect(PLANES.map((p) => p.id)).toEqual([...PLANE_ORDER]);
    const purposeIds = new Set(FLIGHT_PURPOSES.map((p) => p.id));
    for (const plane of PLANES) {
      expect(purposeIds.has(plane.purpose)).toBe(true);
      expect(plane.pros.length).toBeGreaterThan(0);
      expect(plane.cons.length).toBeGreaterThan(0);
      expect(plane.throw.length).toBeGreaterThan(0);
    }
  });

  for (const id of PLANE_ORDER) {
    it(`builds, renders SVG diagrams, generates Crease Pattern PDF, and matches Flight Stats for "${id}"`, () => {
      const built = getBuiltPlane(id);
      expect(built.steps.length).toBeGreaterThanOrEqual(4);
      expect(built.final.faces.length).toBeGreaterThan(0);
      expect(built.final.creases.length).toBeGreaterThan(0);

      // Every step renders valid non-empty SVG
      for (const step of built.steps) {
        const svg = step.figure ? step.figure(step) : renderStep(step);
        expect(svg).toMatch(/^<svg[\s\S]*<\/svg>$/);
      }

      // Flying Pose at k=0 and k=1 + thumbnail SVG
      const flat = getFlyingPose(id, 0);
      const pose = getFlyingPose(id, 1);
      expect(flat.length).toBeGreaterThan(0);
      expect(pose.length).toBeGreaterThan(0);
      const thumb = renderPlaneThumbnail(id);
      expect(thumb).toMatch(/^<svg[\s\S]*<\/svg>$/);

      // Derived Flight Stats parity against original atlas measurements
      const stats = getFlightStats(id);
      const expected = GOLDEN_STATS[id]!;
      expect(stats.paper).toBeCloseTo(expected.paper, 0);
      expect(Math.abs(stats.length - expected.length)).toBeLessThanOrEqual(0.2);
      expect(Math.abs(stats.span - expected.span)).toBeLessThanOrEqual(0.2);
      expect(Math.abs(stats.area - expected.area)).toBeLessThanOrEqual(2.5);
      expect(Math.abs(stats.ar - expected.ar)).toBeLessThanOrEqual(0.04);
      expect(Math.abs(stats.cg - expected.cg)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(stats.lc - expected.lc)).toBeLessThanOrEqual(0.8);
      expect(stats.dist.length).toBeGreaterThan(5);

      // 2-page 1:1 Crease Pattern PDF with Sheet MediaBox
      const pdfBytes = generateCreasePatternPDF(built, { label: built.def.en });
      const pdfText = new TextDecoder('latin1').decode(pdfBytes);
      const ptW = ((built.def.W * 72) / 25.4).toFixed(2);
      const ptH = ((built.def.H * 72) / 25.4).toFixed(2);
      expect(pdfText.startsWith('%PDF-1.4')).toBe(true);
      expect(pdfText).toContain('/Count 2');
      expect(pdfText).toContain(`/MediaBox [0 0 ${ptW} ${ptH}]`);
      expect(pdfText).toContain('xref');
      expect(pdfText.trimEnd().endsWith('%%EOF')).toBe(true);
    });
  }

  it('runs deterministic 6-DoF Flight Simulation across all 20 Planes with static trim, telemetry, and diagnostics', () => {
    for (const id of PLANE_ORDER) {
      const pose = getFlyingPose(id, 1);
      const body = buildAeroBody(pose, { gsm: 80 });
      const desc = describeBody(body);
      expect(desc.panels).toBeGreaterThan(0);
      expect(desc.strips).toBeGreaterThan(0);
      expect(desc.mass).toBeGreaterThan(1);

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
});
