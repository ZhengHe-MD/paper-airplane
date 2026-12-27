import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两侧斜边再折向中线，做出黑鸟细长的边条长机身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '翻面。沿斜边第三次收窄前机身（只折前 2/3），让边条更加锐利。',
      view: [['turn', 'v']],
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [210, 253.49], [0, 253.49]),
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。折下极细低阻机翼：机头处贴近机腹，机尾处离机腹 2.4 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(81, 297)),
    },
    {
      text: '翼尖折出 1.2 cm 略微内倾的双尾翼，呼应 SR-71 发动机短舱上的内斜垂尾。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 3, extra: FoldKit.tips(75) }),
};
