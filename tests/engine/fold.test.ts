import { describe, it, expect } from 'vitest';
import {
  buildFold,
  flyingPose,
  pose3D,
  FoldKit,
  DART_FAMILY,
  ROLLED_SPAR_FAMILY,
  type FoldDefinition,
} from '@/engine/fold';

describe('Fold Engine (Seam 1 — Fold Definition → Flat State → Flying Pose)', () => {
  it('folds a Classic Dart from an A4 Sheet into a valid Flat State and 3D Flying Pose', () => {
    const dartDef: FoldDefinition = {
      W: 210,
      H: 297,
      steps: [
        { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
        { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
        {
          text: '两条斜边再次折向中线。',
          do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
        },
        { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
        {
          text: '折下机翼。',
          view: [['rotate', 90]],
          badges: ['背面同样'],
          do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(149, 297)),
        },
      ],
      pose: FoldKit.flyPose({ keel: 18, dihedral: 4 }),
    };

    const built = buildFold(dartDef);
    expect(built.steps).toHaveLength(5);
    expect(built.final.faces.length).toBeGreaterThan(4);
    expect(built.final.creases.length).toBeGreaterThanOrEqual(5);

    const flatPose = flyingPose(built, 0);
    const openPose = flyingPose(built, 1);
    expect(flatPose).toHaveLength(built.final.faces.length);
    expect(openPose).toHaveLength(built.final.faces.length);

    // Opening the wings spreads z coordinates (wingspan > 100 mm)
    const zs = openPose.flatMap((f) => f.v.map((p) => p[2]));
    const spanMm = Math.max(...zs) - Math.min(...zs);
    expect(spanMm).toBeGreaterThan(100);
    expect(spanMm).toBeLessThan(160);

    // Every 3D vertex is finite
    for (const face of openPose) {
      expect(face.v.length).toBeGreaterThanOrEqual(3);
      for (const [x, y, z] of face.v) {
        expect(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)).toBe(true);
      }
    }
  });

  it('builds valid Fold Definitions from both Parametric Families with typed parameter metadata', () => {
    expect(DART_FAMILY.id).toBe('dart-family');
    expect(DART_FAMILY.params.length).toBeGreaterThan(3);
    expect(ROLLED_SPAR_FAMILY.id).toBe('rolled-spar-family');
    expect(ROLLED_SPAR_FAMILY.params.length).toBeGreaterThan(3);

    const defs = [
      DART_FAMILY.build(DART_FAMILY.defaults),
      ROLLED_SPAR_FAMILY.build(ROLLED_SPAR_FAMILY.defaults),
    ];
    for (const family of [DART_FAMILY, ROLLED_SPAR_FAMILY]) {
      for (const spec of family.params) {
        if (spec.kind === 'number') {
          expect(spec.min).toBeLessThanOrEqual(spec.defaultValue);
          expect(spec.max).toBeGreaterThanOrEqual(spec.defaultValue);
          expect(spec.step).toBeGreaterThan(0);
        }
      }
    }
    for (const def of defs) {
      const built = buildFold(def);
      const pose = pose3D(built.final, def.pose ?? []);
      expect(built.steps.length).toBeGreaterThanOrEqual(4);
      expect(pose.length).toBeGreaterThan(0);
    }
  });
});
