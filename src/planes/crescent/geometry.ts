import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 12.2 cm。',
      do: (m) => m.fold({ a: [0, 122], b: [210, 122], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角再折向中线，形成紧凑的前缘三角翼根。',
      do: (m) => {
        m.fold({ a: [105, 122], b: [0, 227], move: [5, 126] });
        m.fold({ a: [105, 122], b: [210, 227], move: [205, 126] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.6 cm 平行折下宽翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.7 cm 宽的竖直小翼，提供大侧向滚转力矩。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 17);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '两侧机翼后缘上翘 24°（略带左右微差），使其脱手后立刻画出一道回旋新月弧线。',
      do: (m) => FoldKit.elevators(m, [18, 297], [88, 297], 13, 28, 20),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 15, extra: FoldKit.tips(90).concat(FoldKit.elev(28, 20)) }),
};
