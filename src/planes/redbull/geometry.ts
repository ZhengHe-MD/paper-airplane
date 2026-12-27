import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折，折线距原顶边 11.2 cm。',
      do: (m) => m.fold({ a: [0, 112], b: [210, 112], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角折向中线，做出紧实对称的赛级机头。',
      do: (m) => {
        m.fold({ a: [105, 112], b: [0, 217], move: [5, 116] });
        m.fold({ a: [105, 112], b: [210, 217], move: [205, 116] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下机翼：机头处离机腹 0.9 cm，机尾处 2.9 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(96, 112), m.pt(76, 297)),
    },
    {
      text: '沿机翼外缘折起 1.2 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6, extra: FoldKit.tips(90) }),
};
