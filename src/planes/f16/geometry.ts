import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把两条斜边再折向中线，拉出战隼细长的边条翼前机身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把机头尖向下折 6.0 cm，再把新顶角压实，重心精准前移。',
      do: (m) => m.fold({ a: [0, 60], b: [210, 60], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折），让机背呈利落单脊线条。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下切尖三角主翼：机头处离机腹 1.2 cm，机尾处 2.6 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(93, 60), m.pt(79, 297)),
    },
    {
      text: '翼尖折起 1.2 cm 窄小翼，像 F-16 翼尖挂架与导轨。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 3, extra: FoldKit.tips(85) }),
};
