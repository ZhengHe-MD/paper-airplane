import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把两条斜边再次折向中线，压紧机头折痕。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把顶角向下折 5.2 cm，稍微压重机头同时避免针尖撞弯。',
      do: (m) => m.fold({ a: [0, 52], b: [210, 52], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头下方 0.8 cm 到机尾上方 2.4 cm 斜着折下窄机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(113, 52), m.pt(129, 297)),
    },
    {
      text: '沿翼尖折起 0.9 cm 细窄小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 9);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 4, extra: FoldKit.tips(90) }),
};
