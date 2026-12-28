import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折 4.0 cm，强化匕首尖端不卷边。',
      do: (m) => m.fold({ a: [0, 40], b: [210, 40], move: m.pt(105, 0) }),
    },
    {
      text: '左右两侧上角再折向中线，收成修长菱形匕首机身。',
      do: (m) => {
        m.fold({ a: [105, 40], b: [0, 145], move: [5, 45] });
        m.fold({ a: [105, 40], b: [210, 145], move: [205, 45] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。机头离腹 0.8 cm、机尾离腹 2.2 cm 折下锐利匕首翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(113, 40), m.pt(127, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 5 }),
};
