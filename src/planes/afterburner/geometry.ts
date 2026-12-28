import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线，收出尖锐高速机头。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '左右前缘外侧再折一道细长边条，增强机身纵向刚性。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 253.5], [210, 253.5]),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。机头尖到机尾离腹 1.8 cm 折下加力高速窄翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(123, 297)),
    },
    {
      text: '沿翼尖折起 0.9 cm 细窄尾安定翼片。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 9);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 4, extra: FoldKit.tips(90) }),
};
