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

  it('keeps upward winglets upright (partial=90) and non-intersecting with trailing-edge elevators in 3D step playback', () => {
    const def: FoldDefinition = {
      W: 210,
      H: 297,
      steps: [
        { text: '中线', do: (m) => FoldKit.centreCrease(m) },
        { text: '对折', do: (m) => FoldKit.halve(m) },
        {
          text: '机翼',
          view: [['rotate', 90]],
          do: (m) => {
            const [p, q] = FoldKit.keelLine(m, 20);
            FoldKit.wings(m, p, q);
          },
        },
        {
          text: '小翼',
          do: (m) => {
            const { a, b, out } = FoldKit.wingtipLine(m, 14);
            FoldKit.winglets(m, a, b, out);
          },
        },
        {
          text: '升降舵',
          do: (m) => FoldKit.elevators(m, [14, 297], [85, 297], 12, 16),
        },
      ],
      pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.tips(90).concat(FoldKit.elev(16)) }),
    };

    const built = buildFold(def);
    const snap = built.final;
    expect(snap.ops[snap.names.tipF!]!.partial).toBe(90);
    expect(snap.ops[snap.names.tipB!]!.partial).toBe(90);
    expect(snap.ops[snap.names.elevF!]!.partial).toBe(16);
    expect(snap.ops[snap.names.elevB!]!.partial).toBe(16);

    // Simulate end of Step 5 (all partial folds preserved in 3D playback)
    const stepPose = pose3D(
      snap,
      snap.ops
        .filter((op) => op.partial !== undefined)
        .map((op) => ({ op: op.id, deg: 180 - op.partial! })),
    );
    const tipF = stepPose.filter((x) => x.f.hist.includes(snap.names.tipF!));
    const elevF = stepPose.filter((x) => x.f.hist.includes(snap.names.elevF!));
    const wingF = stepPose.filter(
      (x) =>
        x.f.hist.includes(snap.names.wingF!) &&
        !x.f.hist.includes(snap.names.tipF!) &&
        !x.f.hist.includes(snap.names.elevF!),
    );

    // Winglet stands upright along +z (not lying flat over elevF in y!), so its y-span stays at the wingtip hinge
    const tipYs = tipF.flatMap((x) => x.v.map((p) => p[1]));
    const elevYs = elevF.flatMap((x) => x.v.map((p) => p[1]));
    const wingZ = Math.max(...wingF.flatMap((x) => x.v.map((p) => p[2])));
    const tipMaxZ = Math.max(...tipF.flatMap((x) => x.v.map((p) => p[2])));
    const elevMaxZ = Math.max(...elevF.flatMap((x) => x.v.map((p) => p[2])));

    expect(Math.max(...tipYs) - Math.min(...tipYs)).toBeLessThan(2.0);
    expect(Math.min(...elevYs)).toBeGreaterThanOrEqual(Math.max(...tipYs) - 2.0);
    expect(tipMaxZ - wingZ).toBeGreaterThan(10); // standing ~14 mm upright
    expect(elevMaxZ - wingZ).toBeGreaterThan(2); // bent ~16° (~3.3 mm)
    expect(elevMaxZ - wingZ).toBeLessThan(6); // NOT snapped to 180° flat!
  });
});
