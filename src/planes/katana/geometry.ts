import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线，拉出刀锋前身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '第三次将左右斜边再折向中线，收成武士刀般凌厉的极窄剑刃。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 253.5], [210, 253.5]),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头尖到机尾离腹 1.5 cm 折下极细窄刀锋翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(120, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 9, dihedral: 3 }),
};
