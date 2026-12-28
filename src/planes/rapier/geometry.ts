import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '前端向后微折 3.2 cm 防止高速着陆弯折剑尖。',
      do: (m) => m.fold({ a: [0, 32], b: [210, 32], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。机头离腹 0.7 cm、机尾离腹 1.9 cm 折下修长刺剑翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(112, 32), m.pt(124, 297)),
    },
    {
      text: '翼尖折起 0.9 cm 细稳流剑格小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 9);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 4, extra: FoldKit.tips(90) }),
};
