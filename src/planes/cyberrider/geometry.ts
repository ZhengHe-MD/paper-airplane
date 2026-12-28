import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把两条斜边再折向中线，做出尖锐棱面机头。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把尖头向下折 9.6 cm，让机头折层覆满前机身。',
      do: (m) => m.fold({ a: [0, 96], b: [210, 96], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 1.4 cm 到机尾离腹 2.0 cm 折下棱角分明的赛博战翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(119, 96), m.pt(125, 297)),
    },
    {
      text: '翼尖向下折 1.4 cm 构成反常规的赛博下折端板。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out, false);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 10, extra: FoldKit.tips(95) }),
};
